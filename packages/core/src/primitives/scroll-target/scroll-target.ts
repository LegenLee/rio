// What a component follows the scrolling of: the element the app gives, or the document. Not
// exported.
//
// - A document scrolls in the window, or in its body where the body scrolls itself: the root's
//   overflow isn't visible, and the body is a scroll container as high as the window, as with
//   `html { overflow: hidden }` and `body { height: 100vh; overflow: auto }`. The root or the body,
//   given as the target, stands for the document too: the window's scroll events come to neither
//   element, and with the root's overflow visible, the body's own goes to the window.
// - For the document, it listens to the window and the body both, and at each scroll what scrolls
//   is whichever is scrolled from its top: the body, by its own position, or the window, and while
//   neither is, what was before. It goes by the positions, not by where the event came: Chrome may
//   send a body's scroll events to the document, as after the root's and the body's overflow have
//   changed. So a body that scrolls nothing, as with `overflow-x: hidden` on the root and the
//   body, never counts, and a modal holding the root (`overflow: hidden`) changes nothing. Before
//   either has scrolled, it is the body where the body scrolls itself and its content overflows
//   it, and otherwise the window.
// - The window's scroll is in the page's px, whatever `zoom` the root or the body has; an
//   element's is in its own px, which a CSS zoom on it or around it scales (`zoom()`).

import { zoomOf } from '../zoom/zoom';

/** Overflows the person can scroll */
const SCROLLS = new Set(['auto', 'scroll']);

export interface ScrollTargetOptions {
  /**
   * It scrolled: `switched` when what scrolls isn't what did before, as the body after the window,
   * so a position kept from before belongs to the other.
   */
  onScroll: (switched: boolean) => void;
  /** What scrolls fired `scrollend`. Without it, no `scrollend` is listened to. */
  onScrollEnd?: () => void;
}

export interface ScrollTargetHandle {
  /** What scrolls now, the window or an element, or `undefined` while it follows nothing */
  readonly scroller: Window | HTMLElement | undefined;
  /** The scroll position from the top, or 0 while it follows nothing */
  top(): number;
  /**
   * How many of the page's px one of the scroll's px takes: 1 for the window, or the CSS zoom of
   * the element that scrolls (`primitives/zoom`)
   */
  zoom(): number;
  /**
   * The element whose `scrollHeight` and `clientHeight` are what scrolls: the document's scrolling
   * element for the window
   */
  box(): Element | undefined;
  /**
   * Follows the scrolling of `target`, or the document's for `undefined`, the root, or the body.
   * Returns whether that changed what it listens to.
   */
  follow(target: HTMLElement | undefined): boolean;
  /** Stops listening. */
  stop(): void;
}

/** Follows the scrolling of a target in `view`, as `follow` gives it. */
export function createScrollTarget(view: Window, options: ScrollTargetOptions): ScrollTargetHandle {
  const document = view.document;
  /** What it follows: an element, or the window for the document */
  let followed: HTMLElement | Window | undefined;
  let sources: (HTMLElement | Window)[] = [];
  let scroller: HTMLElement | Window | undefined;

  /** What scrolls the document now: whichever is scrolled from its top, or what did before */
  const documentScroller = () => {
    // The body's own position, which is 0 while its overflow goes to the window
    if (document.body && document.body.scrollTop > 0) return document.body;
    if (view.scrollY > 0) return view;
    return scroller;
  };

  const onScroll = () => {
    const now = followed === view ? documentScroller() : followed;
    const switched = now !== scroller;
    scroller = now;
    options.onScroll(switched);
  };
  // For the document, the window's or the body's, either may bring the end of the other's scroll.
  const onScrollEnd = () => options.onScrollEnd?.();
  const listen = (on: boolean) => {
    const method = on ? 'addEventListener' : 'removeEventListener';
    for (const source of sources) {
      source[method]('scroll', onScroll, { passive: true });
      if (options.onScrollEnd) source[method]('scrollend', onScrollEnd);
    }
  };

  /** Whether the body scrolls the document, before the window or the body has scrolled */
  const bodyScrolls = (body: HTMLElement) => {
    // With the root's overflow visible, the body's goes to the window.
    const root = getComputedStyle(document.documentElement);
    if (root.overflowX === 'visible' && root.overflowY === 'visible') return false;
    if (!SCROLLS.has(getComputedStyle(body).overflowY)) return false;
    return body.scrollTop > 0 || body.scrollHeight > body.clientHeight;
  };

  return {
    get scroller() {
      return scroller;
    },
    top() {
      if (!scroller) return 0;
      return scroller === view ? view.scrollY : (scroller as HTMLElement).scrollTop;
    },
    zoom() {
      return scroller && scroller !== view ? zoomOf(scroller as HTMLElement) : 1;
    },
    box() {
      if (!scroller) return undefined;
      if (scroller !== view) return scroller as HTMLElement;
      return document.scrollingElement ?? document.documentElement;
    },
    follow(target) {
      const { documentElement: root, body } = document;
      const next = target && target !== root && target !== body ? target : view;
      if (next === followed) return false;
      listen(false);
      followed = next;
      sources = next === view && body ? [view, body] : [next];
      scroller = next === view && body && bodyScrolls(body) ? body : next;
      listen(true);
      return true;
    },
    stop() {
      listen(false);
      followed = undefined;
      sources = [];
      scroller = undefined;
    },
  };
}
