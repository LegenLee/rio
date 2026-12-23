<script setup lang="ts">
import { RioTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const name = ref('Ada Lovelace');
const email = ref('');
</script>

<template>
  <div class="column">
    <RioTextField v-model="name" label="Name" />
    <RioTextField v-model="email" variant="outlined" label="Email" />
  </div>
</template>
