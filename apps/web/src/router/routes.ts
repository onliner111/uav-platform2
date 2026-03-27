import type { RouteRecordRaw } from 'vue-router';
import { PrototypeLayout, ShellLayout } from '../layouts';
import { prototypePages } from '../core/prototype';

const nativePageLoaders = {
  'dashboard-home': () => import('../modules/dashboard/DashboardPage.vue'),
  'flight-tasks': () => import('../modules/flight-task/FlightTasksPage.vue'),
  'flight-routes': () => import('../modules/flight-task/FlightRoutesPage.vue'),
  'flight-route-point': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-route-area': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-route-loop': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-dispatch': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-console': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-records': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-record-detail': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-alert-detail': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-alert-verify': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-media-images': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'flight-media-videos': () => import('../modules/flight-task/FlightPrototypePage.vue'),
  'alarm-center': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'alarm-verify': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'alarm-view': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'work-order-center': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'work-order-all': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'work-order-pending': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'work-order-detail': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'work-order-completed': () => import('../modules/alarm-center/AlarmPrototypePage.vue'),
  'resource-overview': () => import('../modules/resource-center/ResourcePrototypePage.vue'),
  'resource-drones': () => import('../modules/resource-center/ResourcePrototypePage.vue'),
  'resource-airports': () => import('../modules/resource-center/ResourcePrototypePage.vue'),
  'resource-payloads': () => import('../modules/resource-center/ResourcePrototypePage.vue'),
  'resource-pilots': () => import('../modules/resource-center/ResourcePrototypePage.vue'),
  'algorithm-repository': () => import('../modules/algorithm-center/AlgorithmPrototypePage.vue'),
  'algorithm-detail': () => import('../modules/algorithm-center/AlgorithmPrototypePage.vue'),
  'algorithm-application': () => import('../modules/algorithm-center/AlgorithmPrototypePage.vue'),
  'workflow-rules': () => import('../modules/workflow/WorkflowPrototypePage.vue'),
  'workflow-timeouts': () => import('../modules/workflow/WorkflowPrototypePage.vue'),
  'workflow-processes': () => import('../modules/workflow/WorkflowPrototypePage.vue'),
  'workflow-process-new': () => import('../modules/workflow/WorkflowPrototypePage.vue'),
  'workflow-event-levels': () => import('../modules/workflow/WorkflowPrototypePage.vue'),
  'admin-departments': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-users': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-roles': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-posts': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-groups': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-dictionaries': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-menus': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-configs': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-login-logs': () => import('../modules/system-admin/AdminPrototypePage.vue'),
  'admin-operation-logs': () => import('../modules/system-admin/AdminPrototypePage.vue'),
} as const;

const prototypePageLoader = () => import('../modules/axure/AxureContentPage.vue');
const nativePageKeys = new Set(Object.keys(nativePageLoaders));

function createRouteRecord(page: (typeof prototypePages)[number]): RouteRecordRaw {
  return {
    path: page.path,
    name: page.key,
    meta: {
      permission: page.permission,
      navLabel: page.label,
      navGroup: page.group,
      pageKey: page.key,
    },
    component: nativePageLoaders[page.key as keyof typeof nativePageLoaders] ?? prototypePageLoader,
  };
}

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
      .filter((page) => nativePageKeys.has(page.key))
      .map(createRouteRecord),
  },
  {
    path: '/',
    component: PrototypeLayout,
    children: prototypePages
      .filter((page) => !nativePageKeys.has(page.key))
      .map(createRouteRecord),
  },
];
