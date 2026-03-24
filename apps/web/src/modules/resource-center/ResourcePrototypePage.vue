<template>
  <div class="proto-page">
    <header class="proto-page__header">
      <div>
        <span class="proto-page__eyebrow">资源中心</span>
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
          <h3>资源联动概览</h3>
          <span class="proto-chip proto-chip--light">Prototype Fit</span>
        </div>
        <div class="proto-list">
          <div class="proto-list__item">
            <strong>值班飞手</strong>
            <span>{{ pilots.filter((item) => item.status === 'on-duty').length }} 人在线</span>
          </div>
          <div class="proto-list__item">
            <strong>机场起降位</strong>
            <span>{{ airports.reduce((sum, item) => sum + item.pads, 0) }} 个</span>
          </div>
          <div class="proto-list__item">
            <strong>负载库存</strong>
            <span>{{ payloads.reduce((sum, item) => sum + item.stock, 0) }} 件</span>
          </div>
          <div class="proto-list__item">
            <strong>可用无人机</strong>
            <span>{{ drones.filter((item) => item.status === 'online').length }} 架</span>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import type { AirportSummary, DroneSummary, PayloadSummary, PilotSummary } from '@uav/shared';
import { fetchAirports, fetchDrones, fetchPayloads, fetchPilots } from '../../services/api';

const route = useRoute();
const drones = ref<DroneSummary[]>([]);
const airports = ref<AirportSummary[]>([]);
const payloads = ref<PayloadSummary[]>([]);
const pilots = ref<PilotSummary[]>([]);
const pageKey = computed(() => String(route.meta.pageKey ?? 'resource-overview'));

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    'resource-overview': '资源中心',
    'resource-drones': '无人机管理',
    'resource-airports': '机场管理',
    'resource-payloads': '负载管理',
    'resource-pilots': '飞手管理',
  };
  return map[pageKey.value] ?? '资源中心';
});

const pageDescription = computed(() => {
  const map: Record<string, string> = {
    'resource-overview': '对应原型资源中心总览，统一查看无人机、机场、负载和飞手状态。',
    'resource-drones': '按原型拆分出的无人机管理独立页，聚焦机型、机场和状态维护。',
    'resource-airports': '按原型拆分出的机场管理页，突出城市、起降位和挂载关系。',
    'resource-payloads': '按原型拆分出的负载管理页，查看库存与负载类型。',
    'resource-pilots': '按原型拆分出的飞手管理页，查看资质等级和值班状态。',
  };
  return map[pageKey.value] ?? '';
});

const metrics = computed(() => [
  { label: '无人机', value: `${drones.value.length}` },
  { label: '机场', value: `${airports.value.length}` },
  { label: '负载', value: `${payloads.value.length}` },
  { label: '飞手', value: `${pilots.value.length}` },
]);

const primaryColumns = computed(() => {
  switch (pageKey.value) {
    case 'resource-drones':
    case 'resource-overview':
      return ['编号', '机型', '所属机场', '状态'];
    case 'resource-airports':
      return ['名称', '城市', '起降位'];
    case 'resource-payloads':
      return ['名称', '类型', '库存'];
    default:
      return ['姓名', '等级', '状态'];
  }
});

const primaryFields = computed<Array<string>>(() => {
  switch (pageKey.value) {
    case 'resource-drones':
    case 'resource-overview':
      return ['code', 'model', 'airport', 'status'];
    case 'resource-airports':
      return ['name', 'city', 'pads'];
    case 'resource-payloads':
      return ['name', 'type', 'stock'];
    default:
      return ['name', 'level', 'status'];
  }
});

const primaryRows = computed<Array<Record<string, string | number>>>(() => {
  switch (pageKey.value) {
    case 'resource-drones':
    case 'resource-overview':
      return drones.value;
    case 'resource-airports':
      return airports.value;
    case 'resource-payloads':
      return payloads.value;
    default:
      return pilots.value;
  }
});

onMounted(async () => {
  const [droneData, airportData, payloadData, pilotData] = await Promise.all([
    fetchDrones(),
    fetchAirports(),
    fetchPayloads(),
    fetchPilots(),
  ]);
  drones.value = droneData;
  airports.value = airportData;
  payloads.value = payloadData;
  pilots.value = pilotData;
});
</script>
