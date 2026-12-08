<script setup lang="ts">
import {
  attachLoadingIndicator,
  createLoadingIndicator,
  type LoadingIndicatorProps,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/loading-indicator.css';
import { useTemplateRef } from 'vue';
import { useAttached } from '../attach/attach';

// The app names the progress bar with `aria-label` or `aria-labelledby`, which go to the root.
const { value, max, contained, size, shapes, color } = defineProps<LoadingIndicatorProps>();

const indicator = createLoadingIndicator({
  // `satisfies` fails the build if a prop added to LoadingIndicatorProps is missing here.
  props: () =>
    ({ value, max, contained, size, shapes, color }) satisfies Record<
      keyof LoadingIndicatorProps,
      unknown
    >,
});

const root = useTemplateRef<HTMLElement>('root');
const path = useTemplateRef<SVGPathElement>('path');
const handle = useAttached(
  root,
  (element) =>
    attachLoadingIndicator(element, {
      indicator: () => path.value,
      indeterminate: indicator.indeterminate,
      drawing: indicator.drawing,
    }),
  {
    afterRender: (dom) => dom.sync(),
  },
);
</script>

<template>
  <div ref="root" v-bind="indicator.parts.root()">
    <svg v-bind="indicator.parts.svg()">
      <path ref="path" v-bind="indicator.parts.indicator()" />
    </svg>
  </div>
</template>
