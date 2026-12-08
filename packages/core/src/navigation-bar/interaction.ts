// The navigation bar's behavior in the DOM.
//
// - Its destinations' keys (`primitives/destination-keys`). Every destination stays in the tab
//   order, as the app renders it: Tab goes through them. The left and right arrow keys also move
//   the focus between them, the way the line goes, wrapping around at the ends, and Home and End go
//   to the first and the last. Space follows a link destination, as Enter does.
// - With `hideOnScroll`, the bar goes down off the window as the content scrolls down, and comes
//   back as it scrolls up (`primitives/scroll-follow`), on the fast spatial spring. It moves
//   through `--rio-navigation-bar-offset`, a negative bottom margin, written on the root's style
//   each frame: a bar in the last row of a column gives its room to the content above as it goes,
//   and a fixed bar moves down. A sticky bar doesn't hide. It comes back as the content reaches its
//   end (`endsInPlace`), over the last two of its heights in a column, whose content its room goes
//   to.

import { handleDestinationKeys } from '../primitives/destination-keys/destination-keys';
import { attachScrollFollow } from '../primitives/scroll-follow/scroll-follow';

export interface NavigationBarDomOptions {
  /** Whether it hides as the content scrolls (`createNavigationBar`'s `hidesOnScroll`) */
  hidesOnScroll?: () => boolean;
  /** The element whose scrolling hides it, or `undefined` for the window */
  target?: () => HTMLElement | undefined;
}

export interface NavigationBarDomHandle {
  /**
   * Follows the scroll target and `hidesOnScroll` the options give now. Call it after each render.
   */
  update(): void;
  detach(): void;
}

const ACTION = '.rio-navigation-bar__action';

/** Positions whose margin gives no room to the content around */
const OUT_OF_FLOW = new Set(['fixed', 'absolute']);

/**
 * `root` is the bar's root, with its items inside, as `createNavigationBar` and
 * `createNavigationBarItem` render them; it finds the destinations by their class. Hiding on scroll
 * writes `--rio-navigation-bar-offset` on the root's style. Call `update()` after each render.
 */
export function attachNavigationBar(
  root: HTMLElement,
  options: NavigationBarDomOptions = {},
): NavigationBarDomHandle {
  const onKeydown = (event: KeyboardEvent) =>
    handleDestinationKeys(event, { action: ACTION, group: () => root, axis: 'horizontal' });

  const follow = attachScrollFollow(root, {
    target: () => options.target?.(),
    mode: () => (options.hidesOnScroll?.() ? 'hide' : 'none'),
    range: () => root.offsetHeight,
    apply: (offset) =>
      offset
        ? root.style.setProperty('--rio-navigation-bar-offset', `${offset}px`)
        : root.style.removeProperty('--rio-navigation-bar-offset'),
    token: () => 'fast-spatial',
    // In place at the end of the content too. In the page's flow, its margin gives its room to
    // the content; fixed, it moves over the content.
    endsInPlace: true,
    givesRoom: () => !OUT_OF_FLOW.has(getComputedStyle(root).position),
  });

  root.addEventListener('keydown', onKeydown);
  return {
    update: () => follow.update(),
    detach() {
      root.removeEventListener('keydown', onKeydown);
      follow.detach();
    },
  };
}
