// Moving an item of a row or a column to another place among the others, by a drag or by the
// keyboard, for lists. The adapter keeps the order: the reorder reports a move (`onReorder`), and
// the app moves the item in its data, so its next render puts it there.
//
// - A drag picks an item up: at once on its handle (`data-reorder-handle`), with any pointer;
//   elsewhere on it, after a finger or a pen holds still for 400ms, as Android's long press, so a
//   scroll or a swipe that sets off at once stays one; or after a mouse moves 8px.
// - Picked up, it follows the pointer along the row, over the others (`data-reorder-dragged`),
//   which make room for it: each slides out of its way once its middle passes theirs, on a
//   critically damped spring of stiffness 400, Compose's `animateItem` default, which the spec's
//   video of a list measures. The page doesn't scroll under the finger then. Past the edge of what
//   scrolls the items, the reorder scrolls it, faster the further the item reaches past it and the
//   longer it stays there, up to 20px a frame after two seconds, as Android's `ItemTouchHelper`.
// - Let go, it glides into the place made for it, on the same spring, and the move is reported
//   once it is there. Escape, or the browser taking the pointer, puts everything back.
// - Alt with an arrow along the row moves the item with the focus one place, at once, and
//   assistive technology hears its new place (`announcement`), from a live region the reorder
//   keeps in the document's body. Once the adapter has rendered the new order (`sync`), the items
//   slide there from where they were, and the focus stays on the moved item. Along a row, Alt with
//   Left and Right is the browser's back and forward on Windows and Linux too: look at the keys
//   again before a row, as chips', takes this.
//
// What the drag changes every frame, the items' `transform`, it writes on them directly, and takes
// off once the order it reported has rendered. The root has `data-reordering` while a drag goes on.

import { isRtl } from '../direction/direction';
import { prefersReducedMotion } from '../reduced-motion/reduced-motion';
import { createSpring, type Spring, type SpringParams } from '../spring/spring';

export interface ReorderOptions {
  /** The way the items run: down a column (`'y'`) or along a row (`'x'`) */
  axis: 'x' | 'y';
  /** The items, in their order */
  items: () => HTMLElement[];
  /** Whether an item can be moved, as one that isn't disabled. Others still make room. */
  movable?: (item: HTMLElement) => boolean;
  /** Whether it takes no moves now */
  disabled?: () => boolean;
  /** The item at `from` moved to `to`, the others making room: the app moves it in its data. */
  onReorder: (from: number, to: number) => void;
  /** What assistive technology hears after a move by the keys: the item's place from 1, of all */
  announcement?: (position: number, count: number) => string;
}

export interface ReorderHandle {
  /** Call it after each render: the items take their new places. */
  sync(): void;
  detach(): void;
}

/** How long a finger or a pen holds still to pick an item up, as Android's long press */
const LONG_PRESS_MS = 400;
/** How far a pointer moves before it is no longer holding still, or before a mouse picks up */
const SLOP = 8;
/** Compose's `animateItem` placement spring: critically damped, `StiffnessMediumLow` */
const SPRING: SpringParams = { dampingRatio: 1, stiffness: 400 };
/** The fastest the reorder scrolls, per frame, and how long it takes to get there */
const MAX_SCROLL = 20;
const SCROLL_RAMP_MS = 2000;
/** How long to wait for the click that follows a drag before giving up on swallowing it */
const CLICK_WINDOW_MS = 400;

/** An item's place along the row, in px from the root's start, before anything moved */
interface Place {
  start: number;
  end: number;
}

const isEditable = (element: Element) =>
  !!element.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');

