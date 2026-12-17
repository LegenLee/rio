<script setup lang="ts" generic="T extends ButtonGroupSelected, R extends boolean = false">
import {
  attachButtonGroup,
  createButtonGroup,
  type ButtonGroupProps,
  type ButtonGroupSelected,
  type OverflowMessages,
  type SelectionChange,
} from '@rio-m3e/core';
import '@rio-m3e/styles/button-group.css';
import { provide, useTemplateRef } from 'vue';
import OverflowMenu from '../overflow/OverflowMenu.vue';
import { useOverflowHost } from '../overflow/overflow';
import { buttonGroupKey } from './context';
import { type ModelModifiers, useValueModel } from '../model/model';
import { useAttached } from '../attach/attach';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
/** A button group's props, its selection's type given by `T` and `R` (`required`) */
export interface Props<T extends ButtonGroupSelected, R extends boolean> extends Omit<
  ButtonGroupProps,
  'selected' | 'required'
> {
  /** The selected value (`single`) or values (`multiple`), with `v-model`. */
  modelValue?: T;
  /**
   * With a selection, keeps at least one button selected: the last one can't be turned off, so a
   * single selection never reports `undefined`.
   */
  required?: R & boolean;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
  /**
   * A language tag, for the "More options" button's name. Without it, the one provided, or the
   * page's.
   */
  locale?: string;
  /** Replaces the "More options" button's name. */
  messages?: Partial<OverflowMessages>;
}

// No defaults here: core fills them in.
const {
  variant,
  size,
  shape,
  color,
  density,
  selection,
  required,
  overflow,
  maxItems,
  disabled,
  modelValue,
  locale,
  messages,
} = defineProps<Props<T, R>>();
defineEmits<{ 'update:modelValue': [selected: SelectionChange<T, R>] }>();
const model = useValueModel(() => modelValue);
defineSlots<{
  /**
   * `RioButton`s and `RioIconButton`s. They take the group's size, shape, color, and density
   * unless they set their own. With `overflow`, the ones that don't fit go into the menu, last
   * first.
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
      density,
      selection,
      required,
      overflow,
      maxItems,
      disabled,
      selected: model.value,
    }) satisfies Record<keyof ButtonGroupProps, unknown>,
  // Made of the items' values, which are the app's: a value, or a list with a multiple selection;
  // a single one cleared, `undefined`.
  onChange: (selected) => (model.value = selected as T | undefined),
  overflowing: () => more.overflowing(),
});

provide(buttonGroupKey, group);

const root = useTemplateRef<HTMLElement>('root');
const more = useOverflowHost({ overflow: group.overflow, container: root });
useAttached(root, (element) => attachButtonGroup(element));
</script>

<template>
  <div ref="root" v-bind="group.parts.root()">
    <slot />
    <OverflowMenu v-if="more.enabled()" :host="more" :locale="locale" :messages="messages">
      <template v-if="$slots['more-icon']" #icon><slot name="more-icon" /></template>
    </OverflowMenu>
  </div>
</template>
