<script setup lang="ts">
import { createTabGroup, type TabGroupProps, type TabValue } from '@rio-m3e/core';
import { provide, useId } from 'vue';
import { tabGroupKey } from './context';

/** The selected tab's value, with `v-model`, for the tab list and the panels inside the group */
const model = defineModel<TabValue | undefined>();
defineSlots<{
  /** A `RioTabs` and its `RioTabPanel`s, wherever they sit inside */
  default?: () => unknown;
}>();

provide(
  tabGroupKey,
  createTabGroup({
    // `satisfies` fails the build if a prop added to TabGroupProps is missing here.
    props: () => ({ selected: model.value }) satisfies Record<keyof TabGroupProps, unknown>,
    onChange: (next) => (model.value = next),
    id: useId(),
  }),
);
</script>

<template>
  <slot />
</template>
