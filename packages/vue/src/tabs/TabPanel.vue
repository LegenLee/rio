<script setup lang="ts">
import { createTabPanel, type TabPanelProps } from '@rio-m3e/core';
import '@rio-m3e/styles/base/focus-ring.css';
import { inject } from 'vue';
import { tabGroupKey } from './context';

const { value } = defineProps<TabPanelProps>();
defineSlots<{
  /** The content, shown while its tab is selected */
  default?: () => unknown;
}>();

const group = inject(tabGroupKey, undefined);
const panel = createTabPanel({
  // `satisfies` fails the build if a prop added to TabPanelProps is missing here.
  props: () => ({ value }) satisfies Record<keyof TabPanelProps, unknown>,
  group: () => group,
});
</script>

<template>
  <div v-bind="panel.parts.root()"><slot /></div>
</template>
