<script lang="ts">
export const width = 400;
</script>

<script setup lang="ts">
import { RioButton, RioDialog } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(false);
</script>

<template>
  <div class="window">
    <div class="lines"><i v-for="n in 9" :key="n" /></div>
    <!-- Opened by a press, behind the scrim -->
    <RioButton variant="tonal" class="open" data-capture="click" @click="open = true">
      Discard
    </RioButton>
  </div>
  <RioDialog v-model:open="open" headline="Discard draft?">
    Your draft and its two attachments will be lost.
    <template #actions>
      <RioButton variant="text">Cancel</RioButton>
      <RioButton variant="text">Discard</RioButton>
    </template>
  </RioDialog>
</template>

<style scoped>
.open {
  position: absolute;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}
</style>
