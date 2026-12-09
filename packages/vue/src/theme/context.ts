import type { RioThemeOptions } from '../rio/rio';
import type { ComputedRef, InjectionKey } from 'vue';

/**
 * What `createRio` and each `RioThemeProvider` give what is inside them: the theme's options,
 * which a provider inside nests its own over
 */
export const themeKey: InjectionKey<ComputedRef<Partial<RioThemeOptions> | undefined>> =
  Symbol('RioTheme');
