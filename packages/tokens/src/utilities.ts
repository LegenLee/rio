import { colorVar, staticColorVars, type ColorRole, type ColorVar } from './color/color';
import { ELEVATION_LEVELS, elevationVar } from './elevation/elevation';
import { TOKEN_PREFIX } from './prefix';
import { SHAPE_CORNERS, shapeVar } from './shape/shape';
import { TYPE_STYLES, typescaleVar } from './typography/typography';

/**
 * The utility classes the page gets, by what they set; one left out is off. They are for the app's
 * own elements, and read the theme's variables where they are, under a theme provider too.
 */
export interface UtilitiesOptions {
  /**
   * `.typography-headline-medium` and the like, for each type style, and
   * `.typography-emphasized-headline-medium` for its emphasized one: the font and the letter
   * spacing. A heading keeps its margin.
   */
  typography?: boolean;
  /**
   * `.elevation-0` to `.elevation-5`: the shadow of a level. An element at rest takes 0 to 3; 4 and
   * 5 are for one being hovered or dragged.
   */
  elevation?: boolean;
  /** `.rounded-medium` and the like, for each step of the corners: the radius of every corner. */
  rounded?: boolean;
  /**
   * `.bg-primary-container` and the like: a background with the color of the text and the icons on
   * it, here `on-primary-container`. `.text-on-surface-variant` and the like: the text color alone,
   * which wins over a background's on the same element. `.text-inverse-primary` is for text on
   * `inverse-surface`: on another surface it may be unreadable. Tailwind's `bg-*` have the same
   * names and set the background alone, so an app that uses them leaves this off.
   *
   * The `staticColors` of the `theme` option have them too: `.bg-success`,
   * `.bg-success-container`, `.text-success`, `.text-on-success`, and
   * `.text-on-success-container`. Those of a theme the page writes itself, or of a nested theme
   * alone, have none; one the `theme` option names too takes the nested theme's color there.
   */
  color?: boolean;
}

/**
 * The backgrounds, each with the color of what is on it. A role that is always the color of another
 * has none: `background` is `surface`, and `surfaceVariant` is `surfaceContainerHighest`.
 */
const BACKGROUNDS = [
  ['surface', 'onSurface'],
  ['surfaceDim', 'onSurface'],
  ['surfaceBright', 'onSurface'],
  ['surfaceContainerLowest', 'onSurface'],
  ['surfaceContainerLow', 'onSurface'],
  ['surfaceContainer', 'onSurface'],
  ['surfaceContainerHigh', 'onSurface'],
  ['surfaceContainerHighest', 'onSurface'],
  ['inverseSurface', 'inverseOnSurface'],
  ['primary', 'onPrimary'],
  ['primaryContainer', 'onPrimaryContainer'],
  ['primaryFixed', 'onPrimaryFixed'],
  ['primaryFixedDim', 'onPrimaryFixed'],
  ['secondary', 'onSecondary'],
  ['secondaryContainer', 'onSecondaryContainer'],
  ['secondaryFixed', 'onSecondaryFixed'],
  ['secondaryFixedDim', 'onSecondaryFixed'],
  ['tertiary', 'onTertiary'],
  ['tertiaryContainer', 'onTertiaryContainer'],
  ['tertiaryFixed', 'onTertiaryFixed'],
  ['tertiaryFixedDim', 'onTertiaryFixed'],
  ['error', 'onError'],
  ['errorContainer', 'onErrorContainer'],
] as const satisfies readonly (readonly [ColorRole, ColorRole])[];

/** The text colors: those on a background, and the accents that are text on a surface */
const TEXTS = [
  'onSurface',
  'onSurfaceVariant',
  'inverseOnSurface',
  'primary',
  'onPrimary',
  'onPrimaryContainer',
  'onPrimaryFixed',
  'onPrimaryFixedVariant',
  'inversePrimary',
  'secondary',
  'onSecondary',
  'onSecondaryContainer',
  'onSecondaryFixed',
  'onSecondaryFixedVariant',
  'tertiary',
  'onTertiary',
  'onTertiaryContainer',
  'onTertiaryFixed',
  'onTertiaryFixedVariant',
  'error',
  'onError',
  'onErrorContainer',
] as const satisfies readonly ColorRole[];

const rule = (name: string, declarations: Record<string, string>) =>
  [
    `  .${name} {`,
    ...Object.entries(declarations).map(([property, value]) => `    ${property}: ${value};`),
    '  }',
  ].join('\n');

const typographyRules = () =>
  [false, true].flatMap((emphasized) =>
    TYPE_STYLES.map((style) =>
      rule(`typography-${emphasized ? 'emphasized-' : ''}${style}`, {
        font: `var(${typescaleVar(style, { emphasized })})`,
        'letter-spacing': `var(${typescaleVar(style, { emphasized, part: 'tracking' })})`,
      }),
    ),
  );

const elevationRules = () =>
  ELEVATION_LEVELS.map((level) =>
    rule(`elevation-${level}`, { 'box-shadow': `var(${elevationVar(level)})` }),
  );

const roundedRules = () =>
  SHAPE_CORNERS.map((corner) =>
    rule(`rounded-${corner}`, { 'border-radius': `var(${shapeVar(corner)})` }),
  );

/** A color's name in a class, as in its variable: `--rio-color-on-primary` → `on-primary` */
const colorName = (color: ColorVar) => color.slice(`${TOKEN_PREFIX}-color-`.length);

const colorRules = (staticColorNames: readonly string[]) => {
  const statics = staticColorNames.map(staticColorVars);
  const backgrounds: (readonly [ColorVar, ColorVar])[] = [
    ...BACKGROUNDS.map(([role, on]) => [colorVar(role), colorVar(on)] as const),
    ...statics.flatMap((vars) => [
      [vars.color, vars.onColor] as const,
      [vars.colorContainer, vars.onColorContainer] as const,
    ]),
  ];
  const texts = [
    ...TEXTS.map(colorVar),
    ...statics.flatMap((vars) => [vars.color, vars.onColor, vars.onColorContainer]),
  ];
  // Every background before every text color, which wins over a background's own as the later rule
  return [
    ...backgrounds.map(([color, on]) =>
      rule(`bg-${colorName(color)}`, { 'background-color': `var(${color})`, color: `var(${on})` }),
    ),
    ...texts.map((color) => rule(`text-${colorName(color)}`, { color: `var(${color})` })),
  ];
};

/**
 * The utility classes as the block of their layer; `''` for none. `true` is every one, those added
 * later included. `staticColorNames` are the theme's static colors, for the color classes.
 */
export function utilitiesLayer(
  utilities: UtilitiesOptions | boolean | null | undefined,
  staticColorNames: readonly string[] = [],
): string {
  if (!utilities) return '';
  const all = utilities === true;
  const rules = [
    ...(all || utilities.typography ? typographyRules() : []),
    ...(all || utilities.elevation ? elevationRules() : []),
    ...(all || utilities.rounded ? roundedRules() : []),
    ...(all || utilities.color ? colorRules(staticColorNames) : []),
  ];
  return rules.length ? `@layer rio.utilities {\n${rules.join('\n')}\n}\n` : '';
}
