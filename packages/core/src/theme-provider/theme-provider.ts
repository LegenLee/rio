// A theme for a part of the page: an element without a box of its own, whose inline style holds
// the theme's variables, so what is inside, overlays opened from there too, takes them in place of
// the page's. The style comes from `@rio-m3e/tokens` (`nestThemeOptions` and `createThemeStyle`),
// which the adapter calls with the theme around it and the part's own options.

import type { PartAttrs, PartNode } from '../parts';

export interface ThemeProviderParts {
  /** The element without a box (`theme-provider.css`), which holds the theme's variables */
  root: () => PartAttrs;
}

/** A `<div>` without a box, holding the themed content */
export const themeProviderSkeleton: PartNode<keyof ThemeProviderParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface ThemeProviderOptions {
  /** The theme as an inline style, from `createThemeStyle`, or nothing */
  style: () => string | undefined;
}

/** A theme provider: its part, which holds the theme's variables */
export function createThemeProvider(options: ThemeProviderOptions): { parts: ThemeProviderParts } {
  return {
    parts: {
      root: () => ({ class: 'rio-theme-provider', style: options.style() }),
    },
  };
}
