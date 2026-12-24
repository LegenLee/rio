<script setup>
import { RioBaselineTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const name = ref('');
const city = ref('');
</script>

<template>
  <RioBaselineTextField v-model="name" label="Name" />
  <RioBaselineTextField v-model="city" variant="outlined" label="City" />
</template>
