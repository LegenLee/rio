// Swiping an item sideways, as a card or a list item: it reveals the actions behind it, which stay
// open, or swipes it away, or both, the second past the first. Touch, a pen, and a trackpad's
// sideways scroll swipe. A mouse swipes only where the adapter lets it (`mouse`), as in a desktop
// app: on a page, a press and drag selects text, and the actions an item hides are in the app's
// menu too, the single-pointer alternative the spec asks of every swipe. The start's actions show
// as the item moves toward the end, and the end's toward the start.
//
// - The item follows the finger along the row, once it moves further sideways than up or down
//   (`attachDrag`'s axis); a press that sets off up or down scrolls the page, as
//   `touch-action: pan-y` in `base/swipe.css` leaves it to the browser. What inside the item takes
//   the press comes first (`primitives/drag/claim.ts`), as a slider; and a press in a field whose
//   own drag selects text or sets a value, as a text field or a range, stays the field's, whatever
//   presses it.
// - Released, it goes to the nearest of its stops: where it rests, its actions open, or away. A
//   release faster than 125px a second goes on to the next stop its way (Compose Material3's
//   `DismissVelocityThreshold`, 125dp); from where it rests, a quick swipe opens the actions
//   rather than swiping it away.
// - Revealing, it goes 16px past its actions at most (MDC Android's
//   `m3_list_max_swipe_overshoot`), and springs to them with the theme's fast spatial spring,
//   which overshoots in the expressive scheme. Back to its place, or away, it moves with the
//   standard scheme's fast spatial spring, which doesn't, so the other side's actions never show.
// - Swiping it away fades it out over the second half of the way. Away, it reports `onDismiss`;
//   the app takes it out, or keeps it, as for a flag, and then it comes back on the next frame.
// - When the adapter changes the open side, as the app closing the item after an action, the item
//   moves there.
//
// A trackpad's sideways scroll comes as wheel events, with no press and no release:
//
// - The swipe takes a scroll whole, or leaves it whole, as its first events tell: once they have
//   gone 4px, further sideways than up or down. It cancels them while they tell, as Chromium lets
//   a scroll's later events be cancelled only if its first one was. It leaves a scroll with a
//   modifier key, Shift included; one an element inside cancelled; one from a field, from what
//   scrolls sideways inside the item, or from an overlay inside it in the markup, as a card's
//   menu; and one that goes on from a wheel event anywhere in the page less than 100ms before, as
//   a page's scroll that brings the item under the pointer.
// - The item moves as the scroll would scroll the row, as far as the next stop each way from where
//   the scroll set off, and 16px past actions it opens: a long swipe reaches one stop, as a fling
//   does.
// - It goes to the nearest stop once no scroll has come for 100ms: the fingers lifted, or stopped,
//   as the events don't tell which; there is no fling. A scroll that comes after catches it again.
//   A still finger's 1px events, which Chromium sends every 30 to 270ms, go less than 4px before
//   100ms pass without one, so they start none. Where Chromium flags the momentum that goes on
//   after the fingers lift (`momentum`), the item goes at once, and the swipe cancels the rest.

import { boxesIn } from '../boxes/boxes';
import { isRtl } from '../direction/direction';
import { attachDrag, type DragInfo } from '../drag/drag';
import { inOverlayWithin } from '../overlay/overlay';
import { prefersReducedMotion } from '../reduced-motion/reduced-motion';
import { inSidewaysScroller } from '../sideways-scroll/sideways-scroll';
import { createSpring, readSpringParams, type Spring } from '../spring/spring';
import { zoomOf } from '../zoom/zoom';
import { DISABLED_SELECTOR } from '../../utils/disabled';
import { hasModifier, TEXT_ENTRY_SELECTOR } from '../../utils/keyboard';
import { clamp } from '../../utils/number';
import { parsePx } from '../../utils/css';

/** The sides an item's actions sit at, behind it: they show as it moves the other way. */
export const SWIPE_SIDES = ['start', 'end'] as const;
export type SwipeSide = (typeof SWIPE_SIDES)[number];

