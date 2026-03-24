<template>
  <div class="proto-page">
    <header class="proto-page__header">
      <div>
        <span class="proto-page__eyebrow">告警处置</span>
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

      <article class="proto-card">
        <div class="proto-card__header">
          <h3>处置进度</h3>
          <span class="proto-chip proto-chip--light">Workflow Aware</span>
        </div>
        <div class="proto-list">
          <div class="proto-list__item">
            <strong>待核实告警</strong>
            <span>{{ alarms.filter((item) => item.status === '待核实').length }} 条</span>
          </div>
          <div class="proto-list__item">
            <strong>处理中工单</strong>
            <span>{{ workOrders.filter((item) => item.status === '处理中').length }} 条</span>
          </div>
          <div class="proto-list__item">
            <strong>已完成工单</strong>
            <span>{{ workOrders.filter((item) => item.status === '已完成').length }} 条</span>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { fetchAlarms, fetchWorkOrders } from '../../services/api';

const route = useRoute();
const alarms = ref<Array<{ id: string; title: string; level: string; status: string }>>([]);
const workOrders = ref<Array<{ id: string; title: string; assignee: string; status: string }>>([]);
const pageKey = computed(() => String(route.meta.pageKey ?? 'alarm-center'));

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    'alarm-center': '告警中心',
    'alarm-verify': '告警核实',
    'alarm-view': '告警查看',
    'work-order-center': '工单中心',
    'work-order-all': '全部工单',
    'work-order-pending': '待我办理',
    'work-order-detail': '查看详情',
    'work-order-completed': '我已办理',
  };
  return map[pageKey.value] ?? '告警处置';
});

const pageDescription = computed(() => {
  const map: Record<string, string> = {
    'alarm-center': '按原型恢复的告警中心页，聚焦等级、状态与处置入口。',
    'alarm-verify': '对应原型告警核实页，查看待核实与已核实告警。',
    'alarm-view': '对应原型告警查看页。',
    'work-order-center': '对应原型工单中心页，查看工单总体态势。',
    'work-order-all': '对应原型全部工单页。',
    'work-order-pending': '对应原型待我办理页。',
    'work-order-detail': '对应原型查看详情页。',
    'work-order-completed': '对应原型我已办理页。',
  };
  return map[pageKey.value] ?? '';
});

const isWorkOrderPage = computed(() => pageKey.value.startsWith('work-order'));
const metrics = computed(() => [
  { label: '告警', value: `${alarms.value.length}` },
  { label: '工单', value: `${workOrders.value.length}` },
  { label: '已升级', value: `${alarms.value.filter((item) => item.status === '已升级').length}` },
  { label: '已完成', value: `${workOrders.value.filter((item) => item.status === '已完成').length}` },
]);

const columns = computed(() => (isWorkOrderPage.value ? ['标题', '处理人', '状态'] : ['标题', '等级', '状态']));
const fields = computed<Array<string>>(() => (isWorkOrderPage.value ? ['title', 'assignee', 'status'] : ['title', 'level', 'status']));
const rows = computed<Array<Record<string, string>>>(() => {
  if (isWorkOrderPage.value) {
    if (pageKey.value === 'work-order-pending') {
      return workOrders.value.filter((item) => item.status !== '已完成');
    }
    if (pageKey.value === 'work-order-completed') {
      return workOrders.value.filter((item) => item.status === '已完成');
    }
    return workOrders.value;
  }

  if (pageKey.value === 'alarm-verify') {
    return alarms.value.filter((item) => item.status !== '已升级');
  }

  return alarms.value;
});

onMounted(async () => {
  const [alarmData, workOrderData] = await Promise.all([fetchAlarms(), fetchWorkOrders()]);
  alarms.value = alarmData;
  workOrders.value = workOrderData;
});
</script>
