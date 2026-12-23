<script setup lang="ts">
import { mdiPlus } from '@mdi/js';
import { RioButton, RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <div class="row">
    <RioButton>
      <template #icon><RioIcon :icon="{ type: 'svg', path: mdiPlus }" /></template>
      Create
    </RioButton>
    <RioButton variant="tonal">Tonal</RioButton>
    <RioButton variant="outlined">Outlined</RioButton>
    <RioButton variant="elevated">Elevated</RioButton>
  </div>
</template>
