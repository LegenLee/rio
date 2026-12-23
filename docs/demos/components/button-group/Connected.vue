<script setup>
import { RioButton, RioButtonGroup } from '@rio-m3e/vue';
import { ref } from 'vue';

const view = ref('week');
</script>

<template>
  <RioButtonGroup v-model="view" variant="connected" selection="single" required>
    <RioButton value="day">Day</RioButton>
    <RioButton value="week">Week</RioButton>
    <RioButton value="month">Month</RioButton>
    <RioButton value="year">Year</RioButton>
  </RioButtonGroup>
</template>
