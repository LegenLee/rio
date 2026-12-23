<script setup>
import { ELEVATION_LEVELS, RioRadio, RioRadioGroup, elevationVar } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const level = ref(1);
const shadow = computed(() => `var(${elevationVar(level.value)})`);
</script>

<template>
  <div class="card" :style="{ boxShadow: shadow }">
    <span class="title">level{{ level }}</span>
    <code class="variable">{{ elevationVar(level) }}</code>
  </div>

  <RioRadioGroup v-model="level" label="Elevation" class="levels">
    <label v-for="each in ELEVATION_LEVELS" :key="each" class="level">
      <RioRadio :value="each" />level{{ each }}
    </label>
  </RioRadioGroup>
</template>

<style scoped>
.card {
  display: grid;
  place-content: center;
  gap: 4px;
  inline-size: 240px;
  block-size: 160px;
  margin-inline-end: 24px;
  padding: 16px;
  border-radius: var(--rio-shape-corner-medium);
  background: var(--rio-color-surface-container-low);
  color: var(--rio-color-on-surface);
  text-align: center;
  transition: box-shadow var(--rio-motion-fast-effects);
}

.title {
  font: var(--rio-typescale-title-medium);
  letter-spacing: var(--rio-typescale-title-medium-tracking);
}

.variable {
  color: var(--rio-color-on-surface-variant);
  font-size: 12px;
}

.level {
  display: flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}
</style>
