import { attachSwipe, type SwipeMode, type SwipeSide, type SwipeWidths } from '@rio-m3e/core';
import { shallowRef, type Ref } from 'vue';
import { useAttached } from '../attach/attach';

/**
 * An element that swipes to show the actions behind it, as a card or a list item: `attachSwipe` on
 * the element `element()` gives after each render, none while it gives none. The widths of the
 * actions, as it measures them, for the component's core API.
 */
export function useSwipe(
  element: () => HTMLElement | null | undefined,
  options: {
    mode: () => SwipeMode;
    /** The side whose actions show, `v-model:revealed`'s */
    revealed: Ref<SwipeSide | undefined>;
    disabled: () => boolean;
    /** Whether a mouse swipes it too */
    mouse: () => boolean;
    onDismiss: (side: SwipeSide) => void;
  },
) {
  const widths = shallowRef<SwipeWidths>();
  useAttached(
    element,
    (next) =>
      attachSwipe(next, {
        mode: options.mode,
        revealed: () => options.revealed.value,
        onRevealedChange: (side) => (options.revealed.value = side),
        onWidthsChange: (measured) => (widths.value = measured),
        onDismiss: options.onDismiss,
        disabled: options.disabled,
        mouse: options.mouse,
      }),
    { afterRender: (dom) => dom.sync() },
  );
  return { widths };
}
