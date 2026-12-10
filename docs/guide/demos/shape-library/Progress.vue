<script setup lang="ts">
import { RioSlider, createMorph, cubicsPath, materialShape } from '@rio-m3e/vue';
import { computed, ref } from 'vue';

// The two outlines' curves are paired here, once.
const morph = createMorph(materialShape('square'), materialShape('cookie-12-sided'));
const percent = ref(0);
/** The shape at the slider's progress */
const d = computed(() => cubicsPath(morph.cubics(percent.value / 100)));
</script>

<template>
  <svg class="shape" viewBox="0 0 1 1" aria-hidden="true">
    <path :d="d" />
  </svg>
  <div class="field">
    <label for="morph-progress">Progress: {{ percent }}%</label>
    <RioSlider id="morph-progress" v-model="percent" />
  </div>
</template>

<style scoped>
.shape {
  inline-size: 120px;
  block-size: 120px;
  fill: var(--rio-color-primary);
}

.field {
  display: grid;
  gap: 8px;
  inline-size: min(100%, 280px);
}
</style>
