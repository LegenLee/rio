<script setup>
import { RioDatePicker, RioLocaleProvider } from '@rio-m3e/vue';
import { ref } from 'vue';

const date = ref('2026-12-17');
</script>

<template>
  <RioLocaleProvider locale="en">
    <RioDatePicker v-model="date" label="Departure" />
  </RioLocaleProvider>

  <RioLocaleProvider locale="ko" :messages="{ ko: { datePicker: { cancel: '닫기', ok: '적용' } } }">
    <RioDatePicker v-model="date" label="출발일" />
  </RioLocaleProvider>
</template>
