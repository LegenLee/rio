// Follows a scroller whose items snap one at a time, for the scroll field's column of values and
// the date picker's months: which item is nearest the snap position as the scroll moves, who moves
// it, and when it comes to rest. The scroller scrolls itself, with the platform's momentum and
// snapping (`scroll-snap-type` in the component's stylesheet), from a touch, a pen, a trackpad, or
// a wheel; Rio scrolls it to an item, smoothly or at once.
//
// - The items are as long as each other along the axis, the first at the scroll's start: the
//   nearest item is the scroll's position in item lengths, rounded. Right to left, a horizontal
//   scroller's first item is at its right.
// - The nearest item is reported as it changes (`onIndexChange`), with whether the person moved
//   the scroll there, and whether a scroll at once put it there.
// - The person moves the scroll with a finger or a pen; a mouse presses and clicks. The component
//   says when a wheel's scroll is the person's (`personScrolls`).
// - While Rio scrolls smoothly, it keeps the item it heads for (`heading`), so the component can
//   step on from there.
// - The scroll comes to rest at `scrollend`, or 150ms after the last scroll where the browser has
//   no such event, once no finger is on the scroller (`onSettle`). A smooth scroll of Rio's that
//   a newer one cut short, or that moved by whole items on its way, isn't at rest short of where
//   it heads.

import { isRtl } from '../direction/direction';

export interface SnapScrollOptions {
  /** The way the items run: down a column (`'y'`) or along a row (`'x'`) */
  axis: 'x' | 'y';
  /**
   * The item nearest the snap position changed: `byPerson` when the person moved the scroll
   * there, `atOnce` when a scroll at once put it there
   */
  onIndexChange?: (index: number, byPerson: boolean, atOnce: boolean) => void;
  /** The scroll came to rest, at the item last reported */
  onSettle?: () => void;
  /** The scroller changed size: the items' places moved. */
  onResize?: () => void;
}

export interface SnapScrollHandle {
  /** The item last reported nearest the snap position */
  readonly index: number | undefined;
  /** Who moves the scroll now: the person, Rio, or nobody */
  readonly driver: 'person' | 'rio' | undefined;
  /** The item Rio heads for, while it scrolls smoothly */
  readonly heading: number | undefined;
  /** Whether the scroll moves, until it comes to rest */
  readonly moving: boolean;
  /** An item's length along the axis, or 0 before the items have their size */
  itemLength(): number;
  /** How many items there are */
  count(): number;
  /** Scrolls to an item, smoothly or at once; already there, a smooth scroll on its way stops. */
  scrollTo(index: number, smooth: boolean): void;
  /** Moves the scroll by whole items at once, as a looping field does between its copies. */
  jump(items: number): void;
  /** The scroll that follows is the person's, as a trackpad's through a wheel event. */
  personScrolls(): void;
  detach(): void;
}

/** Without `scrollend`, a scroll counts as stopped after this long without moving. */
const SETTLE_MS = 150;

export function attachSnapScroll(
  scroller: HTMLElement,
  options: SnapScrollOptions,
): SnapScrollHandle {
  const hasScrollEnd = 'onscrollend' in scroller.ownerDocument.defaultView!;
  const vertical = options.axis === 'y';
  let index: number | undefined;
  let driver: 'person' | 'rio' | undefined;
  let heading: number | undefined;
  let moving = false;
  let touching = false;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  const itemLength = () => {
    const box = scroller.firstElementChild?.getBoundingClientRect();
    return (vertical ? box?.height : box?.width) ?? 0;
  };
  const count = () => scroller.childElementCount;
  /** Right to left, a row scrolls toward negative positions. */
  const sign = () => (!vertical && isRtl(scroller) ? -1 : 1);
  /** How far the scroll is from its start */
  const position = () => (vertical ? scroller.scrollTop : scroller.scrollLeft * sign());
  const place = (to: number, behavior: ScrollBehavior) =>
    scroller.scrollTo(vertical ? { top: to, behavior } : { left: to * sign(), behavior });

  const report = (next: number, byPerson: boolean, atOnce = false) => {
    if (next === index) return;
    index = next;
    options.onIndexChange?.(next, byPerson, atOnce);
  };

  const scrollTo = (target: number, smooth: boolean) => {
    const to = target * itemLength();
    if (Math.abs(position() - to) < 0.5) {
      // Already there: a smooth scroll on the way elsewhere stops.
      if (driver === 'rio') {
        driver = undefined;
        heading = undefined;
        place(to, 'auto');
      }
      report(target, false, true);
      return;
    }
    if (smooth) {
      driver = 'rio';
      heading = target;
      place(to, 'smooth');
      return;
    }
    // At once, in place of a smooth scroll on its way
    driver = undefined;
    heading = undefined;
    report(target, false, true);
    place(to, 'auto');
  };

  const settle = () => {
    clearTimeout(settleTimer);
    if (touching) return;
    if (
      driver === 'rio' &&
      heading !== undefined &&
      Math.abs(position() / itemLength() - heading) > 0.5
    ) {
      return;
    }
    moving = false;
    driver = undefined;
    heading = undefined;
    options.onSettle?.();
  };
  const settleSoon = () => {
    if (hasScrollEnd) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, SETTLE_MS);
  };

  const onScroll = () => {
    const length = itemLength();
    if (!length) return;
    moving = true;
    report(
      Math.min(count() - 1, Math.max(0, Math.round(position() / length))),
      driver === 'person',
    );
    settleSoon();
  };
  const onPointerDown = (event: PointerEvent) => {
    // A mouse presses and clicks; a pen or a finger may scroll.
    if (event.pointerType !== 'mouse') driver = 'person';
  };
  const onTouchStart = () => {
    touching = true;
  };
  const onTouchEnd = () => {
    touching = false;
    settleSoon();
  };

  const resizes =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => options.onResize?.());
  resizes?.observe(scroller);

  const listeners: [string, EventListener, AddEventListenerOptions?][] = [
    ['scroll', onScroll, { passive: true }],
    ['scrollend', settle],
    ['pointerdown', onPointerDown as EventListener],
    ['touchstart', onTouchStart, { passive: true }],
    ['touchend', onTouchEnd],
    ['touchcancel', onTouchEnd],
  ];
  for (const [type, listener, init] of listeners) scroller.addEventListener(type, listener, init);

  return {
    get index() {
      return index;
    },
    get driver() {
      return driver;
    },
    get heading() {
      return heading;
    },
    get moving() {
      return moving;
    },
    itemLength,
    count,
    scrollTo,
    jump(items) {
      const length = itemLength();
      place(position() + items * length, 'auto');
      report(Math.round(position() / length), false, true);
    },
    personScrolls() {
      driver = 'person';
    },
    detach() {
      clearTimeout(settleTimer);
      resizes?.disconnect();
      for (const [type, listener, init] of listeners) {
        scroller.removeEventListener(type, listener, init);
      }
    },
  };
}
