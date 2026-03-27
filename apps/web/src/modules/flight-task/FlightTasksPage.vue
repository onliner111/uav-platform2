<template>
  <section class="proto-page flight-runtime-page">
    <header class="proto-page__header flight-runtime-page__header">
      <div>
        <span class="proto-page__eyebrow">飞行任务</span>
        <h2>任务管理</h2>
        <p>按当前交付基线接入任务列表、航线关联与状态推进，作为飞行任务页组的原生替换起点。</p>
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
          <h3>任务列表</h3>
          <span class="proto-chip">{{ tasks.length }} 条</span>
        </div>

        <table class="proto-table">
          <thead>
            <tr>
              <th>任务名称</th>
              <th>关联航线</th>
              <th>执行状态</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="task in tasks" :key="task.id">
              <td>{{ task.name }}</td>
              <td>{{ task.route }}</td>
              <td>
                <span class="flight-runtime-page__status" :class="statusClassMap[task.status]">
                  {{ statusLabelMap[task.status] }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="proto-card">
        <div class="proto-card__header">
          <h3>状态概览</h3>
          <span class="proto-chip proto-chip--light">Native</span>
        </div>

        <div class="proto-list">
          <div class="proto-list__item">
            <strong>待执行任务</strong>
            <span>{{ pendingCount }} 个，保持当前原型中的任务排队结构。</span>
          </div>
          <div class="proto-list__item">
            <strong>执行中任务</strong>
            <span>{{ runningCount }} 个，沿用现有状态机与状态字段。</span>
          </div>
          <div class="proto-list__item">
            <strong>已完成任务</strong>
            <span>{{ completedCount }} 个，保留记录回查入口的后续接入位置。</span>
          </div>
          <div class="proto-list__item">
            <strong>可用航线</strong>
            <span>{{ routeCount }} 条，后续航线管理页原生替换后继续保持联动。</span>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { FlightTaskSummary } from '@uav/shared';
import { fetchFlightTasks, fetchRoutes } from '../../services/api';

const tasks = ref<FlightTaskSummary[]>([]);
const routeCount = ref(0);

const statusLabelMap: Record<FlightTaskSummary['status'], string> = {
  pending: '待执行',
  running: '执行中',
  completed: '已完成',
};

const statusClassMap: Record<FlightTaskSummary['status'], string> = {
  pending: 'flight-runtime-page__status--pending',
  running: 'flight-runtime-page__status--running',
  completed: 'flight-runtime-page__status--completed',
};

const pendingCount = computed(() => tasks.value.filter((task) => task.status === 'pending').length);
const runningCount = computed(() => tasks.value.filter((task) => task.status === 'running').length);
const completedCount = computed(() => tasks.value.filter((task) => task.status === 'completed').length);

const metrics = computed(() => [
  { label: '任务总数', value: `${tasks.value.length}` },
  { label: '待执行', value: `${pendingCount.value}` },
  { label: '执行中', value: `${runningCount.value}` },
  { label: '已完成', value: `${completedCount.value}` },
]);

onMounted(async () => {
  const [taskData, routeData] = await Promise.all([fetchFlightTasks().catch(() => []), fetchRoutes().catch(() => [])]);
  tasks.value = taskData;
  routeCount.value = routeData.length;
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

.flight-runtime-page__status {
  display: inline-flex;
  align-items: center;
  min-width: 68px;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
}

.flight-runtime-page__status--pending {
  background: rgba(92, 109, 145, 0.3);
  color: #d7d7d7;
}

.flight-runtime-page__status--running {
  background: rgba(32, 122, 255, 0.18);
  color: #69b9ff;
}

.flight-runtime-page__status--completed {
  background: rgba(59, 196, 125, 0.16);
  color: #69d7a4;
}
</style>
