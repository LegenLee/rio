import type { NavigationBarContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';
import type { ProvidedText } from '../locale/locale';

/** What `RioNavigationBar` provides to the items inside it, with the language of their badges */
export interface NavigationBarVueContext
  extends NavigationBarContext, ProvidedText<'navigationBar'> {}

export const navigationBarKey: InjectionKey<NavigationBarVueContext> = Symbol('RioNavigationBar');
