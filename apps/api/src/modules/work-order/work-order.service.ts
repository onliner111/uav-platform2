import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { WorkOrderCreatedEvent } from '@uav/shared';
import { EventBusService } from '../../common/event-bus/event-bus.service';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { UpdateWorkOrderStatusDto } from './dto/work-order-status.dto';

@Injectable()
export class WorkOrderService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly eventBusService: EventBusService,
  ) {}

  async getWorkOrders() {
    return (await this.appStoreService.read()).workOrders;
  }

  async createFromAlarm(
    title: string,
    assignee = '待分配',
    metadata?: {
      alarmId?: string;
      eventLevelName?: string;
      timeout?: string;
      workflowTemplateName?: string;
      workflowRuleName?: string;
    },
  ) {
    const state = await this.appStoreService.read();
    const workOrder = {
      id: `wo-${Date.now()}`,
      title: `处置${title}`,
      assignee,
      status: '待处理' as const,
      alarmId: metadata?.alarmId,
      eventLevelName: metadata?.eventLevelName ?? null,
      timeout: metadata?.timeout ?? null,
      workflowTemplateName: metadata?.workflowTemplateName ?? null,
      workflowRuleName: metadata?.workflowRuleName ?? null,
    };
    state.workOrders.unshift(workOrder);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建工单 ${workOrder.title}`);
    await this.eventBusService.publish<WorkOrderCreatedEvent>({
      topic: 'work-order.lifecycle',
      type: 'work-order.created',
      source: 'work-order-service',
      entityId: workOrder.id,
      payload: {
        workOrderId: workOrder.id,
        title: workOrder.title,
        assignee: workOrder.assignee,
        status: workOrder.status,
        alarmId: workOrder.alarmId ?? null,
        timestamp: new Date().toISOString(),
      },
    });
    return workOrder;
  }

  async updateStatus(id: string, dto: UpdateWorkOrderStatusDto) {
    const state = await this.appStoreService.read();
    const workOrder = state.workOrders.find((item) => item.id === id);
    if (!workOrder) {
      throw new NotFoundException(`Work order ${id} not found`);
    }

    const allowedTransitions: Record<typeof workOrder.status, Array<typeof workOrder.status>> = {
      待处理: ['处理中'],
      处理中: ['已完成'],
      已完成: [],
    };

    if (!allowedTransitions[workOrder.status].includes(dto.status)) {
      throw new ConflictException(`Work order ${id} cannot transition from ${workOrder.status} to ${dto.status}`);
    }

    workOrder.status = dto.status;
    if (dto.status === '已完成' && workOrder.alarmId) {
      state.alarms
        .filter((item) => item.id === workOrder.alarmId)
        .forEach((item) => {
          item.status = '已处置';
        });
    }
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `推进工单 ${workOrder.title} 到 ${workOrder.status}`);
    await this.eventBusService.publish<WorkOrderCreatedEvent>({
      topic: 'work-order.lifecycle',
      type: 'work-order.status.changed',
      source: 'work-order-service',
      entityId: workOrder.id,
      payload: {
        workOrderId: workOrder.id,
        title: workOrder.title,
        assignee: workOrder.assignee,
        status: workOrder.status,
        alarmId: workOrder.alarmId ?? null,
        timestamp: new Date().toISOString(),
      },
    });
    return workOrder;
  }
}
