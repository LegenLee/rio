<script setup lang="ts">
import { mdiPencilOutline, mdiPlus } from '@mdi/js';
import { RioFab, RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <div class="row">
    <RioFab label="Add">
      <RioIcon :icon="{ type: 'svg', path: mdiPlus }" />
    </RioFab>
    <RioFab label="Add" size="medium" variant="filled">
      <RioIcon :icon="{ type: 'svg', path: mdiPlus }" />
    </RioFab>
    <RioFab label="Compose" extended color="tertiary">
      <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
    </RioFab>
  </div>
</template>
