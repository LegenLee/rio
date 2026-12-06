<script setup lang="ts">
import { ELEVATION_LEVELS, elevationVar } from '@rio-m3e/tokens';
</script>

<template>
  <div class="levels">
    <div
      v-for="level in ELEVATION_LEVELS"
      :key="level"
      class="level"
      :style="{ boxShadow: `var(${elevationVar(level)})` }"
    >
      <span class="number">{{ level }}</span>
      <code>{{ elevationVar(level) }}</code>
    </div>
  </div>
</template>

<style scoped>
.levels {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 24px;
  inline-size: 100%;
  padding: 8px;
}

.level {
  display: grid;
  align-content: space-between;
  min-block-size: 96px;
  padding: 12px;
  border-radius: var(--rio-shape-corner-medium);
  background: var(--rio-color-surface-container-low);
  color: var(--rio-color-on-surface);
}

.number {
  font: var(--rio-typescale-headline-small);
  letter-spacing: var(--rio-typescale-headline-small-tracking);
}

code {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-small);
  letter-spacing: var(--rio-typescale-label-small-tracking);
}
</style>
