<script setup>
import { mdiFormatAlignCenter, mdiFormatAlignLeft, mdiFormatAlignRight } from '@mdi/js';
import { RioButton, RioButtonGroup, RioIcon, RioIconButton } from '@rio-m3e/vue';
import { ref } from 'vue';

const size = ref('medium');
const align = ref('left');
</script>

<template>
  <RioButtonGroup v-model="size" selection="single" required>
    <RioButton value="small">Small</RioButton>
    <RioButton value="medium">Medium</RioButton>
    <RioButton value="large">Large</RioButton>
  </RioButtonGroup>

  <RioButtonGroup v-model="align" selection="single">
    <RioIconButton label="Align left" value="left" variant="tonal">
      <RioIcon :icon="{ type: 'svg', path: mdiFormatAlignLeft }" />
    </RioIconButton>
    <RioIconButton label="Align center" value="center" variant="tonal">
      <RioIcon :icon="{ type: 'svg', path: mdiFormatAlignCenter }" />
    </RioIconButton>
    <RioIconButton label="Align right" value="right" variant="tonal">
      <RioIcon :icon="{ type: 'svg', path: mdiFormatAlignRight }" />
    </RioIconButton>
  </RioButtonGroup>
  <code>{{ align ?? 'undefined' }}</code>
</template>
