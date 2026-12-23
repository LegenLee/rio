<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { RioSearch } from '@rio-m3e/vue';
import { ref } from 'vue';

const query = ref('');
</script>

<template>
  <div class="window">
    <div class="bar"><RioSearch v-model="query" placeholder="Search fruit" /></div>
    <div class="lines"><i v-for="n in 6" :key="n" /></div>
  </div>
</template>

<style scoped>
.bar {
  padding: 16px 16px 0;
}
</style>
