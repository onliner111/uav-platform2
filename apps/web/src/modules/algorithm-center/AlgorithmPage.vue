<template>
  <div class="page-grid">
    <DomainPanel
      title="算法中心"
      description="算法仓库与运行任务已进入可维护阶段，支持算法版本维护、任务创建与运行状态推进。"
      status="Stage 7 Hardening"
      :items="summaryItems"
    />

    <p v-if="feedback" class="crud-feedback">{{ feedback }}</p>

    <section class="admin-grid">
      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>算法仓库</h3>
          <button type="button" class="admin-action" @click="resetAlgorithmForm">新建算法</button>
        </div>
        <form class="crud-form" @submit.prevent="submitAlgorithm">
          <input v-model="algorithmForm.name" placeholder="算法名称" />
          <input v-model="algorithmForm.version" placeholder="版本号" />
          <select v-model="algorithmForm.status">
            <option value="已发布">已发布</option>
            <option value="测试中">测试中</option>
            <option value="停用">停用</option>
          </select>
          <button type="submit" class="admin-submit">
            {{ editingAlgorithmId ? '保存算法' : '新增算法' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>版本</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="algorithm in algorithms" :key="algorithm.id">
              <td>{{ algorithm.name }}</td>
              <td>{{ algorithm.version }}</td>
              <td>{{ algorithm.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditAlgorithm(algorithm)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeAlgorithmRow(algorithm.id)">
                  删除
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>算法运行</h3>
          <button type="button" class="admin-action" @click="resetRunForm">新建运行</button>
        </div>
        <form class="crud-form" @submit.prevent="submitRun">
          <input v-model="runForm.scenario" placeholder="应用场景" />
          <input v-model="runForm.algorithm" placeholder="关联算法" />
          <select v-model="runForm.status">
            <option value="待执行">待执行</option>
            <option value="运行中">运行中</option>
            <option value="已完成">已完成</option>
          </select>
          <button type="submit" class="admin-submit">
            {{ editingRunId ? '保存运行' : '新增运行' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>场景</th>
              <th>算法</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="run in runs" :key="run.id">
              <td>{{ run.scenario }}</td>
              <td>{{ run.algorithm }}</td>
              <td>{{ run.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditRun(run)">编辑</button>
                <button type="button" class="admin-link" @click="setRunStatus(run.id, '运行中')">启动</button>
                <button type="button" class="admin-link" @click="setRunStatus(run.id, '已完成')">完成</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeRunRow(run.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import type { AlgorithmRunSummary, AlgorithmSummary } from '@uav/shared';
import DomainPanel from '../../components/DomainPanel.vue';
import {
  createAlgorithm,
  createAlgorithmRun,
  deleteAlgorithm,
  deleteAlgorithmRun,
  fetchAlgorithmRuns,
  fetchAlgorithms,
  updateAlgorithm,
  updateAlgorithmRun,
  updateAlgorithmRunStatus,
} from '../../services/api';

const algorithms = ref<AlgorithmSummary[]>([]);
const runs = ref<AlgorithmRunSummary[]>([]);
const feedback = ref('');

const editingAlgorithmId = ref<string | null>(null);
const editingRunId = ref<string | null>(null);

const algorithmForm = reactive<Omit<AlgorithmSummary, 'id'>>({
  name: '',
  version: '',
  status: '已发布',
});

const runForm = reactive<Omit<AlgorithmRunSummary, 'id'>>({
  scenario: '',
  algorithm: '',
  status: '待执行',
});

const summaryItems = computed(() => [
  { label: '算法仓库', value: `${algorithms.value.length} 项`, hint: '支持版本与发布状态维护' },
  { label: '运行任务', value: `${runs.value.length} 个`, hint: '运行任务支持直接创建与推进' },
  {
    label: '运行中任务',
    value: `${runs.value.filter((item) => item.status === '运行中').length} 个`,
    hint: '可直接将运行任务推进到完成',
  },
]);

async function loadData() {
  const [algorithmsData, runsData] = await Promise.all([fetchAlgorithms(), fetchAlgorithmRuns()]);
  algorithms.value = algorithmsData;
  runs.value = runsData;
}

function resetAlgorithmForm() {
  editingAlgorithmId.value = null;
  Object.assign(algorithmForm, { name: '', version: '', status: '已发布' });
}

function resetRunForm() {
  editingRunId.value = null;
  Object.assign(runForm, { scenario: '', algorithm: '', status: '待执行' });
}

function startEditAlgorithm(item: AlgorithmSummary) {
  editingAlgorithmId.value = item.id;
  Object.assign(algorithmForm, item);
}

function startEditRun(item: AlgorithmRunSummary) {
  editingRunId.value = item.id;
  Object.assign(runForm, item);
}

async function submitAlgorithm() {
  if (editingAlgorithmId.value) {
    await updateAlgorithm(editingAlgorithmId.value, { ...algorithmForm });
    feedback.value = '算法信息已更新。';
  } else {
    await createAlgorithm({ ...algorithmForm });
    feedback.value = '算法已创建。';
  }
  resetAlgorithmForm();
  await loadData();
}

async function submitRun() {
  if (editingRunId.value) {
    await updateAlgorithmRun(editingRunId.value, { ...runForm });
    feedback.value = '算法运行任务已更新。';
  } else {
    await createAlgorithmRun({ ...runForm });
    feedback.value = '算法运行任务已创建。';
  }
  resetRunForm();
  await loadData();
}

async function setRunStatus(id: string, status: AlgorithmRunSummary['status']) {
  await updateAlgorithmRunStatus(id, status);
  feedback.value = `运行任务状态已更新为${status}。`;
  await loadData();
}

async function removeAlgorithmRow(id: string) {
  if (!window.confirm('确认删除该算法吗？')) {
    return;
  }
  await deleteAlgorithm(id);
  feedback.value = '算法已删除。';
  await loadData();
}

async function removeRunRow(id: string) {
  if (!window.confirm('确认删除该运行任务吗？')) {
    return;
  }
  await deleteAlgorithmRun(id);
  feedback.value = '运行任务已删除。';
  await loadData();
}

onMounted(async () => {
  await loadData();
});
</script>

<style scoped>
.admin-card--form {
  display: grid;
  gap: 18px;
}

.admin-card__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.crud-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) 120px;
  gap: 12px;
}

.crud-form input,
.crud-form select {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #dbe4f2;
  border-radius: 12px;
  background: #f9fbff;
}

.admin-action,
.admin-submit,
.admin-link {
  border: 0;
  background: transparent;
  cursor: pointer;
}

.admin-action,
.admin-submit {
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2561ef, #49b2ff);
  color: #fff;
}

.admin-actions-cell {
  white-space: nowrap;
}

.admin-link {
  color: #2561ef;
}

.admin-link--danger {
  color: #d33d58;
  margin-left: 8px;
}

.crud-feedback {
  margin: 0;
  padding: 14px 16px;
  border-radius: 16px;
  background: #edf4ff;
  color: #2a58d4;
}

@media (max-width: 1280px) {
  .crud-form {
    grid-template-columns: 1fr;
  }
}
</style>
