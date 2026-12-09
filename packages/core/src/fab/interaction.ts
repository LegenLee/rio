// The FAB's behavior in the DOM: shrinking on scroll. With `shrinkOnScroll`, it watches its scroll
// target, the document unless the adapter gives an element, and reports the content scrolled down
// (`onShrunkChange`): an extended FAB shrinks to its icon, and extends again as the content
// scrolls up or reaches its top, as the extended FAB's guidelines have it ("The extended FAB can
// transform into a FAB when scrolling down, and back to an extended FAB when scrolling up"). The
// FAB itself stays in place. The keyboard's focus in it extends it again, so a keyboard reaching it
// sees its label; a click doesn't (`primitives/scroll-follow`, over a range of a pixel).

import { attachScrollFollow } from '../primitives/scroll-follow/scroll-follow';

export interface FabDomOptions {
  /** Whether it shrinks as the content scrolls (`createFab`'s `shrinksOnScroll`) */
  shrinksOnScroll: () => boolean;
  /**
   * The element whose scrolling shrinks it, or `undefined` for the document's: the window's, or
   * the body's where the body scrolls itself
   */
  target?: () => HTMLElement | undefined;
  /** The content scrolled down, or back up. The adapter keeps it for `createFab`'s `shrunk`. */
  onShrunkChange: (shrunk: boolean) => void;
}

export interface FabDomHandle {
  /**
   * Follows the scroll target and `shrinksOnScroll` the options give now. Call it after each
   * render.
   */
  update(): void;
  detach(): void;
}

/**
 * `root` is the FAB's root: the keyboard's focus in it extends it. It writes nothing on it, and
 * reports to the adapter instead (`onShrunkChange`). Call `update()` after each render.
 */
export function attachFab(root: HTMLElement, options: FabDomOptions): FabDomHandle {
  let shrunk = false;
  const follow = attachScrollFollow(root, {
    target: () => options.target?.(),
    mode: () => (options.shrinksOnScroll() ? 'hide' : 'none'),
    // Any scroll down shrinks it, any scroll up extends it.
    range: () => 1,
    apply(offset) {
      const next = offset >= 0.5;
      if (next === shrunk) return;
      shrunk = next;
      options.onShrunkChange(shrunk);
    },
  });
  return {
    update: () => follow.update(),
    detach: () => follow.detach(),
  };
}
