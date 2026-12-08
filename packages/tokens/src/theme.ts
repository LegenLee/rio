import {
  COLOR_ROLES,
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
  type LanguageHeight,
  type Typescale,
  type TypefaceOverrides,
  type TypographyVar,
} from './typography/typography';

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
 * - Colors: light and dark values are combined with `light-dark()`. Which one applies depends on the
 *   `color-scheme` of the element that uses the variable.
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
 * The order of Rio's cascade layers, which each of its stylesheets declares first: the theme, then
 * what the components share, then the components. A page puts `rio` among its own layers by
 * declaring it before any of Rio's stylesheets loads.
 */
export const RIO_LAYER_ORDER = '@layer rio.theme, rio.base, rio.components;';

/**
 * The theme as a stylesheet, as `createRio` writes it in the page and for a server-rendered or a
 * static page: the variables and the `color-scheme` on `selector`, in Rio's `rio.theme` cascade
 * layer, after the layers' order. The page's own styles outside Rio's layers win over it.
 */
export function createThemeCss(options: ThemeOptions & { selector?: string }): string {
  const { selector = ':root', colorScheme = DEFAULT_COLOR_SCHEME, ...rest } = options;
  const lines = Object.entries(createThemeVariables(rest)).map(([k, v]) => `    ${k}: ${v};`);
  if (colorScheme) lines.unshift(`    color-scheme: ${colorScheme};`);
  return `${RIO_LAYER_ORDER}\n\n@layer rio.theme {\n  ${selector} {\n${lines.join('\n')}\n  }\n}\n`;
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
 * otherwise. Without a source color, only the `color-scheme`; without either, nothing.
 */
export function createThemeStyle(options: Partial<ThemeOptions>): string | undefined {
  const { colorScheme, sourceColor, ...rest } = options;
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
 * whole page, `attachThemeSheet` writes it beneath them. Only what it wrote changes later: `update`
 * writes another theme over it, taking off what the new one leaves out, and `detach` takes it all
 * off.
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

/**
 * The page's theme for an app's `theme` option: the app's own; without one, the default theme,
 * every option at its default and no `color-scheme`, which stays the page's, so its colors take
 * their light values unless the page sets one; with `false`, none, for an app that writes its own.
 */
export function pageThemeOptions(
  theme: ThemeOptions | false | undefined,
): ThemeOptions | undefined {
  if (theme === false) return undefined;
  return theme ?? { colorScheme: false };
}

/**
 * Writes the theme as a stylesheet of its own (`createThemeCss`), in Rio's `rio.theme` layer: one
 * the document adopts, which a strict Content-Security-Policy allows where it blocks a `<style>`,
 * or a `<style>` where the document can't adopt one, as jsdom's. `update` writes another theme in
 * its place, or empties it without one, and `detach` takes the stylesheet off the document.
 */
export function attachThemeSheet(document: Document, options?: ThemeOptions): ThemeHandle {
  let write: (css: string) => void;
  let remove: () => void;
  if ('adoptedStyleSheets' in document && typeof CSSStyleSheet === 'function') {
    const sheet = new CSSStyleSheet();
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
  const update = (next: ThemeOptions | undefined) => write(next ? createThemeCss(next) : '');
  update(options);
  return { update, detach: remove };
}
