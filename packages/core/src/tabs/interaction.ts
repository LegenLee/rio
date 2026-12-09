// The tabs' behavior in the DOM: the keys, the active indicator moving to the selected tab, and a
// scrollable row bringing it into view.
//
// - The arrow keys along the row move the focus between the tabs, wrapping around at the ends, and
//   Home and End go to the first and the last, the way the line goes right to left too
//   (`primitives/destination-keys`). They only move the focus: Space or Enter selects, as the
//   spec's keyboard has it ("Don't use Space/Enter for navigating tabs").
// - Each tab draws its own indicator where it sits, so a page draws the selected one right before
//   any script runs, and keeps it in place as the row changes size. As the selection moves, the
//   newly selected tab's indicator comes from where the indicator was, its two ends on two springs:
//   the end leading the way on the theme's default spatial spring, the other on its slow spatial
//   one, so it stretches on the way and gathers as it lands. Turned
//   back part way, it goes on from where it is. Under reduced motion, or without the theme's
//   springs, it moves at once.
// - While a swipe moves the panels (`attachTabPanels`), the indicator follows them, on the tab that
//   shows as selected (`follow`, which takes what `onPositionChange` reports): part way from one
//   tab to the next as the panels are from one panel to the next, its leading end on a sine and its
//   trailing end on one less a cosine, as MDC Android's elastic indicator follows its pager, so it
//   stretches on the way. Let go, it goes on from there to the selected tab, as above.
// - A scrollable row brings the selected tab to its middle as far as it can scroll, smoothly unless
//   motion is reduced, and at once as it first shows: as it is attached, or later as it gets its
//   size, for a row hidden at first, as in a closed dialog.
//
// The panels' box (`attachTabPanels`) lays the panels side by side on a snap scroller
// (`primitives/snap-scroll`), which the browser scrolls with a finger, a pen, or a trackpad:
// - The selected panel comes into view: at once as it is attached, or as the box changes size, and
//   smoothly, unless motion is reduced, as the selection changes. One three or more panels away
//   comes from the one beside it, as Compose's `animateScrollToPage` does.
// - As a swipe moves them, the panel most in view is reported (`onInViewChange`), for its tab to
//   show as selected, and where they are every frame (`onPositionChange`), as the two panels they
//   are between and how far, for the indicator. Once they rest on another panel, it is selected
//   (`onSelect`).
// - The arrow keys along the row don't move them, as the browser would with the focus in a panel:
//   the tabs do. An element inside that scrolls sideways, or takes the keys, keeps them.
// - The box is as tall as the selected panel, which it measures as it changes size
//   (`onHeightChange`); a taller panel beside it is cut short while a swipe shows it.

import { handleDestinationKeys } from '../primitives/destination-keys/destination-keys';
import { isRtl } from '../primitives/direction/direction';
import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import { attachSnapScroll } from '../primitives/snap-scroll/snap-scroll';
import { createSpring, readSpringParams } from '../primitives/spring/spring';
import { zoomOf } from '../primitives/zoom/zoom';
import { hasModifier } from '../utils/keyboard';
import { clamp } from '../utils/number';
import { TAB_CLASS, type TabValue } from './tabs';

export interface TabsDomOptions {
  /** Whether the row scrolls (`createTabs`'s `scrollable`) */
  scrollable: () => boolean;
  /** The tabs' values, in the order they appear (`createTabs`'s `values`) */
  values: () => readonly TabValue[];
}

/** Where a swipe has the panels: `fraction` of the way from one value's panel to another's */
export interface TabsBetween {
  from: TabValue;
  to: TabValue;
  fraction: number;
}

export interface TabsDomHandle {
  /** Follows the selected tab after each render: moves the indicator, and scrolls to it. */
  sync(): void;
  /**
   * Draws the indicator where a swipe has the panels, every frame, or with none, lets go: then it
   * goes on to the selected tab, once that has rendered.
   */
  follow(between: TabsBetween | undefined): void;
  detach(): void;
}

/** The tabs the keys move between: a disabled one can't take the focus. */
const TAB = '[role="tab"]:not(:disabled)';

/** An indicator's ends, from the tab list's start, in px */
interface Span {
  left: number;
  right: number;
}

/**
 * `root` is the tabs' row, which scrolls, and `list` the `tablist` in it, as `createTabs` and
 * `createTab` render them. It finds the tabs by their role and their indicators by their class, and
 * draws a moving indicator with inline `width` and `translate`. Call `sync()` after each render,
 * and `follow()` with what `attachTabPanels` reports (`onPositionChange`).
 */
