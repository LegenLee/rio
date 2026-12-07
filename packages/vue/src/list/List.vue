<script setup lang="ts" generic="T extends ListSelected, R extends boolean = false">
import {
  attachList,
  createList,
  type ListDomHandle,
  type ListProps,
  type ListSelected,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/list.css';
import { onBeforeUnmount, onMounted, onUpdated, provide, ref, useTemplateRef } from 'vue';
import { listKey } from './context';
import { type ModelModifiers, type SelectionChange, useValueModel } from '../model/model';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
export interface Props<T extends ListSelected, R extends boolean> extends Omit<
  ListProps,
  'selected' | 'required'
> {
  /** The selected value (`single`) or values (`multiple`), with `v-model`. */
  modelValue?: T;
  /**
   * With a selection, keeps one item selected: the last one can't be turned off, so a single
   * selection never reports `undefined`.
   */
  required?: R & boolean;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// No defaults here: core fills them in.
const { variant, selection, required, control, controlPosition, label, color, modelValue } =
  defineProps<Props<T, R>>();
defineEmits<{ 'update:modelValue': [selected: SelectionChange<T, R>] }>();
const model = useValueModel(() => modelValue);
defineSlots<{
  /** The items (`RioListItem`). With `selection`, those with a `value` are chosen. */
  default?: () => unknown;
}>();

/** The key of the item the list's tab stop is on, as `attachList` reports it */
const tabStop = ref<string>();
const list = createList({
  // `satisfies` fails the build if a prop added to ListProps is missing here.
  props: () =>
    ({
      variant,
      selection,
      required,
      control,
      controlPosition,
      label,
      color,
      selected: model.value,
    }) satisfies Record<keyof ListProps, unknown>,
  tabStop: () => tabStop.value,
  // Made of the items' values, which are the app's: a value, or a list with a multiple selection;
  // a single one cleared, `undefined`.
  onChange: (selected) => (model.value = selected as T | undefined),
});

provide(listKey, {
  selection: list.selection,
  control: list.control,
  controlPosition: list.controlPosition,
  isSelected: list.isSelected,
  toggle: list.toggle,
  isTabStop: list.isTabStop,
});

const root = useTemplateRef<HTMLElement>('root');
let handle: ListDomHandle | undefined;
onMounted(() => {
  handle = attachList(root.value!, {
    tabStop: () => tabStop.value,
    onTabStopChange: (key) => (tabStop.value = key),
  });
});
onUpdated(() => handle?.sync());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <ul ref="root" v-bind="list.parts.root()">
    <slot />
  </ul>
</template>
