<script setup>
import { RioRadio, RioRadioGroup } from '@rio-m3e/vue';
import { ref } from 'vue';

const seat = ref('standard');
</script>

<template>
  <RioRadioGroup v-model="seat" label="Seat">
    <label class="option"><RioRadio value="standard" />Standard</label>
    <label class="option"><RioRadio value="window" disabled />Window (disabled)</label>
    <!-- The keyboard still reaches it, but can't select it. -->
    <label class="option"><RioRadio value="aisle" soft-disabled />Aisle (soft-disabled)</label>
  </RioRadioGroup>
</template>

<style scoped>
.option {
  display: inline-flex;
  align-items: center;
}
</style>
