<script setup>
import { RioButton, RioTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const email = ref('');
const sent = ref('');
</script>

<template>
  <form class="form" @submit.prevent="sent = email">
    <RioTextField v-model="email" label="Email" type="email" name="email" required />
    <RioButton type="submit">Subscribe</RioButton>
    <output>Sent: {{ sent || '—' }}</output>
  </form>
</template>

<style scoped>
.form {
  display: grid;
  justify-items: start;
  gap: 16px;
}
</style>
