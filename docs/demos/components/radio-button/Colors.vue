<script setup>
import { RioRadio, RioRadioGroup } from '@rio-m3e/vue';
import { ref } from 'vue';

const colors = ['primary', 'secondary', 'tertiary', 'error', 'success'];
const color = ref('tertiary');
</script>

<template>
  <!-- On the group, the color reaches every radio button. -->
  <RioRadioGroup v-model="color" label="Color" :color="color">
    <label v-for="name in colors" :key="name" class="option">
      <RioRadio :value="name" />{{ name }}
    </label>
  </RioRadioGroup>
</template>

<style scoped>
.option {
  display: inline-flex;
  align-items: center;
}
</style>
