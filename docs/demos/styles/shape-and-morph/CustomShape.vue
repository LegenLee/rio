<script setup>
import {
  RioSlider,
  RioSwitch,
  cubicsPath,
  normalizePolygon,
  roundedPolygon,
  starPolygon,
} from '@rio-m3e/vue';
import { computed, ref } from 'vue';

const vertices = ref(5);
const radius = ref(0.3);
const smoothing = ref(0);
const star = ref(false);

const path = computed(() => {
  const rounding = { radius: radius.value, smoothing: smoothing.value };
  const polygon = star.value
    ? starPolygon({ numVerticesPerRadius: vertices.value, innerRadius: 0.6, rounding })
    : roundedPolygon({ numVertices: vertices.value, rounding });
  // From the (-1, -1) to (1, 1) the shapes are made in, to the viewBox's (0, 0) to (1, 1)
  return cubicsPath(normalizePolygon(polygon).cubics);
});
</script>

<template>
  <svg class="shape" viewBox="0 0 1 1" role="img" aria-label="The shape">
    <path :d="path" />
  </svg>

  <div class="controls">
    <label class="control">
      <span>Vertices: {{ vertices }}</span>
      <RioSlider v-model="vertices" :min="3" :max="12" />
    </label>
    <label class="control">
      <span>Radius: {{ radius.toFixed(2) }}</span>
      <RioSlider v-model="radius" :min="0" :max="0.5" :step="0.05" />
    </label>
    <label class="control">
      <span>Smoothing: {{ smoothing.toFixed(1) }}</span>
      <RioSlider v-model="smoothing" :min="0" :max="1" :step="0.1" />
    </label>
    <label class="switch"><RioSwitch v-model="star" /> Star</label>
  </div>
</template>

<style scoped>
.shape {
  inline-size: 160px;
  block-size: 160px;
  margin-inline-end: 24px;
  fill: var(--rio-color-primary);
}

.controls {
  display: grid;
  flex: 1 1 240px;
  gap: 8px;
}

.control {
  display: grid;
}

.switch {
  display: inline-flex;
  align-items: center;
  gap: 16px;
}
</style>
