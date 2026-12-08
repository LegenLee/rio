import type { ListContext } from '@rio-m3e/core';
import type { InjectionKey } from 'vue';

/** What `RioList` provides to the items inside it, which core's items read */
export const listKey: InjectionKey<ListContext> = Symbol('RioList');
