<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { mdiContentCopy, mdiContentCut, mdiContentPaste } from '@mdi/js';
import { RioButton, RioIcon, RioMenu, RioMenuItem } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const open = ref(false);
const button = useTemplateRef('button');
const items = [
  { label: 'Cut', keys: 'Ctrl+X', path: mdiContentCut },
  { label: 'Copy', keys: 'Ctrl+C', path: mdiContentCopy },
  { label: 'Paste', keys: 'Ctrl+V', path: mdiContentPaste },
];
</script>

<template>
  <div class="scene">
    <RioButton ref="button" variant="tonal" data-capture="click" @click="open = !open"
      >Edit</RioButton
    >
    <RioMenu v-model:open="open" :anchor="button" label="Edit">
      <RioMenuItem v-for="item in items" :key="item.label">
        <template #icon><RioIcon :icon="{ type: 'svg', path: item.path }" /></template>
        {{ item.label }}
        <template #trailing-text>{{ item.keys }}</template>
      </RioMenuItem>
    </RioMenu>
  </div>
</template>

<style scoped>
/* The button near the top, so the menu has room below it, and the menu across the middle */
.scene {
  align-self: start;
  margin-inline-end: 64px;
}
</style>
