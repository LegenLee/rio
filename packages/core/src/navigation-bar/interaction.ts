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
//   and a fixed bar moves down. A bar sticky at the bottom of what scrolls, which a margin doesn't
//   move, moves through the bottom inset on its style instead, from the one it has, and keeps its
//   room (`primitives/bar-placement`). It comes back as the content reaches its end
//   (`endsInPlace`), over the last two of its heights in a column, whose content its room goes to.

import { createBottomBarHide } from '../primitives/bar-placement/bar-placement';
import { handleDestinationKeys } from '../primitives/destination-keys/destination-keys';
import { attachScrollFollow } from '../primitives/scroll-follow/scroll-follow';
import { NAVIGATION_BAR_CLASS } from './navigation-bar';

export interface NavigationBarDomOptions {
  /** Whether it hides as the content scrolls (`createNavigationBar`'s `hidesOnScroll`) */
  hidesOnScroll?: () => boolean;
  /**
   * The element whose scrolling hides it, or `undefined` for the document's: the window's, or the
   * body's where the body scrolls itself
   */
  target?: () => HTMLElement | undefined;
}

export interface NavigationBarDomHandle {
  /**
   * Follows the scroll target and `hidesOnScroll` the options give now. Call it after each render.
   */
  update(): void;
  detach(): void;
}

const ACTION = `.${NAVIGATION_BAR_CLASS.action}`;

/**
 * `root` is the bar's root, with its items inside, as `createNavigationBar` and
 * `createNavigationBarItem` render them; it finds the destinations by their class. Hiding on scroll
 * writes `--rio-navigation-bar-offset` on the root's style, or, sticky, its bottom inset. Call
 * `update()` after each render.
 */
export function attachNavigationBar(
  root: HTMLElement,
  options: NavigationBarDomOptions = {},
): NavigationBarDomHandle {
  const onKeydown = (event: KeyboardEvent) =>
    handleDestinationKeys(event, { action: ACTION, group: () => root, axis: 'horizontal' });

  const hide = createBottomBarHide(root, {
    target: () => options.target?.(),
    property: '--rio-navigation-bar-offset',
  });
  const follow = attachScrollFollow(root, {
    target: () => options.target?.(),
    mode: () => (options.hidesOnScroll?.() ? 'hide' : 'none'),
    range: hide.range,
    apply: hide.apply,
    token: () => 'fast-spatial',
    // In place at the end of the content too. In the page's flow, its margin gives its room to
    // the content; fixed, or in a fixed element of the app's, it moves over the content, and
    // sticky, it keeps its room.
    endsInPlace: true,
    givesRoom: hide.givesRoom,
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
