import type { NavigationRailContext, NavigationRailMessages } from '@rio-m3e/core';
import type { ComputedRef, InjectionKey, Ref } from 'vue';

/** What `RioNavigationRail` provides to the items and sections inside it */
export interface NavigationRailVueContext extends NavigationRailContext {
  /** The language a badge's count is written in */
  locale: Ref<string>;
  messages: ComputedRef<NavigationRailMessages>;
}

export const navigationRailKey: InjectionKey<NavigationRailVueContext> =
  Symbol('RioNavigationRail');
