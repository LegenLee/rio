<script setup lang="ts">
import { createIconButton, iconButtonDefaults, type IconButtonProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/target-size.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/button.css';
import '@rio-m3e/styles/icon-button.css';
import { inject, useTemplateRef } from 'vue';
import { buttonGroupKey } from '../button-group/context';
import { useOverflowItem } from '../overflow/overflow';
import { vRipple } from '../ripple/ripple';
import { vCornerMorph } from '../corner-morph/corner-morph';
import type { ActionAttrs } from '../attrs/attrs';

// No defaults here: core fills them in, after a button group around it has filled in its size and
// shape.
const {
  label,
  variant,
  size,
  width,
  shape,
  color,
  density,
  toggle,
  disabled,
  softDisabled,
  type,
  value,
  href,
} = defineProps<Omit<IconButtonProps, 'selected'> & /* @vue-ignore */ ActionAttrs>();
/** Whether a toggle button is on, with `v-model`. The button keeps it when it isn't bound. */
const selected = defineModel<boolean>({ default: iconButtonDefaults.selected });
const emit = defineEmits<{
  /**
   * A click the button takes, by the pointer, the keyboard, or assistive technology: none while
   * it is disabled or soft-disabled
   */
  click: [event: MouseEvent];
}>();
const slots = defineSlots<{
  /** The icon. Hidden from assistive technology; `label` names the button. */
  default?: () => unknown;
  /**
   * The icon while a toggle button is on, typically the filled version of the default icon, so
   * the selection shows in more than color alone.
   */
  'selected-icon'?: () => unknown;
}>();

const group = inject(buttonGroupKey, undefined);
// `satisfies` fails the build if a prop added to IconButtonProps is missing here.
const button = createIconButton({
  props: () =>
    ({
      label,
      variant,
      size,
      width,
      shape,
      color,
      density,
      toggle,
      selected: selected.value,
      disabled,
      softDisabled,
      type,
      value,
      href,
    }) satisfies Record<keyof IconButtonProps, unknown>,
  content: () => ({ selectedIcon: !!slots['selected-icon'] }),
  group: () => group,
  onClick: (event) => emit('click', event),
  onChange: (next) => (selected.value = next),
});

// In a row with an overflow menu: its label, its icon, and a toggle's state there
const root = useTemplateRef<HTMLElement>('root');
useOverflowItem({
  element: () => root.value,
  label: () => label,
  icon: () => (button.showsSelectedIcon() ? slots['selected-icon']?.() : slots.default?.()),
  disabled: button.blocked,
  // What core says toggles: not a text button, nor a link, whatever `toggle` says
  selected: button.toggleState,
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
    <span v-bind="button.parts.icon()">
      <slot v-if="button.showsSelectedIcon()" name="selected-icon" />
      <slot v-else />
    </span>
  </component>
</template>
