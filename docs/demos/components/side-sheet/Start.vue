<script setup>
import { RioButton, RioCheckbox, RioSideSheet } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const PLANTS = [
  { name: 'Monstera', light: 'Shade' },
  { name: 'Lavender', light: 'Full sun' },
  { name: 'Snake plant', light: 'Shade' },
  { name: 'Rosemary', light: 'Full sun' },
];
const open = ref(false);
const shadeOnly = ref(false);
const results = computed(() => PLANTS.filter(({ light }) => !shadeOnly.value || light === 'Shade'));
</script>

<template>
  <div class="layout">
    <!-- At the start: before the content -->
    <RioSideSheet v-model:open="open" side="start" headline="Filters">
      <label class="row"><RioCheckbox v-model="shadeOnly" />Grows in shade</label>
    </RioSideSheet>
    <div class="content">
      <RioButton variant="tonal" :aria-expanded="open" @click="open = !open">Filters</RioButton>
      <p v-for="{ name } in results" :key="name">{{ name }}</p>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  block-size: 320px;
  inline-size: 100%;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
}

.content {
  display: flex;
  flex: auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  min-inline-size: 0;
  padding: 24px;
  color: var(--rio-color-on-surface);
}

.content p {
  margin: 0;
}

.row {
  display: flex;
  align-items: center;
  /* The checkbox's 48px target starts at the content's edge; its box sits 15px in. */
  margin-inline-start: -15px;
}
</style>
