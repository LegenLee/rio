// Moves an element with the scrolling of the content under it, for the components' scroll
// behaviors: an app bar, a navigation bar, or a toolbar that hides as the content scrolls down and
// comes back as it scrolls up; a flexible app bar that collapses into a small one; an extended FAB
// that shrinks. It keeps an offset, from 0, where the element is in place, to `range`, as far as it
// goes, and the component applies it (`apply`).
//
// - `'hide'`: the offset follows each scroll, either way, anywhere on the page. At the top of the
//   content the element is always in place, and so it is without a scroll to follow while the
//   keyboard's focus is in it. When the scrolling stops with the element part way, it springs to
//   the nearer end.
// - `endsInPlace`: a hiding element is in place at the end of the content too, and comes back as
//   the content reaches it: it hides only as far as the content can still scroll down with it in
//   place. A bar that gives its room to the content (`givesRoom`), as in the last row of a column,
//   goes only half that far, so the content always has room left to scroll on, and the bar is back
//   over the last two of its heights, at half the scroll's pace. Without the cap, such a bar would
//   end the content's overflow before its end, the browser would pull the scroll position back,
//   and the bar, taking that for a scroll up, would come back, again and again.
// - Without `endsInPlace`, a hiding element that gives its room, as an app bar in the first row of
//   a column, goes only as far as the content can still scroll with that room given: the content's
//   overflow, shorter by the room, never ends before the scroll position.
// - `'collapse'`: the offset is how far the content is scrolled from its top, up to `range`: the
//   element collapses as the content scrolls down, and comes back only at the top. When the
//   scrolling stops part way, the content scrolls on to the nearer end, unless it can't scroll that
//   far. An element that gives its room collapses at most half as far as the content scrolls with
//   it in place: the room takes the other half from the content's overflow, which never ends
//   before the scroll position.
// - While the keyboard's focus is in a hiding element, it stays in place: a keyboard or a screen
//   reader that reaches a hidden bar, or a key pressed in it, brings it back. A screen reader that
//   is on but hasn't reached the bar doesn't keep it: a page can't tell it is on. Focus a click
//   gives doesn't count (`:focus-visible`), or a bar clicked once would stay.
// - `'none'`: it doesn't follow, and the element is in place, for a component whose behavior is
//   off for now.
// - `settles: false` leaves a hiding element where the scrolling stopped, for a follower that reads
//   only whether the offset has reached an end, as a toolbar collapsing into its FAB.
// - The scrolling stops at `scrollend`, or 150ms after the last scroll where the browser has no
//   such event. Under reduced motion, settling is instant.
// - It counts in the element's px, as the offset and the range are: the scroll, in the scroller's
//   px, or the page's for the window, goes into them, so a CSS zoom on the element, the scroller,
//   or the page's root moves the element as far as the content (`primitives/zoom`).

import { prefersReducedMotion } from '../reduced-motion/reduced-motion';
import { createSpring, readSpringParams } from '../spring/spring';
import { clamp } from '../../utils/number';
import { createScrollEnd } from '../scroll-end/scroll-end';
import { createScrollTarget } from '../scroll-target/scroll-target';
import { zoomOf } from '../zoom/zoom';

export type ScrollFollowMode = 'hide' | 'collapse' | 'none';

export interface ScrollFollowOptions {
  /**
   * The element whose scrolling it follows, or `undefined` for the document's
   * (`primitives/scroll-target`). Read at `update`.
   */
  target: () => HTMLElement | undefined;
  /** How the offset follows the scrolling. Read at each scroll, and at `update`. */
  mode: () => ScrollFollowMode;
  /** How far the element goes, in px: its height, or its way out of the window. */
  range: () => number;
  /** Applies the offset, in px, each time it changes, and again at `update`. */
  apply: (offset: number) => void;
  /**
   * Whether a hiding element part way springs to the nearer end as the scrolling stops. Defaults to
   * true; off, it stays where the scrolling left it.
   */
  settles?: boolean;
  /**
   * The motion token whose spring settles a hiding element, read as it settles. Defaults to
   * `'default-effects'`.
   */
  token?: () => string;
  /**
   * A hiding element is in place at the end of the content too, as at its top: it hides only as
   * far as the content can still scroll down with it in place. Defaults to false.
   */
  endsInPlace?: boolean;
  /**
   * Whether the offset gives as much room to the content, which then scrolls that much less, as a
   * bar in the last row of a column, or at the end of the document, does, or an app bar in the
   * first row. Read at each scroll.
   */
  givesRoom?: () => boolean;
}

export interface ScrollFollowHandle {
  /** The offset now, in px */
  readonly offset: number;
  /**
   * Follows the scroll target the options give now, measures the range again, and applies the
   * offset again, as after a render that wrote over it.
   */
  update(): void;
  /** Stops following, and puts the element back in place. */
  detach(): void;
}

/**
 * Moves `element` with the scrolling of the content under it, as `mode` says. It writes nothing on
 * the element: the offset goes to `apply`. Call `update()` after each render.
 */
