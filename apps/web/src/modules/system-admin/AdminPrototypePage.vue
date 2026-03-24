<template>
  <div class="proto-page">
    <header class="proto-page__header">
      <div>
        <span class="proto-page__eyebrow">系统管理</span>
        <h2>{{ pageTitle }}</h2>
        <p>{{ pageDescription }}</p>
      </div>
      <div class="proto-page__metrics">
        <article v-for="item in metrics" :key="item.label" class="proto-metric">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </article>
      </div>
    </header>

    <section class="proto-grid">
      <article class="proto-card">
        <div class="proto-card__header">
          <h3>{{ pageTitle }}</h3>
          <span class="proto-chip">{{ rows.length }} 条</span>
        </div>
        <table class="proto-table">
          <thead>
            <tr>
              <th v-for="column in columns" :key="column">{{ column }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id ?? row.key">
              <td v-for="field in fields" :key="field">{{ row[field] }}</td>
            </tr>
          </tbody>
        </table>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { AuditLogSummary, DepartmentSummary, NavigationItem, RoleSummary, UserSummary } from '@uav/shared';
import {
  fetchConfigs,
  fetchDepartments,
  fetchDictionaries,
  fetchLoginLogs,
  fetchMenus,
  fetchOperationLogs,
  fetchPosts,
  fetchRoles,
  fetchUserGroups,
  fetchUsers,
} from '../../services/api';

const route = useRoute();
const departments = ref<DepartmentSummary[]>([]);
const users = ref<UserSummary[]>([]);
const roles = ref<RoleSummary[]>([]);
const loginLogs = ref<AuditLogSummary[]>([]);
const operationLogs = ref<AuditLogSummary[]>([]);
const posts = ref<Array<{ id: string; name: string; department: string }>>([]);
const groups = ref<Array<{ id: string; name: string; memberCount: number }>>([]);
const dictionaries = ref<Array<{ id: string; name: string; items: number }>>([]);
const menus = ref<NavigationItem[]>([]);
const configs = ref<Array<{ key: string; value: string }>>([]);
const pageKey = computed(() => String(route.meta.pageKey ?? 'admin-departments'));

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    'admin-departments': '组织部门管理',
    'admin-users': '用户管理',
    'admin-roles': '角色管理',
    'admin-posts': '岗位管理',
    'admin-groups': '用户组管理',
    'admin-dictionaries': '字典管理',
    'admin-menus': '菜单管理',
    'admin-configs': '配置管理',
    'admin-login-logs': '登录日志',
    'admin-operation-logs': '操作日志',
  };
  return map[pageKey.value] ?? '系统管理';
});

const pageDescription = computed(() => `${pageTitle.value}已从汇总页拆分为原型对应的独立页面。`);
const metrics = computed(() => [
  { label: '部门', value: `${departments.value.length}` },
  { label: '用户', value: `${users.value.length}` },
  { label: '角色', value: `${roles.value.length}` },
  { label: '日志', value: `${loginLogs.value.length + operationLogs.value.length}` },
]);

const columns = computed(() => {
  switch (pageKey.value) {
    case 'admin-users':
      return ['姓名', '角色', '部门', '状态'];
    case 'admin-roles':
      return ['角色', '范围', '权限数'];
    case 'admin-posts':
      return ['岗位', '所属部门'];
    case 'admin-groups':
      return ['用户组', '成员数'];
    case 'admin-dictionaries':
      return ['字典名称', '条目数'];
    case 'admin-menus':
      return ['菜单名称', '路由'];
    case 'admin-configs':
      return ['配置项', '值'];
    case 'admin-login-logs':
    case 'admin-operation-logs':
      return ['操作人', '动作', '时间'];
    default:
      return ['部门', '负责人', '人数'];
  }
});

const fields = computed<Array<string>>(() => {
  switch (pageKey.value) {
    case 'admin-users':
      return ['name', 'role', 'department', 'status'];
    case 'admin-roles':
      return ['name', 'scope', 'permissions'];
    case 'admin-posts':
      return ['name', 'department'];
    case 'admin-groups':
      return ['name', 'memberCount'];
    case 'admin-dictionaries':
      return ['name', 'items'];
    case 'admin-menus':
      return ['label', 'path'];
    case 'admin-configs':
      return ['key', 'value'];
    case 'admin-login-logs':
    case 'admin-operation-logs':
      return ['operator', 'action', 'time'];
    default:
      return ['name', 'manager', 'userCount'];
  }
});

const rows = computed<Array<Record<string, string | number>>>(() => {
  switch (pageKey.value) {
    case 'admin-users':
      return users.value;
    case 'admin-roles':
      return roles.value;
    case 'admin-posts':
      return posts.value;
    case 'admin-groups':
      return groups.value;
    case 'admin-dictionaries':
      return dictionaries.value;
    case 'admin-menus':
      return menus.value;
    case 'admin-configs':
      return configs.value;
    case 'admin-login-logs':
      return loginLogs.value;
    case 'admin-operation-logs':
      return operationLogs.value;
    default:
      return departments.value;
  }
});

onMounted(async () => {
  const [departmentData, userData, roleData, loginLogData, operationLogData, postData, groupData, dictionaryData, menuData, configData] =
    await Promise.all([
      fetchDepartments(),
      fetchUsers(),
      fetchRoles(),
      fetchLoginLogs(),
      fetchOperationLogs(),
      fetchPosts(),
      fetchUserGroups(),
      fetchDictionaries(),
      fetchMenus(),
      fetchConfigs(),
    ]);

  departments.value = departmentData;
  users.value = userData;
  roles.value = roleData;
  loginLogs.value = loginLogData;
  operationLogs.value = operationLogData;
  posts.value = postData;
  groups.value = groupData;
  dictionaries.value = dictionaryData;
  menus.value = menuData;
  configs.value = configData;
});
</script>