/**
 * What a swipe does: reveals the actions, which stay open; swipes the item away; or reveals them,
 * and, swiped on past them, swipes it away.
 */
export const SWIPE_MODES = ['reveal', 'dismiss', 'reveal-dismiss'] as const;
export type SwipeMode = (typeof SWIPE_MODES)[number];

/** The width of each side's actions, as measured, in px: where the item rests with them open */
export type SwipeWidths = Partial<Record<SwipeSide, number>>;

export interface SwipeOptions {
  /** What a swipe does */
  mode: () => SwipeMode;
  /** The side whose actions are open, as the adapter keeps it */
  revealed: () => SwipeSide | undefined;
  /** The person opened a side's actions, or closed them. */
  onRevealedChange: (side: SwipeSide | undefined) => void;
  /**
   * The actions' widths, as measured when they may open, or none once detached. The adapter keeps
   * them for the parts, which render where the item rests (`--rio-swipe-rest`).
   */
  onWidthsChange: (widths: SwipeWidths) => void;
  /** The person swiped the item away, toward the other side from this one. */
  onDismiss: (side: SwipeSide) => void;
  /** Whether it takes no swipes now, as while disabled */
  disabled?: () => boolean;
  /**
   * Whether a mouse swipes it too, as touch, a pen, and a trackpad's sideways scroll do. A
   * trackpad's press and drag is a mouse's.
   */
  mouse?: () => boolean;
}

export interface SwipeHandle {
  /** Checks the actions, and where the adapter has them open. Call it after each render. */
  sync(): void;
  detach(): void;
}

/** How far past its actions an item goes, revealing them */
const OVERSHOOT = 16;
/** A release faster than this, in px per second, goes on to the next stop its way. */
const FLING_VELOCITY = 125;
/** A trackpad's scroll ends once none has come for this long, in ms. */
const WHEEL_END_MS = 100;
/** How far a trackpad's scroll goes, in px, before the swipe tells which way it goes */
const WHEEL_SLOP = 4;
/** A wheel's line, in px, as a mouse's wheel counts in Firefox */
const WHEEL_LINE = 16;

/** Chromium's flag on the events that go on after the fingers lift, its momentum */
type MomentumWheelEvent = WheelEvent & { momentum?: boolean };

interface WheelClock {
  /** When the last wheel event in the document came */
  at: number;
  /** Whether the one under way came after a pause, the first of a scroll */
  first: boolean;
  /** The swipes that watch it */
  watchers: number;
  listener: (event: WheelEvent) => void;
}

/** Each document's wheel events, which tell the first of a scroll anywhere in it */
const clocks = new WeakMap<Document, WheelClock>();

/** Watches the document's wheel events, for whether each is the first of a scroll, until `stop()` */
const watchWheels = (document: Document) => {
  let clock = clocks.get(document);
  if (!clock) {
    const created: WheelClock = {
      at: -Infinity,
      first: true,
      watchers: 0,
      listener(event) {
        created.first = event.timeStamp - created.at >= WHEEL_END_MS;
        created.at = event.timeStamp;
      },
    };
    clock = created;
    clocks.set(document, clock);
    // Before any element's listener, so each knows whether its event is the first of a scroll
    document.addEventListener('wheel', clock.listener, { capture: true, passive: true });
  }
  const watched = clock;
  watched.watchers++;
  return {
    first: () => watched.first,
    stop() {
      if (--watched.watchers > 0) return;
      document.removeEventListener('wheel', watched.listener, { capture: true });
      clocks.delete(document);
    },
  };
};

/** A place the item rests at: its own, its actions open on a side, or away past that side */
interface Stop {
  kind: 'closed' | 'open' | 'away';
  side?: SwipeSide;
  offset: number;
}

const CLOSED: Stop = { kind: 'closed', offset: 0 };

