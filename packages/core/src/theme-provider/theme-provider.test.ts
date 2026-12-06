import { describe, expect, test } from 'vitest';
import { createThemeProvider } from './theme-provider';

describe('createThemeProvider', () => {
  test('an element without a box, holding the theme in its style', () => {
    const style = '--rio-color-primary: light-dark(#6750a4, #cfbcff)';
    expect(createThemeProvider({ style: () => style }).parts.root()).toEqual({
      class: 'rio-theme-provider',
      style,
    });
    expect(createThemeProvider({ style: () => undefined }).parts.root().style).toBeUndefined();
  });
});
