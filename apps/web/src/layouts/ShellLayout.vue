<template>
  <div class="shell-layout-page">
    <div class="shell-layout-page__viewport">
      <div class="shell-layout-page__surface" :style="surfaceStyle">
        <div class="shell-layout shell-layout--dark" :style="shellStyle">
          <aside class="shell-sidebar">
            <div class="shell-brand">
              <img :src="brandBannerUrl" alt="" class="shell-brand__banner" />
              <p class="shell-brand__title">无人机低空智能巡飞巡检平台</p>
            </div>

            <RouterLink v-if="homePage" :to="homePage.path" class="shell-nav__item shell-nav__item--home">
              <span>{{ homePage.label }}</span>
            </RouterLink>

            <div class="shell-nav-groups">
              <section v-for="group in shellNavGroups" :key="group.key" class="shell-nav-group">
                <button
                  type="button"
                  class="shell-nav__group"
                  :class="{ 'shell-nav__group--expanded': isGroupExpanded(group.key) }"
                  @click="toggleGroup(group.key)"
                >
                  <img :src="groupIconUrl" alt="" class="shell-nav__icon shell-nav__icon--group" />
                  <span>{{ group.label }}</span>
                  <img
                    :src="isGroupExpanded(group.key) ? caretOpenUrl : caretUrl"
                    alt=""
                    class="shell-nav__icon shell-nav__icon--caret"
                  />
                </button>

                <nav v-show="isGroupExpanded(group.key)" class="shell-nav shell-nav--children">
                  <RouterLink
                    v-for="item in group.pages"
                    :key="item.key"
                    :to="item.path"
                    class="shell-nav__item shell-nav__item--child"
                  >
                    {{ item.label }}
                  </RouterLink>
                </nav>
              </section>
            </div>
          </aside>

          <main class="shell-main">
            <header class="shell-header">
              <div class="shell-header__left">
                <img :src="menuIconUrl" alt="" class="shell-header__menu" />
                <p class="shell-header__crumb">
                  <span class="shell-header__crumb-muted">{{ currentGroupLabel }}</span>
                  <span>&nbsp; /&nbsp; {{ currentPageLabel }}</span>
                </p>
              </div>

              <div class="shell-header__right">
                <p class="shell-header__meta">13:00&nbsp;&nbsp; 星期五&nbsp;&nbsp; 2025年08月08日&nbsp;&nbsp; 今日天气&nbsp;&nbsp; 晴&nbsp;&nbsp; 10°C</p>
                <img :src="weatherIconUrl" alt="" class="shell-header__weather" />
                <div class="shell-user">
                  <span class="shell-user__name">{{ profileName }}</span>
                  <img :src="chevronUrl" alt="" class="shell-user__chevron" />
                </div>
              </div>
            </header>

            <section class="shell-content">
              <RouterView />
            </section>
          </main>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import { getPrototypeScale, prototypePages, prototypeViewportSizes } from '../core/prototype';
import { useAuthStore } from '../store/auth';
import brandBannerUrl from '../assets/prototype-dark/frame-brand.png';
import chevronUrl from '../assets/prototype-dark/frame-chevron.svg';
import groupIconUrl from '../assets/prototype-dark/frame-group-icon.svg';
import caretUrl from '../assets/prototype-dark/frame-group-caret.svg';
import caretOpenUrl from '../assets/prototype-dark/frame-group-caret-open.svg';
import menuIconUrl from '../assets/prototype-dark/frame-menu.svg';
import sidebarBackgroundUrl from '../assets/prototype-dark/frame-sidebar.svg';
import weatherIconUrl from '../assets/prototype-dark/frame-weather.png';

const route = useRoute();
const authStore = useAuthStore();
const expandedGroupKey = ref('');
const scale = ref(1);

