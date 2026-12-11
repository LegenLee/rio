import type { MenuContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';
import type { ProvidedText } from '../locale/locale';

/** What `RioMenu` and `RioSubMenu` provide to the items and submenus inside them */
export const menuKey: InjectionKey<MenuContext> = Symbol('RioMenu');

/**
 * What `RioMenu` provides to the items anywhere inside it, its submenus' too: the language and
 * messages of their badges
 */
export const menuTextKey: InjectionKey<ProvidedText<'menu'>> = Symbol('RioMenuText');
