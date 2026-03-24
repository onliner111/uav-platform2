import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { FlightTaskSummary, TaskExecutionEvent } from '@uav/shared';
import { EventBusService } from '../../common/event-bus/event-bus.service';
import { AppStoreService } from '../../common/persistence/app-store.service';
import type { CreateFlightTaskDto, UpdateFlightTaskDto, UpdateFlightTaskStatusDto } from './dto/flight-task.dto';

@Injectable()
export class FlightTaskService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly eventBusService: EventBusService,
  ) {}

  async getOverview() {
    const state = await this.appStoreService.read();
    return {
      pending: state.tasks.filter((item) => item.status === 'pending').length,
      routes: 15,
      records: 103,
    };
  }

  async getTasks() {
    return (await this.appStoreService.read()).tasks;
  }

  async createTask(dto: CreateFlightTaskDto) {
    const state = await this.appStoreService.read();
    const route = state.routes.find((item) => item.name === dto.route);
    if (!route) {
      throw new ConflictException(`Route ${dto.route} does not exist`);
    }
    const task: FlightTaskSummary = { id: `task-${Date.now()}`, ...dto };
    state.tasks.unshift(task);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建任务 ${task.name}`);
    await this.eventBusService.publish<TaskExecutionEvent>({
      topic: 'task.execution',
      type: 'task.created',
      source: 'flight-task-service',
      entityId: task.id,
      payload: {
        taskId: task.id,
        taskName: task.name,
        routeName: task.route,
        status: task.status,
        timestamp: new Date().toISOString(),
        operator: '调度管理员',
      },
    });
    return task;
  }

  async updateTask(id: string, dto: UpdateFlightTaskDto) {
    const state = await this.appStoreService.read();
    const task = state.tasks.find((item) => item.id === id);
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    if (dto.route) {
      const route = state.routes.find((item) => item.name === dto.route);
      if (!route) {
        throw new ConflictException(`Route ${dto.route} does not exist`);
      }
    }

    Object.assign(task, dto);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新任务 ${task.name}`);
    return task;
  }

  async updateTaskStatus(id: string, dto: UpdateFlightTaskStatusDto) {
    const state = await this.appStoreService.read();
    const task = state.tasks.find((item) => item.id === id);
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    const allowedTransitions: Record<FlightTaskSummary['status'], FlightTaskSummary['status'][]> = {
      pending: ['running'],
      running: ['completed'],
      completed: [],
    };

    if (!allowedTransitions[task.status].includes(dto.status)) {
      throw new ConflictException(`Task ${task.id} cannot transition from ${task.status} to ${dto.status}`);
    }

    task.status = dto.status;
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `推进任务 ${task.name} 到 ${task.status}`);
    await this.eventBusService.publish<TaskExecutionEvent>({
      topic: 'task.execution',
      type: 'task.status.changed',
      source: 'flight-task-service',
      entityId: task.id,
      payload: {
        taskId: task.id,
        taskName: task.name,
        routeName: task.route,
        status: task.status,
        timestamp: new Date().toISOString(),
        operator: '调度管理员',
      },
    });
    return task;
  }

  async removeTask(id: string) {
    const state = await this.appStoreService.read();
    const index = state.tasks.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    const [removed] = state.tasks.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除任务 ${removed.name}`);
    return removed;
  }

  getRecords() {
    return [
      { id: 'record-01', task: '滨江巡检', duration: '18min', alerts: 1 },
      { id: 'record-02', task: '园区安防', duration: '26min', alerts: 0 },
      { id: 'record-03', task: '应急广播', duration: '13min', alerts: 2 },
    ];
  }

  getMedia() {
    return [
      { id: 'media-01', name: '巡检照片集', type: 'image', count: 18 },
      { id: 'media-02', name: '安防视频片段', type: 'video', count: 6 },
    ];
  }
}
