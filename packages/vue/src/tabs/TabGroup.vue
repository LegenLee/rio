<script setup lang="ts" generic="T extends TabValue">
import { createTabGroup, type TabGroupProps, type TabValue } from '@rio-m3e/core';
import { provide, ref, useId } from 'vue';
import { type ModelModifiers, useValueModel } from '../model/model';
import { tabGroupKey, tabGroupSwipeKey, type TabGroupSwipe } from './context';

export interface Props<T extends TabValue> {
  /** The selected tab's value, with `v-model`, for the tab list and the panels inside the group */
  modelValue?: T;
  /** The modifiers given to `v-model`, as `.trim` */
  modelModifiers?: ModelModifiers;
}

const { modelValue } = defineProps<Props<T>>();
defineEmits<{ 'update:modelValue': [value: T] }>();
const model = useValueModel(() => modelValue);
defineSlots<{
  /** A `RioTabs` and its `RioTabPanel`s, wherever they sit inside, or in a `RioTabPanels` */
  default?: () => unknown;
}>();

/** The panel most in view while a swipe moves them, as `RioTabPanels` reports it */
const inView = ref<TabValue>();
const swipe: TabGroupSwipe = { setInView: (value) => (inView.value = value) };
provide(tabGroupSwipeKey, swipe);
provide(
  tabGroupKey,
  createTabGroup({
    // `satisfies` fails the build if a prop added to TabGroupProps is missing here.
    props: () =>
      ({ selected: model.value, inView: inView.value }) satisfies Record<
        keyof TabGroupProps,
        unknown
      >,
    // Each tab's value is the app's, one of the type it binds.
    onChange: (next) => (model.value = next as T),
    id: useId(),
  }),
);
</script>

<template>
  <slot />
</template>
