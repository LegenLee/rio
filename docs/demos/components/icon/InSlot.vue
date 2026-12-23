<script setup>
import { mdiPlus } from '@mdi/js';
import { RioButton, RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <!-- The button sizes the icon. -->
  <RioButton variant="tonal">
    <template #icon><RioIcon :icon="{ type: 'svg', path: mdiPlus }" /></template>
    Add
  </RioButton>
  <!-- The icon's own size wins. -->
  <RioButton variant="tonal">
    <template #icon><RioIcon :icon="{ type: 'svg', path: mdiPlus }" :size="28" /></template>
    Add
  </RioButton>
</template>
