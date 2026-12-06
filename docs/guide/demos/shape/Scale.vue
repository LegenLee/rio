<script setup lang="ts">
import { SHAPE_CORNERS, shapeVar } from '@rio-m3e/tokens';
</script>

<template>
  <div class="scale">
    <figure v-for="corner in SHAPE_CORNERS" :key="corner" class="step">
      <div class="tile" :style="{ borderRadius: `var(${shapeVar(corner)})` }" />
      <figcaption>{{ corner }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.scale {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 16px;
  inline-size: 100%;
}

.step {
  display: grid;
  justify-items: center;
  gap: 8px;
  margin: 0;
}

.tile {
  inline-size: 88px;
  block-size: 88px;
  background: var(--rio-color-primary-container);
}

figcaption {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-medium);
  letter-spacing: var(--rio-typescale-label-medium-tracking);
  text-align: center;
}
</style>
