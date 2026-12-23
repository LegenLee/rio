<script setup>
import { RioSelect, RioSelectOption } from '@rio-m3e/vue';
import { ref } from 'vue';

const plan = ref('free');
const climate = ref();
</script>

<template>
  <RioSelect v-model="plan" label="Plan" supporting-text="Change it at any time">
    <RioSelectOption value="free" label="Free" />
    <RioSelectOption value="team" label="Team" />
  </RioSelect>
  <RioSelect v-model="climate" label="Climate" :error="!climate" error-text="Choose a climate">
    <RioSelectOption value="tropical" label="Tropical" />
    <RioSelectOption value="temperate" label="Temperate" />
    <RioSelectOption value="polar" label="Polar" />
  </RioSelect>
</template>
