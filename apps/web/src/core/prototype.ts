export type PrototypePage = {
  key: string;
  label: string;
  path: string;
  permission: string;
  group: string;
  component: 'dashboard' | 'flight' | 'resource' | 'alarm' | 'workflow' | 'algorithm' | 'admin';
};

export type PrototypeGroup = {
  key: string;
  label: string;
  pages: PrototypePage[];
};

export type PrototypeViewportSize = {
  width: number;
  height: number;
};

export const prototypeNavGroups: PrototypeGroup[] = [
  {
    key: 'dashboard',
    label: '首页',
    pages: [
      {
        key: 'dashboard-home',
        label: '首页',
        path: '/dashboard',
        permission: 'dashboard:view',
        group: '首页',
        component: 'dashboard',
      },
    ],
  },
  {
    key: 'flight',
    label: '飞行任务',
    pages: [
      { key: 'flight-tasks', label: '任务管理', path: '/flight/tasks', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-routes', label: '航线管理', path: '/flight/routes', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-route-point', label: '新增航线-点状', path: '/flight/routes/point', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-route-area', label: '新增航线-面状', path: '/flight/routes/area', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-route-loop', label: '新增航线-环状', path: '/flight/routes/loop', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-dispatch', label: '一键调飞', path: '/flight/dispatch', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-console', label: '飞行控制台', path: '/flight/console', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-records', label: '飞行记录', path: '/flight/records', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-record-detail', label: '查看-飞行记录', path: '/flight/records/detail', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-alert-detail', label: '查看-异常告警', path: '/flight/alerts/detail', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-alert-verify', label: '告警核实', path: '/flight/alerts/verify', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-media-images', label: '查看-媒体库-图片', path: '/flight/media/images', permission: 'flight:view', group: '飞行任务', component: 'flight' },
      { key: 'flight-media-videos', label: '查看-媒体库-视频', path: '/flight/media/videos', permission: 'flight:view', group: '飞行任务', component: 'flight' },
    ],
  },
  {
    key: 'resource',
    label: '资源中心',
    pages: [
      { key: 'resource-overview', label: '资源中心', path: '/resources', permission: 'resource:view', group: '资源中心', component: 'resource' },
      { key: 'resource-drones', label: '无人机管理', path: '/resources/drones', permission: 'resource:view', group: '资源中心', component: 'resource' },
      { key: 'resource-airports', label: '机场管理', path: '/resources/airports', permission: 'resource:view', group: '资源中心', component: 'resource' },
      { key: 'resource-payloads', label: '负载管理', path: '/resources/payloads', permission: 'resource:view', group: '资源中心', component: 'resource' },
      { key: 'resource-pilots', label: '飞手管理', path: '/resources/pilots', permission: 'resource:view', group: '资源中心', component: 'resource' },
    ],
  },
  {
    key: 'alarm',
    label: '告警处置',
    pages: [
      { key: 'alarm-center', label: '告警中心', path: '/alarms', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
      { key: 'alarm-verify', label: '告警核实', path: '/alarms/verify', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
      { key: 'alarm-view', label: '告警查看', path: '/alarms/view', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
      { key: 'work-order-center', label: '工单中心', path: '/work-orders', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
      { key: 'work-order-all', label: '全部工单', path: '/work-orders/all', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
      { key: 'work-order-pending', label: '待我办理', path: '/work-orders/pending', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
      { key: 'work-order-detail', label: '查看详情', path: '/work-orders/detail', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
      { key: 'work-order-completed', label: '我已办理', path: '/work-orders/completed', permission: 'alarm:view', group: '告警处置', component: 'alarm' },
    ],
  },
  {
    key: 'algorithm',
    label: '算法中心',
    pages: [
      { key: 'algorithm-repository', label: '算法仓库', path: '/algorithm/repository', permission: 'algorithm:view', group: '算法中心', component: 'algorithm' },
      { key: 'algorithm-detail', label: '算法详情', path: '/algorithm/detail', permission: 'algorithm:view', group: '算法中心', component: 'algorithm' },
      { key: 'algorithm-application', label: '算法应用', path: '/algorithm/application', permission: 'algorithm:view', group: '算法中心', component: 'algorithm' },
    ],
  },
  {
    key: 'workflow',
    label: '工单设置',
    pages: [
      { key: 'workflow-rules', label: '工单规则', path: '/workflow/rules', permission: 'workflow:view', group: '工单设置', component: 'workflow' },
      { key: 'workflow-timeouts', label: '超时设置', path: '/workflow/timeouts', permission: 'workflow:view', group: '工单设置', component: 'workflow' },
      { key: 'workflow-processes', label: '流程设置', path: '/workflow/processes', permission: 'workflow:view', group: '工单设置', component: 'workflow' },
      { key: 'workflow-process-new', label: '新增流程', path: '/workflow/processes/new', permission: 'workflow:view', group: '工单设置', component: 'workflow' },
      { key: 'workflow-event-levels', label: '事件等级说明', path: '/workflow/event-levels', permission: 'workflow:view', group: '工单设置', component: 'workflow' },
    ],
  },
  {
    key: 'admin',
    label: '系统管理',
    pages: [
      { key: 'admin-departments', label: '组织部门管理', path: '/admin/departments', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-users', label: '用户管理', path: '/admin/users', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-roles', label: '角色管理', path: '/admin/roles', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-posts', label: '岗位管理', path: '/admin/posts', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-groups', label: '用户组管理', path: '/admin/groups', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-dictionaries', label: '字典管理', path: '/admin/dictionaries', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-menus', label: '菜单管理', path: '/admin/menus', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-configs', label: '配置管理', path: '/admin/configs', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-login-logs', label: '登录日志', path: '/admin/login-logs', permission: 'admin:view', group: '系统管理', component: 'admin' },
      { key: 'admin-operation-logs', label: '操作日志', path: '/admin/operation-logs', permission: 'admin:view', group: '系统管理', component: 'admin' },
    ],
  },
];

export const prototypePages = prototypeNavGroups.flatMap((group) => group.pages);

export const axurePageFileByKey: Record<string, string> = {
  'dashboard-home': '首页.html',
  'flight-tasks': '任务管理.html',
  'flight-routes': '航线管理.html',
  'flight-route-point': '新增航线-点状.html',
  'flight-route-area': '新增航线-面状.html',
  'flight-route-loop': '新增航线-环状.html',
  'flight-dispatch': '一键调飞.html',
  'flight-console': '飞行控制台.html',
  'flight-records': '飞行记录.html',
  'flight-record-detail': '查看-飞行记录.html',
  'flight-alert-detail': '查看-异常告警.html',
  'flight-alert-verify': '告警核实.html',
  'flight-media-images': '查看-媒体库-图片.html',
  'flight-media-videos': '查看-媒体库-视频.html',
  'resource-overview': '资源中心.html',
  'resource-drones': '无人机管理.html',
  'resource-airports': '机场管理.html',
  'resource-payloads': '负载管理.html',
  'resource-pilots': '飞手管理.html',
  'alarm-center': '告警中心.html',
  'alarm-verify': '告警核实_1.html',
  'alarm-view': '告警查看.html',
  'work-order-center': '工单中心.html',
  'work-order-all': '全部工单.html',
  'work-order-pending': '待我办理.html',
  'work-order-detail': '查看详情.html',
  'work-order-completed': '我已办理.html',
  'algorithm-repository': '算法仓库.html',
  'algorithm-detail': '算法详情.html',
  'algorithm-application': '算法应用.html',
  'workflow-rules': '工单规则.html',
  'workflow-timeouts': '超时设置.html',
  'workflow-processes': '流程设置.html',
  'workflow-process-new': '新增流程.html',
  'workflow-event-levels': '事件等级说明.html',
  'admin-departments': '组织部门管理.html',
  'admin-users': '用户管理.html',
  'admin-roles': '角色管理.html',
  'admin-posts': '岗位管理.html',
  'admin-groups': '用户组管理.html',
  'admin-dictionaries': '字典管理.html',
  'admin-menus': '菜单管理.html',
  'admin-configs': '配置管理.html',
  'admin-login-logs': '登录日志.html',
  'admin-operation-logs': '操作日志.html',
};

export const prototypeViewportSizes = {
  login: { width: 1220, height: 700 },
  darkShell: { width: 1920, height: 1080 },
  lightShell: { width: 1440, height: 900 },
} as const satisfies Record<string, PrototypeViewportSize>;

export const prototypeScaleViewport = {
  width: 1920,
  height: 1080,
} as const satisfies PrototypeViewportSize;

export function getPrototypeScale(
  viewportWidth: number,
  viewportHeight: number,
  size: PrototypeViewportSize = prototypeScaleViewport,
  padding = 32,
) {
  const availableWidth = Math.max(viewportWidth - padding * 2, 320);
  const availableHeight = Math.max(viewportHeight - padding * 2, 320);
  const scale = Math.min(availableWidth / size.width, availableHeight / size.height, 1);
  const safeScale = Math.min(scale * 0.992, 1);
  return Number.isFinite(safeScale) && safeScale > 0 ? safeScale : 1;
}
