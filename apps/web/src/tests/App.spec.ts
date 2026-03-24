import { render, screen } from '@testing-library/vue';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../App.vue';
import { routeRecords } from '../router/routes';

afterEach(() => {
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
  expect(await screen.findByText('超级管理员')).toBeTruthy();
});