export function attachTabs(
  root: HTMLElement,
  list: HTMLElement,
  options: TabsDomOptions,
): TabsDomHandle {
  /** The tab the indicator is at, or heads for */
  let current: HTMLElement | null = null;
  /** The indicator that moves, until it lands */
  let moving: HTMLElement | undefined;
  /** Where the moving indicator lands */
  let goal: Span | undefined;

  const indicatorOf = (tab: Element) => tab.querySelector<HTMLElement>(`.${TAB_CLASS.indicator}`);
  /** Where an indicator sits, from its tab's place, in its own px, as it is drawn */
  const spanOf = (indicator: HTMLElement): Span => {
    const box = indicator.getBoundingClientRect();
    const start = list.getBoundingClientRect().left;
    // The boxes are in the page's px.
    const zoom = zoomOf(indicator);
    return { left: (box.left - start) / zoom, right: (box.right - start) / zoom };
  };

  /** Where an indicator sits on its own, without what a motion draws on it */
  const restingSpanOf = (indicator: HTMLElement): Span => {
    const { width, translate } = indicator.style;
    indicator.style.removeProperty('width');
    indicator.style.removeProperty('translate');
    const span = spanOf(indicator);
    indicator.style.width = width;
    indicator.style.translate = translate;
    return span;
  };
  /** Draws an indicator at `span`, away from where it sits on its own, `rest` */
  const paint = (indicator: HTMLElement, span: Span, rest: Span) => {
    // The indicator is centered where it sits: it keeps its middle, and moves from there.
    indicator.style.width = `${span.right - span.left}px`;
    indicator.style.translate = `${(span.left + span.right) / 2 - (rest.left + rest.right) / 2}px 0`;
  };
  const clear = (indicator: HTMLElement | undefined) => {
    indicator?.style.removeProperty('width');
    indicator?.style.removeProperty('translate');
  };

  const draw = () => {
    if (!moving || !goal) return;
    paint(moving, { left: ends.left.value, right: ends.right.value }, goal);
  };
  const land = () => {
    if (ends.left.moving || ends.right.moving) return;
    clear(moving);
    moving = undefined;
    goal = undefined;
  };
  const ends = {
    left: createSpring({ value: 0, onUpdate: draw, onRest: land }),
    right: createSpring({ value: 0, onUpdate: draw, onRest: land }),
  };

  /** Where the indicator is now: part way, or at the tab it sits under */
  const now = (from: HTMLElement): Span | undefined => {
    if (moving) return { left: ends.left.value, right: ends.right.value };
    const indicator = indicatorOf(from);
    return indicator?.isConnected ? spanOf(indicator) : undefined;
  };

  /** The one moving stops where it is. */
  const stop = () => {
    if (!moving) return;
    ends.left.stop();
    ends.right.stop();
    clear(moving);
    moving = undefined;
  };

  /** Slides the indicator to a tab, from where it is now */
  const move = (from: HTMLElement, to: HTMLElement) => slide(now(from), to);
  /** Slides the indicator to a tab from `start`, the new one taking over from there */
  const slide = (start: Span | undefined, to: HTMLElement) => {
    const indicator = indicatorOf(to);
    stop();
    if (!start || !indicator) return;
    const lead = readSpringParams(list, 'default-spatial');
    const trail = readSpringParams(list, 'slow-spatial');
    if (!lead || !trail || prefersReducedMotion()) return;
    const end = spanOf(indicator);
    // The end on the way leads.
    const forward = end.left + end.right > start.left + start.right;
    ends.left.jump(start.left);
    ends.right.jump(start.right);
    moving = indicator;
    goal = end;
    draw();
    ends.left.to(end.left, forward ? trail : lead);
    ends.right.to(end.right, forward ? lead : trail);
  };

  /** Brings a tab to the middle of a scrollable row, as far as the row scrolls. */
  const reveal = (tab: HTMLElement, smooth: boolean) => {
    if (!options.scrollable()) return;
    const row = root.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    // The boxes are in the page's px, and the scroll in the row's.
    const by = (box.left - row.left - (row.width - box.width) / 2) / zoomOf(root);
    const left = root.scrollLeft + by;
    const behavior = smooth && !prefersReducedMotion() ? 'smooth' : 'instant';
    root.scrollTo({ left, behavior });
  };

  const onKeydown = (event: KeyboardEvent) =>
    handleDestinationKeys(event, { action: TAB, group: () => list, axis: 'horizontal' });
  list.addEventListener('keydown', onKeydown);

  // A row without a size can't scroll: it brings the selected tab in once it has one.
  let shown = root.clientWidth > 0;
  const resizes = new ResizeObserver(() => {
    const now = root.clientWidth > 0;
    if (now && !shown && current) reveal(current, false);
    shown = now;
  });
  resizes.observe(root);

  const selectedTab = () => list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
  /** The tab with a value: the one in its place */
  const tabOf = (value: TabValue) =>
    list.querySelectorAll<HTMLElement>('[role="tab"]')[options.values().indexOf(value)];

  /** Where a swipe has the indicator, drawn on the tab that shows as selected, until it lets go */
  let followed: { drawn: HTMLElement; span: Span } | undefined;
  /** The frame the indicator goes on to the selected tab, once a swipe let go */
  let release: number | undefined;

  const follow = (between: TabsBetween | undefined) => {
    if (release !== undefined) cancelAnimationFrame(release);
    release = undefined;
    if (!between) {
      if (!followed) return;
      // Let go: once the selection the panels rest at has rendered, it goes on from there.
      release = requestAnimationFrame(() => {
        release = undefined;
        const start = followed?.span;
        clear(followed?.drawn);
        followed = undefined;
        const selected = selectedTab();
        current = selected;
        if (!selected) return;
        slide(start, selected);
        reveal(selected, true);
      });
      return;
    }
    const fromTab = tabOf(between.from);
    const toTab = tabOf(between.to);
    const from = fromTab && indicatorOf(fromTab);
    const to = toTab && indicatorOf(toTab);
    const shown = list.querySelector('[role="tab"][data-selected]');
    const drawn = shown && indicatorOf(shown);
    if (!from || !to || !drawn) return;
    stop();
    const a = restingSpanOf(from);
    const b = restingSpanOf(to);
    const f = clamp(between.fraction, 0, 1);
    // The end on the way leads: it goes on a sine, and the other on one less a cosine.
    const lead = Math.sin((f * Math.PI) / 2);
    const trail = 1 - Math.cos((f * Math.PI) / 2);
    const forward = b.left + b.right > a.left + a.right;
    const span = {
      left: a.left + (b.left - a.left) * (forward ? trail : lead),
      right: a.right + (b.right - a.right) * (forward ? lead : trail),
    };
    if (followed && followed.drawn !== drawn) clear(followed.drawn);
    paint(drawn, span, restingSpanOf(drawn));
    followed = { drawn, span };
  };

  const sync = () => {
    // A swipe has the indicator until it lets go.
    if (followed || release !== undefined) return;
    const selected = selectedTab();
    if (selected === current) return;
    const previous = current;
    current = selected;
    if (!selected) return;
    if (previous) move(previous, selected);
    reveal(selected, previous !== null);
  };
  sync();

  return {
    sync,
    follow,
    detach() {
      list.removeEventListener('keydown', onKeydown);
      resizes.disconnect();
      stop();
      if (release !== undefined) cancelAnimationFrame(release);
      release = undefined;
      clear(followed?.drawn);
      followed = undefined;
    },
  };
}

