<script setup lang="ts">
import { colorVar, type ColorRole } from '@rio-m3e/tokens';

// Each role that fills an area, with the role for the text on it
const PAIRS: [fill: ColorRole, on: ColorRole][] = [
  ['primary', 'onPrimary'],
  ['primaryContainer', 'onPrimaryContainer'],
  ['secondary', 'onSecondary'],
  ['secondaryContainer', 'onSecondaryContainer'],
  ['tertiary', 'onTertiary'],
  ['tertiaryContainer', 'onTertiaryContainer'],
  ['error', 'onError'],
  ['errorContainer', 'onErrorContainer'],
];

// The variable's name without its prefix: `onPrimary` → `on-primary`
const label = (role: ColorRole) => colorVar(role).replace('--rio-color-', '');
</script>

<template>
  <div class="roles">
    <div
      v-for="[fill, on] in PAIRS"
      :key="fill"
      class="role"
      :style="{ background: `var(${colorVar(fill)})`, color: `var(${colorVar(on)})` }"
    >
      <span class="fill">{{ label(fill) }}</span>
      <span class="on">{{ label(on) }}</span>
    </div>
  </div>
</template>

<style scoped>
.roles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 8px;
  inline-size: 100%;
}

.role {
  display: grid;
  align-content: space-between;
  min-block-size: 88px;
  padding: 12px;
  border-radius: var(--rio-shape-corner-medium);
}

.fill {
  font: var(--rio-typescale-title-small);
  letter-spacing: var(--rio-typescale-title-small-tracking);
}

.on {
  font: var(--rio-typescale-body-small);
  letter-spacing: var(--rio-typescale-body-small-tracking);
}
</style>
