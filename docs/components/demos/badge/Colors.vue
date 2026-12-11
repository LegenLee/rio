<script setup lang="ts">
import { mdiEmailOutline } from '@mdi/js';
import { RioBadge, RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <div>
    <!-- Error by default, as the spec asks; another color keeps at least 3:1 contrast. -->
    <span v-for="color in [undefined, 'primary', 'tertiary']" :key="color ?? 'error'" class="cell">
      <RioBadge :value="3" :color>
        <RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" />
      </RioBadge>
    </span>
  </div>
  <div class="row">
    <!-- Tonal: on the color's container, as a status beside text -->
    <span v-for="color in [undefined, 'primary', 'tertiary']" :key="color ?? 'error'" class="cell">
      <RioBadge value="New" variant="tonal" :color />
    </span>
  </div>
</template>

<style scoped>
.cell {
  padding-inline: 8px 16px;
}

.row {
  margin-block-start: 16px;
}
</style>
