// The app bar's behavior in the DOM: whether content is scrolled under it, and its scroll behavior.
//
// - It watches its scroll target, the document unless the adapter gives an element
//   (`primitives/scroll-target`), and reports whether it is scrolled from the top
//   (`onScrolledChange`). A collapsing bar is scrolled once it has collapsed, when content first
//   goes under it.
// - A hiding bar moves up with the content as it scrolls down, and back as it scrolls up, through
//   `--rio-app-bar-offset` (`primitives/scroll-follow`). A collapsing flexible bar collapses as the
//   content scrolls from its top: `--rio-app-bar-offset` is how far, and `--rio-app-bar-collapsed`
//   the share of the way, 0 to 1, and `--rio-app-bar-collapsed-title` the small headline's opacity
//   for it, on a curve that keeps it clear until near the end. They change every frame, so they are
//   written on the root's style directly.
// - Sticky at the top of what scrolls, the bar keeps its room in the layout, and the content
//   scrolls into the room it leaves, as fast as the scroll moves it. In the page's flow outside
//   what scrolls, as in a row above it in the app's layout, it gives its room to the content as it
//   goes (`givesRoom` in `primitives/scroll-follow`), through `--rio-app-bar-room`, a negative
//   bottom margin as large: the content follows its bottom edge, where it would leave a gap. The
//   content then goes up with the room as well as with the scroll, twice as fast as the scroll
//   moves it, for the bar's height: a page can't take the scroll for the bar before the content,
//   as Compose does. Collapsing so, the bar has content under it from the first pixel scrolled.
// - `update` follows a new scroll target and scroll behavior, and writes the offset again.
// - `appBarTrailingRoom` is the room the trailing buttons have, for their overflow menu.

import { inFlowUpTo } from '../primitives/bar-placement/bar-placement';
import { attachScrollFollow } from '../primitives/scroll-follow/scroll-follow';
import { createScrollTarget } from '../primitives/scroll-target/scroll-target';
import { zoomOf } from '../primitives/zoom/zoom';
import { APP_BAR_CLASS, type AppBarScrollBehavior } from './app-bar';

export interface AppBarDomOptions {
  /**
   * The element whose scrolling the bar follows, or `undefined` for the document's: the window's,
   * or the body's where the body scrolls itself
   */
  target: () => HTMLElement | undefined;
  /**
   * It started or stopped being scrolled from the top. The adapter keeps it for `createAppBar`'s
   * `scrolled`, which the root part renders.
   */
  onScrolledChange: (scrolled: boolean) => void;
  /** What the bar does as the content scrolls (`createAppBar`'s `scrollBehavior`) */
  scrollBehavior?: () => AppBarScrollBehavior;
}

export interface AppBarDomHandle {
  /**
   * Follows the scroll target and scroll behavior the options give now. Call it after they change,
   * and after each render.
   */
  update(): void;
  detach(): void;
}

/** What a search app bar's search keeps from its trailing buttons: half the room, up to this */
const SEARCH_FLOOR_CAP = 312;

/** The buttons' row, which a collapsed bar keeps */
const COLLAPSED_HEIGHT = 64;

/**
 * The opacity of a collapsing bar's small headline at a share of the way, on
 * `cubic-bezier(.8, 0, .8, .15)`, which keeps it clear until near the end
 */
const titleOpacity = (fraction: number) => {
  // x(t) and y(t) of the curve, from its control points (0.8, 0) and (0.8, 0.15)
  const x = (t: number) => 3 * (1 - t) ** 2 * t * 0.8 + 3 * (1 - t) * t ** 2 * 0.8 + t ** 3;
  const y = (t: number) => 3 * (1 - t) * t ** 2 * 0.15 + t ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (x(mid) < fraction) low = mid;
    else high = mid;
  }
  return y((low + high) / 2);
};

/**
 * `root` is the app bar's root. It writes `--rio-app-bar-offset`, and on a collapsing bar
 * `--rio-app-bar-collapsed` and `--rio-app-bar-collapsed-title`, on the root's style, for the
 * stylesheet, and `--rio-app-bar-room` on a bar in the page's flow outside its scroll target, which
 * gives its room to the content. Call `update()` after each render.
 */
