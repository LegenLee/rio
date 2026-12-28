import {
  COLOR_ROLES,
  DEFAULT_SOURCE_COLOR,
  colorVar,
  createColorScheme,
  createStaticColors,
  staticColorVars,
  type ColorSchemeOptions,
  type ColorVar,
  type StaticColor,
  type StaticColorRoles,
} from './color/color';
import { createElevationVariables, type ElevationVar } from './elevation/elevation';
import { createMotionVariables, type MotionScheme, type MotionVar } from './motion/motion';
import { createShapeVariables, type ShapeOverrides, type ShapeVar } from './shape/shape';
import { createStateVariables, type StateVar } from './state/state';
import {
  createTypographyVariables,
  languageHeightOf,
  type LanguageHeight,
  type Typescale,
  type TypefaceOverrides,
  type TypographyVar,
} from './typography/typography';
import { utilitiesLayer, type UtilitiesOptions } from './utilities';

/**
 * The `color-scheme` that picks each color's light or dark value: `'light dark'` follows the
 * system. `false` writes none, for an app that sets it itself.
 */
export type ThemeColorScheme = 'light dark' | 'light' | 'dark' | false;

export interface ThemeOptions extends Omit<ColorSchemeOptions, 'dark'> {
  /**
   * Colors that stay the same whatever the source color, by name, as `{ success: '#2e7d32' }`.
   * Each writes four roles' variables, as `--rio-color-success`, `--rio-color-on-success`,
   * `--rio-color-success-container`, and `--rio-color-on-success-container`.
   */
  staticColors?: Record<string, StaticColor>;
  /** Defaults to `'expressive'`. */
  motion?: MotionScheme;
  /** Resizes steps of the corner radius scale, in px: `{ medium: 16 }`. */
  shapes?: ShapeOverrides;
  /**
   * Font-family values: `{ brand: '"Roboto Flex", sans-serif' }`. Both default to Roboto, or to
   * Roboto Flex with `typescale: 'variable'`.
   */
  typefaces?: TypefaceOverrides;
  /**
   * The line heights for how tall the text's script is: `languageHeightOf` gives it for a
   * language tag. Defaults to `'small'`, the type scale's own, for Latin, Greek, Cyrillic, and
   * Hebrew.
   */
  languageHeight?: LanguageHeight;
  /**
   * The type scale: `'variable'` sets the spec's variable type scale, for a variable font as
   * Roboto Flex, with no letter spacing and its weights, and makes Roboto Flex the typefaces'
   * default. Defaults to `'static'`, for a static font as Roboto.
   */
  typescale?: Typescale;
  /**
   * The `color-scheme` `attachTheme` and `createThemeCss` write with the variables. Defaults to
   * `'light dark'`. The variables alone (`createThemeVariables`) leave it out.
   */
  colorScheme?: ThemeColorScheme;
}

export type ThemeVar = ColorVar | ElevationVar | MotionVar | ShapeVar | StateVar | TypographyVar;

const DEFAULT_COLOR_SCHEME: ThemeColorScheme = 'light dark';

/**
 * Every CSS variable in the theme.
 * - Colors: light and dark values are combined with `light-dark()`. Which one applies depends on
 *   the `color-scheme` of the element that uses the variable.
 * - Elevation: fixed values that don't depend on the options.
 * - Motion: curves for the chosen scheme. The variable names are the same for every scheme, so a
 *   subtree can switch schemes by overriding them.
 * - Shape: the corner radius scale, with any overrides applied.
 * - Typography: the baseline and emphasized type scales, in rem, on top of two typefaces.
 * - State: state-layer opacities and focus indicator dimensions. Fixed values.
 */
export function createThemeVariables(options: ThemeOptions): Record<ThemeVar, string> {
  const {
    motion = 'expressive',
    shapes,
    typefaces,
    languageHeight,
    typescale,
    colorScheme: _,
    staticColors = {},
    ...color
  } = options;
  const light = createColorScheme({ ...color, dark: false });
  const dark = createColorScheme({ ...color, dark: true });
  const vars = {} as Record<ThemeVar, string>;
  for (const role of COLOR_ROLES) {
    vars[colorVar(role)] = `light-dark(${light[role]}, ${dark[role]})`;
  }
  const lightStatic = createStaticColors({ ...color, dark: false }, staticColors);
  const darkStatic = createStaticColors({ ...color, dark: true }, staticColors);
  for (const name of Object.keys(staticColors)) {
    const names = staticColorVars(name);
    for (const role of Object.keys(names) as (keyof StaticColorRoles)[]) {
      // A name that writes a role the theme already has, as `primary` or `on-success`
      if (names[role] in vars)
        throw new Error(`[rio] static color "${name}" would write ${names[role]}, which is taken`);
      vars[names[role]] = `light-dark(${lightStatic[name]![role]}, ${darkStatic[name]![role]})`;
    }
  }
  return Object.assign(
    vars,
    createElevationVariables(),
    createMotionVariables(motion),
    createShapeVariables(shapes),
    createTypographyVariables(typefaces, { languageHeight, typescale }),
    createStateVariables(),
  );
}

