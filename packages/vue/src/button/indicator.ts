import type { ButtonApi } from '@rio-m3e/core';
import { h, type Component } from 'vue';
// Only its type: a button that imported the component itself would bring every app its shapes.
import type LoadingIndicator from '../loading-indicator/LoadingIndicator.vue';
import CircularProgress from '../progress/CircularProgress.vue';

/**
 * What a loading button may show: `RioCircularProgress`, or `RioLoadingIndicator`.
 *
 * The union of the two alone would also take a component with some of their props, which are all
 * optional: `RioLinearProgress` has no `size`, and would leave the button empty. TypeScript refuses
 * one that shares none of a type's optional props, so the first signature asks for `size` alone.
 */
export type ButtonLoadingIndicator = {
  new (...args: never[]): { $props: { size?: number } };
  new (...args: never[]): InstanceType<typeof CircularProgress | typeof LoadingIndicator>;
  setup?: (typeof CircularProgress | typeof LoadingIndicator)['setup'];
};

/**
 * A loading button's indicator: the component given, or `RioCircularProgress`, at the size `core`
 * gives it in the button (`indicator`).
 */
export function renderIndicator(
  component: ButtonLoadingIndicator | undefined,
  props: ButtonApi['indicator'],
) {
  if (!component || component === CircularProgress) return h(CircularProgress, props('circular'));
  return h(component as Component, props('morphing'));
}
