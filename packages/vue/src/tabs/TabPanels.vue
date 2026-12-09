<script setup lang="ts">
import {
  attachTabPanels,
  createTabPanels,
  type TabPanelsProps,
  type TabValue,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/density.css';
import '@rio-m3e/styles/tabs.css';
import { inject, provide, ref, useTemplateRef, watch } from 'vue';
import { tabGroupKey, tabGroupSwipeKey, tabPanelsKey } from './context';
import { useRegistry } from '../registry/registry';
import { useAttached } from '../attach/attach';

// Absent, Vue would make it false; core's default is true.
const { swipeable = undefined } = defineProps<TabPanelsProps>();
defineSlots<{
  /** The panels (`RioTabPanel`), side by side in the order of their tabs */
  default?: () => unknown;
}>();

const group = inject(tabGroupKey, undefined);
const swipe = inject(tabGroupSwipeKey, undefined);

interface Registered {
  value: () => TabValue;
  element: () => HTMLElement | null;
}
/** The panels, as they register */
const registered = useRegistry<Registered>((panel) => panel.element());
/** The panels' values, in the page's order */
const values = () => registered.ordered().map((panel) => panel.value());
provide(tabPanelsKey, {
  register: (value, element) => registered.register({ value, element }),
});

/** The selected panel's height, as `attachTabPanels` measures it */
const height = ref<number>();
const panels = createTabPanels({
  // `satisfies` fails the build if a prop added to TabPanelsProps is missing here.
  props: () => ({ swipeable }) satisfies Record<keyof TabPanelsProps, unknown>,
  height: () => height.value,
});

const root = useTemplateRef<HTMLElement>('root');
const handle = useAttached(
  root,
  (element) =>
    attachTabPanels(element, {
      values,
      selected: () => group?.selected(),
      onSelect: (value) => group?.choose(value),
      onInViewChange: (value) => swipe?.setInView(value),
      onPositionChange: (between) => swipe?.follow?.(between),
      onHeightChange: (next) => (height.value = next),
    }),
  { afterRender: (dom) => dom.sync() },
);
// The panels render the selection, and come and go, without this component rendering: after
// theirs.
watch([() => group?.selected(), registered.entries], () => handle()?.sync(), { flush: 'post' });
</script>

<template>
  <div ref="root" v-bind="panels.parts.root()"><slot /></div>
</template>
