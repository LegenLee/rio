<script lang="ts">
export const width = 600;
</script>

<script setup lang="ts">
import { RioTimePickerDialog } from '@rio-m3e/vue';
import { ref } from 'vue';

const time = ref('10:30');
const open = ref(true);
</script>

<template>
  <RioTimePickerDialog v-model="time" v-model:open="open" layout="horizontal" />
</template>
