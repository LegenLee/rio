import type { TabGroupApi, TabsContext, TabsMessages, TabValue } from '@rio-m3e/core';
import type { ComputedRef, InjectionKey, Ref } from 'vue';

/** What `RioTabGroup` provides to the tab list and the panels inside it */
export const tabGroupKey: InjectionKey<TabGroupApi> = Symbol('RioTabGroup');

/** What `RioTabs` provides to the tabs inside it */
export interface TabsVueContext extends TabsContext {
  /** The language a badge's count is written in */
  locale: Ref<string>;
  messages: ComputedRef<TabsMessages>;
  /**
   * Counts a tab in, with its element for its place among the others, and whether it is
   * `disabled`, which the Tab key's stop passes over; returns its removal.
   */
  register: (
    value: () => TabValue,
    element: () => HTMLElement | null,
    disabled: () => boolean,
  ) => () => void;
}

export const tabsKey: InjectionKey<TabsVueContext> = Symbol('RioTabs');
