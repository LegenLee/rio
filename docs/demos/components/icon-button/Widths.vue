<script setup>
import { mdiMagnify } from '@mdi/js';
import { RioIcon, RioIconButton } from '@rio-m3e/vue';

const widths = ['narrow', 'default', 'wide'];
</script>

<template>
  <RioIconButton v-for="width in widths" :key="width" label="Search" size="medium" :width="width">
    <RioIcon :icon="{ type: 'svg', path: mdiMagnify }" />
  </RioIconButton>
</template>
