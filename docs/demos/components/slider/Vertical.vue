<script setup>
import { RioSlider } from '@rio-m3e/vue';
import { ref } from 'vue';

const bass = ref(40);
const treble = ref(60);
</script>

<template>
  <RioSlider v-model="bass" vertical aria-label="Bass" />
  <RioSlider v-model="treble" vertical size="medium" aria-label="Treble" />
</template>
