<script setup>
import { RioChipSet, RioFilterChip } from '@rio-m3e/vue';
import { ref } from 'vue';

const colors = ['primary', 'secondary', 'tertiary', 'error', 'success'];
const on = ref([...colors]);
</script>

<template>
  <RioChipSet v-model="on" selection="multiple" aria-label="Colors">
    <RioFilterChip v-for="color in colors" :key="color" :value="color" :color="color">
      {{ color }}
    </RioFilterChip>
  </RioChipSet>
</template>
