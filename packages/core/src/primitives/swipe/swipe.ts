// Swiping an item sideways, as a card or a list item: it reveals the actions behind it, which stay
// open, or swipes it away, or both, the second past the first. Touch and pen swipe; a mouse
// doesn't, as on the desktop a press and drag selects text, and the actions an item hides are in
// the app's menu too, the single-pointer alternative the spec asks of every swipe.
//
// The element attached is the swipe's root, marked `data-swipe` by its parts. Its actions, the
// app's buttons or what shows what a swipe away does, sit behind it at its start and its end, in
// the elements marked `data-swipe-actions="start"` and `"end"`. A side without one doesn't swipe.
// The start's actions show as the item moves toward the end, and the end's toward the start.
//
// - The item follows the finger along the row, once it moves further sideways than up or down
//   (`attachDrag`'s axis); a press that sets off up or down scrolls the page, as
//   `touch-action: pan-y` in `base/swipe.css` leaves it to the browser.
// - Released, it goes to the nearest of its stops: where it rests, its actions open, or away. A
//   release faster than 125px a second goes on to the next stop its way, as Compose Material3's
//   `DismissVelocityThreshold` (125dp); from where it rests, a quick swipe opens the actions
//   rather than swiping it away, as MDC Android's list items do.
// - Revealing, it goes 16px past its actions at most (MDC Android's `m3_list_max_swipe_overshoot`),
//   and springs to them with the theme's fast spatial spring, which overshoots in the expressive
//   scheme, as MDC Android settles them. Back to its place, or away, it moves with the standard
//   scheme's fast spatial spring, which doesn't, so it never shows the other side's actions.
// - Swiping it away fades it out over the second half of the way, as MDC Android does. Away, it
//   reports `onDismiss`; the app takes it out, or keeps it, as for a flag, and then it comes back
//   on the next frame.
//
// Where the item rests is the adapter's. The swipe reports the side the person opened, or closed
// (`onRevealedChange`), and the actions' widths as it measures them (`onWidthsChange`); the parts
// render where the item rests from both, `--rio-swipe-rest` on the root. When the adapter changes
// the side, as the app closing the item after an action, the item moves there.
//
// While the item moves, from the press to rest, the swipe writes where it is on the root every
// frame, `--rio-swipe-offset`, which comes before the rest, and how far it has faded on its way
// out, `--rio-swipe-fade` (0 to 1); `base/swipe.css` moves and fades the parts with them. Both are
// lengths positive toward the inline end. At rest, it holds the offset until the adapter renders
// the same rest, and the root has `data-swiping` while it moves.

import { isRtl } from '../direction/direction';
import { attachDrag, type DragInfo } from '../drag/drag';
import { prefersReducedMotion } from '../reduced-motion/reduced-motion';
import { createSpring, readSpringParams, type Spring } from '../spring/spring';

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

/**
 * Where an item rests, its actions open on a side or closed, as the parts render it on the root:
 * `--rio-swipe-rest`, in px, positive toward the inline end
 */
export function swipeRest(
  revealed: SwipeSide | undefined,
  widths: SwipeWidths | undefined,
): string | undefined {
  const width = revealed && widths?.[revealed];
  return width ? `${revealed === 'start' ? width : -width}px` : undefined;
}

/** A place the item rests at: its own, its actions open on a side, or away past that side */
interface Stop {
  kind: 'closed' | 'open' | 'away';
  side?: SwipeSide;
  offset: number;
}

const CLOSED: Stop = { kind: 'closed', offset: 0 };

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
    return Math.min(Math.max((Math.abs(offset) - from) / (full - from), 0), 1);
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
    current = offset;
    root.style.removeProperty('--rio-swipe-fade');
    const rendered = parseFloat(root.style.getPropertyValue('--rio-swipe-rest')) || 0;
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
    report(stop.kind === 'open' ? stop.side : undefined);
    rest(stop.offset);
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

  /** Where the drag started, and the direction the page lays out in, `-1` right to left */
  let from = 0;
  let direction = 1;
  const drag = attachDrag(root, {
    axis: 'x',
    disabled: () => !!options.disabled?.() || (!actionsOf('start') && !actionsOf('end')),
    onStart() {
      if (returning !== undefined) view.cancelAnimationFrame(returning);
      returning = undefined;
      spring?.stop();
      measure();
      dragging = true;
      from = current;
      direction = isRtl(root) ? -1 : 1;
      root.dataset.swiping = '';
    },
    onMove({ dx }: DragInfo) {
      const { min, max } = bounds();
      write(Math.min(Math.max(from + dx * direction, min), max));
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

  /**
   * Where the adapter has the actions open: their stop, measured now, or the item's place. A closed
   * item measures nothing, so a long list's renders don't lay it out again for each item.
   */
  const wanted = () => {
    const side = options.revealed();
    if (!side) return CLOSED;
    measure();
    return stopOf('open', side) ?? CLOSED;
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

  const resize = new ResizeObserver(() => {
    if (!dragging && !spring?.moving && returning === undefined) sync();
  });
  resize.observe(root);
  heading = wanted();
  rest(heading.offset);

  return {
    sync,
    detach() {
      detached = true;
      drag.detach();
      resize.disconnect();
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
