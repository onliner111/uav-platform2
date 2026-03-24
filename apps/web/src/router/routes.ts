import type { RouteRecordRaw } from 'vue-router';
import { PrototypeLayout, ShellLayout } from '../layouts';
import { prototypePages } from '../core/prototype';

const componentLoaders = {
  dashboard: () => import('../modules/dashboard/DashboardPage.vue'),
  flight: () => import('../modules/axure/AxureContentPage.vue'),
  resource: () => import('../modules/axure/AxureContentPage.vue'),
  alarm: () => import('../modules/axure/AxureContentPage.vue'),
  workflow: () => import('../modules/axure/AxureContentPage.vue'),
  algorithm: () => import('../modules/axure/AxureContentPage.vue'),
  admin: () => import('../modules/axure/AxureContentPage.vue'),
} as const;

export const routeRecords: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../modules/auth/LoginPage.vue'),
  },
  {
    path: '/',
    component: ShellLayout,
    redirect: '/dashboard',
    children: prototypePages
      .filter((page) => page.key === 'dashboard-home')
      .map((page) => ({
        path: page.path,
        name: page.key,
        meta: {
          permission: page.permission,
          navLabel: page.label,
          navGroup: page.group,
          pageKey: page.key,
        },
        component: componentLoaders[page.component],
      })),
  },
  {
    path: '/',
    component: PrototypeLayout,
    children: prototypePages
      .filter((page) => page.key !== 'dashboard-home')
      .map((page) => ({
      path: page.path,
      name: page.key,
      meta: {
        permission: page.permission,
        navLabel: page.label,
        navGroup: page.group,
        pageKey: page.key,
      },
        component: componentLoaders[page.component],
      })),
  },
];
