<script setup>
import { RioTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const notes = ref('');
const message = ref('');
</script>

<template>
  <RioTextField v-model="notes" label="Notes" multiline :rows="4" />
  <!-- Grows with its text up to five lines, then scrolls -->
  <RioTextField v-model="message" label="Message" multiline grow :max-rows="5" />
</template>
