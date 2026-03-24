<template>
  <div class="proto-page">
    <header class="proto-page__header">
      <div>
        <span class="proto-page__eyebrow">工单设置</span>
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
            <tr v-for="(row, index) in rows" :key="index">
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
import type { EventLevelSummary, WorkflowRuleSummary, WorkflowTemplateSummary } from '@uav/shared';
import { fetchEventLevels, fetchWorkflowRules, fetchWorkflowTemplates } from '../../services/api';

const route = useRoute();
const templates = ref<WorkflowTemplateSummary[]>([]);
const rules = ref<WorkflowRuleSummary[]>([]);
const eventLevels = ref<EventLevelSummary[]>([]);
const pageKey = computed(() => String(route.meta.pageKey ?? 'workflow-rules'));

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    'workflow-rules': '工单规则',
    'workflow-timeouts': '超时设置',
    'workflow-processes': '流程设置',
    'workflow-process-new': '新增流程',
    'workflow-event-levels': '事件等级说明',
  };
  return map[pageKey.value] ?? '工单设置';
});

const pageDescription = computed(() => {
  const map: Record<string, string> = {
    'workflow-rules': '对应原型工单规则页，查看规则目标和启停状态。',
    'workflow-timeouts': '对应原型超时设置页，按事件等级查看超时 SLA。',
    'workflow-processes': '对应原型流程设置页，查看流程模板。',
    'workflow-process-new': '对应原型新增流程页。',
    'workflow-event-levels': '对应原型事件等级说明页。',
  };
  return map[pageKey.value] ?? '';
});

const metrics = computed(() => [
  { label: '流程模板', value: `${templates.value.length}` },
  { label: '工单规则', value: `${rules.value.length}` },
  { label: '事件等级', value: `${eventLevels.value.length}` },
]);

const columns = computed(() => {
  switch (pageKey.value) {
    case 'workflow-rules':
      return ['规则名称', '目标', '启用'];
    case 'workflow-timeouts':
    case 'workflow-event-levels':
      return ['事件等级', '严重级别', '超时'];
    default:
      return ['流程名称', '步骤数', '超时'];
  }
});

const fields = computed<Array<string>>(() => {
  switch (pageKey.value) {
    case 'workflow-rules':
      return ['name', 'target', 'enabled'];
    case 'workflow-timeouts':
    case 'workflow-event-levels':
      return ['name', 'severity', 'timeout'];
    default:
      return ['name', 'steps', 'timeout'];
  }
});

const rows = computed<Array<Record<string, string | number | boolean>>>(() => {
  switch (pageKey.value) {
    case 'workflow-rules':
      return rules.value;
    case 'workflow-timeouts':
    case 'workflow-event-levels':
      return eventLevels.value;
    default:
      return templates.value;
  }
});

onMounted(async () => {
  const [templateData, ruleData, eventLevelData] = await Promise.all([
    fetchWorkflowTemplates(),
    fetchWorkflowRules(),
    fetchEventLevels(),
  ]);
  templates.value = templateData;
  rules.value = ruleData;
  eventLevels.value = eventLevelData;
});
</script>
