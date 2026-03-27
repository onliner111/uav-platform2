import { Injectable } from '@nestjs/common';
import type { DepartmentSummary, NavigationItem, RoleSummary, SessionPayload, UserSummary } from '@uav/shared';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database.service';

type DepartmentRow = {
  id: string;
  name: string;
  manager_name: string | null;
  user_count: string | number;
};

type RoleRow = {
  id: string;
  name: string;
  scope: string;
  permissions: string | number;
};

type UserSummaryRow = {
  id: string;
  display_name: string;
  role_name: string;
  department_name: string;
  status: 'active' | 'locked';
};

type UserRecordRow = UserSummaryRow & {
  username: string;
  password_hash: string;
  role_id: string;
  department_id: string;
};

type MenuRow = {
  id: string;
  name: string;
  permission_key: string;
  path: string | null;
  sort_order: string | number;
};

type PermissionRow = {
  permission_key: string;
};

type SessionUserRow = {
  id: string;
  username: string;
  display_name: string;
  password_hash: string;
  role_id: string;
  role_name: string;
  department_name: string;
  status: 'active' | 'locked';
};

@Injectable()
export class IdentityRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async listDepartments() {
    const result = await this.databaseService.query<DepartmentRow>(
      `
        SELECT d.id, d.name, d.manager_name, COUNT(u.id)::int AS user_count
        FROM departments d
        LEFT JOIN users u ON u.department_id = d.id
        GROUP BY d.id, d.name, d.manager_name
        ORDER BY d.created_at DESC
      `,
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      manager: row.manager_name ?? '',
      userCount: Number(row.user_count),
    } satisfies DepartmentSummary));
  }

  async createDepartment(dto: { name: string; manager: string }) {
    const id = `dept-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO departments (id, name, manager_name, status, created_at, updated_at)
        VALUES ($1, $2, $3, 'active', NOW(), NOW())
      `,
      [id, dto.name, dto.manager],
    );
    return this.findDepartmentById(id);
  }

  async updateDepartment(id: string, dto: { name?: string; manager?: string }) {
    const existing = await this.findDepartmentById(id);
    await this.databaseService.query(
      `
        UPDATE departments
        SET name = $2,
            manager_name = $3,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.manager ?? existing?.manager ?? ''],
    );
    return this.findDepartmentById(id);
  }

  async removeDepartment(id: string) {
    const department = await this.findDepartmentById(id);
    await this.databaseService.query(`DELETE FROM departments WHERE id = $1`, [id]);
    return department;
  }

  async findDepartmentById(id: string) {
    const result = await this.databaseService.query<DepartmentRow>(
      `
        SELECT d.id, d.name, d.manager_name, COUNT(u.id)::int AS user_count
        FROM departments d
        LEFT JOIN users u ON u.department_id = d.id
        WHERE d.id = $1
        GROUP BY d.id, d.name, d.manager_name
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      manager: row.manager_name ?? '',
      userCount: Number(row.user_count),
    } satisfies DepartmentSummary;
  }

  async findDepartmentByName(name: string) {
    const result = await this.databaseService.query<DepartmentRow>(
      `
        SELECT d.id, d.name, d.manager_name, COUNT(u.id)::int AS user_count
        FROM departments d
        LEFT JOIN users u ON u.department_id = d.id
        WHERE LOWER(d.name) = LOWER($1)
        GROUP BY d.id, d.name, d.manager_name
      `,
      [name],
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      manager: row.manager_name ?? '',
      userCount: Number(row.user_count),
    } satisfies DepartmentSummary;
  }

  async countUsersByDepartmentId(departmentId: string) {
    const result = await this.databaseService.query<{ count: string }>(
      `SELECT COUNT(*)::int AS count FROM users WHERE department_id = $1`,
      [departmentId],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async listRoles() {
    const result = await this.databaseService.query<RoleRow>(
      `SELECT id, name, scope, permissions FROM roles ORDER BY created_at DESC`,
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.name,
      scope: row.scope,
      permissions: Number(row.permissions),
    } satisfies RoleSummary));
  }

  async createRole(dto: { name: string; scope: string; permissions: number }) {
    const id = `role-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO roles (id, name, scope, permissions, description, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NULL, NOW(), NOW())
      `,
      [id, dto.name, dto.scope, dto.permissions],
    );
    return this.findRoleById(id);
  }

  async updateRole(id: string, dto: { name?: string; scope?: string; permissions?: number }) {
    const existing = await this.findRoleById(id);
    await this.databaseService.query(
      `
        UPDATE roles
        SET name = $2,
            scope = $3,
            permissions = $4,
            updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.name ?? existing?.name ?? '', dto.scope ?? existing?.scope ?? '', dto.permissions ?? existing?.permissions ?? 0],
    );
    return this.findRoleById(id);
  }

  async removeRole(id: string) {
    const role = await this.findRoleById(id);
    await this.databaseService.query(`DELETE FROM roles WHERE id = $1`, [id]);
    return role;
  }

  async findRoleById(id: string) {
    const result = await this.databaseService.query<RoleRow>(
      `SELECT id, name, scope, permissions FROM roles WHERE id = $1`,
      [id],
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      scope: row.scope,
      permissions: Number(row.permissions),
    } satisfies RoleSummary;
  }

  async findRoleByName(name: string) {
    const result = await this.databaseService.query<RoleRow>(
      `SELECT id, name, scope, permissions FROM roles WHERE LOWER(name) = LOWER($1)`,
      [name],
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      scope: row.scope,
      permissions: Number(row.permissions),
    } satisfies RoleSummary;
  }

  async countUsersByRoleId(roleId: string) {
    const result = await this.databaseService.query<{ count: string }>(
      `SELECT COUNT(*)::int AS count FROM users WHERE role_id = $1`,
      [roleId],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async listUsers() {
    const result = await this.databaseService.query<UserSummaryRow>(
      `
        SELECT u.id, u.display_name, r.name AS role_name, d.name AS department_name, u.status
        FROM users u
        INNER JOIN roles r ON r.id = u.role_id
        INNER JOIN departments d ON d.id = u.department_id
        ORDER BY u.created_at DESC
      `,
    );

    return result.rows.map((row) => ({
      id: row.id,
      name: row.display_name,
      role: row.role_name,
      department: row.department_name,
      status: row.status,
    } satisfies UserSummary));
  }

  async createUser(dto: { name: string; roleId: string; departmentId: string; status: 'active' | 'locked' }) {
    const id = `user-${randomUUID()}`;
    await this.databaseService.query(
      `
        INSERT INTO users (id, username, display_name, password_hash, department_id, role_id, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      `,
      [id, `${id}@local`, dto.name, 'mock-password-hash', dto.departmentId, dto.roleId, dto.status],
    );
    return this.findUserSummaryById(id);
  }

  async updateUser(
    id: string,
    dto: { name?: string; roleId?: string; departmentId?: string; status?: 'active' | 'locked' },
  ) {
    const existing = await this.findUserById(id);
    await this.databaseService.query(
      `
        UPDATE users
        SET display_name = $2,
            role_id = $3,
            department_id = $4,
            status = $5,
            updated_at = NOW()
        WHERE id = $1
      `,
      [
        id,
        dto.name ?? existing?.display_name ?? '',
        dto.roleId ?? existing?.role_id ?? '',
        dto.departmentId ?? existing?.department_id ?? '',
        dto.status ?? existing?.status ?? 'active',
      ],
    );
    return this.findUserSummaryById(id);
  }

  async removeUser(id: string) {
    const user = await this.findUserSummaryById(id);
    await this.databaseService.query(`DELETE FROM users WHERE id = $1`, [id]);
    return user;
  }

  async findUserByDisplayName(name: string) {
    const result = await this.databaseService.query<UserRecordRow>(
      `
        SELECT
          u.id,
          u.username,
          u.display_name,
          u.password_hash,
          u.role_id,
          u.department_id,
          r.name AS role_name,
          d.name AS department_name,
          u.status
        FROM users u
        INNER JOIN roles r ON r.id = u.role_id
        INNER JOIN departments d ON d.id = u.department_id
        WHERE LOWER(u.display_name) = LOWER($1)
      `,
      [name],
    );
    return result.rows[0] ?? null;
  }

  async findUserById(id: string) {
    const result = await this.databaseService.query<UserRecordRow>(
      `
        SELECT
          u.id,
          u.username,
          u.display_name,
          u.password_hash,
          u.role_id,
          u.department_id,
          r.name AS role_name,
          d.name AS department_name,
          u.status
        FROM users u
        INNER JOIN roles r ON r.id = u.role_id
        INNER JOIN departments d ON d.id = u.department_id
        WHERE u.id = $1
      `,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async findUserSummaryById(id: string) {
    const result = await this.databaseService.query<UserSummaryRow>(
      `
        SELECT u.id, u.display_name, r.name AS role_name, d.name AS department_name, u.status
        FROM users u
        INNER JOIN roles r ON r.id = u.role_id
        INNER JOIN departments d ON d.id = u.department_id
        WHERE u.id = $1
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      name: row.display_name,
      role: row.role_name,
      department: row.department_name,
      status: row.status,
    } satisfies UserSummary;
  }

  async listMenus() {
    const result = await this.databaseService.query<MenuRow>(
      `
        SELECT id, name, permission_key, path, sort_order
        FROM menus
        ORDER BY sort_order ASC, created_at ASC
      `,
    );

    return result.rows.map((row) => ({
      key: row.permission_key.replace(/:view$/, ''),
      label: row.name,
      path: row.path ?? '/dashboard',
    } satisfies NavigationItem));
  }

  async findSessionUserByUsername(username: string) {
    const result = await this.databaseService.query<SessionUserRow>(
      `
        SELECT
          u.id,
          u.username,
          u.display_name,
          u.password_hash,
          u.role_id,
          r.name AS role_name,
          d.name AS department_name,
          u.status
        FROM users u
        INNER JOIN roles r ON r.id = u.role_id
        INNER JOIN departments d ON d.id = u.department_id
        WHERE LOWER(u.username) = LOWER($1)
      `,
      [username],
    );

    return result.rows[0] ?? null;
  }

  async listPermissionKeysByRoleId(roleId: string) {
    const result = await this.databaseService.query<PermissionRow>(
      `
        SELECT m.permission_key
        FROM role_menu_bindings rmb
        INNER JOIN menus m ON m.id = rmb.menu_id
        WHERE rmb.role_id = $1
        ORDER BY m.sort_order ASC, m.created_at ASC
      `,
      [roleId],
    );

    return result.rows.map((row) => row.permission_key);
  }

  async buildSessionByUsername(username: string): Promise<SessionPayload | null> {
    const user = await this.findSessionUserByUsername(username);
    if (!user) {
      return null;
    }

    const permissions = await this.listPermissionKeysByRoleId(user.role_id);
    if (user.role_name === '系统管理员' && !permissions.includes('admin:edit')) {
      permissions.push('admin:edit');
    }

    return {
      token: 'mock-jwt-token',
      profile: {
        id: user.id,
        name: user.display_name,
        role: user.role_name,
        department: user.department_name,
      },
      permissions,
    } satisfies SessionPayload;
  }
}