/**
 * Lets the person swipe an item sideways. `root` is the swipe's root, marked `data-swipe` by its
 * parts. Its actions, the app's buttons or what shows what a swipe away does, sit behind it at its
 * start and its end, in the elements marked `data-swipe-actions="start"` and `"end"`; a side
 * without one doesn't swipe.
 *
 * Where the item rests is the adapter's. The swipe reports the side the person opened, or closed
 * (`onRevealedChange`), and the actions' widths as it measures them (`onWidthsChange`); the parts
 * render where the item rests from both, `--rio-swipe-rest` on the root. Call `sync()` after each
 * render. Between renders, an item open at rest moves with its actions as they change size.
 *
 * While the item moves, from the press or the scroll to rest, the swipe writes where it is on the
 * root every frame, `--rio-swipe-offset`, which comes before the rest, and how far it has faded on
 * its way out, `--rio-swipe-fade` (0 to 1); `base/swipe.css` moves and fades the parts with them.
 * The offset, as the rest, is a length positive toward the inline end. At rest, it holds the
 * offset until the adapter renders the same rest, and the root has `data-swiping` while it moves,
 * and `data-dragging` while a pointer drags it (`attachDrag`).
 */
export function attachSwipe(root: HTMLElement, options: SwipeOptions): SwipeHandle {
  const view = root.ownerDocument.defaultView ?? window;
  /** The side's actions, its own and not a swipe's inside it */
  const actionsOf = (side: SwipeSide) =>
    [...root.querySelectorAll<HTMLElement>(`[data-swipe-actions="${side}"]`)].find(
      (el) => el.closest('[data-swipe]') === root,
    );
  const sign = (side: SwipeSide) => (side === 'start' ? 1 : -1);

  /** The actions' own width, without the room a swipe past them gives them */
  const widthOf = (actions: HTMLElement) => {
    const { inlineSize } = actions.style;
    actions.style.inlineSize = 'max-content';
    const width = actions.offsetWidth;
    actions.style.inlineSize = inlineSize;
    return width;
  };

  /** The stops on each side, as measured last */
  let stops: Stop[] = [CLOSED];
  /** The widths last reported */
  let reported: SwipeWidths = {};
  const measure = () => {
    const mode = options.mode();
    const width = root.offsetWidth;
    const widths: SwipeWidths = {};
    stops = [CLOSED];
    for (const side of SWIPE_SIDES) {
      const actions = actionsOf(side);
      if (!actions) continue;
      if (mode !== 'dismiss') {
        const open = Math.min(widthOf(actions), width);
        if (open > 0) {
          widths[side] = open;
          stops.push({ kind: 'open', side, offset: open * sign(side) });
        }
      }
      if (mode !== 'reveal') stops.push({ kind: 'away', side, offset: width * sign(side) });
    }
    if (widths.start !== reported.start || widths.end !== reported.end) {
      reported = widths;
      options.onWidthsChange(widths);
    }
  };
  const stopOf = (kind: Stop['kind'], side?: SwipeSide) =>
    stops.find((stop) => stop.kind === kind && stop.side === side);
  /** Where the item can go: past its actions by a little, or up to away */
  const bounds = () => {
    const reachOn = (side: SwipeSide) => {
      const away = stopOf('away', side);
      if (away) return Math.abs(away.offset);
      const open = stopOf('open', side);
      return open ? Math.abs(open.offset) + OVERSHOOT : 0;
    };
    return { min: -reachOn('end'), max: reachOn('start') };
  };

  /** How far it has faded on its way away: from halfway past its actions, or halfway out */
  const fadeOf = (offset: number) => {
    const side: SwipeSide = offset >= 0 ? 'start' : 'end';
    const away = stopOf('away', side);
    if (!away) return 0;
    const full = Math.abs(away.offset);
    const from = (Math.abs(stopOf('open', side)?.offset ?? 0) + full) / 2;
    return clamp((Math.abs(offset) - from) / (full - from), 0, 1);
  };

  let current = 0;
  /** Where the item is, while it moves */
  const write = (offset: number) => {
    current = offset;
    root.style.setProperty('--rio-swipe-offset', `${offset}px`);
    const fade = fadeOf(offset);
    if (fade > 0) root.style.setProperty('--rio-swipe-fade', String(fade));
    else root.style.removeProperty('--rio-swipe-fade');
  };
  /** Where the item rests: held until the parts render it, and then theirs */
  const rest = (offset: number) => {
    watch();
    current = offset;
    root.style.removeProperty('--rio-swipe-fade');
    const rendered = parsePx(root.style.getPropertyValue('--rio-swipe-rest'));
    if (rendered === offset) root.style.removeProperty('--rio-swipe-offset');
    else root.style.setProperty('--rio-swipe-offset', `${offset}px`);
  };

  /** The open side the swipe last reported, or followed from the adapter */
  let known = options.revealed();
  const report = (side: SwipeSide | undefined) => {
    known = side;
    if (options.revealed() !== side) options.onRevealedChange(side);
  };

  let spring: Spring | undefined;
  /** The stop the item is moving to, or rests at */
  let heading: Stop = CLOSED;
  /** The frame it comes back on, after it was swiped away */
  let returning: number | undefined;
  let dragging = false;
  let detached = false;

  /** The stop with a side's actions open, measured now, or the item's place if it has none */
  const openAt = (side: SwipeSide) => {
    measure();
    return stopOf('open', side) ?? CLOSED;
  };

  const arrive = () => {
    const stop = heading;
    if (stop.kind === 'away') {
      options.onDismiss(stop.side!);
      // The app took it out, and detached the swipe, or kept it: then it comes back.
      returning = view.requestAnimationFrame(() => {
        returning = undefined;
        if (detached || !root.isConnected) return;
        report(undefined);
        settle(CLOSED);
      });
      return;
    }
    delete root.dataset.swiping;
    const side = stop.kind === 'open' ? stop.side : undefined;
    // Its actions may have changed size on the way.
    const place = side ? openAt(side) : CLOSED;
    heading = place;
    report(side);
    // An adapter that renders at once may have detached it, or sent it on, as back to its place.
    if (!detached && heading === place) rest(place.offset);
  };

  const settle = (stop: Stop, velocity = 0) => {
    spring?.stop();
    heading = stop;
    const params =
      stop.kind === 'open'
        ? readSpringParams(root, 'fast-spatial')
        : readSpringParams(root, 'standard-fast-spatial');
    if (!params || prefersReducedMotion() || current === stop.offset) {
      write(stop.offset);
      arrive();
      return;
    }
    root.dataset.swiping = '';
    spring = createSpring({ value: current, onUpdate: write, onRest: arrive });
    spring.to(stop.offset, params, velocity);
  };

  /** The stop a release goes to, from where it is and how fast it goes */
  const pick = (offset: number, velocity: number, from: number): Stop => {
    const nearest = (candidates: Stop[]) =>
      candidates.reduce((best, stop) =>
        Math.abs(stop.offset - offset) < Math.abs(best.offset - offset) ? stop : best,
      );
    if (Math.abs(velocity) <= FLING_VELOCITY) return nearest(stops);
    const ahead = stops.filter((stop) =>
      velocity > 0 ? stop.offset >= offset : stop.offset <= offset,
    );
    const next = ahead.length ? nearest(ahead) : nearest(stops);
    // From where it rests, a quick swipe opens the actions rather than swiping it away.
    if (next.kind === 'away' && from === 0) return stopOf('open', next.side) ?? next;
    return next;
  };

  /** Whether it takes no swipes now: as the adapter has it, or with no actions */
  const off = () => !!options.disabled?.() || (!actionsOf('start') && !actionsOf('end'));

  /** Where the drag started, and the direction the page lays out in, `-1` right to left */
  let from = 0;
  let direction = 1;
  /** Takes the item where it is, still or moving, to follow a finger or a scroll */
  const grab = () => {
    if (returning !== undefined) view.cancelAnimationFrame(returning);
    returning = undefined;
    spring?.stop();
    measure();
    dragging = true;
    from = current;
    direction = isRtl(root) ? -1 : 1;
    root.dataset.swiping = '';
  };

  const drag = attachDrag(root, {
    axis: 'x',
    pointerTypes: ['mouse', 'touch', 'pen'],
    disabled: off,
    skips: (event) =>
      !!(event.target as Element).closest(TEXT_ENTRY_SELECTOR) ||
      (event.pointerType === 'mouse' && !options.mouse?.()),
    onStart() {
      // A finger takes the item from a scroll still under way: what comes on of it is the page's.
      dropScroll();
      grab();
    },
    onMove({ dx }: DragInfo) {
      const { min, max } = bounds();
      write(clamp(from + dx * direction, min, max));
    },
    onEnd({ velocityX }: DragInfo) {
      dragging = false;
      const velocity = velocityX * direction;
      settle(pick(current, velocity, from), velocity);
    },
    onCancel() {
      // The browser took the pointer: back to where the drag started from.
      dragging = false;
      settle(pick(from, 0, from));
    },
  });

  // A trackpad's sideways scroll
  const wheels = watchWheels(root.ownerDocument);
  /**
   * What the swipe does with the scroll under way: tells which way it goes, takes it, leaves it to
   * the page, or cancels the rest of it, the browser's momentum after the swipe let go
   */
  let scroll: 'tells' | 'takes' | 'leaves' | 'swallows' | undefined;
  let scrollEnd: ReturnType<typeof setTimeout> | undefined;
  /** How far it has gone, while the swipe tells which way */
  let told = { x: 0, y: 0 };
  /** How far the scroll can take the item */
  let reach = { min: 0, max: 0 };
  /** The root's zoom as the scroll started: the page's px to its own */
  let zoom = 1;

  /** How far a scroll from `offset` can take the item: to the next stop each way */
  const reachFrom = (offset: number) => {
    const { min, max } = bounds();
    let above = max;
    let below = min;
    for (const stop of stops) {
      // Past actions it opens, by as much as a finger takes it
      const past = stop.kind === 'open' && Math.abs(stop.offset) > Math.abs(offset) ? OVERSHOOT : 0;
      if (stop.offset > offset) above = Math.min(above, stop.offset + past);
      if (stop.offset < offset) below = Math.max(below, stop.offset - past);
    }
    return { min: Math.min(below, offset), max: Math.max(above, offset) };
  };

  /** Whether the swipe may take a scroll, from its first event */
  const mayTake = (event: WheelEvent) => {
    const target = event.target as Element;
    return (
      wheels.first() &&
      event.cancelable &&
      !event.defaultPrevented &&
      !(event as MomentumWheelEvent).momentum &&
      !hasModifier(event) &&
      !event.shiftKey &&
      !dragging &&
      !root.matches(DISABLED_SELECTOR) &&
      !off() &&
      !target.closest(TEXT_ENTRY_SELECTOR) &&
      !inSidewaysScroller(target, root) &&
      !inOverlayWithin(target, root)
    );
  };

  /** Forgets the scroll under way, as it ends, or a finger takes the item */
  const dropScroll = () => {
    clearTimeout(scrollEnd);
    scrollEnd = undefined;
    scroll = undefined;
  };
  /** Lets the item go, as the scroll the swipe took ends: to the nearest stop */
  const letGo = () => {
    dragging = false;
    settle(pick(current, 0, from));
  };
  const endScroll = () => {
    const took = scroll === 'takes';
    dropScroll();
    if (took) letGo();
  };

  const onWheel = (event: WheelEvent) => {
    if (!scroll) {
      scroll = mayTake(event) ? 'tells' : 'leaves';
      told = { x: 0, y: 0 };
    }
    clearTimeout(scrollEnd);
    scrollEnd = setTimeout(endScroll, WHEEL_END_MS);
    if (scroll === 'leaves') return;
    if (scroll === 'swallows') {
      event.preventDefault();
      return;
    }
    if ((event as MomentumWheelEvent).momentum) {
      // Only Chromium flags its momentum, and not where it was measured, on Linux, for a scroll
      // whose first event was cancelled. Where momentum comes without a flag, the item waits at the
      // stop it reached until the momentum ends.
      event.preventDefault();
      if (scroll === 'takes') letGo();
      scroll = 'swallows';
      return;
    }
    const scale =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? WHEEL_LINE
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? root.offsetWidth
          : 1;
    let dx = event.deltaX * scale;
    if (scroll === 'tells') {
      told = { x: told.x + dx, y: told.y + event.deltaY * scale };
      if (Math.abs(told.x) <= WHEEL_SLOP && Math.abs(told.y) <= WHEEL_SLOP) {
        event.preventDefault();
        return;
      }
      if (Math.abs(told.x) <= Math.abs(told.y)) {
        // Up or down: the page's, from here on.
        scroll = 'leaves';
        return;
      }
      scroll = 'takes';
      grab();
      reach = reachFrom(current);
      zoom = zoomOf(root);
      dx = told.x;
    }
    event.preventDefault();
    write(clamp(current - (dx / zoom) * direction, reach.min, reach.max));
  };
  root.addEventListener('wheel', onWheel, { passive: false });

  // A closed item measures nothing, so a long list's renders don't lay it out again for each item.
  /** Where the adapter has the actions open: their stop, measured now, or the item's place */
  const wanted = () => {
    const side = options.revealed();
    return side ? openAt(side) : CLOSED;
  };

  const sync = () => {
    const side = options.revealed();
    if (dragging || returning !== undefined || spring?.moving) {
      // A render may have written the root's style over: the item stays where it is. While a
      // finger, a return, or a swipe away moves it, the person's swipe wins over a change the
      // adapter made; while it springs to a stop, the change redirects it.
      write(current);
      if (side === known || dragging || returning !== undefined || heading.kind === 'away') return;
    }
    if (side !== known) {
      // The adapter changed it, as the app closing the item after an action.
      known = side;
      settle(wanted());
      return;
    }
    // At rest, its actions may have changed size, as their content did.
    heading = wanted();
    rest(heading.offset);
  };

  /** Whether nothing moves the item: a finger, a scroll, a spring, or its way back */
  const still = () => !dragging && !spring?.moving && returning === undefined;

  const resize = new ResizeObserver(() => {
    if (still()) sync();
  });
  resize.observe(root);

  // Open, its actions may change size with no render, and the root not, as with the density around
  // them. The outermost, where it grows into its room, tells of a narrower width only as its height
  // changes too, as with density. The next frame: the place written in the callback would change the
  // sizes it reports.
  let frame: number | undefined;
  const actionResizes = new ResizeObserver(() => {
    frame ??= view.requestAnimationFrame(() => {
      frame = undefined;
      if (!known || !still()) return;
      heading = openAt(known);
      rest(heading.offset);
    });
  });
  let watched: Element[] = [];
  /**
   * Watches the open side's actions, as they are now: their boxes, and the elements there, as one
   * not shown has no box until it shows. Closed, the item measures nothing.
   */
  const watch = () => {
    const actions = known && actionsOf(known);
    const next = actions ? [...new Set([...actions.children, ...boxesIn(actions)])] : [];
    if (next.length === watched.length && next.every((el, i) => el === watched[i])) return;
    actionResizes.disconnect();
    watched = next;
    for (const el of watched) actionResizes.observe(el);
  };

  heading = wanted();
  rest(heading.offset);

  return {
    sync,
    detach() {
      detached = true;
      drag.detach();
      root.removeEventListener('wheel', onWheel);
      wheels.stop();
      dropScroll();
      resize.disconnect();
      actionResizes.disconnect();
      if (frame !== undefined) view.cancelAnimationFrame(frame);
      spring?.stop();
      if (returning !== undefined) view.cancelAnimationFrame(returning);
      returning = undefined;
      root.style.removeProperty('--rio-swipe-offset');
      root.style.removeProperty('--rio-swipe-fade');
      delete root.dataset.swiping;
      if (reported.start !== undefined || reported.end !== undefined) options.onWidthsChange({});
    },
  };
}
