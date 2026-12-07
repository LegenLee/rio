<script setup lang="ts">
import { createTabPanel, type TabPanelProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/focus-ring.css';
import { inject, onBeforeUnmount, onMounted, useTemplateRef } from 'vue';
import { tabGroupKey, tabPanelsKey } from './context';

const { value } = defineProps<TabPanelProps>();
defineSlots<{
  /** The content, shown while its tab is selected */
  default?: () => unknown;
}>();

const group = inject(tabGroupKey, undefined);
/** The panels' box it is in, beside the others, if any */
const box = inject(tabPanelsKey, undefined);
const panel = createTabPanel({
  // `satisfies` fails the build if a prop added to TabPanelProps is missing here.
  props: () => ({ value }) satisfies Record<keyof TabPanelProps, unknown>,
  group: () => group,
  inBox: () => !!box,
});

const root = useTemplateRef<HTMLElement>('root');
let unregister: (() => void) | undefined;
onMounted(() => {
  unregister = box?.register(
    () => value,
    () => root.value,
  );
});
onBeforeUnmount(() => unregister?.());
</script>

<template>
  <div ref="root" v-bind="panel.parts.root()"><slot /></div>
</template>
