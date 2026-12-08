// Animates an element's corner radii with a spring whenever their targets change, as a button's
// corners change when it is pressed or selected. Sides follow the writing direction, so
// right-to-left layouts mirror the shape; with `axis: 'block'`, the sides are the top and the
// bottom, as for the first and the last item of a segmented list.

import { attachSpringProperty } from '../spring-property/spring-property';

export interface CornerMorphOptions {
  /** The motion token whose spring drives the morph. Defaults to `'fast-spatial'`. */
  token?: string;
  /**
   * The sides the start and end targets are for: `'inline'` (the default), the start and the end
   * of the line; `'block'`, the top and the bottom.
   */
  axis?: 'inline' | 'block';
}

export interface CornerMorphHandle {
  detach(): void;
}

const CORNERS = {
  inline: {
    start: ['border-start-start-radius', 'border-end-start-radius'],
    end: ['border-start-end-radius', 'border-end-end-radius'],
  },
  block: {
    start: ['border-start-start-radius', 'border-start-end-radius'],
    end: ['border-end-start-radius', 'border-end-end-radius'],
  },
} as const;

/**
 * Springs `element`'s corner radii to their targets, writing them inline while they move. Its
 * stylesheet declares the target radius for each state in `--rio-corner-morph-target`, or, for
 * shapes whose sides differ (a button at the end of a connected button group), per side in
 * `--rio-corner-morph-start-target` and `--rio-corner-morph-end-target`. Like every spring target,
 * the per-side targets need an instant transition in the element's `transition` list (see
 * `attachSpringProperty`). It marks the element `data-corner-morph`, which
 * `base/corner-morph.css` selects on.
 */
export function attachCornerMorph(
  element: HTMLElement,
  options: CornerMorphOptions = {},
): CornerMorphHandle {
  // Set first: the stylesheet derives the per-side targets from `--rio-corner-morph-target` on
  // marked elements, and the springs read their starting value right away.
  element.dataset.cornerMorph = '';

  const { axis = 'inline', ...spring } = options;
  const springs = (['start', 'end'] as const).map((side) =>
    attachSpringProperty(element, {
      ...spring,
      target: `--rio-corner-morph-${side}-target`,
      apply: (value) => {
        for (const corner of CORNERS[axis][side]) {
          if (value === undefined) element.style.removeProperty(corner);
          else element.style.setProperty(corner, `${value}px`);
        }
      },
    }),
  );

  return {
    detach() {
      for (const spring of springs) spring.detach();
      delete element.dataset.cornerMorph;
    },
  };
}
