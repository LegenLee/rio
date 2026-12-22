<script setup>
import { RioDatePicker } from '@rio-m3e/vue';
import { ref } from 'vue';

const date = ref('2026-12-24');
</script>

<template>
  <RioDatePicker v-model="date" label="German" locale="de-DE" />
  <RioDatePicker v-model="date" label="Japanese" locale="ja-JP" :first-day-of-week="1" />
</template>
