/**
 * A part's custom properties, by name, for its `style`: only Rio's own, as `--rio-slider-value`.
 * A value left `undefined` writes nothing.
 */
export type PartStyleVars = Readonly<Record<`--rio-${string}`, string | number | undefined>>;

/**
 * A part's `style`: its custom properties as `name: value` declarations separated by `; `, in the
 * order given, leaving out those without a value. Nothing when none has one.
 */
export function partStyle(vars: PartStyleVars): string | undefined {
  const declarations = Object.entries(vars)
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => `${name}: ${value}`);
  return declarations.length ? declarations.join('; ') : undefined;
}
