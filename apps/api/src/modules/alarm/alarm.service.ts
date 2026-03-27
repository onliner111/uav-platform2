import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AlarmRaisedEvent } from '@uav/shared';
import { EventBusService } from '../../common/event-bus/event-bus.service';
import { WorkOrderService } from '../work-order/work-order.service';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { WorkflowAlarmRepository } from '../../database/repositories/workflow-alarm.repository';
import type { EscalateAlarmDto } from './dto/alarm-action.dto';
import { WorkflowService } from '../workflow/workflow.service';

@Injectable()
export class AlarmService {
  constructor(
    private readonly workOrderService: WorkOrderService,
    private readonly appStoreService: AppStoreService,
    private readonly workflowService: WorkflowService,
    private readonly eventBusService: EventBusService,
    private readonly databaseService: DatabaseService,
    private readonly workflowAlarmRepository: WorkflowAlarmRepository,
  ) {}

  async getOverview() {
    if (this.databaseService.isPostgresEnabled()) {
      const [critical, pendingVerification, workOrders] = await Promise.all([
        this.workflowAlarmRepository.countAlarmsBySeverity(1),
        this.workflowAlarmRepository.countAlarmsByStatus('待核实'),
        this.workflowAlarmRepository.countWorkOrders(),
      ]);

      return {
        critical,
        pendingVerification,
        workOrders,
      };
    }

    const state = await this.appStoreService.read();
    return {
      critical: state.alarms.filter((item) => item.level === '高').length,
      pendingVerification: state.alarms.filter((item) => item.status === '待核实').length,
      workOrders: (await this.workOrderService.getWorkOrders()).length,
    };
  }

  async getAlarms() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.workflowAlarmRepository.listAlarms();
    }

    return (await this.appStoreService.read()).alarms;
  }

  async verifyAlarm(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const alarm = await this.workflowAlarmRepository.findAlarmById(id);
      if (!alarm) {
        throw new NotFoundException(`Alarm ${id} not found`);
      }

      if (alarm.status !== '待核实') {
        throw new ConflictException(`Alarm ${id} cannot be verified from status ${alarm.status}`);
      }

      const updated = await this.workflowAlarmRepository.verifyAlarm(id);
      await this.appStoreService.appendOperationLog('调度管理员', `核实告警 ${updated?.title ?? alarm.title}`);
      await this.eventBusService.publish<AlarmRaisedEvent>({
        topic: 'alarm.lifecycle',
        type: 'alarm.verified',
        source: 'alarm-service',
        entityId: updated?.id ?? alarm.id,
        payload: {
          alarmId: updated?.id ?? alarm.id,
          title: updated?.title ?? alarm.title,
          level: updated?.level ?? alarm.level,
          status: updated?.status ?? '已核实',
          taskId: null,
          droneId: null,
          timestamp: new Date().toISOString(),
        },
      });
      return updated;
    }

    const state = await this.appStoreService.read();
    const alarm = state.alarms.find((item) => item.id === id);
    if (!alarm) {
      throw new NotFoundException(`Alarm ${id} not found`);
    }

    if (alarm.status !== '待核实') {
      throw new ConflictException(`Alarm ${id} cannot be verified from status ${alarm.status}`);
    }

    alarm.status = '已核实';
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `核实告警 ${alarm.title}`);
    await this.eventBusService.publish<AlarmRaisedEvent>({
      topic: 'alarm.lifecycle',
      type: 'alarm.verified',
      source: 'alarm-service',
      entityId: alarm.id,
      payload: {
        alarmId: alarm.id,
        title: alarm.title,
        level: alarm.level,
        status: alarm.status,
        taskId: null,
        droneId: null,
        timestamp: new Date().toISOString(),
      },
    });
    return alarm;
  }

  async escalateAlarm(id: string, dto: EscalateAlarmDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const alarm = await this.workflowAlarmRepository.findAlarmById(id);
      if (!alarm) {
        throw new NotFoundException(`Alarm ${id} not found`);
      }

      if (alarm.status === '已升级') {
        throw new ConflictException(`Alarm ${id} has already been escalated`);
      }
      if (alarm.status !== '已核实') {
        throw new ConflictException(`Alarm ${id} must be verified before escalation`);
      }

      const escalationPolicy = await this.workflowService.resolveAlarmEscalation(alarm);
      const workOrder = await this.workOrderService.createFromAlarm(alarm.title, dto.assignee, {
        alarmId: alarm.id,
        eventLevelId: escalationPolicy.eventLevel.id,
        workflowTemplateId: escalationPolicy.template.id,
        workflowRuleId: escalationPolicy.rule.id,
      });
      const updatedAlarm = await this.workflowAlarmRepository.findAlarmById(id);

      await this.appStoreService.appendOperationLog('调度管理员', `升级告警 ${alarm.title} 为工单`);
      await this.eventBusService.publish<AlarmRaisedEvent>({
        topic: 'alarm.lifecycle',
        type: 'alarm.escalated',
        source: 'alarm-service',
        entityId: alarm.id,
        payload: {
          alarmId: alarm.id,
          title: alarm.title,
          level: alarm.level,
          status: updatedAlarm?.status ?? '已升级',
          taskId: null,
          droneId: null,
          timestamp: new Date().toISOString(),
        },
      });
      return { alarm: updatedAlarm, workOrder };
    }

    const state = await this.appStoreService.read();
    const alarm = state.alarms.find((item) => item.id === id);
    if (!alarm) {
      throw new NotFoundException(`Alarm ${id} not found`);
    }

    if (alarm.status === '已升级') {
      throw new ConflictException(`Alarm ${id} has already been escalated`);
    }
    if (alarm.status !== '已核实') {
      throw new ConflictException(`Alarm ${id} must be verified before escalation`);
    }

    const escalationPolicy = await this.workflowService.resolveAlarmEscalation(alarm);

    alarm.status = '已升级';
    await this.appStoreService.write(state);
    const workOrder = await this.workOrderService.createFromAlarm(alarm.title, dto.assignee, {
      alarmId: alarm.id,
      eventLevelName: escalationPolicy.eventLevel.name,
      timeout: escalationPolicy.eventLevel.timeout,
      workflowTemplateName: escalationPolicy.template.name,
      workflowRuleName: escalationPolicy.rule.name,
    });
    await this.appStoreService.appendOperationLog('调度管理员', `升级告警 ${alarm.title} 为工单`);
    await this.eventBusService.publish<AlarmRaisedEvent>({
      topic: 'alarm.lifecycle',
      type: 'alarm.escalated',
      source: 'alarm-service',
      entityId: alarm.id,
      payload: {
        alarmId: alarm.id,
        title: alarm.title,
        level: alarm.level,
        status: alarm.status,
        taskId: null,
        droneId: null,
        timestamp: new Date().toISOString(),
      },
    });
    return { alarm, workOrder };
  }
}
