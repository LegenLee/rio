import {
  attachSwipe,
  type SwipeHandle,
  type SwipeMode,
  type SwipeSide,
  type SwipeWidths,
} from '@rio-m3e/core';
import { onBeforeUnmount, onMounted, onUpdated, shallowRef, type Ref } from 'vue';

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
    onDismiss: (side: SwipeSide) => void;
  },
) {
  const widths = shallowRef<SwipeWidths>();
  let handle: SwipeHandle | undefined;
  let attached: HTMLElement | null = null;
  const sync = () => {
    const next = element() ?? null;
    if (next === attached) {
      handle?.sync();
      return;
    }
    handle?.detach();
    attached = next;
    handle = next
      ? attachSwipe(next, {
          mode: options.mode,
          revealed: () => options.revealed.value,
          onRevealedChange: (side) => (options.revealed.value = side),
          onWidthsChange: (next) => (widths.value = next),
          onDismiss: options.onDismiss,
          disabled: options.disabled,
        })
      : undefined;
  };
  onMounted(sync);
  onUpdated(sync);
  onBeforeUnmount(() => handle?.detach());
  return { widths };
}
