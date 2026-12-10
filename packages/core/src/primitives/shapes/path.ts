// Cubics as an SVG path, for a `<path>`'s `d` or CSS's `path()`, and as a CSS `shape()`, which
// takes percentages of the element's box and so scales with it.
//
// `cubicsPath` is Rio's counterpart of the path Compose Material3 builds from cubics
// (pathFromCubics in internal/ShapeUtil.kt, at androidx 079e2e3; Copyright 2024 The Android Open
// Source Project, licensed under the Apache License, Version 2.0), without its rotation to a start
// angle, which the loading indicator doesn't use. `cubicsShape` is Rio's own.

import type { Cubic } from './cubic';

/**
 * The cubics as the data of an SVG path, closed: a move to the first anchor, then a curve to each
 * cubic's end. Draw a polygon with `cubicsPath(polygon.cubics)`, or a morph with
 * `cubicsPath(morph.cubics(progress))`. Empty for no cubics.
 */
export function cubicsPath(cubics: readonly Cubic[]): string {
  if (cubics.length === 0) return '';
  let d = `M${cubics[0]![0]} ${cubics[0]![1]}`;
  for (const c of cubics) d += `C${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]}`;
  return d + 'Z';
}

/** A point as a CSS position, with 1 as 100% of the box */
const percent = (x: number, y: number) => `${x * 100}% ${y * 100}%`;

/**
 * The cubics as a CSS `shape()`, closed: from the first anchor, a curve to each cubic's end, in
 * percentages of the box, where 1 is 100%. A shape in the square from (0, 0) to (1, 1), as
 * `materialShape` gives and `normalizePolygon` makes, fills the element's box at any size, as in
 * `clip-path: ${cubicsShape(polygon.cubics)}`. Empty for no cubics.
 *
 * CSS interpolates between two `shape()`s made of the same commands point by point, as a morph
 * does, so a transition between a morph's two ends, `cubicsShape(morph.cubics(0))` and
 * `cubicsShape(morph.cubics(1))`, morphs the shape. Give it the morph's ends, whose cubics the
 * morph has paired, rather than the two shapes' own `cubics`: between different numbers of them,
 * CSS changes the shape at once, and between the same number, it pairs them in order and passes
 * through other shapes than the morph's.
 */
export function cubicsShape(cubics: readonly Cubic[]): string {
  if (cubics.length === 0) return '';
  let shape = `shape(from ${percent(cubics[0]![0], cubics[0]![1])}`;
  for (const c of cubics) {
    shape += `, curve to ${percent(c[6], c[7])} with ${percent(c[2], c[3])} / ${percent(c[4], c[5])}`;
  }
  return shape + ', close)';
}
