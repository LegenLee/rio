<script setup>
import { RioButton, RioButtonGroup } from '@rio-m3e/vue';
import { ref } from 'vue';

const view = ref('week');
</script>

<template>
  <div class="row">
    <span class="caption">standard</span>
    <RioButtonGroup size="medium">
      <RioButton variant="tonal">Back</RioButton>
      <RioButton>Play</RioButton>
      <RioButton variant="tonal">Next</RioButton>
    </RioButtonGroup>
  </div>

  <div class="row">
    <span class="caption">connected</span>
    <RioButtonGroup v-model="view" variant="connected" selection="single" required size="medium">
      <RioButton variant="tonal" value="day">Day</RioButton>
      <RioButton variant="tonal" value="week">Week</RioButton>
      <RioButton variant="tonal" value="month">Month</RioButton>
    </RioButtonGroup>
  </div>
</template>

<style scoped>
/* Each group on a line of its own, under its variant's name */
.row {
  display: grid;
  flex-basis: 100%;
  justify-items: start;
  gap: 8px;
}

.caption {
  color: var(--rio-color-on-surface-variant);
  font: var(--rio-typescale-label-large);
  letter-spacing: var(--rio-typescale-label-large-tracking);
}
</style>
