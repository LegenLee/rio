<script setup>
import { RioTimeInput } from '@rio-m3e/vue';
import { ref } from 'vue';

const time = ref('07:30');
</script>

<template>
  <RioTimeInput v-model="time" />
  <output>{{ time ?? 'No time' }}</output>
</template>
