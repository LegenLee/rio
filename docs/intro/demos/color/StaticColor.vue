<script setup lang="ts">
import { mdiCheckCircleOutline } from '@mdi/js';
import { RioButton, RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <!-- The theme has staticColors: { success: '#2e7d32' }. -->
  <p class="saved" role="status">
    <RioIcon :icon="{ type: 'svg', path: mdiCheckCircleOutline }" />
    Changes saved
  </p>
  <RioButton color="success">Publish</RioButton>
  <RioButton color="success" variant="tonal">Publish</RioButton>
</template>

<style scoped>
.saved {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 12px 16px;
  border-radius: var(--rio-shape-corner-medium);
  background: var(--rio-color-success-container);
  color: var(--rio-color-on-success-container);
  font: var(--rio-typescale-label-large);
  letter-spacing: var(--rio-typescale-label-large-tracking);
}
</style>
