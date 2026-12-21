<script setup lang="ts">
import { RioCircularProgress, RioLinearProgress } from '@rio-m3e/vue';
</script>

<template>
  <div class="column progress">
    <RioLinearProgress :value="0.6" aria-label="Uploading" />
    <RioLinearProgress :value="0.4" wavy aria-label="Downloading" />
    <div class="row">
      <RioCircularProgress :value="0.7" aria-label="Syncing" />
      <RioCircularProgress :value="0.45" wavy :size="48" aria-label="Backing up" />
    </div>
  </div>
</template>

<style scoped>
.progress {
  inline-size: 100%;
  justify-items: stretch;
  gap: 20px;
}

.row {
  gap: 24px;
}
</style>
