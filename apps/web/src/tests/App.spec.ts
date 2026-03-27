import { cleanup, render, screen } from '@testing-library/vue';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../App.vue';
import { routeRecords } from '../router/routes';

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

test('renders native dashboard shell page', async () => {
  sessionStorage.setItem(
    'uav-platform-session',
    JSON.stringify({
      token: 'mock-jwt-token',
      profile: {
        id: 'uav-admin',
        name: '调度管理员',
        role: '系统管理员',
        department: '运控中心',
      },
      permissions: ['dashboard:view'],
    }),
  );

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/resources/drones')) {
        return new Response(JSON.stringify([{ id: 'drone-01' }]), { status: 200 });
      }
      if (url.includes('/routes')) {
        return new Response(JSON.stringify([{ id: 'route-01' }]), { status: 200 });
      }
      if (url.includes('/flight-tasks')) {
        return new Response(JSON.stringify([{ id: 'task-01' }]), { status: 200 });
      }
      if (url.includes('/alarms')) {
        return new Response(JSON.stringify([{ id: 'alarm-01' }]), { status: 200 });
      }
      if (url.includes('/work-orders')) {
        return new Response(JSON.stringify([{ id: 'work-order-01' }]), { status: 200 });
      }
      if (url.includes('/rbac/menus')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    }),
  );

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routeRecords,
  });

  router.push('/dashboard');
  await router.isReady();

  render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });

  expect(await screen.findByText('巡飞巡检应用场景')).toBeTruthy();
  expect((await screen.findAllByText('超级管理员')).length).toBeGreaterThan(0);
});

test('renders native flight tasks page inside shell layout', async () => {
  sessionStorage.setItem(
    'uav-platform-session',
    JSON.stringify({
      token: 'mock-jwt-token',
      profile: {
        id: 'uav-flight-admin',
        name: '飞行调度员',
        role: '飞行管理员',
        department: '运控中心',
      },
      permissions: ['flight:view'],
    }),
  );

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/flight-tasks')) {
        return new Response(
          JSON.stringify([
            { id: 'task-01', name: '园区晨检', route: '园区北线', status: 'pending' },
            { id: 'task-02', name: '河道复检', route: '河道东线', status: 'running' },
          ]),
          { status: 200 },
        );
      }
      if (url.includes('/routes')) {
        return new Response(JSON.stringify([{ id: 'route-01', name: '园区北线', shape: '点状', waypoints: 8 }]), {
          status: 200,
        });
      }
      if (url.includes('/rbac/menus')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    }),
  );

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routeRecords,
  });

  router.push('/flight/tasks');
  await router.isReady();

  render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });

  expect(await screen.findByText('任务管理')).toBeTruthy();
  expect(await screen.findByText('园区晨检')).toBeTruthy();
  expect((await screen.findAllByText('执行中')).length).toBeGreaterThan(0);
  expect((await screen.findAllByText('超级管理员')).length).toBeGreaterThan(0);
});

test('renders native alarm center page inside shell layout', async () => {
  sessionStorage.setItem(
    'uav-platform-session',
    JSON.stringify({
      token: 'mock-jwt-token',
      profile: {
        id: 'uav-alarm-admin',
        name: '告警处置员',
        role: '告警管理员',
        department: '应急中心',
      },
      permissions: ['alarm:view'],
    }),
  );

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/alarms')) {
        return new Response(
          JSON.stringify([
            { id: 'alarm-01', title: '低电量告警', level: '高', status: '待核实' },
            { id: 'alarm-02', title: '偏航告警', level: '中', status: '已升级' },
          ]),
          { status: 200 },
        );
      }
      if (url.includes('/work-orders')) {
        return new Response(
          JSON.stringify([
            { id: 'work-order-01', title: '派单巡检', assignee: '张三', status: '处理中' },
            { id: 'work-order-02', title: '复核闭环', assignee: '李四', status: '已完成' },
          ]),
          { status: 200 },
        );
      }
      if (url.includes('/rbac/menus')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    }),
  );

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routeRecords,
  });

  router.push('/alarms');
  await router.isReady();

  render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });

  expect((await screen.findAllByText('告警中心')).length).toBeGreaterThan(0);
  expect(await screen.findByText('低电量告警')).toBeTruthy();
  expect(await screen.findByText('处理中工单')).toBeTruthy();
});

test('renders native resource center page inside shell layout', async () => {
  sessionStorage.setItem(
    'uav-platform-session',
    JSON.stringify({
      token: 'mock-jwt-token',
      profile: {
        id: 'uav-resource-admin',
        name: '资源管理员',
        role: '资源管理员',
        department: '资源中心',
      },
      permissions: ['resource:view'],
    }),
  );

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/resources/drones')) {
        return new Response(
          JSON.stringify([
            { id: 'drone-01', code: 'UAV-1001', model: 'Matrice 350', airport: '虹桥机场', status: 'online' },
          ]),
          { status: 200 },
        );
      }
      if (url.includes('/resources/airports')) {
        return new Response(JSON.stringify([{ id: 'airport-01', name: '虹桥机场', city: '上海', pads: 3 }]), {
          status: 200,
        });
      }
      if (url.includes('/resources/payloads')) {
        return new Response(JSON.stringify([{ id: 'payload-01', name: '可见光云台', type: 'optical', stock: 6 }]), {
          status: 200,
        });
      }
      if (url.includes('/resources/pilots')) {
        return new Response(JSON.stringify([{ id: 'pilot-01', name: '李沐', level: 'A', status: 'on-duty' }]), {
          status: 200,
        });
      }
      if (url.includes('/rbac/menus')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    }),
  );

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routeRecords,
  });

  router.push('/resources');
  await router.isReady();

  render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });

  expect(await screen.findByRole('heading', { level: 2, name: '资源中心' })).toBeTruthy();
  expect(await screen.findByText('UAV-1001')).toBeTruthy();
  expect((await screen.findAllByText('超级管理员')).length).toBeGreaterThan(0);
});

