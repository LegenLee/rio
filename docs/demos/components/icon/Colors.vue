<script setup>
import { mdiAlertCircleOutline, mdiStar } from '@mdi/js';
import { RioIcon } from '@rio-m3e/vue';
</script>

<template>
  <span class="starred"><RioIcon :icon="{ type: 'svg', path: mdiStar }" /> Starred</span>
  <span>
    <RioIcon class="alert" :icon="{ type: 'svg', path: mdiAlertCircleOutline }" /> Not synced
  </span>
</template>

<style scoped>
.starred {
  color: var(--rio-color-primary);
}

.alert {
  color: var(--rio-color-error);
}
</style>
