<script setup>
import { RioSlider } from '@rio-m3e/vue';
import { reactive } from 'vue';

const values = reactive({ primary: 80, secondary: 70, tertiary: 60, error: 50, success: 40 });
</script>

<template>
  <div class="colors">
    <RioSlider
      v-for="(value, color) in values"
      :key="color"
      v-model="values[color]"
      :color="color"
      :aria-label="color"
    />
  </div>
</template>

<style scoped>
.colors {
  inline-size: min(100%, 360px);
}
</style>
