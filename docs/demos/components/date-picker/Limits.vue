<script setup>
import { RioDatePicker } from '@rio-m3e/vue';
import { ref } from 'vue';

const delivery = ref();
const weekend = (date) => [0, 6].includes(new Date(date).getUTCDay());
</script>

<template>
  <RioDatePicker
    v-model="delivery"
    label="Delivery"
    min="2026-12-01"
    max="2027-02-28"
    :is-date-disabled="weekend"
    supporting-text="Weekdays, until February"
  />
</template>
