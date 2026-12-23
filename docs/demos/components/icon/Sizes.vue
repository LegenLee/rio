<script setup>
import { mdiStarOutline } from '@mdi/js';
import { RioIcon } from '@rio-m3e/vue';

const SIZES = [20, 24, 40, 48];
</script>

<template>
  <figure v-for="size in SIZES" :key="size">
    <RioIcon :icon="{ type: 'svg', path: mdiStarOutline }" :size="size" />
    <figcaption>{{ size }}px</figcaption>
  </figure>
</template>

<style scoped>
figure {
  display: grid;
  align-self: end;
  justify-items: center;
  gap: 4px;
  margin: 0;
  font: var(--rio-typescale-label-medium);
}
</style>
