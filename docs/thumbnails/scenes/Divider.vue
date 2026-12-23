<script lang="ts">
export const width = 320;
</script>

<script setup lang="ts">
import { mdiFormatBold, mdiFormatItalic, mdiFormatUnderline, mdiUndo } from '@mdi/js';
import { RioDivider, RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <div class="window divided">
    <div class="lines"><i /><i /></div>
    <RioDivider />
    <div class="lines"><i /><i /></div>
    <RioDivider inset="start" />
    <div class="row icons">
      <RioIcon :icon="{ type: 'svg', path: mdiUndo }" />
      <RioDivider orientation="vertical" />
      <RioIcon :icon="{ type: 'svg', path: mdiFormatBold }" />
      <RioIcon :icon="{ type: 'svg', path: mdiFormatItalic }" />
      <RioIcon :icon="{ type: 'svg', path: mdiFormatUnderline }" />
    </div>
  </div>
</template>

<style scoped>
.divided .lines {
  flex: none;
  padding-block: 12px;
}

.icons {
  block-size: 24px;
  padding: 12px 16px;
  justify-content: start;
  color: var(--rio-color-on-surface-variant);
}
</style>
