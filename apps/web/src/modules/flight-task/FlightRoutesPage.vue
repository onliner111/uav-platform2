<template>
  <section class="proto-page flight-runtime-page">
    <header class="proto-page__header flight-runtime-page__header">
      <div>
        <span class="proto-page__eyebrow">飞行任务</span>
        <h2>航线管理</h2>
        <p>保留当前暗色壳层和原型表格密度，先完成航线管理主列表的原生承接，为后续点状、面状、环状页面拆分铺路。</p>
      </div>
      <div class="proto-page__metrics">
        <article v-for="item in metrics" :key="item.label" class="proto-metric">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </article>
      </div>
    </header>

    <div class="flight-runtime-page__grid">
      <article class="proto-card flight-runtime-page__table-card">
        <div class="proto-card__header">
          <h3>航线列表</h3>
          <span class="proto-chip">{{ routes.length }} 条</span>
        </div>

        <table class="proto-table">
          <thead>
            <tr>
              <th>航线名称</th>
              <th>形态</th>
              <th>航点数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="route in routes" :key="route.id">
              <td>{{ route.name }}</td>
              <td>{{ route.shape }}</td>
              <td>{{ route.waypoints }}</td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="proto-card">
        <div class="proto-card__header">
          <h3>航线结构</h3>
          <span class="proto-chip proto-chip--light">Native</span>
        </div>

        <div class="proto-list">
          <div class="proto-list__item">
            <strong>点状航线</strong>
            <span>{{ pointCount }} 条，对应后续 `新增航线-点状` 页面拆分。</span>
          </div>
          <div class="proto-list__item">
            <strong>面状航线</strong>
            <span>{{ areaCount }} 条，对应后续 `新增航线-面状` 页面拆分。</span>
          </div>
          <div class="proto-list__item">
            <strong>环状航线</strong>
            <span>{{ loopCount }} 条，对应后续 `新增航线-环状` 页面拆分。</span>
          </div>
          <div class="proto-list__item">
            <strong>平均航点数</strong>
            <span>{{ averageWaypoints }} 个，保持当前航点统计展示的只读特征。</span>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { RouteSummary } from '@uav/shared';
import { fetchRoutes } from '../../services/api';

const routes = ref<RouteSummary[]>([]);

const pointCount = computed(() => routes.value.filter((route) => route.shape === '点状').length);
const areaCount = computed(() => routes.value.filter((route) => route.shape === '面状').length);
const loopCount = computed(() => routes.value.filter((route) => route.shape === '环状').length);
const averageWaypoints = computed(() => {
  if (routes.value.length === 0) {
    return 0;
  }
  const total = routes.value.reduce((sum, route) => sum + route.waypoints, 0);
  return Math.round((total / routes.value.length) * 10) / 10;
});

const metrics = computed(() => [
  { label: '航线总数', value: `${routes.value.length}` },
  { label: '点状', value: `${pointCount.value}` },
  { label: '面状', value: `${areaCount.value}` },
  { label: '环状', value: `${loopCount.value}` },
]);

onMounted(async () => {
  routes.value = await fetchRoutes().catch(() => []);
});
</script>

<style scoped>
.flight-runtime-page {
  display: grid;
  gap: 20px;
}

.flight-runtime-page__header {
  margin-bottom: 0;
}

.flight-runtime-page__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(320px, 0.9fr);
  gap: 20px;
}

.flight-runtime-page__table-card {
  min-height: 640px;
}
</style>
