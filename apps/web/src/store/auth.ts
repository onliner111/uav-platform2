import { defineStore } from 'pinia';
import type { NavigationItem, SessionPayload } from '@uav/shared';
import { fetchMenus, fetchSession, login, logout } from '../services/api';

type LoginForm = {
  username: string;
  password: string;
  captcha: string;
};

const SESSION_KEY = 'uav-platform-session';
const DEFAULT_MENUS: NavigationItem[] = [
  { key: 'dashboard', label: '首页总览', path: '/dashboard' },
  { key: 'resource', label: '资源中心', path: '/resource-center' },
  { key: 'flight', label: '飞行任务', path: '/flight-task' },
  { key: 'alarm', label: '告警处置', path: '/alarm-center' },
  { key: 'workflow', label: '流程规则', path: '/workflow' },
  { key: 'algorithm', label: '算法中心', path: '/algorithm-center' },
  { key: 'admin', label: '系统管理', path: '/system-admin' },
];

const MENU_PERMISSION_MAP: Record<string, string> = {
  dashboard: 'dashboard:view',
  resource: 'resource:view',
  flight: 'flight:view',
  alarm: 'alarm:view',
  workflow: 'workflow:view',
  algorithm: 'algorithm:view',
  admin: 'admin:view',
};

export const useAuthStore = defineStore('auth', {
  state: () => ({
    session: null as SessionPayload | null,
    menus: [] as NavigationItem[],
    ready: false,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.session?.token),
    canAccess: (state) => (permission: string) => state.session?.permissions.includes(permission) ?? false,
  },
  actions: {
    hydrate() {
      if (this.ready) {
        return;
      }

      const cached = sessionStorage.getItem(SESSION_KEY);
      if (cached) {
        this.session = JSON.parse(cached) as SessionPayload;
      }
      this.ready = true;
    },
    async ensureSession() {
      this.hydrate();
      if (this.session) {
        return;
      }

      try {
        const session = await fetchSession();
        this.session = session;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {
        this.session = null;
      }
    },
    async login(form: LoginForm) {
      const session = await login(form);
      this.session = session;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    },
    async ensureMenus() {
      await this.ensureSession();
      if (this.menus.length > 0) {
        return;
      }

      try {
        this.menus = this.filterMenus(await fetchMenus());
      } catch {
        this.menus = this.filterMenus(DEFAULT_MENUS);
      }
    },
    filterMenus(menus: NavigationItem[]) {
      if (!this.session) {
        return [];
      }

      return menus.filter((item) => {
        const permission = MENU_PERMISSION_MAP[item.key];
        return !permission || this.session?.permissions.includes(permission);
      });
    },
    async logout() {
      if (this.session) {
        await logout().catch(() => undefined);
      }
      this.session = null;
      this.menus = [];
      sessionStorage.removeItem(SESSION_KEY);
    },
  },
});
