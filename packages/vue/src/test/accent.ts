// A theme for the tests of a component's `color`: the default source color, with a static color,
// `success`, and the colors it makes, to compare what a component paints against.
import { createColorScheme, createStaticColors, createThemeVariables } from '@rio-m3e/tokens';

const SOURCE = '#6750a4';
const staticColors = { success: '#2e7d32' };

/** The theme's variables, as a `style` for the element a test renders the component in */
export const accentTheme = createThemeVariables({ sourceColor: SOURCE, staticColors });
/** The theme's color roles */
export const scheme = createColorScheme({ sourceColor: SOURCE });
/** The static color's four roles */
export const success = createStaticColors({ sourceColor: SOURCE }, staticColors).success!;

/** A `#rrggbb` color as `getComputedStyle` writes it */
export const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
