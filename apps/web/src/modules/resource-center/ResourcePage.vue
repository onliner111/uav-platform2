<template>
  <div class="page-grid">
    <DomainPanel
      title="资源中心"
      description="资源中心已进入可操作阶段，支持无人机、机场、负载、飞手的直接维护。"
      status="Stage 7 Hardening"
      :items="summaryItems"
    />

    <p v-if="feedback" class="crud-feedback">{{ feedback }}</p>

    <section class="admin-grid admin-grid--wide">
      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>无人机档案</h3>
          <button type="button" class="admin-action" @click="resetDroneForm">新建无人机</button>
        </div>
        <form class="crud-form crud-form--quad" @submit.prevent="submitDrone">
          <input v-model="droneForm.code" placeholder="编号" />
          <input v-model="droneForm.model" placeholder="机型" />
          <input v-model="droneForm.airport" placeholder="机场" />
          <select v-model="droneForm.status">
            <option value="online">online</option>
            <option value="maintenance">maintenance</option>
            <option value="offline">offline</option>
          </select>
          <button type="submit" class="admin-submit admin-submit--full">
            {{ editingDroneId ? '保存无人机' : '新增无人机' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>编号</th>
              <th>机型</th>
              <th>机场</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="drone in drones" :key="drone.id">
              <td>{{ drone.code }}</td>
              <td>{{ drone.model }}</td>
              <td>{{ drone.airport }}</td>
              <td>{{ drone.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditDrone(drone)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeDroneRow(drone.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>机场管理</h3>
          <button type="button" class="admin-action" @click="resetAirportForm">新建机场</button>
        </div>
        <form class="crud-form" @submit.prevent="submitAirport">
          <input v-model="airportForm.name" placeholder="名称" />
          <input v-model="airportForm.city" placeholder="城市" />
          <input v-model.number="airportForm.pads" type="number" min="0" placeholder="机位" />
          <button type="submit" class="admin-submit">
            {{ editingAirportId ? '保存机场' : '新增机场' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>城市</th>
              <th>机位</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="airport in airports" :key="airport.id">
              <td>{{ airport.name }}</td>
              <td>{{ airport.city }}</td>
              <td>{{ airport.pads }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditAirport(airport)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removeAirportRow(airport.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>负载库存</h3>
          <button type="button" class="admin-action" @click="resetPayloadForm">新建负载</button>
        </div>
        <form class="crud-form" @submit.prevent="submitPayload">
          <input v-model="payloadForm.name" placeholder="名称" />
          <input v-model="payloadForm.type" placeholder="类型" />
          <input v-model.number="payloadForm.stock" type="number" min="0" placeholder="库存" />
          <button type="submit" class="admin-submit">
            {{ editingPayloadId ? '保存负载' : '新增负载' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>名称</th>
              <th>类型</th>
              <th>库存</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payload in payloads" :key="payload.id">
              <td>{{ payload.name }}</td>
              <td>{{ payload.type }}</td>
              <td>{{ payload.stock }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditPayload(payload)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removePayloadRow(payload.id)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </article>

      <article class="admin-card admin-card--form">
        <div class="admin-card__heading">
          <h3>飞手管理</h3>
          <button type="button" class="admin-action" @click="resetPilotForm">新建飞手</button>
        </div>
        <form class="crud-form" @submit.prevent="submitPilot">
          <input v-model="pilotForm.name" placeholder="姓名" />
          <input v-model="pilotForm.level" placeholder="等级" />
          <select v-model="pilotForm.status">
            <option value="on-duty">on-duty</option>
            <option value="training">training</option>
            <option value="offline">offline</option>
          </select>
          <button type="submit" class="admin-submit">
            {{ editingPilotId ? '保存飞手' : '新增飞手' }}
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>姓名</th>
              <th>等级</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="pilot in pilots" :key="pilot.id">
              <td>{{ pilot.name }}</td>
              <td>{{ pilot.level }}</td>
              <td>{{ pilot.status }}</td>
              <td class="admin-actions-cell">
                <button type="button" class="admin-link" @click="startEditPilot(pilot)">编辑</button>
                <button type="button" class="admin-link admin-link--danger" @click="removePilotRow(pilot.id)">删除</button>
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
import type { AirportSummary, DroneSummary, PayloadSummary, PilotSummary } from '@uav/shared';
import DomainPanel from '../../components/DomainPanel.vue';
import {
  createAirport,
  createDrone,
  createPayload,
  createPilot,
  deleteAirport,
  deleteDrone,
  deletePayload,
  deletePilot,
  fetchAirports,
  fetchDrones,
  fetchPayloads,
  fetchPilots,
  updateAirport,
  updateDrone,
  updatePayload,
  updatePilot,
} from '../../services/api';

const drones = ref<DroneSummary[]>([]);
const airports = ref<AirportSummary[]>([]);
const payloads = ref<PayloadSummary[]>([]);
const pilots = ref<PilotSummary[]>([]);
const feedback = ref('');

const editingDroneId = ref<string | null>(null);
const editingAirportId = ref<string | null>(null);
const editingPayloadId = ref<string | null>(null);
const editingPilotId = ref<string | null>(null);

const droneForm = reactive<Omit<DroneSummary, 'id'>>({
  code: '',
  model: '',
  airport: '',
  status: 'online',
});
const airportForm = reactive<Omit<AirportSummary, 'id'>>({
  name: '',
  city: '',
  pads: 0,
});
const payloadForm = reactive<Omit<PayloadSummary, 'id'>>({
  name: '',
  type: '',
  stock: 0,
});
const pilotForm = reactive<Omit<PilotSummary, 'id'>>({
  name: '',
  level: '',
  status: 'on-duty',
});

const summaryItems = computed(() => [
  { label: '无人机档案', value: `${drones.value.length} 架`, hint: '支持直接维护编号与状态' },
  { label: '机场点位', value: `${airports.value.length} 个`, hint: '机场与机位信息可直接编辑' },
  { label: '飞手资源', value: `${pilots.value.length} 人`, hint: '值守状态与等级可直接维护' },
]);

async function loadResourceData() {
  const [dronesData, airportsData, payloadsData, pilotsData] = await Promise.all([
    fetchDrones(),
    fetchAirports(),
    fetchPayloads(),
    fetchPilots(),
  ]);
  drones.value = dronesData;
  airports.value = airportsData;
  payloads.value = payloadsData;
  pilots.value = pilotsData;
}

function resetDroneForm() {
  editingDroneId.value = null;
  Object.assign(droneForm, { code: '', model: '', airport: '', status: 'online' });
}

function resetAirportForm() {
  editingAirportId.value = null;
  Object.assign(airportForm, { name: '', city: '', pads: 0 });
}

function resetPayloadForm() {
  editingPayloadId.value = null;
  Object.assign(payloadForm, { name: '', type: '', stock: 0 });
}

function resetPilotForm() {
  editingPilotId.value = null;
  Object.assign(pilotForm, { name: '', level: '', status: 'on-duty' });
}

function startEditDrone(item: DroneSummary) {
  editingDroneId.value = item.id;
  Object.assign(droneForm, item);
}

function startEditAirport(item: AirportSummary) {
  editingAirportId.value = item.id;
  Object.assign(airportForm, item);
}

function startEditPayload(item: PayloadSummary) {
  editingPayloadId.value = item.id;
  Object.assign(payloadForm, item);
}

function startEditPilot(item: PilotSummary) {
  editingPilotId.value = item.id;
  Object.assign(pilotForm, item);
}

async function submitDrone() {
  if (editingDroneId.value) {
    await updateDrone(editingDroneId.value, { ...droneForm });
    feedback.value = '无人机档案已更新。';
  } else {
    await createDrone({ ...droneForm });
    feedback.value = '无人机档案已创建。';
  }
  resetDroneForm();
  await loadResourceData();
}

async function submitAirport() {
  if (editingAirportId.value) {
    await updateAirport(editingAirportId.value, { ...airportForm });
    feedback.value = '机场信息已更新。';
  } else {
    await createAirport({ ...airportForm });
    feedback.value = '机场已创建。';
  }
  resetAirportForm();
  await loadResourceData();
}

async function submitPayload() {
  if (editingPayloadId.value) {
    await updatePayload(editingPayloadId.value, { ...payloadForm });
    feedback.value = '负载信息已更新。';
  } else {
    await createPayload({ ...payloadForm });
    feedback.value = '负载已创建。';
  }
  resetPayloadForm();
  await loadResourceData();
}

async function submitPilot() {
  if (editingPilotId.value) {
    await updatePilot(editingPilotId.value, { ...pilotForm });
    feedback.value = '飞手信息已更新。';
  } else {
    await createPilot({ ...pilotForm });
    feedback.value = '飞手已创建。';
  }
  resetPilotForm();
  await loadResourceData();
}

async function removeDroneRow(id: string) {
  if (!window.confirm('确认删除该无人机吗？')) {
    return;
  }
  await deleteDrone(id);
  feedback.value = '无人机已删除。';
  await loadResourceData();
}

async function removeAirportRow(id: string) {
  if (!window.confirm('确认删除该机场吗？')) {
    return;
  }
  await deleteAirport(id);
  feedback.value = '机场已删除。';
  await loadResourceData();
}

async function removePayloadRow(id: string) {
  if (!window.confirm('确认删除该负载吗？')) {
    return;
  }
  await deletePayload(id);
  feedback.value = '负载已删除。';
  await loadResourceData();
}

async function removePilotRow(id: string) {
  if (!window.confirm('确认删除该飞手吗？')) {
    return;
  }
  await deletePilot(id);
  feedback.value = '飞手已删除。';
  await loadResourceData();
}

onMounted(async () => {
  await loadResourceData();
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
  grid-template-columns: repeat(4, minmax(0, 1fr)) 120px;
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
  .admin-grid--wide {
    grid-template-columns: 1fr;
  }

  .crud-form,
  .crud-form--quad {
    grid-template-columns: 1fr;
  }
}
</style>
