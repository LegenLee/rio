<script setup>
import { RioDatePicker } from '@rio-m3e/vue';
import { ref } from 'vue';

const departure = ref();
</script>

<template>
  <RioDatePicker v-model="departure" label="Departure" />
  <output>{{ departure ?? 'No date' }}</output>
</template>
