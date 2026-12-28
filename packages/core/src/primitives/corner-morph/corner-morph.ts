// Animates an element's corner radii with a spring whenever their targets change, as a button's
// corners change when it is pressed or selected. The stylesheet draws the corners, so it says which
// ones are the start and the end: the sides of the line, as a button's, which mirror right to left,
// or the top and the bottom, as for the first and the last item of a segmented list.

import { attachSpringProperty, inlineVar } from '../spring-property/spring-property';

export interface CornerMorphOptions {
  /** The motion token whose spring drives the morph. Defaults to `'fast-spatial'`. */
  token?: string;
  /**
   * @deprecated Does nothing: the stylesheet draws each corner from the start or the end. Removed
   * in 0.18.0.
   */
  axis?: 'inline' | 'block';
}

export interface CornerMorphHandle {
  detach(): void;
}

/**
 * Springs `element`'s corner radii to their targets. Its stylesheet declares the target radius for
 * each state in `--rio-corner-morph-target`, or, for shapes whose sides differ (a button at the end
 * of a connected button group), per side in `--rio-corner-morph-start-target` and
 * `--rio-corner-morph-end-target`. While they move, the springs write the radii inline as
 * `--rio-corner-morph-start` and `--rio-corner-morph-end`. The stylesheet draws each corner from
 * its side's radius, or else from the target:
 * `border-start-start-radius: var(--rio-corner-morph-start, var(--rio-corner-morph-start-target))`.
 * So a radius the app gives the element, in its stylesheet or inline, wins while they move too.
 *
 * Like every spring target, the per-side targets need an instant transition in the element's
 * `transition` list (see `attachSpringProperty`). It marks the element `data-corner-morph`, which
 * `base/corner-morph.css` selects on.
 */
export function attachCornerMorph(
  element: HTMLElement,
  options: CornerMorphOptions = {},
): CornerMorphHandle {
  // Set first: the stylesheet derives the per-side targets from `--rio-corner-morph-target` on
  // marked elements, and the springs read their starting value right away.
  element.dataset.cornerMorph = '';

  const springs = (['start', 'end'] as const).map((side) =>
    attachSpringProperty(element, {
      token: options.token,
      target: `--rio-corner-morph-${side}-target`,
      apply: inlineVar(element, `--rio-corner-morph-${side}`),
    }),
  );

  return {
    detach() {
      for (const spring of springs) spring.detach();
      delete element.dataset.cornerMorph;
    },
  };
}
