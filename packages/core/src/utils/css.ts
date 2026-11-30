/**
 * A computed length in px as a number, as `getPropertyValue` returns one: `'16px'` is 16.
 * A value that isn't a number, as a custom property the stylesheet doesn't set (`''`), is
 * `fallback`.
 */
export function parsePx(value: string, fallback = 0): number {
  const px = parseFloat(value);
  return Number.isFinite(px) ? px : fallback;
}

/** A part's `style` from several sets of declarations: those that are there, or nothing */
export function joinStyles(...styles: (string | undefined)[]): string | undefined {
  const present = styles.filter((style): style is string => !!style);
  return present.length ? present.join('; ') : undefined;
}
