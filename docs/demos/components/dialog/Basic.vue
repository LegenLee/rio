<script setup>
import { RioButton, RioDialog } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(false);
</script>

<template>
  <RioButton variant="tonal" @click="open = true">Discard draft</RioButton>
  <RioDialog v-model:open="open" headline="Discard draft?">
    Your draft and its two attachments will be lost.
    <!-- The dismissing button first, then the confirming one -->
    <template #actions>
      <RioButton variant="text" @click="open = false">Cancel</RioButton>
      <RioButton variant="text" @click="open = false">Discard</RioButton>
    </template>
  </RioDialog>
</template>
