<script setup lang="ts">
import { RioRangeSlider } from '@rio-m3e/vue';
import { ref } from 'vue';

const charge = ref<[number, number]>([20, 80]);
const percent = (value: number) => `${value}%`;
</script>

<template>
  <div class="field">
    <span id="charge">Charge between {{ percent(charge[0]) }} and {{ percent(charge[1]) }}</span>
    <RioRangeSlider
      v-model="charge"
      :max="100"
      :step="5"
      value-indicator
      :format="percent"
      aria-labelledby="charge"
    />
  </div>
</template>

<style scoped>
.field {
  display: grid;
  gap: 48px;
  inline-size: min(100%, 360px);
}
</style>
