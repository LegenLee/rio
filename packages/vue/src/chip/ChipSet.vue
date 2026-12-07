<script setup lang="ts" generic="T extends ChipSetSelected, R extends boolean = false">
import {
  attachChipSet,
  createChipSet,
  type ChipSetDomHandle,
  type ChipSetProps,
  type ChipSetSelected,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/chip.css';
import { onBeforeUnmount, onMounted, onUpdated, provide, ref, useTemplateRef } from 'vue';
import { chipSetKey } from './context';
import { type ModelModifiers, type SelectionChange, useValueModel } from '../model/model';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
export interface Props<T extends ChipSetSelected, R extends boolean> extends Omit<
  ChipSetProps,
  'selected' | 'required'
> {
  /** The selected value (`single`) or values (`multiple`), with `v-model`. */
  modelValue?: T;
  /**
   * With a selection, keeps at least one chip selected: the last one can't be turned off, so a
   * single selection never reports `undefined`.
   */
  required?: R & boolean;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

// No defaults here: core fills them in.
const { selection, required, scroll, color, density, modelValue } = defineProps<Props<T, R>>();
defineEmits<{ 'update:modelValue': [selected: SelectionChange<T, R>] }>();
const model = useValueModel(() => modelValue);
defineSlots<{
  /** The chips. Filter chips with a `value` take their selection from the set, with `selection`. */
  default?: () => unknown;
}>();

/** The key of the chip the set's tab stop is on, as `attachChipSet` reports it */
const tabStop = ref<string>();
const set = createChipSet({
  // `satisfies` fails the build if a prop added to ChipSetProps is missing here.
  props: () =>
    ({ selection, required, scroll, color, density, selected: model.value }) satisfies Record<
      keyof ChipSetProps,
      unknown
    >,
  tabStop: () => tabStop.value,
  // Made of the items' values, which are the app's: a value, or a list with a multiple selection;
  // a single one cleared, `undefined`.
  onChange: (selected) => (model.value = selected as T | undefined),
});

provide(chipSetKey, {
  selection: set.selection,
  isSelected: set.isSelected,
  select: set.select,
  isTabStop: set.isTabStop,
});

const root = useTemplateRef<HTMLElement>('root');
let handle: ChipSetDomHandle | undefined;
onMounted(() => {
  handle = attachChipSet(root.value!, {
    tabStop: () => tabStop.value,
    onTabStopChange: (key) => (tabStop.value = key),
  });
});
onUpdated(() => handle?.sync());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <div ref="root" v-bind="set.parts.root()">
    <slot />
  </div>
</template>
