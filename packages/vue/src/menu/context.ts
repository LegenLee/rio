import type { MenuContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';

/** What `RioMenu` and `RioSubMenu` provide to the items and submenus inside them */
export const menuKey: InjectionKey<MenuContext> = Symbol('RioMenu');
