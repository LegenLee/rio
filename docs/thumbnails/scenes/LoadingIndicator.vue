<script setup lang="ts">
import { RioLoadingIndicator } from '@rio-m3e/vue';
</script>

<template>
  <div class="row">
    <RioLoadingIndicator :size="64" aria-label="Loading" />
    <RioLoadingIndicator :size="64" contained aria-label="Loading" />
  </div>
</template>

<style scoped>
.row {
  gap: 32px;
}
</style>
