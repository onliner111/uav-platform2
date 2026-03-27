<template>
  <div class="proto-page">
    <header class="proto-page__header">
      <div>
        <span class="proto-page__eyebrow">飞行任务</span>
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
          <span class="proto-chip">{{ primaryRows.length }} 条</span>
        </div>
        <table class="proto-table">
          <thead>
            <tr>
              <th v-for="column in primaryColumns" :key="column">{{ column }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in primaryRows" :key="row.id">
              <td v-for="field in primaryFields" :key="field">{{ row[field] }}</td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="proto-card">
        <div class="proto-card__header">
          <h3>页面说明</h3>
          <span class="proto-chip proto-chip--light">{{ pageTag }}</span>
        </div>
        <div class="proto-list">
          <div class="proto-list__item">
            <strong>任务数</strong>
            <span>{{ tasks.length }} 个</span>
          </div>
          <div class="proto-list__item">
            <strong>航线数</strong>
            <span>{{ routes.length }} 条</span>
          </div>
          <div class="proto-list__item">
            <strong>记录数</strong>
            <span>{{ records.length }} 条</span>
          </div>
          <div class="proto-list__item">
            <strong>媒体分组</strong>
            <span>{{ media.length }} 组</span>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { FlightTaskSummary, RouteSummary } from '@uav/shared';
import { fetchFlightMedia, fetchFlightRecords, fetchFlightTasks, fetchRoutes } from '../../services/api';

const route = useRoute();
const tasks = ref<FlightTaskSummary[]>([]);
const routes = ref<RouteSummary[]>([]);
const records = ref<Array<{ id: string; task: string; duration: string; alerts: number }>>([]);
const media = ref<Array<{ id: string; name: string; type: string; count: number }>>([]);
const pageKey = computed(() => String(route.meta.pageKey ?? 'flight-tasks'));

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    'flight-tasks': '任务管理',
    'flight-routes': '航线管理',
    'flight-route-point': '新增航线-点状',
    'flight-route-area': '新增航线-面状',
    'flight-route-loop': '新增航线-环状',
    'flight-dispatch': '一键调飞',
    'flight-console': '飞行控制台',
    'flight-records': '飞行记录',
    'flight-record-detail': '查看-飞行记录',
    'flight-alert-detail': '查看-异常告警',
    'flight-alert-verify': '告警核实',
    'flight-media-images': '查看-媒体库-图片',
    'flight-media-videos': '查看-媒体库-视频',
  };
  return map[pageKey.value] ?? '飞行任务';
});

const pageDescription = computed(() => {
  const map: Record<string, string> = {
    'flight-tasks': '拆分回原型的任务管理页，聚焦任务清单、航线关联和状态。',
    'flight-routes': '拆分回原型的航线管理页，集中查看形态和航点数。',
    'flight-route-point': '对应原型点状航线新增页。',
    'flight-route-area': '对应原型面状航线新增页。',
    'flight-route-loop': '对应原型环状航线新增页。',
    'flight-dispatch': '对应原型一键调飞页。',
    'flight-console': '对应原型飞行控制台页。',
    'flight-records': '对应原型飞行记录列表页。',
    'flight-record-detail': '对应原型飞行记录详情页。',
    'flight-alert-detail': '对应原型异常告警详情页。',
    'flight-alert-verify': '对应原型告警核实页。',
    'flight-media-images': '对应原型图片媒体库页。',
    'flight-media-videos': '对应原型视频媒体库页。',
  };
  return map[pageKey.value] ?? '';
});

const pageTag = computed(() => pageKey.value.replace('flight-', '').toUpperCase());

const metrics = computed(() => [
  { label: '任务', value: `${tasks.value.length}` },
  { label: '航线', value: `${routes.value.length}` },
  { label: '记录', value: `${records.value.length}` },
  { label: '媒体', value: `${media.value.length}` },
]);

const primaryColumns = computed(() => {
  if (['flight-records', 'flight-record-detail', 'flight-alert-detail'].includes(pageKey.value)) {
    return ['任务', '时长', '告警数'];
  }
  if (['flight-media-images', 'flight-media-videos'].includes(pageKey.value)) {
    return ['名称', '类型', '数量'];
  }
  if (pageKey.value === 'flight-routes' || pageKey.value.startsWith('flight-route-')) {
    return ['航线', '形态', '航点数'];
  }
  return ['任务', '航线', '状态'];
});

const primaryFields = computed<Array<string>>(() => {
  if (['flight-records', 'flight-record-detail', 'flight-alert-detail'].includes(pageKey.value)) {
    return ['task', 'duration', 'alerts'];
  }
  if (['flight-media-images', 'flight-media-videos'].includes(pageKey.value)) {
    return ['name', 'type', 'count'];
  }
  if (pageKey.value === 'flight-routes' || pageKey.value.startsWith('flight-route-')) {
    return ['name', 'shape', 'waypoints'];
  }
  return ['name', 'route', 'status'];
});

const primaryRows = computed<Array<Record<string, string | number>>>(() => {
  if (['flight-records', 'flight-record-detail', 'flight-alert-detail'].includes(pageKey.value)) {
    return records.value;
  }
  if (['flight-media-images', 'flight-media-videos'].includes(pageKey.value)) {
    return media.value.filter((item) => (pageKey.value.endsWith('images') ? item.type === '图片' : item.type === '视频'));
  }
  if (pageKey.value === 'flight-routes' || pageKey.value.startsWith('flight-route-')) {
    return routes.value.filter((item) => {
      if (pageKey.value === 'flight-route-point') {
        return item.shape === '点状';
      }
      if (pageKey.value === 'flight-route-area') {
        return item.shape === '面状';
      }
      if (pageKey.value === 'flight-route-loop') {
        return item.shape === '环状';
      }
      return true;
    });
  }
  return tasks.value;
});

onMounted(async () => {
  const [taskData, routeData, recordData, mediaData] = await Promise.all([
    fetchFlightTasks(),
    fetchRoutes(),
    fetchFlightRecords(),
    fetchFlightMedia(),
  ]);
  tasks.value = taskData;
  routes.value = routeData;
  records.value = recordData;
  media.value = mediaData;
});
</script>
