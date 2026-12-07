<script setup lang="ts">
import { createCardActions } from '@rio-m3e/core';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/card.css';

defineSlots<{
  /** Buttons, as Learn more or Add to cart, at the card's end */
  default?: () => unknown;
}>();

const actions = createCardActions();
</script>

<template>
  <div v-bind="actions.parts.root()"><slot /></div>
</template>
