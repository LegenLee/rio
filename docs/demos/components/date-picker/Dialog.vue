<script setup>
import { RioButton, RioDatePickerDialog } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(false);
const due = ref();
</script>

<template>
  <RioButton variant="tonal" @click="open = true">
    {{ due ? `Due ${due}` : 'Set due date' }}
  </RioButton>
  <RioDatePickerDialog v-model="due" v-model:open="open" />
</template>
