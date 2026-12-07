<script setup lang="ts">
import { buttonDefaults, createButton, type ButtonProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/button.css';
import { useTemplateRef } from 'vue';
import { useButtonGroupItem } from '../button-group/context';
import { useOverflowItem } from '../overflow/overflow';
import { vRipple } from '../ripple/ripple';
import { vCornerMorph } from '../corner-morph/corner-morph';
import type { ActionAttrs } from '../attrs/attrs';

// No defaults here: core fills them in, after a surrounding button group has filled in its size
// and shape.
const { variant, size, shape, color, toggle, disabled, softDisabled, type, value, href } =
  defineProps<Omit<ButtonProps, 'selected'> & /* @vue-ignore */ ActionAttrs>();
/** Whether a toggle button is on, with `v-model`. The button keeps it when it isn't bound. */
const selected = defineModel<boolean>({ default: buttonDefaults.selected });
const emit = defineEmits<{ click: [event: MouseEvent] }>();
const slots = defineSlots<{
  /** The label. */
  default?: () => unknown;
  /** A leading icon. It is hidden from assistive technology, so the label must stand alone. */
  icon?: () => unknown;
}>();

// `satisfies` fails the build if a prop added to ButtonProps is missing here.
const item = useButtonGroupItem(
  () =>
    ({
      variant,
      size,
      shape,
      color,
      toggle,
      selected: selected.value,
      disabled,
      softDisabled,
      type,
      value,
      href,
    }) satisfies Record<keyof ButtonProps, unknown>,
  (next) => (selected.value = next),
);
const button = createButton({
  props: item.props,
  content: () => ({ icon: !!slots.icon }),
  onClick: (event) => emit('click', event),
  onChange: item.onChange,
});

// In a row with an overflow menu: its label, its icon, and a toggle's state there
const root = useTemplateRef<HTMLElement>('root');
useOverflowItem({
  element: () => root.value,
  label: () => slots.default?.(),
  icon: slots.icon ? () => slots.icon?.() : undefined,
  disabled: () => {
    const p = item.props();
    return !!(p.disabled || p.softDisabled);
  },
  selected: () => {
    const p = item.props();
    return p.toggle ? !!p.selected : undefined;
  },
});
</script>

<template>
  <component
    :is="button.isLink() ? 'a' : 'button'"
    ref="root"
    v-ripple
    v-corner-morph
    v-bind="button.parts.root()"
    @click="button.handleClick"
  >
    <span v-bind="button.parts.touch()" />
    <span v-if="button.showsIcon()" v-bind="button.parts.icon()"><slot name="icon" /></span>
    <span v-bind="button.parts.label()"><slot /></span>
  </component>
</template>
