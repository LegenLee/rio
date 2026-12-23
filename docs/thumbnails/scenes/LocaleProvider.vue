<script lang="ts">
export const width = 640;
</script>

<script setup lang="ts">
import { RioLocaleProvider, RioTimeInput } from '@rio-m3e/vue';
import { ref } from 'vue';

const time = ref('09:30');
</script>

<template>
  <div class="row">
    <RioLocaleProvider v-for="locale in ['en', 'ko']" :key="locale" :locale="locale">
      <RioTimeInput v-model="time" class="time" />
    </RioLocaleProvider>
  </div>
</template>

<style scoped>
.row {
  flex-wrap: nowrap;
  gap: 32px;
}
</style>
