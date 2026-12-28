import { describe, expect, test } from 'vitest';
import { COLOR_ROLES } from './color/color';
import { ELEVATION_LEVELS } from './elevation/elevation';
import { MOTION_TOKENS, SPATIAL_MOTION_TOKENS, createMotionVariables } from './motion/motion';
import { SHAPE_CORNERS } from './shape/shape';
import { createStateVariables } from './state/state';
import { DEFAULT_SOURCE_COLOR } from './color/color';
import {
  RIO_LAYER_ORDER,
  attachTheme,
  attachThemeSheet,
  createPageCss,
  createPageThemeCss,
  createThemeCss,
  createThemeStyle,
  createThemeVariables,
  nestThemeOptions,
  outerThemeOptions,
} from './theme';
import { createTypographyVariables } from './typography/typography';
import { utilitiesLayer } from './utilities';

const options = { sourceColor: '#6750a4' };

describe('createThemeVariables', () => {
  const vars = createThemeVariables(options);

  test('includes every color, elevation, motion, shape, typography, and state variable', () => {
    expect(Object.keys(vars)).toHaveLength(
      COLOR_ROLES.length +
        ELEVATION_LEVELS.length +
        MOTION_TOKENS.length * 5 +
        SPATIAL_MOTION_TOKENS.length * 2 +
        SHAPE_CORNERS.length +
        Object.keys(createTypographyVariables()).length +
        Object.keys(createStateVariables()).length,
    );
  });

  test('passes shape overrides through', () => {
    const custom = createThemeVariables({ ...options, shapes: { medium: 16 } });
    expect(custom['--rio-shape-corner-medium']).toBe('16px');
  });

  test('passes typeface overrides through', () => {
    const custom = createThemeVariables({ ...options, typefaces: { plain: 'Inter, sans-serif' } });
    expect(custom['--rio-typeface-plain']).toBe('Inter, sans-serif');
  });

  test('passes the language height through', () => {
    const tall = createThemeVariables({ ...options, languageHeight: 'medium' });
    expect(tall).toMatchObject(createTypographyVariables({}, { languageHeight: 'medium' }));
  });

  test('passes the type scale through', () => {
    const variable = createThemeVariables({ ...options, typescale: 'variable' });
    expect(variable).toMatchObject(createTypographyVariables({}, { typescale: 'variable' }));
  });

  test('wraps colors in light-dark()', () => {
    expect(vars['--rio-color-primary']).toMatch(/^light-dark\(#[0-9a-f]{6}, #[0-9a-f]{6}\)$/);
  });

  test('writes four variables for each static color, in light-dark()', () => {
    const themed = createThemeVariables({ ...options, staticColors: { success: '#2e7d32' } });
    expect(Object.keys(themed)).toHaveLength(Object.keys(vars).length + 4);
    for (const name of ['success', 'on-success', 'success-container', 'on-success-container'])
      expect(themed[`--rio-color-${name}`]).toMatch(/^light-dark\(#[0-9a-f]{6}, #[0-9a-f]{6}\)$/);
  });

  test('a static color can’t write a variable the theme already has', () => {
    expect(() =>
      createThemeVariables({ ...options, staticColors: { primary: '#2e7d32' } }),
    ).toThrow(/--rio-color-primary/);
    expect(() =>
      createThemeVariables({
        ...options,
        staticColors: { success: '#2e7d32', onSuccess: '#2e7d32' },
      }),
    ).toThrow(/--rio-color-on-success/);
  });

  test('uses the expressive motion scheme by default', () => {
    expect(vars).toMatchObject(createMotionVariables('expressive'));
  });

  test('switches the motion scheme without renaming variables', () => {
    expect(createThemeVariables({ ...options, motion: 'standard' })).toMatchObject(
      createMotionVariables('standard'),
    );
  });
});

describe('createThemeCss', () => {
  test('in the theme’s layer, after the order: the color-scheme and every variable', () => {
    const css = createThemeCss({ ...options, selector: '.app' });
    expect(RIO_LAYER_ORDER).toBe(
      '@layer rio.reset, rio.theme, rio.base, rio.components, rio.utilities;',
    );
    expect(
      css.startsWith(
        `${RIO_LAYER_ORDER}\n\n@layer rio.theme {\n  .app {\n    color-scheme: light dark;\n`,
      ),
    ).toBe(true);
    expect(css).toContain('    --rio-color-surface: light-dark(');
    expect(css).toContain('    --rio-elevation-level0: none;');
    expect(css.endsWith('\n  }\n}\n')).toBe(true);
  });

  test('colorScheme picks the scheme, or leaves it out', () => {
    expect(createThemeCss({ ...options, colorScheme: 'dark' })).toContain(
      ':root {\n    color-scheme: dark;\n',
    );
    const css = createThemeCss({ ...options, colorScheme: false });
    expect(css).not.toContain('color-scheme');
    expect(css).toContain('@layer rio.theme {\n  :root {\n    --rio-');
  });
});

describe('nestThemeOptions', () => {
  test('the inner options over the outer ones; records merge by name', () => {
    const outer = {
      sourceColor: '#6750a4',
      motion: 'standard' as const,
      shapes: { medium: 14 },
      staticColors: { success: '#2e7d32' },
      keyColors: { tertiary: '#7d5260' },
      typefaces: { brand: 'Inter' },
    };
    expect(
      nestThemeOptions(outer, {
        sourceColor: '#006a6a',
        shapes: { large: 20 },
        staticColors: { warning: '#f9a825' },
        keyColors: { tertiary: '#4a6a00' },
      }),
    ).toEqual({
      sourceColor: '#006a6a',
      motion: 'standard',
      shapes: { medium: 14, large: 20 },
      staticColors: { success: '#2e7d32', warning: '#f9a825' },
      keyColors: { tertiary: '#4a6a00' },
      typefaces: { brand: 'Inter' },
    });
  });

  test('the color-scheme is the inner one’s alone', () => {
    const outer = { sourceColor: '#6750a4', colorScheme: 'light dark' as const };
    expect(nestThemeOptions(outer, {})).toEqual({ sourceColor: '#6750a4' });
    expect(nestThemeOptions(outer, { colorScheme: 'dark' })).toEqual({
      sourceColor: '#6750a4',
      colorScheme: 'dark',
    });
  });

  test('an inner option given as undefined, or a record’s entry, leaves the outer one', () => {
    const outer = { sourceColor: '#6750a4', motion: 'standard' as const, shapes: { medium: 16 } };
    expect(
      nestThemeOptions(outer, { sourceColor: '#006a6a', motion: undefined, shapes: undefined }),
    ).toEqual({ sourceColor: '#006a6a', motion: 'standard', shapes: { medium: 16 } });
    expect(nestThemeOptions(outer, { shapes: { medium: undefined, large: 20 } }).shapes).toEqual({
      medium: 16,
      large: 20,
    });
  });

  test('either one alone, or neither', () => {
    expect(nestThemeOptions(undefined, { sourceColor: '#006a6a' })).toEqual({
      sourceColor: '#006a6a',
    });
    expect(nestThemeOptions(options, undefined)).toEqual(options);
    expect(nestThemeOptions(undefined, undefined)).toEqual({});
  });
});

describe('createThemeStyle', () => {
  test('every variable as declarations, without a color-scheme unless given', () => {
    const style = createThemeStyle(options)!;
    const vars = createThemeVariables(options);
    expect(style.split('; ')).toHaveLength(Object.keys(vars).length);
    expect(style.startsWith('--rio-')).toBe(true);
    expect(style).toContain(`--rio-color-primary: ${vars['--rio-color-primary']}`);
    expect(
      createThemeStyle({ ...options, colorScheme: 'dark' })!.startsWith(
        'color-scheme: dark; --rio-',
      ),
    ).toBe(true);
  });

  test('without a source color, only the color-scheme, or nothing', () => {
    expect(createThemeStyle({ colorScheme: 'light' })).toBe('color-scheme: light');
    expect(createThemeStyle({ motion: 'standard' })).toBeUndefined();
    expect(createThemeStyle({ motion: 'standard' }, 'ko')).toBeUndefined();
  });

  test('the line heights for the language’s script, unless the options give their own', () => {
    const lineHeight = (style: string | undefined) =>
      style?.match(/--rio-typescale-body-large-line-height: ([^;]+)/)?.[1];
    expect(lineHeight(createThemeStyle(options))).toBe('1.5rem');
    expect(lineHeight(createThemeStyle(options, 'ko'))).toBe('1.6875rem');
    expect(lineHeight(createThemeStyle({ ...options, languageHeight: 'small' }, 'ko'))).toBe(
      '1.5rem',
    );
  });
});

describe('attachTheme', () => {
  /** An element's inline style, as far as the theme uses it */
  const element = (initial: Record<string, string> = {}) => {
    const props = new Map(Object.entries(initial));
    const style = {
      setProperty: (name: string, value: string) => props.set(name, value),
      removeProperty: (name: string) => props.delete(name),
      getPropertyValue: (name: string) => props.get(name) ?? '',
    };
    return { target: { style } as unknown as HTMLElement, props };
  };
  const primary = (sourceColor: string) =>
    createThemeVariables({ sourceColor })['--rio-color-primary'];

  test('writes every variable and the color-scheme, following the system by default', () => {
    const { target, props } = element();
    attachTheme(target, options);
    expect(props.get('color-scheme')).toBe('light dark');
    expect(Object.fromEntries([...props].filter(([name]) => name !== 'color-scheme'))).toEqual(
      createThemeVariables(options),
    );
  });

  test('colorScheme picks one, or false leaves the element’s own', () => {
    const dark = element();
    attachTheme(dark.target, { ...options, colorScheme: 'dark' });
    expect(dark.props.get('color-scheme')).toBe('dark');
    const own = element({ 'color-scheme': 'light' });
    const handle = attachTheme(own.target, { ...options, colorScheme: false });
    expect(own.props.get('color-scheme')).toBe('light');
    handle.detach();
    expect(own.props.get('color-scheme')).toBe('light');
  });

  test('update writes another theme over it, and takes off what the new one leaves out', () => {
    const { target, props } = element();
    const handle = attachTheme(target, options);
    handle.update({ sourceColor: '#006a6a', colorScheme: false });
    expect(props.get('--rio-color-primary')).toBe(primary('#006a6a'));
    expect(props.has('color-scheme')).toBe(false);
    handle.update(undefined);
    expect(props.size).toBe(0);
  });

  test('detach takes off what it wrote, and only that', () => {
    const { target, props } = element({ '--app-gutter': '16px' });
    const handle = attachTheme(target);
    expect(props.size).toBe(1);
    handle.update(options);
    handle.detach();
    expect(Object.fromEntries(props)).toEqual({ '--app-gutter': '16px' });
  });
});

describe('createPageCss', () => {
  test('the app’s theme, as createThemeCss writes it; with false, nothing', () => {
    expect(createPageCss({ theme: options })).toBe(createThemeCss(options));
    expect(createPageCss({ theme: false })).toBe('');
    expect(createPageCss({ theme: false, language: 'ko' })).toBe('');
  });

  test('without one, the default theme, following the system, in a layer inside rio.theme', () => {
    const css = createPageCss();
    expect(createPageCss({ theme: undefined })).toBe(css);
    // The default theme is #6750a4's.
    expect(DEFAULT_SOURCE_COLOR).toBe('#6750a4');
    expect(css).toBe(
      createThemeCss({ sourceColor: DEFAULT_SOURCE_COLOR }).replace(
        '@layer rio.theme {',
        '@layer rio.theme.default {',
      ),
    );
    expect(css.startsWith(`${RIO_LAYER_ORDER}\n\n@layer rio.theme.default {\n  :root {\n`)).toBe(
      true,
    );
    expect(css).toContain('    color-scheme: light dark;\n');
  });

  test('the line heights for the language’s script, unless the theme gives its own', () => {
    const lineHeight = (css: string) =>
      css.match(/--rio-typescale-body-large-line-height: ([^;]+);/)?.[1];
    expect(lineHeight(createPageCss({ theme: options }))).toBe('1.5rem');
    expect(lineHeight(createPageCss({ theme: options, language: 'ko' }))).toBe('1.6875rem');
    expect(lineHeight(createPageCss({ language: 'my' }))).toBe('1.9375rem');
    const small = { ...options, languageHeight: 'small' } as const;
    expect(lineHeight(createPageCss({ theme: small, language: 'ja' }))).toBe('1.5rem');
  });

  test('reset: its layer before the theme’s, after the order, which comes once; off by default', () => {
    const reset =
      '@layer rio.reset {\n  html,\n  body {\n    margin: 0;\n    padding: 0;\n  }\n}\n';
    expect(createPageCss({ theme: false, reset: true })).toBe(`${RIO_LAYER_ORDER}\n\n${reset}`);
    for (const theme of [options, undefined]) {
      const css = createPageCss({ theme });
      expect(css).not.toContain('@layer rio.reset {');
      expect(createPageCss({ theme, reset: false })).toBe(css);
      expect(createPageCss({ theme, reset: true })).toBe(
        css.replace(`${RIO_LAYER_ORDER}\n\n`, `${RIO_LAYER_ORDER}\n\n${reset}\n`),
      );
    }
  });

  test('utilities: their layer last, with the order once; off by default', () => {
    const css = createPageCss({ theme: options, reset: true });
    for (const utilities of [undefined, null, false, {}]) {
      expect(createPageCss({ theme: options, reset: true, utilities })).toBe(css);
      expect(createPageCss({ theme: false, utilities })).toBe('');
    }
    const elevation = utilitiesLayer({ elevation: true });
    expect(createPageCss({ theme: options, reset: true, utilities: { elevation: true } })).toBe(
      `${css}\n${elevation}`,
    );
    expect(createPageCss({ theme: false, utilities: { elevation: true } })).toBe(
      `${RIO_LAYER_ORDER}\n\n${elevation}`,
    );
  });

  test('utilities: the color classes have the theme’s static colors', () => {
    const utilities = { color: true };
    const theme = { ...options, staticColors: { success: '#2e7d32' } };
    const css = createPageCss({ theme, utilities });
    expect(css.endsWith(`\n${utilitiesLayer(utilities, ['success'])}`)).toBe(true);
    for (const none of [
      undefined,
      false,
      options,
      { ...options, staticColors: undefined },
    ] as const)
      expect(createPageCss({ theme: none, utilities })).toContain(utilitiesLayer(utilities));
  });
});

test('createPageThemeCss: createPageCss’s stylesheet with the theme alone', () => {
  expect(createPageThemeCss(options, 'ko')).toBe(createPageCss({ theme: options, language: 'ko' }));
  expect(createPageThemeCss(undefined)).toBe(createPageCss());
  expect(createPageThemeCss(false)).toBe('');
});

describe('outerThemeOptions', () => {
  test('the app’s theme, with the default source color without one; none for none', () => {
    expect(outerThemeOptions({ sourceColor: '#006a6a', motion: 'standard' })).toEqual({
      sourceColor: '#006a6a',
      motion: 'standard',
    });
    expect(outerThemeOptions({ colorScheme: 'dark' })).toEqual({
      colorScheme: 'dark',
      sourceColor: DEFAULT_SOURCE_COLOR,
    });
    expect(outerThemeOptions(undefined)).toBeUndefined();
    expect(outerThemeOptions(false)).toBeUndefined();
  });
});

describe('attachThemeSheet', () => {
  /** A document without adopted stylesheets, as jsdom's: its `<style>` elements in the head */
  const plainDocument = () => {
    const styles: { textContent: string; remove(): void }[] = [];
    const document = {
      createElement: () => {
        const style = { textContent: '', remove: () => styles.splice(styles.indexOf(style), 1) };
        return style;
      },
      head: { appendChild: (style: (typeof styles)[number]) => (styles.push(style), style) },
    } as unknown as Document;
    return { document, styles };
  };

  test('adopts a stylesheet of its own, made in the document’s window, and writes it', () => {
    const written: string[] = [];
    class Sheet {
      replaceSync(css: string) {
        written.push(css);
      }
    }
    const document = {
      adoptedStyleSheets: [] as unknown[],
      defaultView: { CSSStyleSheet: Sheet },
    } as unknown as Document;
    const handle = attachThemeSheet(document, createThemeCss(options));
    expect(document.adoptedStyleSheets).toHaveLength(1);
    expect(document.adoptedStyleSheets[0]).toBeInstanceOf(Sheet);
    expect(written.at(-1)).toBe(createThemeCss(options));
    handle.update('');
    expect(written.at(-1)).toBe('');
    handle.detach();
    expect(document.adoptedStyleSheets).toHaveLength(0);
  });

  test('else a <style>, as without a window; update writes another, or empties it', () => {
    const { document, styles } = plainDocument();
    const handle = attachThemeSheet(document);
    expect(styles).toHaveLength(1);
    expect(styles[0]!.textContent).toBe('');
    const css = createThemeCss({ sourceColor: '#006a6a', colorScheme: 'dark' });
    handle.update(css);
    expect(styles[0]!.textContent).toBe(css);
    handle.update('');
    expect(styles[0]!.textContent).toBe('');
    handle.detach();
    expect(styles).toHaveLength(0);
  });
});
