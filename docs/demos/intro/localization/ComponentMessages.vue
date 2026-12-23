<script setup>
import { RioDatePicker } from '@rio-m3e/vue';
import { ref } from 'vue';

const date = ref('2026-12-17');
</script>

<template>
  <RioDatePicker
    v-model="date"
    label="Departure"
    locale="en"
    :messages="{ cancel: 'Close', ok: 'Apply' }"
  />
</template>
