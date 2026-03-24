import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AlarmRaisedEvent } from '@uav/shared';
import { EventBusService } from '../../common/event-bus/event-bus.service';
import { WorkOrderService } from '../work-order/work-order.service';
import { AppStoreService } from '../../common/persistence/app-store.service';
import type { EscalateAlarmDto } from './dto/alarm-action.dto';
import { WorkflowService } from '../workflow/workflow.service';

@Injectable()
export class AlarmService {
  constructor(
    private readonly workOrderService: WorkOrderService,
    private readonly appStoreService: AppStoreService,
    private readonly workflowService: WorkflowService,
    private readonly eventBusService: EventBusService,
  ) {}

  async getOverview() {
    const state = await this.appStoreService.read();
    return {
      critical: state.alarms.filter((item) => item.level === '高').length,
      pendingVerification: state.alarms.filter((item) => item.status === '待核实').length,
      workOrders: (await this.workOrderService.getWorkOrders()).length,
    };
  }

  async getAlarms() {
    return (await this.appStoreService.read()).alarms;
  }

  async verifyAlarm(id: string) {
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
