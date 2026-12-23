<script setup>
import { RioTimeScroll } from '@rio-m3e/vue';
import { ref } from 'vue';

const time = ref('07:00');
</script>

<template>
  <RioTimeScroll v-model="time" />
  <output>{{ time ?? 'No time' }}</output>
</template>
