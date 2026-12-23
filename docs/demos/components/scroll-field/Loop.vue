<script setup>
import { RioScrollField } from '@rio-m3e/vue';
import { ref } from 'vue';

const day = ref('Mon');
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
</script>

<template>
  <RioScrollField v-model="day" :options="days" loop label="Day of the week" />
</template>