/**
 * The order of Rio's cascade layers, which `@rio-m3e/styles/base/layers.css` declares and every
 * other stylesheet imports first, and which the page's stylesheet declares first: the reset, then
 * the theme, then what the components share, then the components, then the utility classes. A page
 * puts `rio` among its own layers by declaring it before any of Rio's stylesheets loads.
 */
export const RIO_LAYER_ORDER =
  '@layer rio.reset, rio.theme, rio.base, rio.components, rio.utilities;';

/**
 * The default theme's layer, inside `rio.theme`: a rule of `rio.theme` outside it wins over it,
 * wherever the two stylesheets are.
 */
const DEFAULT_THEME_LAYER = 'rio.theme.default';

/** The page's reset, in its layer, as `@rio-m3e/styles/reset.css` has it */
const RESET_LAYER = `@layer rio.reset {
  html,
  body {
    margin: 0;
    padding: 0;
  }
}
`;

/** A stylesheet of the layers' blocks given, after the order of Rio's layers; `''` for none */
const layersCss = (...blocks: string[]): string =>
  blocks.length ? `${RIO_LAYER_ORDER}\n\n${blocks.join('\n')}` : '';

/** The theme as the block of `layer` */
function themeLayer(options: ThemeOptions & { selector?: string }, layer: string): string {
  const { selector = ':root', colorScheme = DEFAULT_COLOR_SCHEME, ...rest } = options;
  const lines = Object.entries(createThemeVariables(rest)).map(([k, v]) => `    ${k}: ${v};`);
  if (colorScheme) lines.unshift(`    color-scheme: ${colorScheme};`);
  return `@layer ${layer} {\n  ${selector} {\n${lines.join('\n')}\n  }\n}\n`;
}

/**
 * The theme as a stylesheet, for a server-rendered or a static page, or a page that writes its own:
 * the variables and the `color-scheme` on `selector`, in Rio's `rio.theme` cascade layer, after the
 * layers' order. The page's own styles outside Rio's layers win over it.
 */
export function createThemeCss(options: ThemeOptions & { selector?: string }): string {
  return layersCss(themeLayer(options, 'rio.theme'));
}

/**
 * The theme with the line heights for the script of `language`, a language tag, unless it gives
 * its own
 */
function withLanguageHeight<O extends { languageHeight?: LanguageHeight }>(
  options: O,
  language: string | undefined,
): O {
  if (options.languageHeight !== undefined || language === undefined) return options;
  return { ...options, languageHeight: languageHeightOf(language) };
}

export interface PageCssOptions {
  /**
   * The app's theme, in `rio.theme`, as `createThemeCss` writes it. Without one, the default theme:
   * every option at its default, as a theme of the app's has them, its `color-scheme` following the
   * system's light or dark. It is in `rio.theme.default`, a layer inside `rio.theme`, so a theme
   * the page writes itself, as with `createThemeCss`, wins over it, whichever stylesheet comes
   * later. With `false`, none, for an app that writes its own and wants no default beneath it.
   */
  theme?: ThemeOptions | false;
  /**
   * The app's language tag: a theme without its own `languageHeight` takes the line heights for its
   * script.
   */
  language?: string;
  /**
   * Whether to take the margin and the padding off `html` and `body`, in `rio.reset`, beneath the
   * rest of Rio's. Defaults to `false`.
   */
  reset?: boolean;
  /**
   * The utility classes, in `rio.utilities`, over the rest of Rio's: `true` for every one, those
   * added later included, or those asked for, as `{ typography: true }`. Without it, none.
   */
  utilities?: UtilitiesOptions | boolean | null;
}

/**
 * The page's stylesheet for an app's options, as an adapter's `createRio` writes it
 * (`attachThemeSheet`) and gives a server-rendered page: the reset, the theme, and the utility
 * classes, each in its layer, after the layers' order. Without any of them, `''`.
 */
export function createPageCss({
  theme,
  language,
  reset = false,
  utilities,
}: PageCssOptions = {}): string {
  const blocks = reset ? [RESET_LAYER] : [];
  if (theme !== false) {
    const options: ThemeOptions = withLanguageHeight(theme ?? {}, language);
    blocks.push(themeLayer(options, theme ? 'rio.theme' : DEFAULT_THEME_LAYER));
  }
  const staticColorNames = theme ? Object.keys(theme.staticColors ?? {}) : [];
  const utilityClasses = utilitiesLayer(utilities, staticColorNames);
  if (utilityClasses) blocks.push(utilityClasses);
  return layersCss(...blocks);
}

/**
 * The page's stylesheet with the theme alone.
 * @deprecated Use `createPageCss({ theme, language })`, which gives the same stylesheet. Removed in
 * 0.18.0.
 */
export function createPageThemeCss(
  theme: ThemeOptions | false | undefined,
  language?: string,
): string {
  return createPageCss({ theme, language });
}

/**
 * The theme a theme provider nests its own over, for an app's `theme` option: the app's, with the
 * source color it takes without one. The default theme, for none, isn't one: under it, the page's
 * own styles may hold a theme, which a provider's defaults would write over, so a provider there
 * takes the source color of its own theme. With `false`, none either.
 */
