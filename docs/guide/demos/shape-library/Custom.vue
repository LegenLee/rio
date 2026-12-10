<script setup lang="ts">
import { mdiShield } from '@mdi/js';
import {
  cubicsPath,
  featuresFromSvgPath,
  normalizePolygon,
  polygonFromFeatures,
  roundedPolygon,
  starPolygon,
} from '@rio-m3e/vue';

/** Each shape's outline, fitted to the square from (0, 0) to (1, 1) as the Material shapes are */
const shapes = [
  {
    name: 'roundedPolygon',
    polygon: roundedPolygon({ numVertices: 3, rounding: { radius: 0.2 } }),
  },
  {
    name: 'starPolygon',
    polygon: starPolygon({ numVerticesPerRadius: 6, innerRadius: 0.7, rounding: { radius: 0.12 } }),
  },
  // An icon's path, from Material Design Icons. An app keeps the features as text instead:
  // `serializeFeatures` once, then `parseFeatures`.
  { name: 'featuresFromSvgPath', polygon: polygonFromFeatures(featuresFromSvgPath(mdiShield)) },
].map(({ name, polygon }) => ({ name, d: cubicsPath(normalizePolygon(polygon).cubics) }));
</script>

<template>
  <div class="row">
    <figure v-for="shape in shapes" :key="shape.name" class="item">
      <svg class="shape" viewBox="0 0 1 1" aria-hidden="true">
        <path :d="shape.d" />
      </svg>
      <figcaption>{{ shape.name }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
}

.item {
  display: grid;
  justify-items: center;
  gap: 8px;
  margin: 0;
}

.shape {
  inline-size: 80px;
  block-size: 80px;
  fill: var(--rio-color-secondary);
}

figcaption {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-medium);
  letter-spacing: var(--rio-typescale-label-medium-tracking);
}
</style>