export interface TabPanelsDomOptions {
  /** The panels' values, in the order they appear */
  values: () => readonly TabValue[];
  /** The selected value, as the adapter has it, or none */
  selected: () => TabValue | undefined;
  /** A swipe brought the panels to rest at another one: select its value. */
  onSelect: (value: TabValue) => void;
  /** As a swipe moves the panels, the value of the one most in view; none once they rest */
  onInViewChange: (value: TabValue | undefined) => void;
  /**
   * Every frame a swipe moves the panels, where they are, for the tabs' `follow`; none once they
   * rest
   */
  onPositionChange: (between: TabsBetween | undefined) => void;
  /** The selected panel's height, in px, as it changes; none once detached */
  onHeightChange: (height: number | undefined) => void;
}

export interface TabPanelsDomHandle {
  /** Brings the selected panel into view, and measures it. Call it after each render. */
  sync(): void;
  detach(): void;
}

/** A panel this many or more away comes from the one beside it. */
const FAR = 3;

/** Whether an element scrolls sideways, so the arrow keys move it */
const scrollsSideways = (element: Element) =>
  element.scrollWidth > element.clientWidth &&
  /auto|scroll/.test(getComputedStyle(element).overflowX);

/**
 * `root` is the panels' box, as `createTabPanels` renders it, with the panels as its children in
 * the order of `values`. It scrolls the box, and reports the selected panel's height
 * (`onHeightChange`) for the box's style. Call `sync()` after each render.
 */
