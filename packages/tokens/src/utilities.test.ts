import { describe, expect, test } from 'vitest';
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

describe('utilitiesLayer', () => {
  test('every class with `true`, and those of the options asked for', () => {
    expect(names(utilitiesLayer(true))).toEqual([...TYPOGRAPHY, ...ELEVATION, ...ROUNDED]);
    expect(names(utilitiesLayer({ typography: true }))).toEqual(TYPOGRAPHY);
    expect(names(utilitiesLayer({ elevation: true, rounded: false }))).toEqual(ELEVATION);
    expect(names(utilitiesLayer({ rounded: true, typography: undefined }))).toEqual(ROUNDED);
  });

  test('nothing, not an empty layer, without any', () => {
    for (const none of [undefined, null, false, {}, { typography: false }]) {
      expect(utilitiesLayer(none)).toBe('');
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
});
