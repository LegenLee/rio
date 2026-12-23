<script setup>
import { mdiChevronDown } from '@mdi/js';
import { RioIcon, RioSplitButton } from '@rio-m3e/vue';

const sizes = ['xsmall', 'small', 'medium', 'large', 'xlarge'];
</script>

<template>
  <RioSplitButton
    v-for="size in sizes"
    :key="size"
    :size="size"
    variant="tonal"
    menu-label="More options"
  >
    {{ size }}
    <template #menu-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiChevronDown }" />
    </template>
  </RioSplitButton>
</template>
