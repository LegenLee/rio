<script setup>
import { RioButton, RioSideSheet } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(false);
const side = ref('end');
const openAt = (edge) => {
  side.value = edge;
  open.value = true;
};
</script>

<template>
  <RioButton variant="tonal" @click="openAt('start')">Start</RioButton>
  <RioButton variant="tonal" @click="openAt('end')">End</RioButton>

  <RioSideSheet v-model:open="open" modal :side="side" headline="Details">
    This sheet is at the {{ side }} edge.
  </RioSideSheet>
</template>
