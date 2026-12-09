import type { ChipSetContext } from '@rio-m3e/core';
import { inject, useId, type InjectionKey } from 'vue';

/** What `RioChipSet` provides to the chips inside it, which core's chips read */
export const chipSetKey: InjectionKey<ChipSetContext> = Symbol('RioChipSet');

/** For a chip: the chip set around it, if any, and its key among the set's chips */
export function useChipSetItem() {
  const set = inject(chipSetKey, undefined);
  return { set: () => set, key: useId() };
}
