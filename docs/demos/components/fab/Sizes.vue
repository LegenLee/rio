<script setup>
import { mdiPencilOutline } from '@mdi/js';
import { RioFab, RioIcon } from '@rio-m3e/vue';

const sizes = ['small', 'medium', 'large'];
</script>

<template>
  <RioFab v-for="size in sizes" :key="size" label="Compose" :size="size">
    <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
  </RioFab>
</template>
