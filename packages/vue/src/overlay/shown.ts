import { ref, watch } from 'vue';

/**
 * Whether an overlay's content still shows, for core's `shown`: from opening until the closing
 * motion ends, which its DOM behavior reports, there to call `closed`.
 */
export function useShownWhileOpen(open: () => boolean) {
  const shown = ref(open());
  watch(open, (next) => {
    if (next) shown.value = true;
  });
  return {
    shown: () => shown.value,
    /** The closing motion has ended: the content goes, unless it opened again. */
    closed: () => {
      if (!open()) shown.value = false;
    },
  };
}
