<template>
  <section class="domain-panel">
    <header class="domain-panel__header">
      <div>
        <h3>{{ title }}</h3>
        <p>{{ description }}</p>
      </div>
      <span class="domain-panel__status">{{ status }}</span>
    </header>

    <div class="domain-panel__body">
      <article v-for="item in items" :key="item.label" class="domain-panel__card">
        <strong>{{ item.label }}</strong>
        <span>{{ item.value }}</span>
        <small>{{ item.hint }}</small>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
type PanelItem = {
  label: string;
  value: string;
  hint: string;
};

defineProps<{
  title: string;
  description: string;
  status: string;
  items: PanelItem[];
}>();
</script>

