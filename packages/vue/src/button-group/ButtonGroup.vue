<script setup lang="ts">
import {
  attachButtonGroup,
  createButtonGroup,
  type ButtonGroupHandle,
  type ButtonGroupProps,
  type ButtonGroupSelected,
} from '@rio-m3e/core';
import '@rio-m3e/styles/button-group.css';
import { onBeforeUnmount, onMounted, provide, useTemplateRef } from 'vue';
import OverflowMenu from '../overflow/OverflowMenu.vue';
import { useOverflowHost } from '../overflow/overflow';
import { buttonGroupKey } from './context';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
interface Props extends Omit<ButtonGroupProps, 'selected'> {
  /** The selected value (`single`) or values (`multiple`), with `v-model`. */
  modelValue?: ButtonGroupSelected;
}

// No defaults here: core fills them in.
const {
  variant,
  size,
  shape,
  color,
  selection,
  required,
  overflow,
  maxItems,
  disabled,
  modelValue,
} = defineProps<Props>();
const emit = defineEmits<{ 'update:modelValue': [selected: ButtonGroupSelected] }>();
defineSlots<{
  /**
   * `RioButton`s and `RioIconButton`s. They take the group's size and shape unless they set their
   * own. With `overflow`, the ones that don't fit go into the menu, last first.
   */
  default?: () => unknown;
  /** The "More options" button's icon, in place of the one the app registered (`more`) */
  'more-icon'?: () => unknown;
}>();

const group = createButtonGroup({
  // `satisfies` fails the build if a prop added to ButtonGroupProps is missing here.
  props: () =>
    ({
      variant,
      size,
      shape,
      color,
      selection,
      required,
      overflow,
      maxItems,
      disabled,
      selected: modelValue,
    }) satisfies Record<keyof ButtonGroupProps, unknown>,
  onChange: (selected) => emit('update:modelValue', selected),
  overflowing: () => more.overflowing(),
});

provide(buttonGroupKey, {
  size: group.size,
  shape: group.shape,
  selection: group.selection,
  disabled: group.disabled,
  isSelected: group.isSelected,
  select: group.select,
});

const root = useTemplateRef<HTMLElement>('root');
const more = useOverflowHost({ overflow: group.overflow, container: root });
let handle: ButtonGroupHandle | undefined;
onMounted(() => {
  handle = attachButtonGroup(root.value!);
});
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="group.parts.root()">
    <slot />
    <OverflowMenu v-if="more.enabled()" :host="more">
      <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
    </OverflowMenu>
  </div>
</template>
