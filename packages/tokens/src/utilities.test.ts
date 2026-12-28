import { describe, expect, test } from 'vitest';
import { COLOR_ROLES, colorVar } from './color/color';
import { utilitiesLayer } from './utilities';

/** The class names of a layer's rules, in order */
const names = (css: string) => [...css.matchAll(/^ {2}\.([\w-]+) \{$/gm)].map(([, name]) => name);

// The names are what an app writes in its markup, so they are here as they are, not from the lists.
const SCALE = [
  'display-large',
  'display-medium',
  'display-small',
  'headline-large',
  'headline-medium',
  'headline-small',
  'title-large',
  'title-medium',
  'title-small',
  'body-large',
  'body-medium',
  'body-small',
  'label-large',
  'label-medium',
  'label-small',
];
const TYPOGRAPHY = [
  ...SCALE.map((style) => `typography-${style}`),
  ...SCALE.map((style) => `typography-emphasized-${style}`),
];
const ELEVATION = [
  'elevation-0',
  'elevation-1',
  'elevation-2',
  'elevation-3',
  'elevation-4',
  'elevation-5',
];
const ROUNDED = [
  'rounded-none',
  'rounded-extra-small',
  'rounded-small',
  'rounded-medium',
  'rounded-large',
  'rounded-large-increased',
  'rounded-extra-large',
  'rounded-extra-large-increased',
  'rounded-extra-extra-large',
  'rounded-full',
];
/** Each background, and the text color it sets */
const BACKGROUNDS = {
  surface: 'on-surface',
  'surface-dim': 'on-surface',
  'surface-bright': 'on-surface',
  'surface-container-lowest': 'on-surface',
  'surface-container-low': 'on-surface',
  'surface-container': 'on-surface',
  'surface-container-high': 'on-surface',
  'surface-container-highest': 'on-surface',
  'inverse-surface': 'inverse-on-surface',
  primary: 'on-primary',
  'primary-container': 'on-primary-container',
  'primary-fixed': 'on-primary-fixed',
  'primary-fixed-dim': 'on-primary-fixed',
  secondary: 'on-secondary',
  'secondary-container': 'on-secondary-container',
  'secondary-fixed': 'on-secondary-fixed',
  'secondary-fixed-dim': 'on-secondary-fixed',
  tertiary: 'on-tertiary',
  'tertiary-container': 'on-tertiary-container',
  'tertiary-fixed': 'on-tertiary-fixed',
  'tertiary-fixed-dim': 'on-tertiary-fixed',
  error: 'on-error',
  'error-container': 'on-error-container',
};
const TEXTS = [
  'on-surface',
  'on-surface-variant',
  'inverse-on-surface',
  'primary',
  'on-primary',
  'on-primary-container',
  'on-primary-fixed',
  'on-primary-fixed-variant',
  'inverse-primary',
  'secondary',
  'on-secondary',
  'on-secondary-container',
  'on-secondary-fixed',
  'on-secondary-fixed-variant',
  'tertiary',
  'on-tertiary',
  'on-tertiary-container',
  'on-tertiary-fixed',
  'on-tertiary-fixed-variant',
  'error',
  'on-error',
  'on-error-container',
];
/** The roles without a class */
const NO_CLASS = [
  'background',
  'on-background',
  'surface-variant',
  'surface-tint',
  'outline',
  'outline-variant',
  'shadow',
  'scrim',
  'primary-dim',
  'secondary-dim',
  'tertiary-dim',
  'error-dim',
];
const bg = (names: string[]) => names.map((name) => `bg-${name}`);
const text = (names: string[]) => names.map((name) => `text-${name}`);
const COLOR = [...bg(Object.keys(BACKGROUNDS)), ...text(TEXTS)];

describe('utilitiesLayer', () => {
  test('every class with `true`, and those of the options asked for', () => {
    expect(names(utilitiesLayer(true))).toEqual([
      ...TYPOGRAPHY,
      ...ELEVATION,
      ...ROUNDED,
      ...COLOR,
    ]);
    expect(names(utilitiesLayer({ typography: true }))).toEqual(TYPOGRAPHY);
    expect(names(utilitiesLayer({ elevation: true, rounded: false }))).toEqual(ELEVATION);
    expect(names(utilitiesLayer({ rounded: true, typography: undefined }))).toEqual(ROUNDED);
    expect(names(utilitiesLayer({ color: true }))).toEqual(COLOR);
  });

  test('nothing, not an empty layer, without any', () => {
    for (const none of [undefined, null, false, {}, { typography: false }]) {
      expect(utilitiesLayer(none)).toBe('');
      expect(utilitiesLayer(none, ['success'])).toBe('');
    }
  });

  test('in a layer of their own, each reading the theme’s variables', () => {
    const css = utilitiesLayer(true);
    expect(css.startsWith('@layer rio.utilities {\n')).toBe(true);
    expect(css.endsWith('\n  }\n}\n')).toBe(true);
    expect(css).toContain(`
  .typography-headline-medium {
    font: var(--rio-typescale-headline-medium);
    letter-spacing: var(--rio-typescale-headline-medium-tracking);
  }
`);
    expect(css).toContain(`
  .typography-emphasized-body-large {
    font: var(--rio-typescale-emphasized-body-large);
    letter-spacing: var(--rio-typescale-emphasized-body-large-tracking);
  }
`);
    expect(css).toContain(`
  .elevation-3 {
    box-shadow: var(--rio-elevation-level3);
  }
`);
    expect(css).toContain(`
  .rounded-large-increased {
    border-radius: var(--rio-shape-corner-large-increased);
  }
`);
  });

  test('a background sets the color of what is on it, and a text color itself alone', () => {
    const css = utilitiesLayer({ color: true });
    for (const [name, on] of Object.entries(BACKGROUNDS)) {
      expect(css).toContain(`
  .bg-${name} {
    background-color: var(--rio-color-${name});
    color: var(--rio-color-${on});
  }
`);
    }
    for (const name of TEXTS) {
      expect(css).toContain(`
  .text-${name} {
    color: var(--rio-color-${name});
  }
`);
    }
  });

  test('every color role has a class, or is one of those without', () => {
    const roles = COLOR_ROLES.map((role) => colorVar(role).replace('--rio-color-', ''));
    expect(new Set([...Object.keys(BACKGROUNDS), ...TEXTS, ...NO_CLASS])).toEqual(new Set(roles));
    const classes = new Set([...Object.keys(BACKGROUNDS), ...TEXTS]);
    expect(NO_CLASS.filter((name) => classes.has(name))).toEqual([]);
  });

  test('the theme’s static colors, with the color classes alone: backgrounds first, then texts', () => {
    const statics = ['success', 'brandBlue'];
    expect(names(utilitiesLayer({ rounded: true }, statics))).toEqual(ROUNDED);
    const css = utilitiesLayer({ color: true }, statics);
    expect(names(css)).toEqual([
      ...bg(Object.keys(BACKGROUNDS)),
      'bg-success',
      'bg-success-container',
      'bg-brand-blue',
      'bg-brand-blue-container',
      ...text(TEXTS),
      'text-success',
      'text-on-success',
      'text-on-success-container',
      'text-brand-blue',
      'text-on-brand-blue',
      'text-on-brand-blue-container',
    ]);
    expect(css).toContain(`
  .bg-brand-blue-container {
    background-color: var(--rio-color-brand-blue-container);
    color: var(--rio-color-on-brand-blue-container);
  }
`);
  });
});
