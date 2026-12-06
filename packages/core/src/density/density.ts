import type { PartStyleVars } from '../utils/style';

/**
 * The spec's component density scale: 0, a component's default, then -1, -2, and -3, each step
 * taking 4px off its height, or off the padding above and below what it holds. Text keeps its size,
 * and what takes presses keeps its 48px target.
 */
export const DENSITIES = [0, -1, -2, -3] as const;
export type Density = (typeof DENSITIES)[number];

/**
 * The density variable for `density`, for a part's `style` (`partStyle`): `--rio-density`, which
 * the elements inside inherit, so the components there take it too unless they set their own.
 * None without a density, so the component takes the one around it.
 */
export function densityVars(density: Density | undefined): PartStyleVars {
  return density === undefined ? {} : { '--rio-density': String(density) };
}
