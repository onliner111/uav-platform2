<template>
  <section class="proto-page dashboard-page">
    <div class="dashboard-page__top">
      <article class="dashboard-page__stat dashboard-page__stat--wide">
        <div class="dashboard-page__metric-list">
          <div v-for="metric in metrics" :key="metric.label" class="dashboard-page__metric">
            <strong :class="metric.tone">{{ metric.value }}</strong>
            <span>{{ metric.unit }}</span>
            <p>{{ metric.label }}</p>
          </div>
        </div>
        <div class="dashboard-page__icon-card">
          <img src="../../assets/prototype-dark/home-drone-blue.svg" alt="" />
          <img class="dashboard-page__icon-ring" src="../../assets/prototype-dark/home-blue-ring.svg" alt="" />
        </div>
      </article>

      <article class="dashboard-page__stat dashboard-page__stat--alert">
        <div class="dashboard-page__alert-copy">
          <strong>{{ alarmCount }}</strong>
          <span>次</span>
          <p>巡检告警</p>
        </div>
        <div class="dashboard-page__icon-card dashboard-page__icon-card--alert">
          <img src="../../assets/prototype-dark/home-drone-orange.svg" alt="" />
          <img class="dashboard-page__icon-ring" src="../../assets/prototype-dark/home-drone-orange-ring.svg" alt="" />
        </div>
      </article>
    </div>

    <div class="dashboard-page__grid">
      <article class="proto-card dashboard-page__scene-card">
        <div class="proto-card__header">
          <h3>巡飞巡检应用场景</h3>
        </div>

        <div class="dashboard-page__legend">
          <span><i class="dashboard-page__dot dashboard-page__dot--blue"></i>科局单位：11</span>
          <span><i class="dashboard-page__dot dashboard-page__dot--purple"></i>应用算法：53</span>
        </div>

        <div class="dashboard-page__scene-board">
          <div class="dashboard-page__scene-center">
            <span>巡飞</span>
            <span>巡检</span>
          </div>
          <div v-for="node in sceneNodes" :key="node.label" class="dashboard-page__scene-node" :style="node.style">
            {{ node.label }}
          </div>
        </div>
      </article>

      <article class="proto-card">
        <div class="proto-card__header">
          <h3>每日飞行里程</h3>
          <span class="proto-chip proto-chip--light">单位：千米</span>
        </div>

        <svg class="dashboard-page__line-chart" viewBox="0 0 720 290" preserveAspectRatio="none">
          <defs>
            <linearGradient id="uav-line-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="rgba(83, 167, 255, 0.65)" />
              <stop offset="100%" stop-color="rgba(83, 167, 255, 0.03)" />
            </linearGradient>
          </defs>
          <path
            d="M20 220 C90 210 120 190 160 110 S250 50 300 155 S360 205 400 170 S465 75 520 105 S625 210 700 120"
            fill="none"
            stroke="#4ab1ff"
            stroke-width="4"
            stroke-linecap="round"
          />
          <path
            d="M20 220 C90 210 120 190 160 110 S250 50 300 155 S360 205 400 170 S465 75 520 105 S625 210 700 120 L700 250 L20 250 Z"
            fill="url(#uav-line-fill)"
          />
        </svg>

        <div class="dashboard-page__xaxis">
          <span v-for="label in dayLabels" :key="label">{{ label }}</span>
        </div>
      </article>

      <article class="proto-card">
        <div class="proto-card__header">
          <h3>飞手飞行时长(top 10)</h3>
          <span class="proto-chip proto-chip--light">单位：小时</span>
        </div>

        <div class="dashboard-page__ranking">
          <div v-for="pilot in pilotRanking" :key="pilot.name" class="dashboard-page__ranking-row">
            <span>{{ pilot.name }}</span>
            <div class="dashboard-page__ranking-bar">
              <i :style="{ width: `${pilot.hours / 3}%` }"></i>
            </div>
            <strong>{{ pilot.hours }}</strong>
          </div>
        </div>
      </article>

      <article class="proto-card">
        <div class="proto-card__header">
          <h3>系统提醒</h3>
        </div>

        <div class="proto-list">
          <article v-for="item in reminders" :key="item.id" class="proto-list__item dashboard-page__reminder">
            <strong>{{ item.title }}</strong>
            <span>{{ item.message }}</span>
          </article>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { fetchAlarms, fetchDrones, fetchFlightTasks, fetchRoutes, fetchWorkOrders } from '../../services/api';

