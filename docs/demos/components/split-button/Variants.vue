<script setup>
import { mdiChevronDown } from '@mdi/js';
import { RioIcon, RioSplitButton } from '@rio-m3e/vue';

const variants = ['elevated', 'filled', 'tonal', 'outlined'];
</script>

<template>
  <RioSplitButton
    v-for="variant in variants"
    :key="variant"
    :variant="variant"
    menu-label="More options"
  >
    {{ variant }}
    <template #menu-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiChevronDown }" />
    </template>
  </RioSplitButton>
</template>