export function attachReorder(root: HTMLElement, options: ReorderOptions): ReorderHandle {
  const document = root.ownerDocument;
  const view = document.defaultView ?? window;
  const vertical = options.axis === 'y';
  /** Right to left, a row runs from the right: places count from there. */
  const sign = () => (!vertical && isRtl(root) ? -1 : 1);
  const along = (x: number, y: number) => (vertical ? y : x * sign());
  const placeOf = (rect: DOMRect, from: number): Place =>
    vertical
      ? { start: rect.top - from, end: rect.bottom - from }
      : sign() > 0
        ? { start: rect.left - from, end: rect.right - from }
        : { start: from - rect.right, end: from - rect.left };
  /** Where the root starts along the row, in the viewport */
  const rootStart = () => {
    const rect = root.getBoundingClientRect();
    return vertical ? rect.top : sign() > 0 ? rect.left : rect.right;
  };
  const toPhysical = (offset: number) =>
    vertical ? `translateY(${offset}px)` : `translateX(${offset * sign()}px)`;

  // Each item's offset from its place, on a spring, written as its `transform`
  const springs = new Map<HTMLElement, Spring>();
  const offsets = new Map<HTMLElement, number>();
  const write = (item: HTMLElement, offset: number) => {
    offsets.set(item, offset);
    if (offset === 0) item.style.removeProperty('transform');
    else item.style.transform = toPhysical(offset);
  };
  const springOf = (item: HTMLElement) => {
    let spring = springs.get(item);
    if (!spring) {
      spring = createSpring({ value: 0, onUpdate: (value) => write(item, value) });
      springs.set(item, spring);
    }
    return spring;
  };
  /** Moves an item toward an offset: on the spring, or at once under reduced motion */
  const slide = (item: HTMLElement, to: number) => {
    const spring = springOf(item);
    if (spring.target === to && (spring.moving || offsets.get(item) === to)) return;
    if (prefersReducedMotion()) spring.jump(to);
    else spring.to(to, SPRING);
  };
  /** Puts every item back in its place at once */
  const clear = () => {
    for (const [item, spring] of springs) {
      spring.stop();
      write(item, 0);
    }
    springs.clear();
    offsets.clear();
  };

  // The live region assistive technology hears a move from
  let region: HTMLElement | undefined;
  const announce = (text: string) => {
    if (!region) {
      region = document.createElement('div');
      region.setAttribute('aria-live', 'polite');
      region.style.cssText =
        'position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;';
      document.body.append(region);
    }
    region.textContent = text;
  };

  // A drag

  interface Drag {
    pointerId: number;
    item: HTMLElement;
    /** Before it picks up: where the press started, in the viewport */
    pressX: number;
    pressY: number;
    picked: boolean;
    timer?: ReturnType<typeof setTimeout>;
    /** Once picked up: the items, their places, and where the dragged one is */
    items?: HTMLElement[];
    places?: Place[];
    from?: number;
    to?: number;
    /** Where on the item the pointer holds it, from its start */
    grab?: number;
    /** The pointer's last place along the row, in the viewport, and since when it scrolls */
    pointer?: number;
    scrollingSince?: number;
    frame?: number;
  }
  let drag: Drag | undefined;
  /** The item picked up, until it has glided into its place */
  let lifted: HTMLElement | undefined;

  /** The press is over: the pointer is no longer followed. */
  const end = () => {
    if (!drag) return;
    clearTimeout(drag.timer);
    if (drag.frame !== undefined) view.cancelAnimationFrame(drag.frame);
    document.removeEventListener('keydown', onEscape, true);
    drag = undefined;
  };
  /** Escape puts a drag back, wherever the focus is. */
  const onEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !drag?.picked) return;
    event.preventDefault();
    event.stopPropagation();
    drop(true);
  };
  /** The item is in its place: everything rests. */
  const rest = () => {
    if (lifted) delete lifted.dataset.reorderDragged;
    lifted = undefined;
    delete root.dataset.reordering;
  };

  /** A move reported by a drop, waiting for its render before the items' offsets come off */
  let landing: { frame: number } | undefined;
  const landed = () => {
    if (!landing) return;
    view.cancelAnimationFrame(landing.frame);
    landing = undefined;
    clear();
  };

  const swallowNextClick = () => {
    const stop = () => {
      clearTimeout(timer);
      root.removeEventListener('click', swallow, { capture: true });
      root.removeEventListener('pointerdown', stop, { capture: true });
    };
    const swallow = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      stop();
    };
    root.addEventListener('click', swallow, { capture: true });
    root.addEventListener('pointerdown', stop, { capture: true });
    const timer = setTimeout(stop, CLICK_WINDOW_MS);
  };

  const pickUp = () => {
    if (!drag) return;
    const items = options.items();
    const from = items.indexOf(drag.item);
    if (from < 0) {
      end();
      return;
    }
    clearTimeout(drag.timer);
    const start = rootStart();
    const places = items.map((item) => placeOf(item.getBoundingClientRect(), start));
    const pointer = along(drag.pressX, drag.pressY);
    Object.assign(drag, {
      picked: true,
      items,
      places,
      from,
      to: from,
      grab: pointer - start - places[from]!.start,
      pointer,
    });
    try {
      root.setPointerCapture(drag.pointerId);
    } catch {
      // A synthetic pointer, or one already up: the drag works without capture.
    }
    document.getSelection()?.removeAllRanges();
    lifted = drag.item;
    drag.item.dataset.reorderDragged = '';
    document.addEventListener('keydown', onEscape, true);
    root.dataset.reordering = '';
    follow();
    drag.frame = view.requestAnimationFrame(tick);
  };

  /** The gap after the dragged item, or before it if it is last */
  const gapOf = (places: Place[], from: number) =>
    from + 1 < places.length
      ? places[from + 1]!.start - places[from]!.end
      : from > 0
        ? places[from]!.start - places[from - 1]!.end
        : 0;

  /** Where the dragged item goes, and the others make room, from where the pointer is */
  const follow = () => {
    if (!drag?.picked) return;
    const { items, places, from, grab, pointer } = drag as Required<Drag>;
    const own = places[from]!;
    const size = own.end - own.start;
    const first = places[0]!.start;
    const last = places.at(-1)!.end - size;
    const at = Math.min(Math.max(pointer - rootStart() - grab, first), last);
    springOf(drag.item).stop();
    write(drag.item, at - own.start);
    // It takes the place of each item its middle passes.
    const middle = at + size / 2;
    let to = from;
    while (to + 1 < places.length && middle > (places[to + 1]!.start + places[to + 1]!.end) / 2)
      to++;
    while (to > 0 && middle < (places[to - 1]!.start + places[to - 1]!.end) / 2) to--;
    drag.to = to;
    const step = size + gapOf(places, from);
    items.forEach((item, i) => {
      if (i === from) return;
      const shift = i > from && i <= to ? -step : i < from && i >= to ? step : 0;
      slide(item, shift);
    });
  };

  /** The element that scrolls the items along the row, or the page */
  const scrollerOf = (): HTMLElement => {
    for (let el = root.parentElement; el; el = el.parentElement) {
      const style = getComputedStyle(el);
      const overflow = vertical ? style.overflowY : style.overflowX;
      const scrolls = vertical
        ? el.scrollHeight > el.clientHeight
        : el.scrollWidth > el.clientWidth;
      if (scrolls && /auto|scroll/.test(overflow)) return el;
    }
    return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
  };

  /** Each frame of a drag: scrolls past an edge, as `ItemTouchHelper` does, and follows. */
  const tick = (now: number) => {
    if (!drag?.picked) return;
    drag.frame = view.requestAnimationFrame(tick);
    const { places, from } = drag as Required<Drag>;
    const scroller = scrollerOf();
    const page = scroller === document.scrollingElement || scroller === document.documentElement;
    const box = page
      ? { top: 0, left: 0, bottom: view.innerHeight, right: view.innerWidth }
      : scroller.getBoundingClientRect();
    const item = drag.item.getBoundingClientRect();
    const size = places[from]!.end - places[from]!.start;
    let past = 0;
    if (vertical) {
      if (item.top < box.top) past = item.top - box.top;
      else if (item.bottom > box.bottom) past = item.bottom - box.bottom;
    } else if (item.left < box.left) past = (item.left - box.left) * sign();
    else if (item.right > box.right) past = (item.right - box.right) * sign();
    if (!past) {
      drag.scrollingSince = undefined;
      return;
    }
    drag.scrollingSince ??= now;
    const out = Math.min(1, Math.abs(past) / size);
    const cap = MAX_SCROLL * ((out - 1) ** 5 + 1);
    const ramp = Math.min(1, (now - drag.scrollingSince) / SCROLL_RAMP_MS) ** 5;
    const by = Math.sign(past) * Math.max(1, Math.trunc(cap * ramp));
    const before = vertical ? scroller.scrollTop : scroller.scrollLeft;
    if (vertical) scroller.scrollTop += by;
    else scroller.scrollLeft += by * sign();
    if ((vertical ? scroller.scrollTop : scroller.scrollLeft) !== before) follow();
  };

  /** Lets go: the item glides into its place, and the move is reported once it is there. */
  const drop = (cancel: boolean) => {
    if (!drag) return;
    if (!drag.picked) {
      end();
      return;
    }
    const { item, items, places, from } = drag as Required<Drag>;
    const to = cancel ? from : drag.to!;
    swallowNextClick();
    end();
    const own = places[from]!;
    const size = own.end - own.start;
    const slot = to > from ? places[to]!.end - size : to < from ? places[to]!.start : own.start;
    if (cancel) for (const other of items) if (other !== item) slide(other, 0);
    const land = () => {
      rest();
      if (to === from) {
        clear();
        return;
      }
      // The offsets come off once the order reported has rendered, or else two frames on.
      landing = {
        frame: view.requestAnimationFrame(() => {
          if (landing) landing.frame = view.requestAnimationFrame(landed);
        }),
      };
      options.onReorder(from, to);
    };
    const offset = slot - own.start;
    springs.get(item)?.stop();
    if (prefersReducedMotion() || offsets.get(item) === offset) {
      write(item, offset);
      land();
      return;
    }
    const spring = createSpring({
      value: offsets.get(item) ?? 0,
      onUpdate: (value) => write(item, value),
      onRest: land,
    });
    springs.set(item, spring);
    spring.to(offset, SPRING);
  };

  const onPointerDown = (event: PointerEvent) => {
    if (drag || lifted || !event.isPrimary || options.disabled?.()) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const items = options.items();
    const item = items.find((each) => each.contains(event.target as Node));
    if (!item || (options.movable && !options.movable(item))) return;
    const handle = (event.target as Element).closest('[data-reorder-handle]');
    drag = {
      pointerId: event.pointerId,
      item,
      pressX: event.clientX,
      pressY: event.clientY,
      picked: false,
    };
    if (handle && item.contains(handle)) {
      // The handle picks up at once; its press selects no text.
      event.preventDefault();
      pickUp();
    } else if (event.pointerType !== 'mouse') {
      drag.timer = setTimeout(pickUp, LONG_PRESS_MS);
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!drag.picked) {
      const moved = Math.hypot(event.clientX - drag.pressX, event.clientY - drag.pressY);
      if (moved < SLOP) return;
      // A finger or a pen set off before it held still: a scroll or a swipe, not a pick-up.
      if (event.pointerType !== 'mouse') {
        end();
        return;
      }
      pickUp();
    }
    drag.pointer = along(event.clientX, event.clientY);
    follow();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drop(false);
  };
  const onPointerCancel = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drop(true);
  };
  // Picked up, the page doesn't scroll under the finger.
  const onTouchMove = (event: TouchEvent) => {
    if (drag?.picked && event.cancelable) event.preventDefault();
  };
  // No text selection, link drag, or context menu gets in the way of a drag.
  const onBlocked = (event: Event) => {
    if (drag) event.preventDefault();
  };
  const onDragStart = (event: DragEvent) => event.preventDefault();

  // The keys

  /** The places of the items before a move by the keys, for them to slide from */
  let before: Map<HTMLElement, number> | undefined;
  let refocus: HTMLElement | undefined;

  const onKeydown = (event: KeyboardEvent) => {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.defaultPrevented || options.disabled?.() || drag || lifted) return;
    const target = event.target as HTMLElement;
    if (isEditable(target)) return;
    const back = vertical ? 'ArrowUp' : sign() > 0 ? 'ArrowLeft' : 'ArrowRight';
    const forth = vertical ? 'ArrowDown' : sign() > 0 ? 'ArrowRight' : 'ArrowLeft';
    const by = event.key === back ? -1 : event.key === forth ? 1 : 0;
    if (!by) return;
    const items = options.items();
    const from = items.findIndex((item) => item.contains(target));
    if (from < 0) return;
    event.preventDefault();
    const to = from + by;
    if (options.movable && !options.movable(items[from]!)) return;
    if (to < 0 || to >= items.length) return;
    clear();
    const start = rootStart();
    before = new Map(
      items.map((item) => [item, placeOf(item.getBoundingClientRect(), start).start]),
    );
    refocus = target;
    options.onReorder(from, to);
    const text = options.announcement?.(to + 1, items.length);
    if (text) announce(text);
  };

  const sync = () => {
    landed();
    if (before) {
      // The order the keys asked for has rendered: each item slides there from where it was.
      const start = rootStart();
      for (const item of options.items()) {
        const was = before.get(item);
        if (was === undefined) continue;
        const now = placeOf(item.getBoundingClientRect(), start).start;
        if (was === now || prefersReducedMotion()) continue;
        const spring = springOf(item);
        spring.jump(was - now);
        spring.to(0, SPRING);
      }
      before = undefined;
    }
    if (refocus?.isConnected && document.activeElement !== refocus) {
      refocus.focus({ preventScroll: true });
    }
    refocus = undefined;
  };

  const listeners: [string, EventListener, AddEventListenerOptions?][] = [
    ['pointerdown', onPointerDown as EventListener],
    ['pointermove', onPointerMove as EventListener],
    ['pointerup', onPointerUp as EventListener],
    ['pointercancel', onPointerCancel as EventListener],
    ['touchmove', onTouchMove as EventListener, { passive: false }],
    ['selectstart', onBlocked],
    ['contextmenu', onBlocked],
    ['dragstart', onDragStart as EventListener],
    ['keydown', onKeydown as EventListener],
  ];
  for (const [type, listener, init] of listeners) root.addEventListener(type, listener, init);

  return {
    sync,
    detach() {
      end();
      rest();
      if (landing) view.cancelAnimationFrame(landing.frame);
      landing = undefined;
      clear();
      region?.remove();
      region = undefined;
      for (const [type, listener, init] of listeners) {
        root.removeEventListener(type, listener, init);
      }
    },
  };
}