export function attachTabPanels(
  root: HTMLElement,
  options: TabPanelsDomOptions,
): TabPanelsDomHandle {
  /** The panel last brought into view for the selection */
  let placed = -1;
  /** Whether the person moved the panels since they last rested */
  let swiped = false;
  /** The selected panel's height, as reported */
  let height: number | undefined;
  /** The selected panel's place among the panels, or -1 */
  const selected = () => {
    const value = options.selected();
    return value === undefined ? -1 : options.values().indexOf(value);
  };
  const valueAt = (index: number): TabValue | undefined => options.values()[index];

  const snap = attachSnapScroll(root, {
    axis: 'x',
    onIndexChange(index, byPerson) {
      if (byPerson) options.onInViewChange(valueAt(index));
    },
    onSettle() {
      if (!swiped) return;
      swiped = false;
      const index = snap.index ?? placed;
      placed = index;
      const value = valueAt(index);
      if (index !== selected() && value !== undefined) options.onSelect(value);
      options.onInViewChange(undefined);
      options.onPositionChange(undefined);
    },
    onResize: () => place(true),
  });

  /** Where the panels are, in panels from the first */
  const position = () => {
    const length = snap.itemLength();
    return length ? (root.scrollLeft * (isRtl(root) ? -1 : 1)) / length : 0;
  };
  const onScroll = () => {
    if (snap.driver !== 'person') return;
    swiped = true;
    const last = snap.count() - 1;
    if (last < 0) return;
    const at = clamp(position(), 0, last);
    const from = valueAt(Math.floor(at));
    const to = valueAt(Math.min(Math.floor(at) + 1, last));
    options.onPositionChange(
      from !== undefined && to !== undefined
        ? { from, to, fraction: at - Math.floor(at) }
        : undefined,
    );
  };
  // A trackpad's sideways scroll comes as wheel events: the person's.
  const onWheel = (event: WheelEvent) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) snap.personScrolls();
  };
  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const target = event.target as Element;
    if (target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])'))
      return;
    for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
      if (scrollsSideways(el)) return;
    }
    // The browser would scroll the panels: the tabs move between them.
    event.preventDefault();
  };
  root.addEventListener('scroll', onScroll, { passive: true });
  root.addEventListener('wheel', onWheel, { passive: true });
  root.addEventListener('keydown', onKeydown);

  const measure = () => {
    const panel = root.children[selected()] as HTMLElement | undefined;
    const next = panel ? panel.offsetHeight : undefined;
    if (next === height) return;
    height = next;
    options.onHeightChange(next);
  };
  const sizes = new ResizeObserver(measure);
  const observed = new Set<Element>();
  const observe = () => {
    for (const panel of root.children) {
      if (observed.has(panel)) continue;
      observed.add(panel);
      sizes.observe(panel);
    }
    for (const panel of observed) {
      if (panel.parentElement === root) continue;
      observed.delete(panel);
      sizes.unobserve(panel);
    }
  };

  /** Brings the selected panel into view: at once, or as it changed, smoothly */
  const place = (atOnce = false) => {
    const index = selected();
    if (index < 0 || !snap.itemLength()) return;
    // A finger on the panels leads.
    if (snap.moving && snap.driver === 'person') return;
    if (index === placed && !atOnce) return;
    const from = snap.index ?? placed;
    const smooth = !atOnce && placed >= 0 && !prefersReducedMotion();
    placed = index;
    if (smooth && Math.abs(index - from) >= FAR)
      snap.scrollTo(index - Math.sign(index - from), false);
    snap.scrollTo(index, smooth);
  };

  const sync = () => {
    observe();
    measure();
    place();
  };
  sync();

  return {
    sync,
    detach() {
      snap.detach();
      sizes.disconnect();
      root.removeEventListener('scroll', onScroll);
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('keydown', onKeydown);
      if (swiped) {
        options.onInViewChange(undefined);
        options.onPositionChange(undefined);
      }
      if (height !== undefined) options.onHeightChange(undefined);
    },
  };
}
