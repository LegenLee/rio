<script setup lang="ts">
import { mdiEmailOutline } from '@mdi/js';
import { RioBadge, RioIcon } from '@rio-m3e/vue';

const COUNTS = [1, 42, 999, 1000];
</script>

<template>
  <!-- Up to `max`, 999 by default, then `max` and a plus -->
  <span v-for="count in COUNTS" :key="count" class="cell">
    <RioBadge :value="count">
      <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
    </RioBadge>
  </span>
  <span class="cell">
    <RioBadge :value="120" :max="99">
      <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
    </RioBadge>
  </span>
</template>

<style scoped>
/* Room for the badge, which reaches past the icon */
.cell {
  padding-inline: 8px 24px;
}
</style>
