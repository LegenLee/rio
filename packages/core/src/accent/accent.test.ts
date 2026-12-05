import { describe, expect, test } from 'vitest';
// The theme's own names for a static color's variables, to check the accent's agree
// TODO: Import `@rio-m3e/tokens` by name, as a devDependency, or move this check to a root test
import { staticColorVars } from '../../../tokens/src/color/color';
import { partStyle } from '../utils/style';
import { accentVars } from './accent';

describe('accentVars', () => {
  test('none without a color', () => {
    expect(accentVars(undefined)).toEqual({});
    expect(partStyle(accentVars(undefined))).toBeUndefined();
  });

  test("the four accent variables, from the color's roles", () => {
    expect(accentVars('error')).toEqual({
      '--rio-accent': 'var(--rio-color-error)',
      '--rio-on-accent': 'var(--rio-color-on-error)',
      '--rio-accent-container': 'var(--rio-color-error-container)',
      '--rio-on-accent-container': 'var(--rio-color-on-error-container)',
    });
  });

  test("a button's, with the variables for its neutral places", () => {
    expect(accentVars('tertiary', { button: true })).toEqual({
      ...accentVars('tertiary'),
      '--rio-button-accent': 'var(--rio-color-tertiary)',
      '--rio-button-on-accent': 'var(--rio-color-on-tertiary)',
    });
  });

  test('a static color named in camelCase, as the theme writes it', () => {
    expect(accentVars('brandBlue')['--rio-accent']).toBe('var(--rio-color-brand-blue)');
    expect(accentVars('brand-blue')['--rio-on-accent-container']).toBe(
      'var(--rio-color-on-brand-blue-container)',
    );
  });

  test("none for a name the theme can't write, so no other style gets in", () => {
    for (const color of ['', 'Error', '1st', 'red; color: red', 'a--b', 'error)']) {
      expect(accentVars(color), color).toEqual({});
      expect(accentVars(color, { button: true }), color).toEqual({});
    }
  });

  test('the same variables the theme writes for a static color, by the same names', () => {
    for (const name of ['success', 'brandBlue', 'brand-blue', 'x2']) {
      const theme = staticColorVars(name);
      expect(accentVars(name), name).toEqual({
        '--rio-accent': `var(${theme.color})`,
        '--rio-on-accent': `var(${theme.onColor})`,
        '--rio-accent-container': `var(${theme.colorContainer})`,
        '--rio-on-accent-container': `var(${theme.onColorContainer})`,
      });
    }
    // A name one refuses, the other does too.
    for (const name of ['1st', 'a--b', 'Brand']) {
      expect(() => staticColorVars(name), name).toThrow();
      expect(accentVars(name), name).toEqual({});
    }
  });
});
