<script setup>
import { RioChipSet, RioFilterChip } from '@rio-m3e/vue';
import { ref } from 'vue';

const frameworks = ref(['vue']);
const options = [
  { value: 'vue', label: 'Vue' },
  { value: 'react', label: 'React' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'solid', label: 'Solid' },
];
</script>

<template>
  <RioChipSet v-model="frameworks" selection="multiple" aria-label="Framework">
    <RioFilterChip v-for="{ value, label } in options" :key="value" :value="value">
      {{ label }}
    </RioFilterChip>
  </RioChipSet>
  <span>Showing: {{ frameworks.join(', ') || 'everything' }}</span>
</template>
