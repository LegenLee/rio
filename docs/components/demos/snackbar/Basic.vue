<script setup lang="ts">
import { RioButton, RioSnackbarHost, type SnackbarController } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

// The component that renders the host reaches it by a template ref; components inside it call
// `useSnackbar()`.
const snackbar = useTemplateRef<SnackbarController>('snackbar');
const saved = ref(false);
const save = async () => {
  saved.value = true;
  await snackbar.value?.show({ message: 'Draft saved' });
  saved.value = false;
};
</script>

<template>
  <!-- The button says it too: on the web, a snackbar that leaves on its own isn't enough. -->
  <RioButton variant="tonal" @click="save">{{ saved ? 'Saved' : 'Save draft' }}</RioButton>
  <RioSnackbarHost ref="snackbar" />
</template>
