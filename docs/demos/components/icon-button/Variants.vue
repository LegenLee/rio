<script setup>
import { mdiMagnify } from '@mdi/js';
import { RioIcon, RioIconButton } from '@rio-m3e/vue';

const variants = ['filled', 'tonal', 'outlined', 'standard'];
</script>

<template>
  <RioIconButton v-for="variant in variants" :key="variant" label="Search" :variant="variant">
    <RioIcon :icon="{ type: 'svg', path: mdiMagnify }" />
  </RioIconButton>
</template>
