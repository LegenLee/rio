<script setup lang="ts">
import { createFabMenuItem, type FabMenuItemProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/fab-menu.css';
import { inject } from 'vue';
import { vRipple } from '../ripple/ripple';
import { fabMenuKey } from './context';

const { label } = defineProps<FabMenuItemProps>();
const emit = defineEmits<{
  /** The item was chosen; the menu closes after. */
  click: [event: MouseEvent];
}>();
const slots = defineSlots<{
  /** The icon, before the label. Hidden from assistive technology; `label` names the item. */
  icon?: () => unknown;
}>();

const menu = inject(fabMenuKey, undefined);
const item = createFabMenuItem({
  // `satisfies` fails the build if a prop added to FabMenuItemProps is missing here.
  props: () => ({ label }) satisfies Record<keyof FabMenuItemProps, unknown>,
  content: () => ({ icon: !!slots.icon }),
  menu: () => menu,
  onClick: (event) => emit('click', event),
});
</script>

<template>
  <button v-ripple v-bind="item.parts.root()" @click="item.handleClick">
    <span v-bind="item.parts.content()">
      <span v-if="item.showsIcon()" v-bind="item.parts.icon()"><slot name="icon" /></span>
      <span v-bind="item.parts.label()">{{ label }}</span>
    </span>
  </button>
</template>
