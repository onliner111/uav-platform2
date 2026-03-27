import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { RouteSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { RouteTaskRepository } from '../../database/repositories/route-task.repository';
import type { CreateRouteDto, UpdateRouteDto } from './dto/route.dto';

@Injectable()
export class RouteService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly routeTaskRepository: RouteTaskRepository,
  ) {}

  async getRoutes() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.routeTaskRepository.listRoutes();
    }
    return (await this.appStoreService.read()).routes;
  }

  async createRoute(dto: CreateRouteDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.routeTaskRepository.findRouteByName(dto.name);
      if (existing) {
        throw new ConflictException(`Route ${dto.name} already exists`);
      }

      const route = await this.routeTaskRepository.createRoute(dto);
      await this.appStoreService.appendOperationLog('调度管理员', `创建航线 ${route?.name ?? dto.name}`);
      return route;
    }

    const state = await this.appStoreService.read();
    const route: RouteSummary = { id: `route-${Date.now()}`, ...dto };
    state.routes.unshift(route);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建航线 ${route.name}`);
    return route;
  }

  async updateRoute(id: string, dto: UpdateRouteDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const route = await this.routeTaskRepository.findRouteById(id);
      if (!route) {
        throw new NotFoundException(`Route ${id} not found`);
      }

      if (dto.name && dto.name !== route.name) {
        const existing = await this.routeTaskRepository.findRouteByName(dto.name);
        if (existing && existing.id !== id) {
          throw new ConflictException(`Route ${dto.name} already exists`);
        }
      }

      const updated = await this.routeTaskRepository.updateRoute(id, dto);
      await this.appStoreService.appendOperationLog('调度管理员', `更新航线 ${updated?.name ?? route.name}`);
      return updated;
    }

    const state = await this.appStoreService.read();
    const route = state.routes.find((item) => item.id === id);
    if (!route) {
      throw new NotFoundException(`Route ${id} not found`);
    }

    const previousName = route.name;
    Object.assign(route, dto);
    if (dto.name && dto.name !== previousName) {
      state.tasks
        .filter((item) => item.route === previousName)
        .forEach((item) => {
          item.route = dto.name!;
        });
    }
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新航线 ${route.name}`);
    return route;
  }

  async removeRoute(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const route = await this.routeTaskRepository.findRouteById(id);
      if (!route) {
        throw new NotFoundException(`Route ${id} not found`);
      }

      const linkedTasks = await this.routeTaskRepository.countTasksByRouteId(id);
      if (linkedTasks > 0) {
        throw new ConflictException(`Route ${route.name} is still assigned to ${linkedTasks} task(s)`);
      }

      const removed = await this.routeTaskRepository.removeRoute(id);
      await this.appStoreService.appendOperationLog('调度管理员', `删除航线 ${removed?.name ?? route.name}`);
      return removed;
    }

    const state = await this.appStoreService.read();
    const index = state.routes.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Route ${id} not found`);
    }

    const route = state.routes[index];
    const linkedTasks = state.tasks.filter((item) => item.route === route.name);
    if (linkedTasks.length > 0) {
      throw new ConflictException(`Route ${route.name} is still assigned to ${linkedTasks.length} task(s)`);
    }

    const [removed] = state.routes.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除航线 ${removed.name}`);
    return removed;
  }
}
