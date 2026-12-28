import { ELEVATION_LEVELS, elevationVar } from './elevation/elevation';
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
}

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

/** The utility classes as the block of their layer; `''` for none. `true` is every one. */
export function utilitiesLayer(utilities: UtilitiesOptions | boolean | null | undefined): string {
  if (!utilities) return '';
  const all = utilities === true;
  const rules = [
    ...(all || utilities.typography ? typographyRules() : []),
    ...(all || utilities.elevation ? elevationRules() : []),
    ...(all || utilities.rounded ? roundedRules() : []),
  ];
  return rules.length ? `@layer rio.utilities {\n${rules.join('\n')}\n}\n` : '';
}
