<script setup lang="ts">
// An item of the app's own in a row with an overflow menu: its default slot in the row, and its
// `menu` slot in the menu when it doesn't fit. It goes as one: the buttons it holds don't register
// of their own.
import '@rio-m3e/styles/base/overflow.css';
import { createOverflowItem } from '@rio-m3e/core';
import { provide, useTemplateRef } from 'vue';
import { overflowKey, useOverflowItem } from './overflow';

const slots = defineSlots<{
  /** The item in the row */
  default?: () => unknown;
  /** What the menu holds in its place, such as a `RioMenuItem` */
  menu?: () => unknown;
}>();

const root = useTemplateRef<HTMLElement>('root');
useOverflowItem({
  element: () => root.value,
  menu: () => slots.menu?.(),
});
provide(overflowKey, null);
const item = createOverflowItem();
</script>

<template>
  <div ref="root" v-bind="item.parts.root()"><slot /></div>
</template>
