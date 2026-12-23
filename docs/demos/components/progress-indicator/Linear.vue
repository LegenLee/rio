<script setup>
import { RioButton, RioLinearProgress } from '@rio-m3e/vue';
import { onBeforeUnmount, ref } from 'vue';

const progress = ref(0.3);
let timer;
const upload = () => {
  clearInterval(timer);
  progress.value = 0;
  timer = setInterval(() => {
    progress.value = Math.min(1, progress.value + 0.1);
    if (progress.value >= 1) clearInterval(timer);
  }, 600);
};
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <div class="column">
    <RioLinearProgress :value="progress" aria-label="Uploading photos" />
    <!-- Without a value, how far it has come is unknown. -->
    <RioLinearProgress aria-label="Loading messages" />
    <RioButton variant="tonal" @click="upload">Upload again</RioButton>
  </div>
</template>

<style scoped>
.column {
  display: grid;
  gap: 24px;
  inline-size: min(360px, 100%);
}

.column > button {
  justify-self: start;
}
</style>
