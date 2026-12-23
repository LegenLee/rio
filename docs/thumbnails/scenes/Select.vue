<script lang="ts">
export const width = 360;
export const height = 480;
</script>

<script setup lang="ts">
import { RioSelect, RioSelectOption } from '@rio-m3e/vue';
import { ref } from 'vue';

const fruit = ref('apple');
const fruits = ['Apple', 'Banana', 'Cherry', 'Grape'];
</script>

<template>
  <!-- Opened by a press, its list below it, past the scene's bottom -->
  <RioSelect v-model="fruit" label="Fruit" class="select" data-capture="click">
    <RioSelectOption v-for="name in fruits" :key="name" :value="name.toLowerCase()" :label="name" />
  </RioSelect>
</template>

<style scoped>
.select {
  align-self: start;
  inline-size: 220px;
}

/* The list as it opens, without the ring that Chromium shows on the selected option after a press */
:global(.rio-select-option:focus-visible) {
  outline: none;
}
</style>
