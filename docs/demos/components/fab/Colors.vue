<script setup>
import { mdiPencilOutline } from '@mdi/js';
import { RioFab, RioIcon } from '@rio-m3e/vue';

const variants = ['tonal', 'filled'];
const colors = ['primary', 'secondary', 'tertiary'];
</script>

<template>
  <div v-for="variant in variants" :key="variant" class="row">
    <RioFab
      v-for="color in colors"
      :key="color"
      :label="`Compose, ${variant} ${color}`"
      :variant="variant"
      :color="color"
    >
      <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
    </RioFab>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  gap: 16px;
}
</style>
