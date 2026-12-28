<script setup lang="ts" generic="T extends ChipSetSelected, R extends boolean = false">
import {
  attachChipSet,
  createChipSet,
  type ChipSetProps,
  type ChipSetSelected,
  type SelectionChange,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/chip.css';
import { provide, ref, useTemplateRef } from 'vue';
import { chipSetKey } from './context';
import { type ModelModifiers, useValueModel } from '../model/model';
import { useAttached } from '../attach/attach';

// `v-model` without an argument binds `modelValue`; core calls the same thing `selected`.
/** A chip set's props, its selection's type given by `T` and `R` (`required`) */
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
  /**
   * The chips. Filter and input chips with a `value` take their selection from the set, with
   * `selection`.
   */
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

provide(chipSetKey, set);

const root = useTemplateRef<HTMLElement>('root');
useAttached(
  root,
  (element) =>
    attachChipSet(element, {
      tabStop: () => tabStop.value,
      onTabStopChange: (key) => (tabStop.value = key),
    }),
  {
    afterRender: (dom) => dom.sync(),
  },
);
</script>

<template>
  <div ref="root" v-bind="set.parts.root()">
    <slot />
  </div>
</template>
