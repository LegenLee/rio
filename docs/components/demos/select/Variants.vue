<script setup lang="ts">
import { mdiMenuDown } from '@mdi/js';
import type { SelectSelected } from '@rio-m3e/core';
import { RioIcon, RioSelect, RioSelectOption } from '@rio-m3e/vue';
import { ref } from 'vue';

const size = ref<SelectSelected>();
const font = ref<SelectSelected>('roboto');
</script>

<template>
  <RioSelect v-model="size" label="Size">
    <template #dropdown-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" />
    </template>
    <RioSelectOption value="s" label="Small" />
    <RioSelectOption value="m" label="Medium" />
    <RioSelectOption value="l" label="Large" />
  </RioSelect>
  <RioSelect v-model="font" variant="outlined" label="Font">
    <template #dropdown-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" />
    </template>
    <RioSelectOption value="roboto" label="Roboto" />
    <RioSelectOption value="roboto-flex" label="Roboto Flex" />
    <RioSelectOption value="roboto-serif" label="Roboto Serif" />
    <RioSelectOption value="roboto-mono" label="Roboto Mono" />
  </RioSelect>
</template>
