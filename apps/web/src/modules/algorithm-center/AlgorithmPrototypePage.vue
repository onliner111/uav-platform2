<template>
  <div class="proto-page">
    <header class="proto-page__header">
      <div>
        <span class="proto-page__eyebrow">算法中心</span>
        <h2>{{ pageTitle }}</h2>
        <p>{{ pageDescription }}</p>
      </div>
      <div class="proto-page__metrics">
        <article v-for="item in metrics" :key="item.label" class="proto-metric">
          <span>{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </article>
      </div>
    </header>

    <section class="proto-grid">
      <article class="proto-card">
        <div class="proto-card__header">
          <h3>{{ pageTitle }}</h3>
          <span class="proto-chip">{{ rows.length }} 条</span>
        </div>
        <table class="proto-table">
          <thead>
            <tr>
              <th v-for="column in columns" :key="column">{{ column }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td v-for="field in fields" :key="field">{{ row[field] }}</td>
            </tr>
          </tbody>
        </table>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { AlgorithmRunSummary, AlgorithmSummary } from '@uav/shared';
import { fetchAlgorithmRuns, fetchAlgorithms } from '../../services/api';

const route = useRoute();
const algorithms = ref<AlgorithmSummary[]>([]);
const runs = ref<AlgorithmRunSummary[]>([]);
const pageKey = computed(() => String(route.meta.pageKey ?? 'algorithm-repository'));

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    'algorithm-repository': '算法仓库',
    'algorithm-detail': '算法详情',
    'algorithm-application': '算法应用',
  };
  return map[pageKey.value] ?? '算法中心';
});

const pageDescription = computed(() => {
  const map: Record<string, string> = {
    'algorithm-repository': '对应原型算法仓库页，展示算法版本与发布状态。',
    'algorithm-detail': '对应原型算法详情页，聚焦算法信息和运行记录。',
    'algorithm-application': '对应原型算法应用页，查看场景与运行状态。',
  };
  return map[pageKey.value] ?? '';
});

const metrics = computed(() => [
  { label: '算法', value: `${algorithms.value.length}` },
  { label: '运行任务', value: `${runs.value.length}` },
  { label: '已发布', value: `${algorithms.value.filter((item) => item.status === '已发布').length}` },
  { label: '运行中', value: `${runs.value.filter((item) => item.status === '运行中').length}` },
]);

const columns = computed(() => (pageKey.value === 'algorithm-application' ? ['场景', '算法', '状态'] : ['算法', '版本', '状态']));
const fields = computed<Array<string>>(() => (pageKey.value === 'algorithm-application' ? ['scenario', 'algorithm', 'status'] : ['name', 'version', 'status']));
const rows = computed<Array<Record<string, string>>>(() => (pageKey.value === 'algorithm-application' ? runs.value : algorithms.value));

onMounted(async () => {
  const [algorithmData, runData] = await Promise.all([fetchAlgorithms(), fetchAlgorithmRuns()]);
  algorithms.value = algorithmData;
  runs.value = runData;
});
</script>