export function attachAppBar(root: HTMLElement, options: AppBarDomOptions): AppBarDomHandle {
  const view = root.ownerDocument.defaultView!;
  const source = createScrollTarget(view, { onScroll: () => onScroll() });
  let reported: boolean | undefined;

  /**
   * Whether the bar is in the page's flow outside what scrolls, as in a row above it: neither the
   * bar nor an element around it, short of the one that holds what scrolls too, is out of the flow.
   */
  const givesRoom = () => {
    const element = options.target();
    if (!element || element.contains(root)) return false;
    // In a fixed header of the app's, the room would go to the header alone.
    return inFlowUpTo(root, element);
  };

  // A collapsing bar sticky in what scrolls has content under it only once it has collapsed: until
  // then its bottom edge goes up with the content. One that gives its room has the content go under
  // its bottom edge at once.
  const scrolledNow = () => {
    // In the bar's px, as the range is
    const position = (source.top() * source.zoom()) / zoomOf(root);
    return behavior() === 'collapse' && !givesRoom()
      ? position > 0 && position >= range()
      : position > 0;
  };

  const onScroll = () => {
    const scrolled = scrolledNow();
    if (scrolled === reported) return;
    reported = scrolled;
    options.onScrolledChange(scrolled);
  };

  // Scroll behavior

  const behavior = () => options.scrollBehavior?.() ?? 'pinned';
  const range = () =>
    behavior() === 'collapse'
      ? Math.max(0, root.offsetHeight - COLLAPSED_HEIGHT)
      : root.offsetHeight;
  const apply = (offset: number) => {
    const style = root.style;
    if (!offset) {
      style.removeProperty('--rio-app-bar-offset');
      style.removeProperty('--rio-app-bar-room');
      style.removeProperty('--rio-app-bar-collapsed');
      style.removeProperty('--rio-app-bar-collapsed-title');
      return;
    }
    if (givesRoom()) style.setProperty('--rio-app-bar-room', `${offset}px`);
    else style.removeProperty('--rio-app-bar-room');
    style.setProperty('--rio-app-bar-offset', `${offset}px`);
    if (behavior() !== 'collapse') return;
    const full = range();
    const fraction = full ? Math.min(offset / full, 1) : 1;
    style.setProperty('--rio-app-bar-collapsed', String(fraction));
    style.setProperty('--rio-app-bar-collapsed-title', String(titleOpacity(fraction)));
  };
  const follow = attachScrollFollow(root, {
    target: options.target,
    mode: () =>
      behavior() === 'pinned' ? 'none' : behavior() === 'collapse' ? 'collapse' : 'hide',
    range,
    apply,
    givesRoom,
  });

  const update = () => {
    source.follow(options.target());
    onScroll();
    follow.update();
  };

  update();
  return {
    update,
    detach() {
      source.stop();
      follow.detach();
    },
  };
}

/**
 * The room an app bar's trailing buttons have along their row, for their overflow menu
 * (`primitives/overflow`): the bar's width, less its padding, the leading button, and the padding
 * of the text beside them, which gives way first, ending in an ellipsis, whatever the alignment.
 * The text beside them is a small bar's, or the headline's copy a collapsing flexible bar shows in
 * the buttons' row; a flexible bar's own text is in a row of its own. A search app bar's search
 * keeps its padding and at least half of what is left, up to 312px, the width past which its own
 * rule stops filling the room: the buttons go into the menu before the search gets narrower. In
 * the bar's own px.
 */
export function appBarTrailingRoom(root: HTMLElement): number {
  const inline = (element: Element) => {
    const style = getComputedStyle(element);
    return parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd);
  };
  let room = root.clientWidth - inline(root);
  const leading = root.querySelector(`:scope > .${APP_BAR_CLASS.leading}`);
  // In the bar's px, as the rest is: the box is in the page's
  if (leading) room -= leading.getBoundingClientRect().width / zoomOf(root);
  const text = root.querySelector(
    root.dataset.variant === 'small'
      ? `:scope > .${APP_BAR_CLASS.text}`
      : `:scope > .${APP_BAR_CLASS.collapsedHeadline}`,
  );
  if (text) room -= inline(text);
  const search = root.querySelector(`:scope > .${APP_BAR_CLASS.search}`);
  if (search) {
    room -= inline(search);
    room -= Math.min(SEARCH_FLOOR_CAP, room / 2);
  }
  return room;
}
