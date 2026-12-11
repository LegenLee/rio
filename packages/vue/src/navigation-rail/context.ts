import type { NavigationRailContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';
import type { ProvidedText } from '../locale/locale';

/**
 * What `RioNavigationRail` provides to the items and sections inside it, with the language of the
 * items' badges
 */
export interface NavigationRailVueContext
  extends NavigationRailContext, ProvidedText<'navigationRail'> {}

export const navigationRailKey: InjectionKey<NavigationRailVueContext> =
  Symbol('RioNavigationRail');
