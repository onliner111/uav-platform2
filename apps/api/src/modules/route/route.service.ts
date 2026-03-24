import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { RouteSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import type { CreateRouteDto, UpdateRouteDto } from './dto/route.dto';

@Injectable()
export class RouteService {
  constructor(private readonly appStoreService: AppStoreService) {}

  async getRoutes() {
    return (await this.appStoreService.read()).routes;
  }

  async createRoute(dto: CreateRouteDto) {
    const state = await this.appStoreService.read();
    const route: RouteSummary = { id: `route-${Date.now()}`, ...dto };
    state.routes.unshift(route);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建航线 ${route.name}`);
    return route;
  }

  async updateRoute(id: string, dto: UpdateRouteDto) {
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
