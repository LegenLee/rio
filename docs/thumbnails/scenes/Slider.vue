<script setup lang="ts">
import { RioRangeSlider, RioSlider } from '@rio-m3e/vue';
import { ref } from 'vue';

const volume = ref(60);
const price = ref<[number, number]>([20, 70]);
</script>

<template>
  <div class="column sliders">
    <RioSlider v-model="volume" aria-label="Volume" />
    <RioRangeSlider v-model="price" aria-label="Price" />
  </div>
</template>

<style scoped>
.sliders {
  inline-size: 100%;
  justify-items: stretch;
  gap: 24px;
}
</style>
