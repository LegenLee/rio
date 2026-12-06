import type { InjectionKey } from 'vue';

/** What `RioAppBar` gives what is inside it: that it is in an app bar, as a tooltip there asks. */
export interface AppBarContext {
  inside: true;
}

export const appBarKey: InjectionKey<AppBarContext> = Symbol('RioAppBar');
