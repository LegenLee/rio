<script setup>
import { RioRangeSlider } from '@rio-m3e/vue';
import { ref } from 'vue';

const price = ref([120, 360]);
</script>

<template>
  <div class="field">
    <span id="price">Price: ${{ price[0] }} – ${{ price[1] }}</span>
    <RioRangeSlider v-model="price" :max="500" :step="10" aria-labelledby="price" />
  </div>
</template>

<style scoped>
.field {
  inline-size: min(100%, 360px);
}
</style>
