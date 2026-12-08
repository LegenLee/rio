import { resolveLocale } from '@rio-m3e/core';
import { languageHeightOf, type LanguageHeight } from '@rio-m3e/tokens';
import type { RioThemeOptions } from '../rio/rio';
import type { ComputedRef, InjectionKey } from 'vue';

/**
 * What `createRio` and each `RioThemeProvider` give what is inside them: the theme's options,
 * which a provider inside nests its own over
 */
export const themeKey: InjectionKey<ComputedRef<Partial<RioThemeOptions> | undefined>> =
  Symbol('RioTheme');

/**
 * A theme's options with the line heights for the script of `locale`, as `resolveLocale` reads it,
 * unless they give their own `languageHeight`: for the page's theme and a part's
 */
export function withLanguageHeight<O extends { languageHeight?: LanguageHeight }>(
  options: O,
  locale: string | undefined,
): O {
  return {
    ...options,
    languageHeight: options.languageHeight ?? languageHeightOf(resolveLocale(locale)),
  };
}
