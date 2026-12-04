import type { FabMenuContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';

/** What `RioFabMenu` provides to its items: closing it, as choosing one does */
export const fabMenuKey: InjectionKey<FabMenuContext> = Symbol('RioFabMenu');
