<script setup lang="ts" generic="T extends ListSelected, R extends boolean = false">
import {
  attachList,
  attachListReorder,
  createList,
  type ListMessages,
  type ListProps,
  type ListReorder,
  type ListSelected,
  type SelectionChange,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/base/reorder.css';
import '@rio-m3e/styles/list.css';
import { provide, ref, useTemplateRef } from 'vue';
import { listKey } from './context';
import { useLocale, useMessages } from '../locale/locale';
import { useValueModel, type ModelModifiers } from '../model/model';
import { useAttached } from '../attach/attach';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
/** A list's props, its selection's type given by `T` and `R` (`required`) */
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
  /** Replaces what a move's announcement says. */
  messages?: Partial<ListMessages>;
}

// No defaults here: core fills them in.
const {
  variant,
  selection,
  required,
  control,
  controlPosition,
  label,
  color,
  density,
  reorderable,
  mouseSwipe,
  locale,
  messages,
  modelValue,
} = defineProps<Props<T, R>>();
const emit = defineEmits<{
  'update:modelValue': [selected: SelectionChange<T, R>];
  /** An item moved, in a `reorderable` list: move it in the app's data, as the items render. */
  reorder: [move: ListReorder];
}>();
const model = useValueModel(() => modelValue);
defineSlots<{
  /** The items (`RioListItem`). With `selection`, those with a `value` are chosen. */
  default?: () => unknown;
}>();

/** The key of the item the list's tab stop is on, as `attachList` reports it */
const tabStop = ref<string>();
const resolvedLocale = useLocale(() => locale);
const text = useMessages('list', resolvedLocale, () => messages);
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
      density,
      reorderable,
      mouseSwipe,
      locale: resolvedLocale.value,
      selected: model.value,
    }) satisfies Record<keyof ListProps, unknown>,
  tabStop: () => tabStop.value,
  // Made of the items' values, which are the app's: a value, or a list with a multiple selection;
  // a single one cleared, `undefined`.
  onChange: (selected) => (model.value = selected as T | undefined),
  messages: () => text.value,
});

provide(listKey, list);

const root = useTemplateRef<HTMLElement>('root');
useAttached(
  root,
  (element) =>
    attachList(element, {
      tabStop: () => tabStop.value,
      onTabStopChange: (key) => (tabStop.value = key),
    }),
  { afterRender: (dom) => dom.sync() },
);
// A reorderable list moves its items.
useAttached(
  () => (list.reorderable() ? root.value : null),
  (element) =>
    attachListReorder(element, {
      onReorder: (from, to) => emit('reorder', { from, to }),
      announcement: list.movedText,
    }),
  { afterRender: (dom) => dom.sync() },
);
</script>

<template>
  <ul ref="root" v-bind="list.parts.root()">
    <slot />
  </ul>
</template>