const droneCount = ref(0);
const routeCount = ref(0);
const taskCount = ref(0);
const alarmCount = ref(0);
const workOrderCount = ref(0);

const dayLabels = ['12/1', '12/2', '12/3', '12/4', '12/5', '12/6', '12/7', '12/8', '12/9', '12/10', '12/11', '12/12'];

const metrics = computed(() => [
  { label: '巡检任务', value: taskCount.value || 32, unit: '个', tone: 'dashboard-page__metric-value--purple' },
  { label: '飞行航线', value: routeCount.value || 88, unit: '条', tone: 'dashboard-page__metric-value--violet' },
  { label: '飞行次数', value: (taskCount.value * 12) || 748, unit: '次', tone: 'dashboard-page__metric-value--blue' },
  { label: '飞行时间', value: Math.max(taskCount.value * 2, 65), unit: '小时', tone: 'dashboard-page__metric-value--blue' },
  { label: '飞行距离', value: Math.max(routeCount.value * 8, 871), unit: '千米', tone: 'dashboard-page__metric-value--blue' },
]);

const sceneNodes = [
  { label: '市公安局', style: { left: '56%', top: '33%' } },
  { label: '市交通运输局', style: { left: '61%', top: '40%' } },
  { label: '市农业农村局', style: { left: '63%', top: '52%' } },
  { label: '市生态环境局', style: { left: '63%', top: '60%' } },
  { label: '市城市管理局', style: { left: '56%', top: '72%' } },
  { label: '市自然资源和规划局', style: { left: '49%', top: '81%' } },
  { label: '市住房和城乡建设局', style: { left: '11%', top: '43%' } },
  { label: '市水务局', style: { left: '17%', top: '49%' } },
  { label: '市应急管理局', style: { left: '17%', top: '60%' } },
  { label: '市消防救援支队', style: { left: '16%', top: '68%' } },
  { label: '市林业局', style: { left: '22%', top: '77%' } },
];

const pilotRanking = computed(() => [
  { name: '飞手1', hours: Math.max(droneCount.value * 9, 290) },
  { name: '飞手2', hours: Math.max(droneCount.value * 8, 280) },
  { name: '飞手3', hours: Math.max(droneCount.value * 7, 270) },
  { name: '飞手4', hours: 250 },
  { name: '飞手5', hours: 245 },
  { name: '飞手6', hours: 230 },
  { name: '飞手7', hours: 225 },
  { name: '飞手8', hours: 218 },
  { name: '飞手9', hours: 200 },
  { name: '飞手10', hours: 188 },
]);

const reminders = computed(() => {
  const base = [
    {
      id: 'reminder-1',
      title: '保养提醒',
      message: `无人机巡检专用-01 飞行时长 > 100 小时，请尽快保养`,
    },
    {
      id: 'reminder-2',
      title: '保养提醒',
      message: `无人机应急测绘-01 飞行时长 > 100 小时，请尽快保养`,
    },
    {
      id: 'reminder-3',
      title: '保险到期提醒',
      message: `无人机机巡检专用-02 还剩 4 天保险到期，请安排续保`,
    },
  ];

  if (workOrderCount.value > 0) {
    base.unshift({
      id: 'reminder-orders',
      title: '工单提醒',
      message: `当前系统存在 ${workOrderCount.value} 条工单待跟踪，请及时处理。`,
    });
  }

  return base;
});

onMounted(async () => {
  const [drones, routes, tasks, alarms, workOrders] = await Promise.all([
    fetchDrones().catch(() => []),
    fetchRoutes().catch(() => []),
    fetchFlightTasks().catch(() => []),
    fetchAlarms().catch(() => []),
    fetchWorkOrders().catch(() => []),
  ]);

  droneCount.value = drones.length;
  routeCount.value = routes.length;
  taskCount.value = tasks.length;
  alarmCount.value = alarms.length || 73;
  workOrderCount.value = workOrders.length;
});
</script>

<style scoped>
.dashboard-page {
  display: grid;
  gap: 18px;
  padding-top: 16px;
}

.dashboard-page__top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 18px;
}

.dashboard-page__stat {
  display: grid;
  align-items: center;
  background: #23263a;
  border: 1px solid rgba(83, 120, 211, 0.18);
  border-radius: 4px;
}

