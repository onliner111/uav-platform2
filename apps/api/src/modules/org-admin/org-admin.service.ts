import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { DepartmentSummary, UserSummary } from '@uav/shared';
import { AppStoreService } from '../../common/persistence/app-store.service';
import { DatabaseService } from '../../database/database.service';
import { IdentityRepository } from '../../database/repositories/identity.repository';
import type { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import type { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class OrgAdminService {
  constructor(
    private readonly appStoreService: AppStoreService,
    private readonly databaseService: DatabaseService,
    private readonly identityRepository: IdentityRepository,
  ) {}

  private ensureDepartmentNameAvailable(
    name: string,
    existingId?: string,
    existingDepartments: Array<{ id: string; name: string }> = [],
  ) {
    const normalized = name.trim().toLowerCase();
    if (existingDepartments.some((item) => item.id !== existingId && item.name.trim().toLowerCase() === normalized)) {
      throw new ConflictException(`Department ${name} already exists`);
    }
  }

  private ensureUserNameAvailable(name: string, existingId?: string, existingUsers: Array<{ id: string; name: string }> = []) {
    const normalized = name.trim().toLowerCase();
    if (
      existingUsers.some((item) => item.id !== existingId && item.name.trim().toLowerCase() === normalized)
    ) {
      throw new ConflictException(`User ${name} already exists`);
    }
  }

  async getDepartments() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.identityRepository.listDepartments();
    }
    return (await this.appStoreService.read()).departments;
  }

  async createDepartment(dto: CreateDepartmentDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existingDepartment = await this.identityRepository.findDepartmentByName(dto.name);
      this.ensureDepartmentNameAvailable(dto.name, undefined, existingDepartment ? [existingDepartment] : []);
      return this.identityRepository.createDepartment(dto);
    }

    const state = await this.appStoreService.read();
    this.ensureDepartmentNameAvailable(
      dto.name,
      undefined,
      state.departments,
    );
    const department: DepartmentSummary = {
      id: `dept-${Date.now()}`,
      ...dto,
    };
    state.departments.unshift(department);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建部门 ${department.name}`);
    return department;
  }

  async updateDepartment(id: string, dto: UpdateDepartmentDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const department = await this.identityRepository.findDepartmentById(id);
      if (!department) {
        throw new NotFoundException(`Department ${id} not found`);
      }

      if (dto.name && dto.name !== department.name) {
        const existing = await this.identityRepository.findDepartmentByName(dto.name);
        this.ensureDepartmentNameAvailable(dto.name, id, existing ? [existing] : []);
      }

      return this.identityRepository.updateDepartment(id, dto);
    }

    const state = await this.appStoreService.read();
    const department = state.departments.find((item) => item.id === id);
    if (!department) {
      throw new NotFoundException(`Department ${id} not found`);
    }

    const previousName = department.name;
    if (dto.name && dto.name !== department.name) {
      this.ensureDepartmentNameAvailable(
        dto.name,
        id,
        state.departments,
      );
    }

    Object.assign(department, dto);
    if (dto.name && dto.name !== previousName) {
      state.users
        .filter((user) => user.department === previousName)
        .forEach((user) => {
          user.department = dto.name!;
        });
    }
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新部门 ${department.name}`);
    return department;
  }

  async removeDepartment(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const department = await this.identityRepository.findDepartmentById(id);
      if (!department) {
        throw new NotFoundException(`Department ${id} not found`);
      }

      const linkedUsers = await this.identityRepository.countUsersByDepartmentId(id);
      if (linkedUsers > 0) {
        throw new ConflictException(`Department ${department.name} still has ${linkedUsers} user(s) assigned`);
      }

      return this.identityRepository.removeDepartment(id);
    }

    const state = await this.appStoreService.read();
    const index = state.departments.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`Department ${id} not found`);
    }

    const removed = state.departments[index];
    const linkedUsers = state.users.filter((user) => user.department === removed.name);
    if (linkedUsers.length > 0) {
      throw new ConflictException(`Department ${removed.name} still has ${linkedUsers.length} user(s) assigned`);
    }

    state.departments.splice(index, 1);
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除部门 ${removed.name}`);
    return removed;
  }

  async getUsers() {
    if (this.databaseService.isPostgresEnabled()) {
      return this.identityRepository.listUsers();
    }
    return (await this.appStoreService.read()).users;
  }

  async createUser(dto: CreateUserDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const existingUser = await this.identityRepository.findUserByDisplayName(dto.name);
      this.ensureUserNameAvailable(dto.name, undefined, existingUser ? [{ id: existingUser.id, name: existingUser.display_name }] : []);

      const role = await this.identityRepository.findRoleByName(dto.role);
      if (!role) {
        throw new ConflictException(`Role ${dto.role} does not exist`);
      }

      const department = await this.identityRepository.findDepartmentByName(dto.department);
      if (!department) {
        throw new ConflictException(`Department ${dto.department} does not exist`);
      }

      return this.identityRepository.createUser({
        name: dto.name,
        roleId: role.id,
        departmentId: department.id,
        status: dto.status,
      });
    }

    const state = await this.appStoreService.read();
    this.ensureUserNameAvailable(dto.name, undefined, state.users);
    const role = state.roles.find((item) => item.name === dto.role);
    if (!role) {
      throw new ConflictException(`Role ${dto.role} does not exist`);
    }

    const department = state.departments.find((item) => item.name === dto.department);
    if (!department) {
      throw new ConflictException(`Department ${dto.department} does not exist`);
    }

    const user: UserSummary = {
      id: `user-${Date.now()}`,
      ...dto,
    };
    state.users.unshift(user);
    department.userCount += 1;
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `创建用户 ${user.name}`);
    return user;
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    if (this.databaseService.isPostgresEnabled()) {
      const user = await this.identityRepository.findUserById(id);
      if (!user) {
        throw new NotFoundException(`User ${id} not found`);
      }

      if (dto.name && dto.name !== user.display_name) {
        const existing = await this.identityRepository.findUserByDisplayName(dto.name);
        this.ensureUserNameAvailable(
          dto.name,
          id,
          existing ? [{ id: existing.id, name: existing.display_name }] : [],
        );
      }

      let roleId = user.role_id;
      if (dto.role) {
        const role = await this.identityRepository.findRoleByName(dto.role);
        if (!role) {
          throw new ConflictException(`Role ${dto.role} does not exist`);
        }
        roleId = role.id;
      }

      let departmentId = user.department_id;
      if (dto.department) {
        const department = await this.identityRepository.findDepartmentByName(dto.department);
        if (!department) {
          throw new ConflictException(`Department ${dto.department} does not exist`);
        }
        departmentId = department.id;
      }

      return this.identityRepository.updateUser(id, {
        name: dto.name,
        roleId,
        departmentId,
        status: dto.status,
      });
    }

    const state = await this.appStoreService.read();
    const user = state.users.find((item) => item.id === id);
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    if (dto.name && dto.name !== user.name) {
      this.ensureUserNameAvailable(dto.name, id, state.users);
    }

    if (dto.role && !state.roles.some((item) => item.name === dto.role)) {
      throw new ConflictException(`Role ${dto.role} does not exist`);
    }

    if (dto.department && !state.departments.some((item) => item.name === dto.department)) {
      throw new ConflictException(`Department ${dto.department} does not exist`);
    }

    const previousDepartment = user.department;
    Object.assign(user, dto);
    if (dto.department && dto.department !== previousDepartment) {
      state.departments
        .filter((item) => item.name === previousDepartment)
        .forEach((item) => {
          item.userCount = Math.max(0, item.userCount - 1);
        });
      state.departments
        .filter((item) => item.name === dto.department)
        .forEach((item) => {
          item.userCount += 1;
        });
    }
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `更新用户 ${user.name}`);
    return user;
  }

  async removeUser(id: string) {
    if (this.databaseService.isPostgresEnabled()) {
      const user = await this.identityRepository.findUserById(id);
      if (!user) {
        throw new NotFoundException(`User ${id} not found`);
      }

      return this.identityRepository.removeUser(id);
    }

    const state = await this.appStoreService.read();
    const index = state.users.findIndex((item) => item.id === id);
    if (index < 0) {
      throw new NotFoundException(`User ${id} not found`);
    }

    const [removed] = state.users.splice(index, 1);
    state.departments
      .filter((item) => item.name === removed.department)
      .forEach((item) => {
        item.userCount = Math.max(0, item.userCount - 1);
      });
    await this.appStoreService.write(state);
    await this.appStoreService.appendOperationLog('调度管理员', `删除用户 ${removed.name}`);
    return removed;
  }

  getPosts() {
    return [
      { id: 'post-director', name: '运控主任', department: '运控中心' },
      { id: 'post-controller', name: '调度员', department: '运控中心' },
      { id: 'post-auditor', name: '审计员', department: '安全监察' },
    ];
  }

  getUserGroups() {
    return [
      { id: 'group-command', name: '飞行调度组', memberCount: 8 },
      { id: 'group-safety', name: '安全复核组', memberCount: 4 },
    ];
  }

  getDictionaries() {
    return [
      { id: 'dict-alarm', name: '事件等级', items: 3 },
      { id: 'dict-payload', name: '负载类型', items: 5 },
      { id: 'dict-status', name: '任务状态', items: 8 },
    ];
  }

  getConfigs() {
    return [
      { key: 'auth.passwordPolicy', value: 'strong' },
      { key: 'alarm.timeoutMinutes', value: '15' },
      { key: 'system.auditRetentionDays', value: '180' },
    ];
  }
}
