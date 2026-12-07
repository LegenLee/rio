<script setup lang="ts">
import { createCardContent } from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/card.css';

defineSlots<{
  /** Supporting text, as a summary, or other content, 16px in from the card's sides */
  default?: () => unknown;
}>();

const content = createCardContent();
</script>

<template>
  <div v-bind="content.parts.root()"><slot /></div>
</template>
