import type { NavigationBarContext, NavigationBarMessages } from '@rio-m3e/core';
import type { ComputedRef, InjectionKey, Ref } from 'vue';

/** What `RioNavigationBar` provides to the items inside it */
export interface NavigationBarVueContext extends NavigationBarContext {
  /** The language a badge's count is written in */
  locale: Ref<string>;
  messages: ComputedRef<NavigationBarMessages>;
}

export const navigationBarKey: InjectionKey<NavigationBarVueContext> = Symbol('RioNavigationBar');
