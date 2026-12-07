import type { TabGroupApi, TabsContext, TabsMessages, TabValue } from '@rio-m3e/core';
import type { ComputedRef, InjectionKey, Ref } from 'vue';

/** What `RioTabGroup` provides to the tab list and the panels inside it */
export const tabGroupKey: InjectionKey<TabGroupApi> = Symbol('RioTabGroup');

/** Where a swipe has the panels: `fraction` of the way from one value's panel to another's */
export interface TabsSwipeBetween {
  from: TabValue;
  to: TabValue;
  fraction: number;
}

/**
 * What `RioTabGroup` provides for a swipe across the panels: the panels' box reports where they
 * are to the tab list, every frame, without a render.
 */
export interface TabGroupSwipe {
  /** The tab list's: draws the indicator where the panels are, or lets go with none. */
  follow?: (between: TabsSwipeBetween | undefined) => void;
  /** The panel most in view while a swipe moves them, whose tab shows as selected */
  setInView: (value: TabValue | undefined) => void;
}

export const tabGroupSwipeKey: InjectionKey<TabGroupSwipe> = Symbol('RioTabGroupSwipe');

/** What `RioTabPanels` provides to the panels inside it */
export interface TabPanelsVueContext {
  /** Counts a panel in, with its element for its place among the others; returns its removal. */
  register: (value: () => TabValue, element: () => HTMLElement | null) => () => void;
}

export const tabPanelsKey: InjectionKey<TabPanelsVueContext> = Symbol('RioTabPanels');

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
