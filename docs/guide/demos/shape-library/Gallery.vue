<script setup lang="ts">
import { MATERIAL_SHAPES, cubicsPath, materialShape } from '@rio-m3e/vue';

/** Each shape's outline as SVG path data, written once */
const shapes = MATERIAL_SHAPES.map((name) => ({
  name,
  d: cubicsPath(materialShape(name).cubics),
}));
</script>

<template>
  <div class="gallery">
    <figure v-for="shape in shapes" :key="shape.name" class="item">
      <!-- The shapes fill the square from (0, 0) to (1, 1) -->
      <svg class="shape" viewBox="0 0 1 1" aria-hidden="true">
        <path :d="shape.d" />
      </svg>
      <figcaption>{{ shape.name }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 16px;
  inline-size: 100%;
}

.item {
  display: grid;
  justify-items: center;
  gap: 8px;
  margin: 0;
}

.shape {
  inline-size: 64px;
  block-size: 64px;
  fill: var(--rio-color-primary);
}

figcaption {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-medium);
  letter-spacing: var(--rio-typescale-label-medium-tracking);
  text-align: center;
}
</style>
