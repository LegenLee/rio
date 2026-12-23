<script setup>
import { RioButton, RioSnackbarHost } from '@rio-m3e/vue';
import { ref, useTemplateRef } from 'vue';

const snackbar = useTemplateRef('snackbar');
const saved = ref(false);
const save = async () => {
  saved.value = true;
  await snackbar.value.show({ message: 'Draft saved' });
  saved.value = false;
};
</script>

<template>
  <!-- The button says it too, for those who miss the snackbar. -->
  <RioButton variant="tonal" @click="save">{{ saved ? 'Saved' : 'Save draft' }}</RioButton>
  <RioSnackbarHost ref="snackbar" />
</template>
