<script setup>
import { ref, computed } from 'vue';
import { RioButton } from '@rio-m3e/vue';

const count = ref(0);
const buttonLabel = computed(
  () => `Pressed ${count.value} ${count.value === 1 ? 'time' : 'times'}!`,
);
</script>

<template>
  <RioButton @click="count++">{{ buttonLabel }}</RioButton>
</template>
