<script setup>
import { RioTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const name = ref('');
const city = ref('');
</script>

<template>
  <RioTextField v-model="name" label="Name" />
  <RioTextField v-model="city" variant="outlined" label="City" />
</template>
