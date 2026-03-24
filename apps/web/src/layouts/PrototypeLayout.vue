<template>
  <div class="prototype-layout">
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router';
</script>

<style scoped>
.prototype-layout {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  background: #09152a;
  overflow: hidden;
}
</style>
