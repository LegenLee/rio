<script setup lang="ts">
import { mdiInformationOutline } from '@mdi/js';
import { RioButton, RioIcon, RioSideSheet } from '@rio-m3e/vue';
import { ref } from 'vue';

const DETAILS = [
  ['Taken', 'May 14, 2026, 6:42 PM'],
  ['Camera', 'Pixel 9, 24 mm'],
  ['Size', '4080 × 3072, 3.1 MB'],
  ['Place', 'Jeju, South Korea'],
];
const open = ref(false);
</script>

<template>
  <RioButton variant="tonal" @click="open = true">
    <template #icon><RioIcon :icon="{ type: 'svg', path: mdiInformationOutline }" /></template>
    Details
  </RioButton>
  <!-- Over the page, above a scrim: Escape or a click on the scrim closes it. -->
  <RioSideSheet v-model:open="open" modal headline="Details">
    <dl class="details">
      <template v-for="[term, value] in DETAILS" :key="term">
        <dt>{{ term }}</dt>
        <dd>{{ value }}</dd>
      </template>
    </dl>
  </RioSideSheet>
</template>

<style scoped>
.details {
  margin: 0;
  font: var(--rio-typescale-body-large);
}

.details dt {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-large);
}

.details dd {
  margin: 4px 0 16px;
  color: var(--rio-color-on-surface);
}
</style>
