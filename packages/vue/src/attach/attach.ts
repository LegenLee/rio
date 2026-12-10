import { onBeforeUnmount, onMounted, onUpdated, toValue, type MaybeRefOrGetter } from 'vue';

/**
 * A DOM behavior on an element the component renders, one of core's `attach*`: attached once the
 * element is in the page, attached again to another element, as one a `v-if` swaps in, and
 * detached as the element goes or the component unmounts. `attach` gets the handle of the element
 * it replaces, detached, for a behavior that takes over from it, as a sheet's as `modal` changes.
 * The handle, while attached.
 */
export function useAttached<H extends { detach(): void }, E extends HTMLElement = HTMLElement>(
  element: MaybeRefOrGetter<E | null | undefined>,
  attach: (element: E, before: H | undefined) => H,
  options: {
    /** After each render that keeps the element, as a handle's `sync()` or `update()` asks */
    afterRender?: (handle: H) => void;
    /** As the handle detaches: with its element gone or swapped, or the component unmounting */
    onDetach?: () => void;
  } = {},
): () => H | undefined {
  let handle: H | undefined;
  let attached: E | null = null;
  const detach = () => {
    if (!handle) return;
    handle.detach();
    handle = undefined;
    options.onDetach?.();
  };
  const follow = (rendered: boolean) => {
    const next = toValue(element) ?? null;
    if (next === attached) {
      if (rendered && handle) options.afterRender?.(handle);
      return;
    }
    const before = handle;
    detach();
    attached = next;
    if (next) handle = attach(next, before);
  };
  onMounted(() => follow(false));
  onUpdated(() => follow(true));
  onBeforeUnmount(() => {
    detach();
    attached = null;
  });
  return () => handle;
}
