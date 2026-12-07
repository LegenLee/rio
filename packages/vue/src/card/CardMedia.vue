<script setup lang="ts">
import { createCardMedia } from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/card.css';

defineSlots<{
  /** An image, a video, or other media, to the card's edges */
  default?: () => unknown;
}>();

const media = createCardMedia();
</script>

<template>
  <div v-bind="media.parts.root()"><slot /></div>
</template>
