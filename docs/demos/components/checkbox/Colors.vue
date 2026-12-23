<script setup>
import { RioCheckbox } from '@rio-m3e/vue';
import { reactive } from 'vue';

const colors = ['primary', 'secondary', 'tertiary', 'error', 'success'];
const on = reactive(Object.fromEntries(colors.map((color) => [color, true])));
</script>

<template>
  <RioCheckbox
    v-for="color in colors"
    :key="color"
    v-model="on[color]"
    :color="color"
    :aria-label="color"
  />
</template>