export function attachScrollFollow(
  element: HTMLElement,
  options: ScrollFollowOptions,
): ScrollFollowHandle {
  const document = element.ownerDocument;
  const view = document.defaultView!;
  const token = () => options.token?.() ?? 'default-effects';
  const scrollEnd = createScrollEnd(view, () => settle());

  /** What scrolls, once it follows: the target, or the window or the body for the document */
  const source = createScrollTarget(view, {
    onScroll: (switched) => onScroll(switched),
    onScrollEnd: scrollEnd.native ? () => settle() : undefined,
  });
  let mode: ScrollFollowMode | undefined;
  let offset = 0;
  /** The scroll position at the last scroll */
  let last = 0;
  let focused = false;

  const scroller = () => source.box() ?? document.documentElement;
  /** The scroller's px to the element's */
  const scale = () => source.zoom() / zoomOf(element);
  /** How far the content scrolls, in the element's px */
  const extent = () => {
    const box = scroller();
    return Math.max(0, box.scrollHeight - box.clientHeight) * scale();
  };
  /**
   * The scroll position, in the element's px, kept within the content: an overscroll's bounce
   * doesn't count.
   */
  const position = () => clamp(source.top() * scale(), 0, extent());
  const range = () => Math.max(0, options.range());
  /** How far the content would scroll with the element in place, its room taken back */
  const fullScroll = () => (options.givesRoom?.() ? extent() + offset : extent());
  // Where the offset `o` gives the content room, the content's range is the full one
  // (`fullScroll`) less `o`.
  // With `endsInPlace`, `o` at most half of what is left keeps `full - o` above `now`: the position
  // is never pulled back, and the content can always scroll on to its end, where the cap is 0.
  // Without it, `o` at most what is left keeps `full - o` at `now` or above.
  /**
   * How far a hiding element may go with the content at `now`: all the way, or as far as the
   * content can still scroll down with it in place (`endsInPlace`), or with its room given (half
   * that, both together).
   */
  const allowed = (now: number) => {
    const givesRoom = options.givesRoom?.();
    if (!options.endsInPlace && !givesRoom) return range();
    const left = fullScroll() - now;
    return Math.max(0, options.endsInPlace && givesRoom ? left / 2 : left);
  };
  /**
   * How far a collapsing element goes with the content at `now`: as far as it is scrolled, or,
   * giving its room, no further than half the content's full scroll, the room taking the rest.
   */
  const collapsed = (now: number) =>
    options.givesRoom?.() ? Math.min(now, fullScroll() / 2) : now;

  const write = (next: number) => {
    const clamped = clamp(next, 0, range());
    if (clamped === offset) return;
    offset = clamped;
    options.apply(offset);
  };

  const spring = createSpring({ value: 0, onUpdate: (value) => write(value) });

  /** Brings a hiding element part way to the nearer end, or the content, for a collapsing one. */
  const settle = () => {
    if (options.settles === false) return;
    if (options.mode() === 'collapse') {
      // As far as it can collapse, which giving its room may keep short of the range
      const full = Math.min(range(), collapsed(Infinity));
      if (offset <= 0 || offset >= full) return;
      const goal = offset < full / 2 ? 0 : full;
      if (goal > extent()) return;
      const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
      (source.scroller ?? view).scrollBy({ top: (goal - offset) / scale(), behavior });
      return;
    }
    const full = range();
    if (offset <= 0 || offset >= full) return;
    // Where it can't go all the way, near the end of the content, it comes back.
    const goal = offset < full / 2 || allowed(position()) < full ? 0 : full;
    const params = readSpringParams(element, token());
    if (!params || prefersReducedMotion()) {
      write(goal);
      return;
    }
    spring.jump(offset);
    spring.to(goal, params);
  };

  const onScroll = (switched: boolean) => {
    const now = position();
    // The last position was the other scroller's.
    const delta = switched ? 0 : now - last;
    last = now;
    spring.stop();
    if (options.mode() === 'collapse') write(collapsed(now));
    else if (focused || now <= 0) write(0);
    else write(Math.min(offset + delta, allowed(now)));
    scrollEnd.soon();
  };
  // The keyboard's focus in a hiding element brings it back, and so does a key pressed in it: a
  // click's focus doesn't.
  const reveal = () => {
    focused = true;
    if (options.mode() !== 'hide' || offset === 0) return;
    const params = readSpringParams(element, token());
    if (!params || prefersReducedMotion()) {
      write(0);
      return;
    }
    spring.jump(offset);
    spring.to(0, params);
  };
  const onFocusIn = (event: FocusEvent) => {
    if ((event.target as Element).matches(':focus-visible')) reveal();
  };
  const onKeydown = () => reveal();
  const onFocusOut = (event: FocusEvent) => {
    if (!element.contains(event.relatedTarget as Node | null)) focused = false;
  };

  /**
   * Where a hiding element is without a scroll to follow: in place while the keyboard's focus is
   * in it or at the top of the content, and otherwise no further than it may go now.
   */
  const held = () => {
    const now = position();
    return focused || now <= 0 ? 0 : Math.min(offset, allowed(now));
  };

  // A change in the element's size changes the range.
  const resizes = new ResizeObserver(() => {
    if (!source.scroller) return;
    write(options.mode() === 'collapse' ? collapsed(position()) : held());
  });

  const update = () => {
    const previous = mode;
    mode = options.mode();
    // A settling spring of another mode would go on writing its offsets.
    if (mode !== previous) spring.stop();
    if (mode === 'none') source.stop();
    else if (source.follow(options.target())) last = position();
    if (mode === 'none') {
      scrollEnd.cancel();
      spring.stop();
    }
    const now = mode === 'none' ? 0 : mode === 'collapse' ? collapsed(position()) : held();
    offset = clamp(now, 0, range());
    options.apply(offset);
  };

  element.addEventListener('focusin', onFocusIn);
  element.addEventListener('focusout', onFocusOut);
  element.addEventListener('keydown', onKeydown);
  resizes.observe(element);
  update();

  return {
    get offset() {
      return offset;
    },
    update,
    detach() {
      source.stop();
      scrollEnd.cancel();
      spring.stop();
      resizes.disconnect();
      element.removeEventListener('focusin', onFocusIn);
      element.removeEventListener('focusout', onFocusOut);
      element.removeEventListener('keydown', onKeydown);
      offset = 0;
      options.apply(0);
    },
  };
}
