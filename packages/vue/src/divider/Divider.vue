<script setup lang="ts">
import { createDivider, type DividerProps } from '@rio-m3e/core';
import '@rio-m3e/styles/divider.css';

// No defaults here: core fills them in.
const { orientation, inset } = defineProps<DividerProps>();

const divider = createDivider({
  // `satisfies` fails the build if a prop added to DividerProps is missing here.
  props: () => ({ orientation, inset }) satisfies Record<keyof DividerProps, unknown>,
});
</script>

<template>
  <div v-bind="divider.parts.root()" />
</template>
