<script setup lang="ts">
import {
  mdiCheckboxMarkedOutline,
  mdiImageOutline,
  mdiMicrophoneOutline,
  mdiNoteOutline,
  mdiPlus,
} from '@mdi/js';
import type { AccentColor, FabSize, FabVariant } from '@rio-m3e/core';
import { RioFabMenu, RioFabMenuItem, RioIcon } from '@rio-m3e/vue';
import { ref } from 'vue';

// A size of FAB in each color set, open to start with
const menus: { size: FabSize; variant: FabVariant; color?: AccentColor }[] = [
  { size: 'small', variant: 'tonal' },
  { size: 'medium', variant: 'tonal', color: 'secondary' },
  { size: 'large', variant: 'filled', color: 'tertiary' },
];
const open = ref(menus.map(() => true));
const kinds = [
  { label: 'Note', path: mdiNoteOutline },
  { label: 'Checklist', path: mdiCheckboxMarkedOutline },
  { label: 'Photo', path: mdiImageOutline },
  { label: 'Voice note', path: mdiMicrophoneOutline },
];
</script>

<template>
  <div class="row">
    <div v-for="(menu, i) in menus" :key="menu.size" class="screen">
      <RioFabMenu
        v-model:open="open[i]"
        label="New"
        :size="menu.size"
        :variant="menu.variant"
        :color="menu.color"
        class="fab"
      >
        <template #icon>
          <RioIcon :icon="{ type: 'svg', path: mdiPlus }" />
        </template>
        <RioFabMenuItem v-for="kind in kinds" :key="kind.label" :label="kind.label">
          <template #icon>
            <RioIcon :icon="{ type: 'svg', path: kind.path }" />
          </template>
        </RioFabMenuItem>
      </RioFabMenu>
    </div>
  </div>
</template>

<style scoped>
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.screen {
  position: relative;
  inline-size: 200px;
  block-size: 420px;
  border: 1px solid var(--rio-color-outline-variant);
}

.fab {
  position: absolute;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}
</style>
