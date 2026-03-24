import { createRouter, createWebHistory } from 'vue-router';
import { routeRecords } from './routes';
import { pinia } from '../store';
import { useAuthStore } from '../store/auth';

export const router = createRouter({
  history: createWebHistory(),
  routes: routeRecords,
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore(pinia);

  authStore.hydrate();

  if (to.path === '/login') {
    if (authStore.isAuthenticated) {
      return '/dashboard';
    }
    return true;
  }

  if (!authStore.isAuthenticated) {
    return '/login';
  }

  const requiredPermission = typeof to.meta.permission === 'string' ? to.meta.permission : null;
  if (requiredPermission && !authStore.canAccess(requiredPermission)) {
    await authStore.ensureMenus();
    return authStore.menus[0]?.path ?? '/login';
  }

  return true;
});
