<script setup>
import { RioButton, RioTooltip } from '@rio-m3e/vue';
import { ref } from 'vue';

const open = ref(false);
</script>

<template>
  <RioTooltip
    v-model:open="open"
    variant="rich"
    persistent
    subhead="New: shared albums"
    text="Invite people to add their photos to an album."
  >
    <RioButton variant="tonal">Albums</RioButton>
    <template #actions>
      <RioButton variant="text" @click="open = false">Got it</RioButton>
    </template>
  </RioTooltip>
</template>
