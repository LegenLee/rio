<script setup lang="ts">
// An item of the app's own in a row with an overflow menu: its default slot in the row, and its
// `menu` slot in the menu when it doesn't fit, as Compose's `customItem`. It goes as one: the
// buttons it holds don't register of their own.
import '@rio-m3e/styles/base/overflow.css';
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
</script>

<template>
  <div ref="root" class="rio-overflow-item"><slot /></div>
</template>
