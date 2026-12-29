<!--
  A loading button takes where its indicator goes, and which it is, under `strictTemplates`: the
  positions `RioButton` and `RioSplitButton` have, none on `RioIconButton`, and Rio's two circular
  indicators, not just any component. `tsconfig.json` checks it against the sources, and
  `tsconfig.dist.json` against the built declarations an app installs.
-->
<script setup lang="ts">
import { defineAsyncComponent, defineComponent, h } from 'vue';
import {
  RioButton,
  RioCircularProgress,
  RioIconButton,
  RioLinearProgress,
  RioLoadingIndicator,
  RioSplitButton,
  RioSwitch,
  type ButtonLoading,
  type ButtonLoadingIndicator,
} from '@rio-m3e/vue';

defineProps<{ saving: boolean; loading: ButtonLoading }>();
const indicator: ButtonLoadingIndicator = RioLoadingIndicator;
const later = defineAsyncComponent(async () => RioLoadingIndicator);
const own = defineComponent({
  props: { size: Number },
  setup: (props) => () => h('i', { style: { width: `${props.size}px` } }),
});
</script>

<template>
  <RioButton loading>Save</RioButton>
  <RioButton :loading="saving">Save</RioButton>
  <RioButton :loading="saving && 'leading'">Save</RioButton>
  <RioButton :loading :loading-indicator="indicator">Save</RioButton>
  <RioButton loading="center" :loading-indicator="RioCircularProgress">Save</RioButton>
  <RioSplitButton menu-label="More" loading="leading" :loading-indicator="RioLoadingIndicator" />
  <RioIconButton label="Save" :loading="saving" :loading-indicator="RioLoadingIndicator" />
  <RioButton :loading :loading-indicator="later">Save</RioButton>

  <!-- @vue-expect-error -->
  <RioButton loading="trailing">Save</RioButton>
  <!-- @vue-expect-error -->
  <RioIconButton label="Save" loading="leading" />
  <!-- @vue-expect-error -->
  <RioButton loading :loading-indicator="RioSwitch">Save</RioButton>
  <!-- It has some of an indicator's props, and nothing of its own, but no `size`. -->
  <!-- @vue-expect-error -->
  <RioButton loading :loading-indicator="RioLinearProgress">Save</RioButton>
  <!-- @vue-expect-error -->
  <RioButton loading :loading-indicator="own">Save</RioButton>
</template>
