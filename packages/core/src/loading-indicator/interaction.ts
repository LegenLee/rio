// The loading indicator in the DOM.
//
// - While indeterminate, each frame draws the moment since the loop's first frame drawn into the
//   shape's path (`d` and `transform`). It starts over when the indicator turns indeterminate
//   again.
// - While determinate, the shape is drawn for the progress whenever `sync` is called, after each
//   render; it doesn't animate between values.
// - Under reduced motion the morphs ease in without overshooting; the indicator keeps moving,
//   since its movement is what says the process is going on.
// - While the indicator isn't rendered, as under `display: none`, frames draw nothing.

import { attachFrameLoop } from '../primitives/frame-loop/frame-loop';
import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import type { LoadingIndicatorDrawing } from './loading-indicator';

export interface LoadingIndicatorDomOptions {
  /** The shape's path */
  indicator: () => SVGPathElement | null | undefined;
  /** Whether the indicator loops, which `createLoadingIndicator` reports */
  indeterminate: () => boolean;
  /** The drawing at a moment, from `createLoadingIndicator` */
  drawing: (elapsedMs: number, reducedMotion: boolean) => LoadingIndicatorDrawing;
}

export interface LoadingIndicatorDomHandle {
  /** Draws the current progress, and starts or stops the loop. Call it after each render. */
  sync(): void;
  detach(): void;
}

/**
 * `root` is the indicator's root, and `indicator` the shape's `<path>` in it, as
 * `createLoadingIndicator` renders them. It writes the path's `d` and `transform`: each frame while
 * indeterminate, and at each `sync()`, which goes after each render.
 */
export function attachLoadingIndicator(
  root: HTMLElement,
  options: LoadingIndicatorDomOptions,
): LoadingIndicatorDomHandle {
  let start: number | undefined;

  const draw = (elapsedMs: number) => {
    const path = options.indicator();
    if (!path) return;
    const { d, rotation } = options.drawing(elapsedMs, prefersReducedMotion());
    path.setAttribute('d', d);
    path.setAttribute('transform', `rotate(${rotation} 0.5 0.5)`);
  };

  const loop = attachFrameLoop(root, options.indeterminate, (time) => {
    start ??= time;
    draw(time - start);
  });

  const sync = () => {
    loop.sync();
    if (options.indeterminate()) return;
    start = undefined;
    draw(0);
  };

  sync();
  return { sync, detach: loop.detach };
}
