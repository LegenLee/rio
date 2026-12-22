<script setup>
import { RioSlider } from '@rio-m3e/vue';
import { ref } from 'vue';

const brightness = ref(60);
</script>

<template>
  <RioSlider
    v-model="brightness"
    class="slider"
    :step="10"
    stops
    value-indicator
    aria-label="Brightness"
  />
</template>

<style scoped>
/* Room for the value indicator over the handle */
.slider {
  inline-size: min(100%, 360px);
  margin-block-start: 48px;
}
</style>