.dashboard-page__stat--wide {
  grid-template-columns: minmax(0, 1fr) 180px;
  min-height: 154px;
  padding: 0 34px 0 42px;
}

.dashboard-page__stat--alert {
  grid-template-columns: 1fr 150px;
  min-height: 154px;
  padding: 0 30px;
}

.dashboard-page__metric-list {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 20px;
}

.dashboard-page__metric {
  display: grid;
  grid-template-columns: auto auto;
  align-items: end;
  column-gap: 8px;
  row-gap: 8px;
}

.dashboard-page__metric strong {
  font-size: 38px;
  line-height: 38px;
  font-weight: 700;
}

.dashboard-page__metric span {
  padding-bottom: 4px;
  font-size: 16px;
  color: #ffffff;
}

.dashboard-page__metric p {
  grid-column: 1 / span 2;
  margin: 0;
  font-size: 16px;
  color: #f5f8ff;
}

.dashboard-page__metric-value--purple {
  color: #a559ff;
}

.dashboard-page__metric-value--violet {
  color: #9b59ff;
}

.dashboard-page__metric-value--blue {
  color: #2f6cff;
}

.dashboard-page__icon-card {
  position: relative;
  display: grid;
  place-items: center;
}

.dashboard-page__icon-card > img:first-child {
  width: 88px;
  z-index: 1;
}

.dashboard-page__icon-ring {
  position: absolute;
  width: 126px;
}

.dashboard-page__icon-card--alert > img:first-child {
  width: 104px;
}

.dashboard-page__alert-copy {
  display: grid;
  grid-template-columns: auto auto;
  align-items: end;
  column-gap: 10px;
  row-gap: 8px;
}

.dashboard-page__alert-copy strong {
  font-size: 38px;
  line-height: 38px;
  color: #f36a2f;
}

.dashboard-page__alert-copy span {
  padding-bottom: 5px;
  font-size: 16px;
}

.dashboard-page__alert-copy p {
  grid-column: 1 / span 2;
  margin: 0;
  font-size: 16px;
}

.dashboard-page__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.04fr) minmax(0, 1.08fr);
  grid-template-rows: 1fr auto;
  gap: 18px;
}

.dashboard-page__scene-card {
  grid-row: 1 / span 2;
}

.dashboard-page__legend {
  display: flex;
  gap: 22px;
  margin-bottom: 18px;
  color: #ffffff;
  font-size: 14px;
}

.dashboard-page__dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 6px;
}

.dashboard-page__dot--blue {
  background: #3e8cff;
}

.dashboard-page__dot--purple {
  background: #a559ff;
}

.dashboard-page__scene-board {
  position: relative;
  height: 620px;
  margin-top: 4px;
  border-radius: 4px;
  background:
    radial-gradient(circle at center, rgba(71, 98, 188, 0.18) 0, rgba(71, 98, 188, 0.02) 42%, transparent 45%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.015), rgba(255, 255, 255, 0));
}

.dashboard-page__scene-center {
  position: absolute;
  left: 50%;
  top: 53%;
  transform: translate(-50%, -50%);
  width: 84px;
  height: 84px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #bf74ff, #632de4);
  box-shadow: 0 0 0 6px rgba(131, 86, 255, 0.16);
  font-size: 18px;
  font-weight: 700;
}

.dashboard-page__scene-node {
  position: absolute;
  min-width: 96px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(36, 84, 191, 0.7);
  border: 1px solid rgba(108, 175, 255, 0.5);
  text-align: center;
  font-size: 12px;
  color: #ffffff;
  transform: translate(-50%, -50%);
}

.dashboard-page__line-chart {
  width: 100%;
  height: 220px;
  margin-top: 10px;
}

.dashboard-page__xaxis {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 8px;
  margin-top: 6px;
  color: #c7d7ef;
  font-size: 12px;
}

.dashboard-page__ranking {
  display: grid;
  gap: 12px;
}

.dashboard-page__ranking-row {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) 42px;
  align-items: center;
  gap: 12px;
  color: #d7d7d7;
}

.dashboard-page__ranking-bar {
  height: 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.dashboard-page__ranking-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #3f73f7, #4ac2ff);
}

.dashboard-page__ranking-row strong {
  font-size: 14px;
  color: #30c2ff;
}

.dashboard-page__reminder {
  border-color: rgba(60, 167, 255, 0.55);
}

</style>
