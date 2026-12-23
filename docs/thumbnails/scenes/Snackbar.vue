<script lang="ts">
export const width = 360;
</script>

<script setup lang="ts">
import { RioSnackbarHost, type SnackbarController } from '@rio-m3e/vue';
import { onMounted, useTemplateRef } from 'vue';

const snackbar = useTemplateRef<SnackbarController>('snackbar');
// With an action, it stays until the person acts on it.
onMounted(() => void snackbar.value?.show({ message: 'Draft saved', action: 'Undo' }));
</script>

<template>
  <div class="window">
    <div class="lines"><i v-for="n in 9" :key="n" /></div>
  </div>
  <RioSnackbarHost ref="snackbar" />
</template>
