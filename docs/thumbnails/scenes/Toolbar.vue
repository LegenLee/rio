<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { mdiFormatBold, mdiFormatItalic, mdiFormatUnderline, mdiRedo, mdiUndo } from '@mdi/js';
import { RioIcon, RioIconButton, RioToolbar } from '@rio-m3e/vue';
import { ref } from 'vue';

const bold = ref(true);
const italic = ref(false);
const underline = ref(false);
</script>

<template>
  <div class="window">
    <div class="lines"><i v-for="n in 9" :key="n" /></div>
    <RioToolbar aria-label="Formatting" type="floating" class="toolbar">
      <RioIconButton label="Undo" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiUndo }" />
      </RioIconButton>
      <RioIconButton label="Redo" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiRedo }" />
      </RioIconButton>
      <RioIconButton v-model="bold" label="Bold" variant="tonal" toggle>
        <RioIcon :icon="{ type: 'svg', path: mdiFormatBold }" />
      </RioIconButton>
      <RioIconButton v-model="italic" label="Italic" variant="tonal" toggle>
        <RioIcon :icon="{ type: 'svg', path: mdiFormatItalic }" />
      </RioIconButton>
      <RioIconButton v-model="underline" label="Underline" variant="tonal" toggle>
        <RioIcon :icon="{ type: 'svg', path: mdiFormatUnderline }" />
      </RioIconButton>
    </RioToolbar>
  </div>
</template>

<style scoped>
.toolbar {
  position: absolute;
  inset-block-end: 16px;
  inset-inline-start: 50%;
  translate: -50% 0;
}
</style>
