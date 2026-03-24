<template>
  <div class="axure-content-page">
    <div v-if="frameSrc" class="axure-content-page__viewport">
      <div class="axure-content-page__surface" :style="surfaceStyle">
        <iframe
          ref="frameRef"
          class="axure-content-page__frame"
          :src="shellSrc"
          :title="pageTitle"
          scrolling="auto"
          :style="frameStyle"
          @load="handleShellLoad"
        />
      </div>
    </div>
    <div v-else class="axure-content-page__missing">
      <p>{{ pageTitle }}</p>
      <span>未找到对应原型页映射</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  axurePageFileByKey,
  getPrototypeScale,
  prototypePages,
  prototypeScaleViewport,
  prototypeViewportSizes,
} from '../../core/prototype';

const route = useRoute();
const frameRef = ref<HTMLIFrameElement | null>(null);
const syncTimer = ref<number | null>(null);
const scale = ref(1);
const LOCAL_PROTOTYPE_BASE = '/prototype-mirror/';
const darkShellKeys = new Set([
  'dashboard-home',
  'flight-tasks',
  'flight-routes',
  'flight-route-point',
  'flight-route-area',
  'flight-route-loop',
  'flight-dispatch',
  'flight-console',
  'flight-records',
  'flight-record-detail',
  'flight-alert-detail',
  'flight-alert-verify',
  'flight-media-images',
  'flight-media-videos',
  'resource-overview',
  'resource-drones',
  'resource-airports',
  'resource-payloads',
  'resource-pilots',
  'alarm-center',
  'alarm-verify',
  'alarm-view',
  'work-order-center',
  'work-order-all',
  'work-order-pending',
  'work-order-detail',
  'work-order-completed',
]);
const pageKey = computed(() => String(route.meta.pageKey ?? ''));
const pageTitle = computed(() => {
  const page = prototypePages.find((item) => item.key === pageKey.value);
  return page?.label ?? '原型页面';
});
const shellType = computed<'dark' | 'light'>(() => (darkShellKeys.has(pageKey.value) ? 'dark' : 'light'));
const shellSrc = computed(() =>
  shellType.value === 'dark' ? `${LOCAL_PROTOTYPE_BASE}${encodeURI('框架.html')}` : `${LOCAL_PROTOTYPE_BASE}${encodeURI('框架_1.html')}`,
);
const innerFrameId = computed(() => (shellType.value === 'dark' ? 'u21_input' : 'u0_input'));
const viewportSize = computed(() =>
  shellType.value === 'dark' ? prototypeViewportSizes.darkShell : prototypeViewportSizes.lightShell,
);
const frameSrc = computed(() => {
  const filename = axurePageFileByKey[pageKey.value];
  return filename ? `${LOCAL_PROTOTYPE_BASE}${encodeURI(filename)}` : '';
});
const surfaceStyle = computed(() => ({
  width: `${viewportSize.value.width * scale.value}px`,
  height: `${viewportSize.value.height * scale.value}px`,
}));
const frameStyle = computed(() => ({
  width: `${viewportSize.value.width}px`,
  height: `${viewportSize.value.height}px`,
  transform: `scale(${scale.value})`,
  transformOrigin: 'top left',
}));

watch([frameSrc, shellSrc, shellType], async () => {
  await nextTick();
  updateScale();
  startSyncLoop();
});

onMounted(() => {
  updateScale();
  window.addEventListener('resize', updateScale);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateScale);
  stopSyncLoop();
});

function updateScale() {
  scale.value = getPrototypeScale(window.innerWidth, window.innerHeight, prototypeScaleViewport, 24);
}

function normalizeFrameSrc(value: string | null) {
  if (!value) {
    return '';
  }

  try {
    return new URL(value, window.location.origin).toString();
  } catch {
    return value;
  }
}

function hideDocumentScroll(doc: Document) {
  doc.documentElement.style.overflow = 'hidden';
  doc.documentElement.style.background = '#09152a';
  doc.body.style.overflow = 'hidden';
  doc.body.style.margin = '0';
  doc.body.style.background = '#09152a';
}

function syncInnerFrame() {
  const frame = frameRef.value;
  const targetSrc = frameSrc.value;
  if (!frame || !targetSrc) {
    return false;
  }

  try {
    const shellDoc = frame.contentWindow?.document;
    if (!shellDoc) {
      return false;
    }

    hideDocumentScroll(shellDoc);
    const innerFrame = shellDoc.getElementById(innerFrameId.value) as HTMLIFrameElement | null;
    if (!innerFrame) {
      return false;
    }

    const normalizedTarget = normalizeFrameSrc(targetSrc);
    const normalizedCurrent = normalizeFrameSrc(innerFrame.getAttribute('src') ?? innerFrame.src);
    innerFrame.scrolling = 'no';
    innerFrame.style.overflow = 'hidden';
    innerFrame.style.border = '0';
    if (normalizedCurrent !== normalizedTarget) {
      innerFrame.src = normalizedTarget;
      innerFrame.setAttribute('src', targetSrc);
    }

    const innerDoc = innerFrame.contentWindow?.document;
    if (innerDoc) {
      hideDocumentScroll(innerDoc);
    }
    return true;
  } catch {
    return false;
  }
}

function stopSyncLoop() {
  if (syncTimer.value !== null) {
    window.clearInterval(syncTimer.value);
    syncTimer.value = null;
  }
}

function startSyncLoop() {
  stopSyncLoop();
  const startedAt = Date.now();
  syncInnerFrame();
  syncTimer.value = window.setInterval(() => {
    syncInnerFrame();
    if (Date.now() - startedAt > 3200) {
      stopSyncLoop();
    }
  }, 120);
}

function handleShellLoad() {
  updateScale();
  startSyncLoop();
}
</script>

<style scoped>
.axure-content-page {
  width: 100%;
  height: 100vh;
  background: #09152a;
  padding: 24px;
  box-sizing: border-box;
  overflow: hidden;
}

.axure-content-page__viewport {
  width: 100%;
  height: calc(100vh - 48px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow: hidden;
}

.axure-content-page__surface {
  position: relative;
  flex: 0 0 auto;
}

.axure-content-page__frame {
  border: 0;
  display: block;
  background: #09152a;
  overflow: hidden;
}

.axure-content-page__missing {
  width: 100%;
  height: 100vh;
  display: grid;
  place-items: center;
  gap: 8px;
  color: #d7d7d7;
}

.axure-content-page__missing p,
.axure-content-page__missing span {
  margin: 0;
}

@media (max-width: 900px) {
  .axure-content-page {
    padding: 16px;
  }

  .axure-content-page__viewport {
    height: calc(100vh - 32px);
  }
}
</style>
