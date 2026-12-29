<script setup>
import { RioButton, RioLoadingIndicator } from '@rio-m3e/vue';
import { ref } from 'vue';

const checking = ref(false);
const check = () => {
  checking.value = true;
  setTimeout(() => (checking.value = false), 3000);
};
</script>

<template>
  <RioButton :loading="checking" :loading-indicator="RioLoadingIndicator" @click="check">
    Check for updates
  </RioButton>
</template>
