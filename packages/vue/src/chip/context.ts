import type { ChipSetContext } from '@rio-m3e/core';
import { inject, useId, type InjectionKey } from 'vue';

/** What `RioChipSet` provides to the chips inside it, which core's chips read */
export const chipSetKey: InjectionKey<ChipSetContext> = Symbol('RioChipSet');

/**
 * For the chips: the chip set around the chip, if any, the chip's key in it, and whether the chip
 * is the set's tab stop. Outside a set, the chip has no key and no tab stop.
 */
export function useChipSetItem() {
  const set = inject(chipSetKey, null);
  const key = useId();
  return {
    set,
    key: () => (set ? key : undefined),
    tabStop: () => set?.isTabStop(key),
  };
}