export function outerThemeOptions(
  theme: ThemeOptions | false | undefined,
): ThemeOptions | undefined {
  return theme ? { ...theme, sourceColor: theme.sourceColor ?? DEFAULT_SOURCE_COLOR } : undefined;
}

/** The options that hold records, which a nested theme merges by name rather than replaces */
const RECORDS = ['keyColors', 'staticColors', 'shapes', 'typefaces'] as const;

/** The entries with a value: one given as `undefined` counts as left out. */
const given = <T extends object>(record: T | undefined): Partial<T> =>
  Object.fromEntries(
    Object.entries(record ?? {}).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

/**
 * A theme nested in another, for a part of the page: the outer theme's options, with the inner
 * ones over them; an inner option given as `undefined` counts as left out. Key colors, static
 * colors, shape steps, and typefaces merge by name. The `color-scheme` is the inner theme's alone,
 * so a part follows the page's light or dark unless it sets its own. Without a source color from
 * either, the result has none.
 */
export function nestThemeOptions(
  outer: Partial<ThemeOptions> | undefined,
  inner: Partial<ThemeOptions> | undefined,
): Partial<ThemeOptions> {
  const { colorScheme: _, ...base } = outer ?? {};
  const own = given(inner);
  const nested: Partial<ThemeOptions> = { ...base, ...own };
  for (const key of RECORDS) {
    if (own[key]) Object.assign(nested, { [key]: { ...base[key], ...given(own[key]) } });
  }
  return nested;
}

/**
 * The theme as an element's inline `style`, for a part of the page: the variables, and the
 * `color-scheme` only when the options give one, so the part follows the page's light or dark
 * otherwise. Without a source color, only the `color-scheme`; without either, nothing. Without its
 * own `languageHeight`, the theme takes the line heights for the script of `language`, a language
 * tag.
 */
export function createThemeStyle(
  options: Partial<ThemeOptions>,
  language?: string,
): string | undefined {
  const { colorScheme, sourceColor, ...rest } = withLanguageHeight(options, language);
  const declarations: string[] = [];
  if (colorScheme) declarations.push(`color-scheme: ${colorScheme}`);
  if (sourceColor !== undefined) {
    const vars = createThemeVariables({ ...rest, sourceColor });
    for (const [name, value] of Object.entries(vars)) declarations.push(`${name}: ${value}`);
  }
  return declarations.length ? declarations.join('; ') : undefined;
}

export interface ThemeHandle {
  /** Writes another theme in place of the one written, or takes it off without one. */
  update(options: ThemeOptions | undefined): void;
  /** Takes off everything it wrote. */
  detach(): void;
}

/**
 * Writes the theme on an element, as inline styles: the variables and the `color-scheme`, for a
 * part of the page, or a test's. Inline, it wins over every stylesheet, the page's own too; for the
 * whole page, `attachThemeSheet` writes it beneath them, as `createPageCss` gives it. Only what it
 * wrote changes later: `update` writes another theme over it, taking off what the new one leaves
 * out, and `detach` takes it all off.
 */
export function attachTheme(target: HTMLElement, options?: ThemeOptions): ThemeHandle {
  let written = new Set<string>();
  const update = (theme: ThemeOptions | undefined) => {
    const next = new Map<string, string>();
    if (theme) {
      const { colorScheme = DEFAULT_COLOR_SCHEME } = theme;
      for (const [name, value] of Object.entries(createThemeVariables(theme))) {
        next.set(name, value);
      }
      if (colorScheme) next.set('color-scheme', colorScheme);
    }
    for (const name of written) if (!next.has(name)) target.style.removeProperty(name);
    for (const [name, value] of next) target.style.setProperty(name, value);
    written = new Set(next.keys());
  };
  update(options);
  return { update, detach: () => update(undefined) };
}

export interface ThemeSheetHandle {
  /** Writes another stylesheet in place of the one written; `''` empties it. */
  update(css: string): void;
  /** Takes the stylesheet off the document. */
  detach(): void;
}

/**
 * Writes a stylesheet of its own in the document, as `createPageCss` or `createThemeCss` gives it:
 * one the document adopts, which a strict Content-Security-Policy allows where it blocks a
 * `<style>`, made in the document's own window, as a frame's document needs, or a `<style>` where
 * the document can't adopt one, as jsdom's. `update` writes another in its place, and `detach`
 * takes it off the document.
 */
export function attachThemeSheet(document: Document, css = ''): ThemeSheetHandle {
  let write: (css: string) => void;
  let remove: () => void;
  const Sheet = document.defaultView?.CSSStyleSheet;
  if ('adoptedStyleSheets' in document && typeof Sheet === 'function') {
    const sheet = new Sheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    write = (css) => sheet.replaceSync(css);
    remove = () => {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
    };
  } else {
    const style = document.head.appendChild(document.createElement('style'));
    write = (css) => (style.textContent = css);
    remove = () => style.remove();
  }
  write(css);
  return { update: write, detach: remove };
}
