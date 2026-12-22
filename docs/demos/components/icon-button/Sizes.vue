<script setup>
import { mdiMagnify } from '@mdi/js';
import { RioIcon, RioIconButton } from '@rio-m3e/vue';

const sizes = ['xsmall', 'small', 'medium', 'large', 'xlarge'];
</script>

<template>
  <RioIconButton v-for="size in sizes" :key="size" label="Search" :size="size">
    <RioIcon :icon="{ type: 'svg', path: mdiMagnify }" />
  </RioIconButton>
</template>