test('renders native workflow page inside shell layout', async () => {
  sessionStorage.setItem(
    'uav-platform-session',
    JSON.stringify({
      token: 'mock-jwt-token',
      profile: {
        id: 'uav-workflow-admin',
        name: '流程管理员',
        role: '流程管理员',
        department: '工单中心',
      },
      permissions: ['workflow:view'],
    }),
  );

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/workflow/templates')) {
        return new Response(JSON.stringify([{ id: 'wf-01', name: '高等级告警处置', steps: 5, timeout: '15m' }]), {
          status: 200,
        });
      }
      if (url.includes('/workflow/rules')) {
        return new Response(JSON.stringify([{ id: 'rule-01', name: '高等级规则', target: '高等级告警', enabled: true }]), {
          status: 200,
        });
      }
      if (url.includes('/workflow/event-levels')) {
        return new Response(JSON.stringify([{ id: 'level-01', name: '一级事件', severity: 1, timeout: '10m' }]), {
          status: 200,
        });
      }
      if (url.includes('/rbac/menus')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    }),
  );

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routeRecords,
  });

  router.push('/workflow/rules');
  await router.isReady();

  render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });

  expect(await screen.findByRole('heading', { level: 2, name: '工单规则' })).toBeTruthy();
  expect(await screen.findByText('高等级规则')).toBeTruthy();
  expect((await screen.findAllByText('超级管理员')).length).toBeGreaterThan(0);
});

test('renders native algorithm page inside shell layout', async () => {
  sessionStorage.setItem(
    'uav-platform-session',
    JSON.stringify({
      token: 'mock-jwt-token',
      profile: {
        id: 'uav-algorithm-admin',
        name: '算法管理员',
        role: '算法管理员',
        department: '算法中心',
      },
      permissions: ['algorithm:view'],
    }),
  );

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/algorithms/runs')) {
        return new Response(JSON.stringify([{ id: 'run-01', scenario: '园区安防', algorithm: '目标检测', status: '运行中' }]), {
          status: 200,
        });
      }
      if (url.includes('/algorithms')) {
        return new Response(JSON.stringify([{ id: 'algo-01', name: '目标检测', version: 'v2.3', status: '已发布' }]), {
          status: 200,
        });
      }
      if (url.includes('/rbac/menus')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    }),
  );

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routeRecords,
  });

  router.push('/algorithm/repository');
  await router.isReady();

  render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });

  expect(await screen.findByRole('heading', { level: 2, name: '算法仓库' })).toBeTruthy();
  expect(await screen.findByText('目标检测')).toBeTruthy();
  expect((await screen.findAllByText('超级管理员')).length).toBeGreaterThan(0);
});

test('renders native admin page inside shell layout', async () => {
  sessionStorage.setItem(
    'uav-platform-session',
    JSON.stringify({
      token: 'mock-jwt-token',
      profile: {
        id: 'uav-admin-admin',
        name: '系统管理员',
        role: '系统管理员',
        department: '平台运维',
      },
      permissions: ['admin:view'],
    }),
  );

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/org-admin/departments')) {
        return new Response(JSON.stringify([{ id: 'dept-ops', name: '运控中心', manager: '陈晓峰', userCount: 12 }]), {
          status: 200,
        });
      }
      if (url.includes('/org-admin/users')) {
        return new Response(JSON.stringify([{ id: 'user-admin', name: '调度管理员', role: '系统管理员', department: '运控中心', status: 'active' }]), {
          status: 200,
        });
      }
      if (url.includes('/rbac/roles')) {
        return new Response(JSON.stringify([{ id: 'role-admin', name: '系统管理员', scope: '全局', permissions: 42 }]), {
          status: 200,
        });
      }
      if (url.includes('/audit/login-logs')) {
        return new Response(JSON.stringify([{ id: 'login-1', operator: '调度管理员', action: '登录成功', time: '2026-03-24 12:00:00' }]), {
          status: 200,
        });
      }
      if (url.includes('/audit/operation-logs')) {
        return new Response(JSON.stringify([{ id: 'op-1', operator: '调度管理员', action: '更新菜单权限', time: '2026-03-24 12:01:00' }]), {
          status: 200,
        });
      }
      if (url.includes('/org-admin/configs')) {
        return new Response(JSON.stringify([{ key: 'timezone', value: 'Asia/Shanghai' }]), { status: 200 });
      }
      if (url.includes('/rbac/menus')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify([]), { status: 200 });
    }),
  );

  const router = createRouter({
    history: createMemoryHistory(),
    routes: routeRecords,
  });

  router.push('/admin/departments');
  await router.isReady();

  render(App, {
    global: {
      plugins: [createPinia(), router],
    },
  });

  expect(await screen.findByRole('heading', { level: 2, name: '组织部门管理' })).toBeTruthy();
  expect(await screen.findByText('运控中心')).toBeTruthy();
  expect((await screen.findAllByText('超级管理员')).length).toBeGreaterThan(0);
});
