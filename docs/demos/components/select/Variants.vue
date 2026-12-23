<script setup>
import { RioSelect, RioSelectOption } from '@rio-m3e/vue';
import { ref } from 'vue';

const size = ref();
const font = ref('roboto');
</script>

<template>
  <RioSelect v-model="size" label="Size">
    <RioSelectOption value="s" label="Small" />
    <RioSelectOption value="m" label="Medium" />
    <RioSelectOption value="l" label="Large" />
  </RioSelect>
  <RioSelect v-model="font" variant="outlined" label="Font">
    <RioSelectOption value="roboto" label="Roboto" />
    <RioSelectOption value="roboto-flex" label="Roboto Flex" />
    <RioSelectOption value="roboto-mono" label="Roboto Mono" />
  </RioSelect>
</template>
