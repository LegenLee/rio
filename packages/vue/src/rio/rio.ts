import { resolveLocale, type PartialMessages } from '@rio-m3e/core';
import {
  DEFAULT_SOURCE_COLOR,
  attachDefaultTheme,
  attachTheme,
  createDefaultThemeCss,
  createThemeCss,
  languageHeightOf,
  type ThemeOptions,
} from '@rio-m3e/tokens';
import {
  computed,
  effectScope,
  toRef,
  toValue,
  watchEffect,
  type App,
  type MaybeRefOrGetter,
} from 'vue';
import { iconsKey, type RioIcons } from '../icon/icons';
import { localeKey, messagesKey } from '../locale/locale';
import { themeKey } from '../theme/context';

/** The theme: `@rio-m3e/tokens`' options, with the `color-scheme` written with it */
export type RioThemeOptions = ThemeOptions;

export interface RioOptions {
  /**
   * The theme, written as `--rio-*` variables on the document's root as the app installs Rio,
   * before it mounts. A ref or a getter writes it again when it changes. Without its own
   * `languageHeight`, the line heights follow the script of the app's language (`locale`).
   * Without a theme, the default one (`createDefaultThemeCss`), every option at its default and no
   * `color-scheme`, beneath the page's own styles, but those in a cascade layer; `false` writes
   * none.
   */
  theme?: MaybeRefOrGetter<RioThemeOptions | false | undefined>;
  /**
   * The app's language, such as `ko` or `en-GB`. A ref or a getter changes it later. Without one,
   * the document's, then the browser's, then English.
   */
  locale?: MaybeRefOrGetter<string | undefined>;
  /** For a language Rio has no table for, the language whose messages fill in. Defaults to `'en'`. */
  fallbackLocale?: MaybeRefOrGetter<string | undefined>;
  /** Message tables by language tag: languages Rio has no table for, or messages that replace Rio's. */
  messages?: MaybeRefOrGetter<Record<string, PartialMessages> | undefined>;
  /**
   * The app's icons: the ones the components draw on their own, by what they do (`aliases`),
   * where the app's slot gives none, and `resolve`, which turns a name into an icon, as for
   * `RioIcon`'s `icon`. Rio ships no icons.
   */
  icons?: MaybeRefOrGetter<RioIcons | undefined>;
}

/** A Vue plugin, for `app.use` */
export interface RioPlugin {
  install(app: App): void;
  /**
   * The theme as a stylesheet, for server rendering: put it in the page's `<head>`. Without a
   * theme, the default one; empty with `theme: false`.
   */
  readonly css: string;
}

/** The theme, with the line heights for the language's script unless it gives its own */
const withLanguageHeight = <T extends { languageHeight?: RioThemeOptions['languageHeight'] }>(
  theme: T,
  locale: string | undefined,
) => ({
  ...theme,
  languageHeight: theme.languageHeight ?? languageHeightOf(resolveLocale(locale)),
});

/**
 * Rio for a whole app: `app.use(createRio({ theme: { sourceColor: '#6750a4' }, locale: 'ko' }))`.
 * A `RioLocaleProvider` inside, or a component's own `locale`, takes over the language from it.
 */
export function createRio(options: RioOptions = {}): RioPlugin {
  return {
    get css() {
      const theme = toValue(options.theme);
      const locale = toValue(options.locale);
      if (theme === false) return '';
      return theme
        ? createThemeCss(withLanguageHeight(theme, locale))
        : createDefaultThemeCss(withLanguageHeight({}, locale));
    },
    install(app) {
      app.provide(localeKey, toRef(options.locale));
      // For a `RioThemeProvider` inside, which nests its own theme over it: the app's, with the
      // source color it takes without one. The default theme isn't one: under it, the page's own
      // styles may have the theme, which a provider's defaults would write over.
      app.provide(
        themeKey,
        computed(() => {
          const theme = toValue(options.theme);
          return theme
            ? { ...theme, sourceColor: theme.sourceColor ?? DEFAULT_SOURCE_COLOR }
            : undefined;
        }),
      );
      app.provide(
        iconsKey,
        computed(() => toValue(options.icons)),
      );
      app.provide(
        messagesKey,
        computed(() => ({
          messages: toValue(options.messages),
          fallbackLocale: toValue(options.fallbackLocale),
        })),
      );
      // On a server there is no document: the page takes `css` instead.
      if (typeof document === 'undefined') return;
      // Written at once, before the app mounts, and again as the theme changes: the app's on the
      // root, or else the default one, in a stylesheet of its own
      const root = attachTheme(document.documentElement);
      const fallback = attachDefaultTheme(document);
      const scope = effectScope(true);
      scope.run(() =>
        watchEffect(() => {
          const theme = toValue(options.theme);
          const locale = toValue(options.locale);
          root.update(theme ? withLanguageHeight(theme, locale) : undefined);
          fallback.update(theme === undefined ? withLanguageHeight({}, locale) : undefined);
        }),
      );
      app.onUnmount(() => {
        scope.stop();
        root.detach();
        fallback.detach();
      });
    },
  };
}
