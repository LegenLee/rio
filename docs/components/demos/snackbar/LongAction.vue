<script setup lang="ts">
import { RioButton, RioSnackbarHost, type SnackbarController } from '@rio-m3e/vue';
import { useTemplateRef } from 'vue';

const snackbar = useTemplateRef<SnackbarController>('snackbar');
const show = () =>
  snackbar.value?.show({
    message: 'Photos wait for Wi-Fi to upload.',
    action: 'Upload over mobile data',
    // A label too long to sit beside the message goes under it.
    actionOnNewLine: true,
    dismissible: true,
  });
</script>

<template>
  <RioButton variant="tonal" @click="show">Back up photos</RioButton>
  <!-- At the start edge of a wider window -->
  <RioSnackbarHost ref="snackbar" align="start" />
</template>
