import { inDocumentOrder } from '@rio-m3e/core';
import { shallowRef } from 'vue';

/**
 * What a component's children register with it, as a tab list's tabs or a select's options, and
 * take back as they go. Each child registers when it needs to be counted: in setup, for a server
 * render to count it, or once mounted, with its element.
 */
export function useRegistry<T>(elementOf: (entry: T) => Node | null | undefined) {
  const entries = shallowRef<readonly T[]>([]);
  return {
    /** The entries, as they registered */
    entries,
    /** The entries in the order their elements stand in the page; until each has one, as given */
    ordered: () => inDocumentOrder(entries.value, elementOf),
    /** Adds an entry, until the returned function takes it out. */
    register(entry: T) {
      entries.value = [...entries.value, entry];
      return () => {
        entries.value = entries.value.filter((other) => other !== entry);
      };
    },
  };
}
