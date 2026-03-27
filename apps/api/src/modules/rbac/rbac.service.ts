import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { NavigationItem, RoleSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { IdentityRepository } from '../../database/repositories/identity.repository';
import type { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';

@Injectable()
export class RbacService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly identityRepository: IdentityRepository,
  ) {}

  private readonly menus: NavigationItem[] = [
    { key: 'dashboard', label: '首页总览', path: '/dashboard' },
    { key: 'resource', label: '资源中心', path: '/resource-center' },
    { key: 'flight', label: '飞行任务', path: '/flight-task' },
    { key: 'alarm', label: '告警处置', path: '/alarm-center' },
    { key: 'workflow', label: '流程规则', path: '/workflow' },
    { key: 'algorithm', label: '算法中心', path: '/algorithm-center' },
    { key: 'admin', label: '系统管理', path: '/system-admin' },
  ];

  async getMenus() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.identityRepository.listMenus();
    }
    return this.menus;
  }

  private ensureRoleNameAvailable(name: string, existingId?: string, roles: RoleSummary[] = []) {
    const normalized = name.trim().toLowerCase();
    if (roles.some((item) => item.id !== existingId && item.name.trim().toLowerCase() === normalized)) {
      throw new ConflictException(`Role ${name} already exists`);
    }
  }

  async getRoles() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.identityRepository.listRoles();
    }
    return (await this.appStoreService.read()).roles;
  }

  async createRole(dto: CreateRoleDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existing = await this.identityRepository.findRoleByName(dto.name);
      this.ensureRoleNameAvailable(dto.name, undefined, existing ? [existing] : []);
      return this.identityRepository.createRole(dto);
    }

    const state = await this.appStoreService.read();
    this.ensureRoleNameAvailable(dto.name, undefined, state.roles);
    const role: RoleSummary = {
      id: `role-${Date.now()}`,
      ...dto,
    };
    state.roles.unshift(role);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建角色 ${role.name}`);
    return role;
  }

  async updateRole(id: string, dto: UpdateRoleDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const role = await this.identityRepository.findRoleById(id);
      if (!role) {
        throw new NotFoundException(`Role ${id} not found`);
      }

      if (dto.name && dto.name !== role.name) {
        const existing = await this.identityRepository.findRoleByName(dto.name);
        this.ensureRoleNameAvailable(dto.name, id, existing ? [existing] : []);
      }

      return this.identityRepository.updateRole(id, dto);
    }

    const state = await this.appStoreService.read();
    const role = state.roles.find((item) => item.id === id);
    if (!role) {
      throw new NotFoundException(`Role ${id} not found`);
    }

    if (dto.name && dto.name !== role.name) {
      this.ensureRoleNameAvailable(dto.name, id, state.roles);
    }

    const previousName = role.name;
    Object.assign(role, dto);
    if (dto.name && dto.name !== previousName) {
      state.users
        .filter((item) => item.role === previousName)
        .forEach((item) => {
          item.role = dto.name!;
        });
    }
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新角色 ${role.name}`);
    return role;
  }

  async removeRole(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const role = await this.identityRepository.findRoleById(id);
      if (!role) {
        throw new NotFoundException(`Role ${id} not found`);
      }

      const linkedUsers = await this.identityRepository.countUsersByRoleId(id);
      if (linkedUsers > 0) {
        throw new ConflictException(`Role ${role.name} is still assigned to ${linkedUsers} user(s)`);
      }

      return this.identityRepository.removeRole(id);
    }

    const state = await this.appStoreService.read();
    const index = state.roles.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Role ${id} not found`);
    }

    const removed = state.roles[index];
    const linkedUsers = state.users.filter((item) => item.role === removed.name);
    if (linkedUsers.length > 0) {
      throw new ConflictException(`Role ${removed.name} is still assigned to ${linkedUsers.length} user(s)`);
    }

    state.roles.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除角色 ${removed.name}`);
    return removed;
  }
}
