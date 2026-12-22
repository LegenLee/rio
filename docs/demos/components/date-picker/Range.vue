<script setup>
import { RioButton, RioDateRangePickerDialog } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(false);
const depart = ref();
const back = ref();
</script>

<template>
  <RioButton variant="tonal" @click="open = true">
    {{ depart ? `${depart} – ${back ?? '…'}` : 'Choose trip dates' }}
  </RioButton>
  <RioDateRangePickerDialog v-model:start="depart" v-model:end="back" v-model:open="open" />
</template>
