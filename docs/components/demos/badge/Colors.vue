<script setup lang="ts">
import { mdiEmailOutline } from '@mdi/js';
import { RioBadge, RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <!-- Error by default, as the spec asks; another color keeps at least 3:1 contrast. -->
  <span v-for="color in [undefined, 'primary', 'tertiary']" :key="color ?? 'error'" class="cell">
    <RioBadge :value="3" :color>
      <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
    </RioBadge>
  </span>
</template>

<style scoped>
.cell {
  padding-inline: 8px 16px;
}
</style>
