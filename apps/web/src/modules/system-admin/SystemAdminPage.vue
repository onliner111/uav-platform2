<template>
  <div class="page-grid admin-page">
    <DomainPanel
      title="系统管理"
      description="Stage 7 已进入真实操作阶段，支持部门、角色、用户的新增、编辑、删除与日志回看。"
      status="Stage 7 Hardening"
      :items="summaryItems"
    />

    <p v-if="feedback" class="crud-feedback">{{ feedback }}</p>

    <section class="admin-grid admin-grid--wide">
      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>组织部门</h3>
          <button type="button" class="admin-action" @click="resetDepartmentForm">新建部门</button>
        </div>

        <form class="crud-form" @submit.prevent="submitDepartment">
          <input v-model="departmentForm.name" placeholder="部门名称" />
          <input v-model="departmentForm.manager" placeholder="负责人" />
          <input v-model.number="departmentForm.userCount" type="number" min="0" placeholder="人数" />
          <button type="submit" class="admin-submit">
            {{ editingDepartmentId ? '保存部门' : '新增部门' }}
          </button>
        </form>

        <table>
          <thead>
            <tr>
              <th>部门</th>
              <th>负责人</th>
              <th>人数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="department in departments" :key="department.id">
              <td>{{ department.name }}</td>
              <td>{{ department.manager }}</td>
              <td>{{ department.userCount }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditDepartment(department)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeDepartmentRow(department.id)">
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>角色权限</h3>
          <button type="button" class="admin-action" @click="resetRoleForm">新建角色</button>
        </div>

        <form class="crud-form" @submit.prevent="submitRole">
          <input v-model="roleForm.name" placeholder="角色名称" />
          <input v-model="roleForm.scope" placeholder="权限范围" />
          <input v-model.number="roleForm.permissions" type="number" min="0" placeholder="权限数" />
          <button type="submit" class="admin-submit">
            {{ editingRoleId ? '保存角色' : '新增角色' }}
          </button>
        </form>

        <table>
          <thead>
            <tr>
              <th>角色</th>
              <th>范围</th>
              <th>权限数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="role in roles" :key="role.id">
              <td>{{ role.name }}</td>
              <td>{{ role.scope }}</td>
              <td>{{ role.permissions }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditRole(role)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeRoleRow(role.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>用户账号</h3>
          <button type="button" class="admin-action" @click="resetUserForm">新建用户</button>
        </div>

        <form class="crud-form crud-form--quad" @submit.prevent="submitUser">
          <input v-model="userForm.name" placeholder="姓名" />
          <input v-model="userForm.role" placeholder="角色" />
          <input v-model="userForm.department" placeholder="部门" />
          <select v-model="userForm.status">
            <option value="active">active</option>
            <option value="locked">locked</option>
          </select>
          <button type="submit" class="admin-submit admin-submit--full">
            {{ editingUserId ? '保存用户' : '新增用户' }}
          </button>
        </form>

        <table>
          <thead>
            <tr>
              <th>姓名</th>
              <th>角色</th>
              <th>部门</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td>{{ user.name }}</td>
              <td>{{ user.role }}</td>
              <td>{{ user.department }}</td>
              <td>{{ user.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditUser(user)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeUserRow(user.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card">
        <h3>日志与配置</h3>
        <ul class="admin-list">
          <li v-for="log in loginLogs" :key="log.id">
            登录日志: {{ log.operator }} - {{ log.action }} - {{ log.time }}
          </li>
          <li v-for="log in operationLogs" :key="log.id">
            操作日志: {{ log.operator }} - {{ log.action }} - {{ log.time }}
          </li>
          <li v-for="config in configs" :key="config.key">
            配置项: {{ config.key }} = {{ config.value }}
          </li>
        </ul>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import type { AuditLogSummary, DepartmentSummary, RoleSummary, UserSummary } from '@uav/shared';
import DomainPanel from '../../components/DomainPanel.vue';
import {
  createDepartment,
  createRole,
  createUser,
  deleteDepartment,
  deleteRole,
  deleteUser,
  fetchConfigs,
  fetchDepartments,
  fetchLoginLogs,
  fetchOperationLogs,
  fetchRoles,
  fetchUsers,
  updateDepartment,
  updateRole,
  updateUser,
} from '../../services/api';

const departments = ref<DepartmentSummary[]>([]);
const roles = ref<RoleSummary[]>([]);
const users = ref<UserSummary[]>([]);
const loginLogs = ref<AuditLogSummary[]>([]);
const operationLogs = ref<AuditLogSummary[]>([]);
const configs = ref<Array<{ key: string; value: string }>>([]);
const feedback = ref('');

const editingDepartmentId = ref<string | null>(null);
const editingRoleId = ref<string | null>(null);
const editingUserId = ref<string | null>(null);

const departmentForm = reactive<Omit<DepartmentSummary, 'id'>>({
  name: '',
  manager: '',
  userCount: 0,
});

const roleForm = reactive<Omit<RoleSummary, 'id'>>({
  name: '',
  scope: '',
  permissions: 0,
});

const userForm = reactive<Omit<UserSummary, 'id'>>({
  name: '',
  role: '',
  department: '',
  status: 'active',
});

const summaryItems = computed(() => [
  { label: '组织部门', value: `${departments.value.length} 个`, hint: '支持新增、编辑、删除' },
  { label: '角色模板', value: `${roles.value.length} 个`, hint: '权限模板可直接维护' },
  { label: '用户账号', value: `${users.value.length} 个`, hint: '用户状态与归属可直接调整' },
]);

async function loadAdminData() {
  const [departmentsData, rolesData, usersData, loginLogsData, operationLogsData, configsData] = await Promise.all([
    fetchDepartments(),
    fetchRoles(),
    fetchUsers(),
    fetchLoginLogs(),
    fetchOperationLogs(),
    fetchConfigs(),
  ]);

  departments.value = departmentsData;
  roles.value = rolesData;
  users.value = usersData;
  loginLogs.value = loginLogsData;
  operationLogs.value = operationLogsData;
  configs.value = configsData;
}

function resetDepartmentForm() {
  editingDepartmentId.value = null;
  departmentForm.name = '';
  departmentForm.manager = '';
  departmentForm.userCount = 0;
}

function resetRoleForm() {
  editingRoleId.value = null;
  roleForm.name = '';
  roleForm.scope = '';
  roleForm.permissions = 0;
}

function resetUserForm() {
  editingUserId.value = null;
  userForm.name = '';
  userForm.role = '';
  userForm.department = '';
  userForm.status = 'active';
}

function startEditDepartment(item: DepartmentSummary) {
  editingDepartmentId.value = item.id;
  Object.assign(departmentForm, { name: item.name, manager: item.manager, userCount: item.userCount });
}

function startEditRole(item: RoleSummary) {
  editingRoleId.value = item.id;
  Object.assign(roleForm, { name: item.name, scope: item.scope, permissions: item.permissions });
}

function startEditUser(item: UserSummary) {
  editingUserId.value = item.id;
  Object.assign(userForm, {
    name: item.name,
    role: item.role,
    department: item.department,
    status: item.status,
  });
}

async function submitDepartment() {
  if (editingDepartmentId.value) {
    await updateDepartment(editingDepartmentId.value, { ...departmentForm });
    feedback.value = '部门信息已更新。';
  } else {
    await createDepartment({ ...departmentForm });
    feedback.value = '部门已创建。';
  }
  resetDepartmentForm();
  await loadAdminData();
}

async function submitRole() {
  if (editingRoleId.value) {
    await updateRole(editingRoleId.value, { ...roleForm });
    feedback.value = '角色信息已更新。';
  } else {
    await createRole({ ...roleForm });
    feedback.value = '角色已创建。';
  }
  resetRoleForm();
  await loadAdminData();
}

async function submitUser() {
  if (editingUserId.value) {
    await updateUser(editingUserId.value, { ...userForm });
    feedback.value = '用户信息已更新。';
  } else {
    await createUser({ ...userForm });
    feedback.value = '用户已创建。';
  }
  resetUserForm();
  await loadAdminData();
}

async function removeDepartmentRow(id: string) {
  if (!window.confirm('确认删除该部门吗？')) {
    return;
  }
  await deleteDepartment(id);
  feedback.value = '部门已删除。';
  await loadAdminData();
}

async function removeRoleRow(id: string) {
  if (!window.confirm('确认删除该角色吗？')) {
    return;
  }
  await deleteRole(id);
  feedback.value = '角色已删除。';
  await loadAdminData();
}

async function removeUserRow(id: string) {
  if (!window.confirm('确认删除该用户吗？')) {
    return;
  }
  await deleteUser(id);
  feedback.value = '用户已删除。';
  await loadAdminData();
}

onMounted(async () => {
  await loadAdminData();
});
</script>

<style scoped>
.admin-grid--wide {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.admin-card--form {
  display: grid;
  gap: 18px;
}

.admin-card__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.crud-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) 120px;
  gap: 12px;
}

.crud-form--quad {
  grid-template-columns: repeat(4, minmax(0, 1fr)) 120px;
}

.crud-form input,
.crud-form select {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #dbe4f2;
  border-radius: 12px;
  background: #f9fbff;
}

.admin-action,
.admin-submit,
.admin-link {
  border: 0;
  background: transparent;
  cursor: pointer;
}

.admin-action,
.admin-submit {
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2561ef, #49b2ff);
  color: #fff;
}

.admin-submit--full {
  grid-column: span 1;
}

.admin-actions-cell {
  white-space: nowrap;
}

.admin-link {
  color: #2561ef;
}

.admin-link--danger {
  color: #d33d58;
  margin-left: 8px;
}

.crud-feedback {
  margin: 0;
  padding: 14px 16px;
  border-radius: 16px;
  background: #edf4ff;
  color: #2a58d4;
}

@media (max-width: 1280px) {
  .admin-grid--wide {
    grid-template-columns: 1fr;
  }

  .crud-form,
  .crud-form--quad {
    grid-template-columns: 1fr;
  }
}
</style>
