import { resolveLocale, type PartialMessages } from '@rio-m3e/core';
import {
  attachThemeSheet,
  createPageCss,
  outerThemeOptions,
  type ThemeOptions,
  type UtilitiesOptions,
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

/** The utility classes, by what they set: `@rio-m3e/tokens`' options */
export type RioUtilities = UtilitiesOptions;

export interface RioOptions {
  /**
   * The theme, written as `--rio-*` variables on the document's root as the app installs Rio,
   * before it mounts, in a stylesheet in Rio's `rio.theme` cascade layer, so the page's own styles
   * outside Rio's layers win over it. A ref or a getter writes it again when it changes. Without
   * its own `languageHeight`, the line heights follow the script of the app's language (`locale`).
   * Without a theme, the default one, every option at its default, following the system's light or
   * dark, in a layer inside `rio.theme`, so a theme the page writes itself (`createThemeCss`) wins
   * over it; `false` writes none.
   */
  theme?: MaybeRefOrGetter<RioThemeOptions | false | undefined>;
  /**
   * Whether to take the margin and the padding off `html` and `body`, in the stylesheet the theme
   * is in, as `@rio-m3e/vue/reset.css` does. A ref or a getter changes it later. It is in
   * `rio.reset`, the first of Rio's cascade layers: the app's styles outside any layer, or in a
   * layer after `rio`, win over it, and those in a layer before `rio`, as Tailwind's `base`, lose
   * to it, so an app that sets the body's margin or padding there leaves this off. Defaults to
   * `false`.
   */
  reset?: MaybeRefOrGetter<boolean | undefined>;
  /**
   * Utility classes for the app's own elements, as `typography-headline-medium`, `elevation-1`,
   * `rounded-medium`, and `bg-primary-container`, in the stylesheet the theme is in: `true` for
   * every one, those added later included, or those asked for, as `{ typography: true }`. The color
   * classes include the `staticColors` of `theme`. A ref or a getter changes them later. They are
   * in `rio.utilities`, the last of Rio's cascade layers: the app's inline styles, and those
   * outside any layer or in a layer after `rio`, win over them, and those in a layer before `rio`
   * lose to them. On a component, they win over what its `variant`, `shape`, `size`, and `color`
   * give it. Without it, none.
   */
  utilities?: MaybeRefOrGetter<RioUtilities | boolean | null | undefined>;
  /**
   * The app's language, such as `ko` or `en-GB`. A ref or a getter changes it later. Without one,
   * the document's, then the browser's, then English.
   */
  locale?: MaybeRefOrGetter<string | undefined>;
  /**
   * For a language Rio has no table for, the language whose messages fill in. Defaults to `'en'`.
   */
  fallbackLocale?: MaybeRefOrGetter<string | undefined>;
  /**
   * Message tables by language tag: languages Rio has no table for, or messages that replace Rio's.
   */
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
   * The stylesheet the page gets, with the theme, the reset, and the utility classes, for server
   * rendering: put it in the page's `<head>`. Without a theme, the default one; with
   * `theme: false`, the other two alone, and empty without them.
   */
  readonly css: string;
}

/**
 * Rio for a whole app: `app.use(createRio({ theme: { sourceColor: '#6750a4' }, locale: 'ko' }))`.
 * A `RioLocaleProvider` inside, or a component's own `locale` and `messages`, takes over the
 * language and the messages from it.
 */
export function createRio(options: RioOptions = {}): RioPlugin {
  /** The page's stylesheet, with the line heights for the script of the app's language */
  const pageCss = () =>
    createPageCss({
      theme: toValue(options.theme),
      language: resolveLocale(toValue(options.locale)),
      reset: toValue(options.reset),
      utilities: toValue(options.utilities),
    });
  return {
    get css() {
      return pageCss();
    },
    install(app) {
      app.provide(localeKey, toRef(options.locale));
      // For a `RioThemeProvider` inside, which nests its own theme over it
      app.provide(
        themeKey,
        computed(() => outerThemeOptions(toValue(options.theme))),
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
      // Written at once, before the app mounts, and again as an option changes, in a stylesheet of
      // its own, as `css` has it
      const sheet = attachThemeSheet(document);
      const scope = effectScope(true);
      scope.run(() => watchEffect(() => sheet.update(pageCss())));
      app.onUnmount(() => {
        scope.stop();
        sheet.detach();
      });
    },
  };
}
