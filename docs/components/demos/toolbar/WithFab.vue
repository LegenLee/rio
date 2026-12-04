<script setup lang="ts">
import {
  mdiCheckboxMarkedOutline,
  mdiImageOutline,
  mdiMicrophoneOutline,
  mdiPencil,
} from '@mdi/js';
import { RioFab, RioIcon, RioIconButton, RioToolbar } from '@rio-m3e/vue';
import { useTemplateRef } from 'vue';

const notes = useTemplateRef('notes');
</script>

<template>
  <!-- The notes scroll; the toolbar floats over their end corner, and collapses into its FAB -->
  <div class="window">
    <article ref="notes">
      <p v-for="n in 20" :key="n" class="line">Note {{ n }}</p>
    </article>
    <RioToolbar
      class="bar"
      aria-label="New note"
      type="floating"
      variant="vibrant"
      collapse-on-scroll
      :scroll-target="notes"
    >
      <RioIconButton label="With an image" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiImageOutline }" />
      </RioIconButton>
      <RioIconButton label="With a checklist" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiCheckboxMarkedOutline }" />
      </RioIconButton>
      <RioIconButton label="With a voice note" variant="standard">
        <RioIcon :icon="{ type: 'svg', path: mdiMicrophoneOutline }" />
      </RioIconButton>
      <template #fab>
        <RioFab label="New note">
          <RioIcon :icon="{ type: 'svg', path: mdiPencil }" />
        </RioFab>
      </template>
    </RioToolbar>
  </div>
</template>

<style scoped>
.window {
  position: relative;
  inline-size: min(100%, 412px);
  block-size: 320px;
  overflow: hidden;
  border: 1px solid var(--rio-color-outline-variant);
}

article {
  block-size: 100%;
  overflow: auto;
}

.line {
  margin: 0;
  padding: 12px 16px;
}

.bar {
  position: absolute;
  inset-inline-end: 16px;
  inset-block-end: 16px;
}
</style>
