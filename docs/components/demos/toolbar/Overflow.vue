<script setup lang="ts">
import {
  mdiContentCopy,
  mdiContentCut,
  mdiContentPaste,
  mdiDeleteOutline,
  mdiFormatBold,
  mdiFormatItalic,
  mdiLinkVariant,
} from '@mdi/js';
import { RioIcon, RioIconButton, RioToolbar } from '@rio-m3e/vue';
import { ref } from 'vue';

const last = ref('');
const bold = ref(false);
const actions = [
  { label: 'Cut', icon: mdiContentCut },
  { label: 'Copy', icon: mdiContentCopy },
  { label: 'Paste', icon: mdiContentPaste },
  { label: 'Italic', icon: mdiFormatItalic },
  { label: 'Link', icon: mdiLinkVariant },
  { label: 'Delete', icon: mdiDeleteOutline },
];
</script>

<template>
  <!-- Drag the box's corner: the trailing buttons that don't fit go into the menu. -->
  <div class="box">
    <RioToolbar aria-label="Text" type="floating" overflow>
      <RioIconButton v-model:selected="bold" label="Bold" variant="standard" toggle>
        <RioIcon :icon="{ type: 'svg', path: mdiFormatBold }" />
      </RioIconButton>
      <RioIconButton
        v-for="action in actions"
        :key="action.label"
        :label="action.label"
        variant="standard"
        @click="last = action.label"
      >
        <RioIcon :icon="{ type: 'svg', path: action.icon }" />
      </RioIconButton>
    </RioToolbar>
  </div>
  <output>{{ last || 'Nothing yet' }}, bold {{ bold ? 'on' : 'off' }}</output>
</template>

<style scoped>
.box {
  inline-size: 320px;
  max-inline-size: 100%;
  padding-block: 8px;
  overflow: hidden;
  resize: horizontal;
  border: 1px dashed var(--rio-color-outline-variant);
}
</style>
