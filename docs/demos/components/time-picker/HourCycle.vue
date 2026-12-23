<script setup>
import { RioTimeInput } from '@rio-m3e/vue';
import { ref } from 'vue';

const time = ref('19:05');
</script>

<template>
  <RioTimeInput v-model="time" :hour-cycle="12" />
  <RioTimeInput v-model="time" :hour-cycle="24" />
</template>
