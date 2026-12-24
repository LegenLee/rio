<script setup lang="ts">
import { RioTextField } from '@rio-m3e/vue';
import { ref } from 'vue';

const name = ref('Ada Lovelace');
const email = ref('');
</script>

<template>
  <!-- On the surface: a filled field has the scene's own color -->
  <div class="window fields">
    <RioTextField v-model="name" label="Name" />
    <RioTextField v-model="email" variant="outlined" label="Email" />
  </div>
</template>

<style scoped>
.fields {
  align-items: center;
  justify-content: center;
  gap: 12px;
}
</style>
