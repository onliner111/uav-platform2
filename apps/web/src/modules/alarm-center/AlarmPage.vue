<template>
  <div class="page-grid">
    <DomainPanel
      title="告警处置"
      description="告警与工单已支持状态推进，可直接核实告警、升级生成工单，并推进工单处理进度。"
      status="Stage 7 Hardening"
      :items="summaryItems"
    />

    <p v-if="feedback" class="crud-feedback">{{ feedback }}</p>

    <section class="admin-grid">
      <article class="admin-card">
        <h3>告警中心</h3>
        <table>
          <thead>
            <tr>
              <th>标题</th>
              <th>等级</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="alarm in alarms" :key="alarm.id">
              <td>{{ alarm.title }}</td>
              <td>{{ alarm.level }}</td>
              <td>{{ alarm.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="handleVerify(alarm.id)">核实</button>
                <button type="button" class="admin-link admin-link--danger" @click="handleEscalate(alarm.id)">
                  升级工单
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card">
        <h3>工单中心</h3>
        <table>
          <thead>
            <tr>
              <th>工单</th>
              <th>处理人</th>
              <th>状态</th>
              <th>推进</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="workOrder in workOrders" :key="workOrder.id">
              <td>{{ workOrder.title }}</td>
              <td>{{ workOrder.assignee }}</td>
              <td>{{ workOrder.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="handleWorkOrderStatus(workOrder.id, '处理中')">
                  开始处理
                </button>
                <button
                  type="button"
                  class="admin-link admin-link--danger"
                  @click="handleWorkOrderStatus(workOrder.id, '已完成')"
                >
                  办结
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import DomainPanel from '../../components/DomainPanel.vue';
import { escalateAlarm, fetchAlarms, fetchWorkOrders, updateWorkOrderStatus, verifyAlarm } from '../../services/api';

const alarms = ref<Array<{ id: string; title: string; level: string; status: string }>>([]);
const workOrders = ref<Array<{ id: string; title: string; assignee: string; status: string }>>([]);
const feedback = ref('');

const summaryItems = computed(() => [
  {
    label: '高优先级告警',
    value: `${alarms.value.filter((item) => item.level === '高').length} 条`,
    hint: '已联调告警列表接口',
  },
  {
    label: '待核实事件',
    value: `${alarms.value.filter((item) => item.status === '待核实').length} 条`,
    hint: '支持后续核实流转',
  },
  {
    label: '处理中工单',
    value: `${workOrders.value.length} 单`,
    hint: '已联调工单摘要接口',
  },
]);

onMounted(async () => {
  await loadData();
});

async function loadData() {
  const [alarmsData, workOrdersData] = await Promise.all([fetchAlarms(), fetchWorkOrders()]);
  alarms.value = alarmsData;
  workOrders.value = workOrdersData;
}

async function handleVerify(id: string) {
  await verifyAlarm(id);
  feedback.value = '告警已完成核实。';
  await loadData();
}

async function handleEscalate(id: string) {
  await escalateAlarm(id, '李沐');
  feedback.value = '告警已升级并生成工单。';
  await loadData();
}

async function handleWorkOrderStatus(id: string, status: '处理中' | '已完成') {
  await updateWorkOrderStatus(id, status);
  feedback.value = `工单状态已更新为${status}。`;
  await loadData();
}
</script>

<style scoped>
.crud-feedback {
  margin: 0;
  padding: 14px 16px;
  border-radius: 16px;
  background: #edf4ff;
  color: #2a58d4;
}

.admin-actions-cell {
  white-space: nowrap;
}

.admin-link {
  border: 0;
  background: transparent;
  color: #2561ef;
  cursor: pointer;
}

.admin-link--danger {
  color: #d33d58;
  margin-left: 8px;
}
</style>
