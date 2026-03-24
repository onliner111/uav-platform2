<template>
  <div class="page-grid">
    <DomainPanel
      title="飞行任务"
      description="飞行任务与航线已支持新增、编辑、删除和任务状态推进。"
      status="Stage 7 Hardening"
      :items="summaryItems"
    />

    <p v-if="feedback" class="crud-feedback">{{ feedback }}</p>

    <section class="admin-grid admin-grid--wide">
      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>任务管理</h3>
          <button type="button" class="admin-action" @click="resetTaskForm">新建任务</button>
        </div>
        <form class="crud-form crud-form--quad" @submit.prevent="submitTask">
          <input v-model="taskForm.name" placeholder="任务名称" />
          <input v-model="taskForm.route" placeholder="关联航线" />
          <select v-model="taskForm.status">
            <option value="pending">pending</option>
            <option value="running">running</option>
            <option value="completed">completed</option>
          </select>
          <button type="submit" class="admin-submit admin-submit--full">
            {{ editingTaskId ? '保存任务' : '新增任务' }}
          </button>
        </form>

        <h3>任务管理</h3>
        <table>
          <thead>
            <tr>
              <th>任务</th>
              <th>航线</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="task in tasks" :key="task.id">
              <td>{{ task.name }}</td>
              <td>{{ task.route }}</td>
              <td>{{ task.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditTask(task)">编辑</button>
                <button type="button" class="admin-link" @click="setTaskStatus(task.id, 'running')">开始</button>
                <button type="button" class="admin-link" @click="setTaskStatus(task.id, 'completed')">完成</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeTaskRow(task.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>航线管理</h3>
          <button type="button" class="admin-action" @click="resetRouteForm">新建航线</button>
        </div>
        <form class="crud-form" @submit.prevent="submitRoute">
          <input v-model="routeForm.name" placeholder="航线名称" />
          <select v-model="routeForm.shape">
            <option value="点状">点状</option>
            <option value="面状">面状</option>
            <option value="环状">环状</option>
          </select>
          <input v-model.number="routeForm.waypoints" type="number" min="1" placeholder="航点数" />
          <button type="submit" class="admin-submit">
            {{ editingRouteId ? '保存航线' : '新增航线' }}
          </button>
        </form>

        <h3>航线管理</h3>
        <table>
          <thead>
            <tr>
              <th>航线</th>
              <th>形态</th>
              <th>航点数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="route in routes" :key="route.id">
              <td>{{ route.name }}</td>
              <td>{{ route.shape }}</td>
              <td>{{ route.waypoints }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditRoute(route)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeRouteRow(route.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card">
        <h3>飞行记录</h3>
        <table>
          <thead>
            <tr>
              <th>任务</th>
              <th>时长</th>
              <th>告警数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="record in records" :key="record.id">
              <td>{{ record.task }}</td>
              <td>{{ record.duration }}</td>
              <td>{{ record.alerts }}</td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card">
        <h3>媒体库</h3>
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>类型</th>
              <th>数量</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="mediaItem in media" :key="mediaItem.id">
              <td>{{ mediaItem.name }}</td>
              <td>{{ mediaItem.type }}</td>
              <td>{{ mediaItem.count }}</td>
            </tr>
          </tbody>
        </table>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import type { FlightTaskSummary, RouteSummary } from '@uav/shared';
import DomainPanel from '../../components/DomainPanel.vue';
import {
  createFlightTask,
  createRoute,
  deleteFlightTask,
  deleteRoute,
  fetchFlightMedia,
  fetchFlightRecords,
  fetchFlightTasks,
  fetchRoutes,
  updateFlightTask,
  updateFlightTaskStatus,
  updateRoute,
} from '../../services/api';

const tasks = ref<FlightTaskSummary[]>([]);
const routes = ref<RouteSummary[]>([]);
const records = ref<Array<{ id: string; task: string; duration: string; alerts: number }>>([]);
const media = ref<Array<{ id: string; name: string; type: string; count: number }>>([]);
const feedback = ref('');

const editingTaskId = ref<string | null>(null);
const editingRouteId = ref<string | null>(null);

const taskForm = reactive<Omit<FlightTaskSummary, 'id'>>({
  name: '',
  route: '',
  status: 'pending',
});

const routeForm = reactive<Omit<RouteSummary, 'id'>>({
  name: '',
  shape: '点状',
  waypoints: 1,
});

const summaryItems = computed(() => [
  { label: '任务池', value: `${tasks.value.length} 个`, hint: '支持任务状态推进' },
  { label: '航线模板', value: `${routes.value.length} 条`, hint: '支持航线新增与编辑' },
  { label: '飞行记录', value: `${records.value.length} 条`, hint: '飞行记录与媒体仍可联动回查' },
]);

async function loadData() {
  const [tasksData, routesData, recordsData, mediaData] = await Promise.all([
    fetchFlightTasks(),
    fetchRoutes(),
    fetchFlightRecords(),
    fetchFlightMedia(),
  ]);

  tasks.value = tasksData;
  routes.value = routesData;
  records.value = recordsData;
  media.value = mediaData;
}

function resetTaskForm() {
  editingTaskId.value = null;
  Object.assign(taskForm, { name: '', route: '', status: 'pending' });
}

function resetRouteForm() {
  editingRouteId.value = null;
  Object.assign(routeForm, { name: '', shape: '点状', waypoints: 1 });
}

function startEditTask(task: FlightTaskSummary) {
  editingTaskId.value = task.id;
  Object.assign(taskForm, task);
}

function startEditRoute(route: RouteSummary) {
  editingRouteId.value = route.id;
  Object.assign(routeForm, route);
}

async function submitTask() {
  if (editingTaskId.value) {
    await updateFlightTask(editingTaskId.value, { ...taskForm });
    feedback.value = '任务已更新。';
  } else {
    await createFlightTask({ ...taskForm });
    feedback.value = '任务已创建。';
  }
  resetTaskForm();
  await loadData();
}

async function submitRoute() {
  if (editingRouteId.value) {
    await updateRoute(editingRouteId.value, { ...routeForm });
    feedback.value = '航线已更新。';
  } else {
    await createRoute({ ...routeForm });
    feedback.value = '航线已创建。';
  }
  resetRouteForm();
  await loadData();
}

async function setTaskStatus(id: string, status: FlightTaskSummary['status']) {
  await updateFlightTaskStatus(id, status);
  feedback.value = `任务状态已切换为 ${status}。`;
  await loadData();
}

async function removeTaskRow(id: string) {
  if (!window.confirm('确认删除该任务吗？')) {
    return;
  }
  await deleteFlightTask(id);
  feedback.value = '任务已删除。';
  await loadData();
}

async function removeRouteRow(id: string) {
  if (!window.confirm('确认删除该航线吗？')) {
    return;
  }
  await deleteRoute(id);
  feedback.value = '航线已删除。';
  await loadData();
}

onMounted(async () => {
  await loadData();
});
</script>

<style scoped>
.admin-grid--wide {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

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

.crud-form--quad {
  grid-template-columns: repeat(3, minmax(0, 1fr)) 120px;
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
  color: #2561ef;
}

.admin-link--danger {
  color: #d33d58;
  margin-left: 8px;
}

@media (max-width: 1280px) {
  .admin-grid--wide {
    grid-template-columns: 1fr;
  }

  .crud-form,
  .crud-form--quad {
    grid-template-columns: 1fr;
  }
}
</style>