const shellGroupDefinitions = [
  {
    key: 'flight',
    label: '巡检任务',
    pageKeys: [
      'flight-tasks',
      'flight-routes',
      'flight-route-point',
      'flight-route-area',
      'flight-route-loop',
      'flight-dispatch',
      'flight-console',
      'flight-records',
      'flight-record-detail',
      'flight-alert-detail',
      'flight-media-images',
      'flight-media-videos',
    ],
  },
  {
    key: 'resource',
    label: '资源中心',
    pageKeys: ['resource-overview', 'resource-drones', 'resource-airports', 'resource-payloads', 'resource-pilots'],
  },
  {
    key: 'alarm',
    label: '告警处置',
    pageKeys: [
      'alarm-center',
      'alarm-verify',
      'alarm-view',
      'work-order-center',
      'work-order-all',
      'work-order-pending',
      'work-order-detail',
      'work-order-completed',
    ],
  },
  {
    key: 'admin',
    label: '管理后台',
    pageKeys: [
      'algorithm-repository',
      'algorithm-detail',
      'algorithm-application',
      'workflow-rules',
      'workflow-timeouts',
      'workflow-processes',
      'workflow-process-new',
      'workflow-event-levels',
      'admin-departments',
      'admin-users',
      'admin-roles',
      'admin-posts',
      'admin-groups',
      'admin-dictionaries',
      'admin-menus',
      'admin-configs',
      'admin-login-logs',
      'admin-operation-logs',
    ],
  },
] as const;

const pageByKey = new Map(prototypePages.map((page) => [page.key, page]));
const homePage = computed(() => pageByKey.get('dashboard-home') ?? null);
const currentPageKey = computed(() => String(route.meta.pageKey ?? 'dashboard-home'));
const currentPage = computed(() => pageByKey.get(currentPageKey.value) ?? homePage.value);
const currentPageLabel = computed(() => currentPage.value?.label ?? '首页');
const currentGroupLabel = computed(() => {
  if (currentPageKey.value === 'dashboard-home') {
    return '首页';
  }

  const matchedGroup = shellGroupDefinitions.find((group) => group.pageKeys.includes(currentPageKey.value as never));
  return matchedGroup?.label ?? '首页';
});
const profileName = computed(() => '超级管理员');
const shellSize = prototypeViewportSizes.darkShell;
const surfaceStyle = computed(() => ({
  width: `${shellSize.width * scale.value}px`,
  height: `${shellSize.height * scale.value}px`,
}));
const shellStyle = computed(() => ({
  transform: `scale(${scale.value})`,
  transformOrigin: 'top left',
}));
const shellNavGroups = computed(() =>
  shellGroupDefinitions
    .map((group) => ({
      key: group.key,
      label: group.label,
      pages: group.pageKeys
        .map((pageKey) => pageByKey.get(pageKey))
        .filter((page) => page !== undefined)
        .filter((page) => authStore.canAccess(page.permission)),
    }))
    .filter((group) => group.pages.length > 0),
);

watch(
  [currentPageKey, shellNavGroups],
  ([pageKey, groups]) => {
    const matchedGroup = groups.find((group) => group.pages.some((page) => page.key === pageKey));
    expandedGroupKey.value = matchedGroup?.key ?? '';
  },
  { immediate: true },
);

onMounted(async () => {
  updateScale();
  window.addEventListener('resize', updateScale);
  await authStore.ensureMenus();
  document.documentElement.style.setProperty('--shell-sidebar-background', `url("${sidebarBackgroundUrl}")`);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateScale);
});

function updateScale() {
  scale.value = getPrototypeScale(window.innerWidth, window.innerHeight, shellSize, 16);
}

function isGroupExpanded(key: string) {
  return expandedGroupKey.value === key;
}

function toggleGroup(key: string) {
  expandedGroupKey.value = expandedGroupKey.value === key ? '' : key;
}
</script>

<style scoped>
.shell-layout-page {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: #09152a;
  overflow: hidden;
}

.shell-layout-page__viewport {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow: hidden;
  padding: 0;
}

.shell-layout-page__surface {
  position: relative;
  flex: 0 0 auto;
  overflow: hidden;
}
</style>
