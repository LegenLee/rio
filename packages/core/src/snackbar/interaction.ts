// The snackbar host's behavior in the DOM. The host shows the queue's snackbars one at a time
// (`queue.ts`), in the top layer, as a manual popover, at the bottom of the window.
//
// - Each snackbar stays for its duration, then leaves, and the next one shows once its closing
//   motion has ended. The time stops while the pointer is over the snackbar, the focus is in it,
//   or the page is hidden, and runs on from where it stopped.
// - A snackbar doesn't take the focus. `onAnnouncementChange` gives the message for the adapter's
//   status region (`live`), politely, a moment after it shows, and empties it first: some screen
//   readers miss a change made at once, and only an emptied region that fills again after a moment
//   reads the same message twice.
// - The snackbar sits `offset` above the bottom of the window, or above the FABs, toolbars, and
//   navigation bars under its place that stay put on the screen, and the `anchor` the app names,
//   wherever it is: each one that overlaps the snackbar's width, and reaches up into its place,
//   lifts it to `offset` above its top, until none does. Beside a navigation rail that stays put, it
//   keeps to the rest of the window's width. An element stays put when it, or something around it,
//   is fixed or sticky, or when nothing around it scrolls, the document included, as a bar in the
//   last row of a column as high as the window; one that scrolls with the page would leave the
//   snackbar clear of an empty place once scrolled away. It is placed as it shows, and again as the
//   window, the snackbar, or what it keeps clear of changes size, as what it keeps clear of moves
//   through its inline style, as a bar hiding on scroll does, and after each render (`update`).
//   `onClearanceChange` reports how far it is moved, for the root's style.
// - Escape, with the focus in the snackbar, dismisses it. The app's `shortcut`, such as Alt+G,
//   moves the focus to the snackbar's first button. When a snackbar leaves with the focus in it,
//   the focus goes back to the element it came from, if that is still in the page.
// - A modal dialog makes the rest of the page inert, a popover shown above it included: the
//   snackbar would show, but take no click or focus, and a click on it would reach the dialog's
//   scrim. So while a modal `<dialog>` that doesn't hold the host is open, the next snackbar waits
//   for it to close or leave the document. One in a shadow root, or a modal of the app's own made
//   with `inert`, isn't seen. A snackbar on the screen as a dialog opens stays, under the dialog. A
//   host inside the dialog shows its snackbars above it.
//
// The snackbar isn't one of Rio's overlays (`attachOverlay`). It shows without the person doing
// anything, so it doesn't close a tooltip as another overlay does, and takes Escape only with the
// focus in it, leaving it to the overlays otherwise.

import { isVisible, tabbablesIn } from '../primitives/focus/focus';
import { MODIFIER_KEYS, type ModifierKeys } from '../utils/keyboard';
import type { SnackbarEntry, SnackbarQueue } from './queue';
import { isRtl } from '../primitives/direction/direction';
import { zoomOf } from '../primitives/zoom/zoom';
import type { SnackbarClearance, SnackbarPlacement } from './snackbar';

export interface SnackbarHostDomOptions {
  /** The snackbars to show. The adapter renders the one at the front in `root`. */
  queue: SnackbarQueue;
  /** Where the snackbar goes (`createSnackbarHost`'s), read as it is placed */
  placement: () => SnackbarPlacement;
  /**
   * How far, in px, the snackbar is now moved to clear what stays put on the screen: lifted off
   * the bottom of the window, and kept off its start and end edges, or not at all once detached.
   * The adapter keeps it for `createSnackbarHost`'s `clearance`.
   */
  onClearanceChange?: (clearance: SnackbarClearance) => void;
  /**
   * The message for the status region to hold: the shown snackbar's, a moment after it shows, or
   * `''` to empty it first, as it leaves, and once detached. The adapter renders it in the `live`
   * part.
   */
  onAnnouncementChange?: (message: string) => void;
  /** The key combination that moves the focus to the snackbar, read at each key press */
  shortcut?: () => string | undefined;
}

export interface SnackbarHostDomHandle {
  /**
   * Brings the host in line with the queue: shows the snackbar at the front, or takes away the one
   * that ended. Call it once attached, and after each render that follows a change in the queue
   * (its `onChange`), so the snackbar holds the content of the one it shows.
   */
  sync(): void;
  /** Call it after each render: the snackbar, `offset`, or `anchor` may have changed. */
  update(): void;
  detach(): void;
}

/** How long after a snackbar shows its message is announced */
const ANNOUNCE_DELAY_MS = 100;

/** Rio's components that sit at the bottom of the window, which a snackbar keeps clear of */
const KEPT_CLEAR = '.rio-fab, .rio-toolbar, .rio-navigation-bar';
/** Rio's components that run along a side of the window, which a snackbar keeps beside */
const KEPT_BESIDE = '.rio-navigation-rail';

/** A key combination, as `shortcut` names it: the modifier keys held, Shift, and one key */
interface Shortcut extends ModifierKeys {
  shiftKey: boolean;
  /** In lowercase */
  key: string;
}

type ShortcutModifier = (typeof MODIFIER_KEYS)[number] | 'shiftKey';

const MODIFIER_NAMES: Record<string, ShortcutModifier> = {
  alt: 'altKey',
  option: 'altKey',
  ctrl: 'ctrlKey',
  control: 'ctrlKey',
  meta: 'metaKey',
  cmd: 'metaKey',
  command: 'metaKey',
  shift: 'shiftKey',
};

/**
 * `shortcut` as written, such as `'Alt+G'`: modifiers and one key, joined by `+`, in any case,
 * spaces around them allowed. Nothing when it names an unknown modifier, or no key.
 */
const parseShortcut = (text: string): Shortcut | undefined => {
  const names = text
    .toLowerCase()
    .split('+')
    .map((name) => name.trim());
  let key = names.pop()!;
  // `Ctrl++` names the plus key.
  if (key === '' && names.at(-1) === '') {
    names.pop();
    key = '+';
  }
  if (!key) return undefined;
  const shortcut: Shortcut = {
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    key,
  };
  for (const name of names) {
    const modifier = MODIFIER_NAMES[name];
    if (!modifier) return undefined;
    shortcut[modifier] = true;
  }
  return shortcut;
};

/**
 * Whether a key press is the shortcut. The modifiers held must be the ones it names, Shift too: a
 * character typed with Shift, as `?` on a US keyboard, is `'Shift+?'`. The key is `event.key`,
 * but a letter or a digit also matches the key in its place on a US keyboard (`event.code`) when
 * the key typed something else, as Option+G types © on macOS, and G types ㅎ with a Korean input
 * method. A layout that types another letter there, as AZERTY's A where a US keyboard has Q, goes
 * by the letter.
 */
const matchesShortcut = (event: KeyboardEvent, shortcut: Shortcut) => {
  for (const modifier of [...MODIFIER_KEYS, 'shiftKey'] as const) {
    if (event[modifier] !== shortcut[modifier]) return false;
  }
  const { key } = shortcut;
  const typed = event.key.toLowerCase();
  if (typed === key) return true;
  if (!/^[a-z0-9]$/.test(key) || /^[a-z0-9]$/.test(typed)) return false;
  return event.code === (/\d/.test(key) ? `Digit${key}` : `Key${key.toUpperCase()}`);
};

type Phase = 'idle' | 'showing' | 'closing';

/**
 * `root` is the host's root, as `createSnackbarHost` renders it, holding the snackbar at the front
 * of the queue. It finds what the snackbar keeps clear of by Rio's classes and the app's `anchor`,
 * and writes nothing on them: how far the snackbar moves comes back through `onClearanceChange`.
 * Call `sync()` after each render that follows a change in the queue, and `update()` after each
 * render.
 */
export function attachSnackbarHost(
  root: HTMLElement,
  options: SnackbarHostDomOptions,
): SnackbarHostDomHandle {
  const { queue } = options;
  const document = root.ownerDocument;
  const isOpen = () => root.matches(':popover-open');

  let phase: Phase = 'idle';
  /** The snackbar on the screen while showing */
  let shown: SnackbarEntry | undefined;
  let detached = false;

  // Time

  let remaining = Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let startedAt = 0;
  let hovered = false;
  let focused = false;
  const paused = () => hovered || focused || document.visibilityState === 'hidden';
  const stopTimer = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining -= performance.now() - startedAt;
  };
  /** Runs the time, or stops it, as the snackbar and the pointer and focus on it are now. */
  const tick = () => {
    if (phase !== 'showing' || paused() || remaining === Infinity) {
      stopTimer();
      return;
    }
    if (timer !== undefined) return;
    startedAt = performance.now();
    timer = setTimeout(
      () => {
        timer = undefined;
        if (phase === 'showing' && queue.current() === shown) queue.end('dismissed');
      },
      Math.max(0, remaining),
    );
  };

  // The announcement

  let announceTimer: ReturnType<typeof setTimeout> | undefined;
  /** The message the status region holds, as last reported */
  let announcement = '';
  const reportAnnouncement = (message: string) => {
    announcement = message;
    options.onAnnouncementChange?.(message);
  };
  const announce = (message: string | undefined) => {
    clearTimeout(announceTimer);
    reportAnnouncement('');
    if (message === undefined) return;
    announceTimer = setTimeout(() => reportAnnouncement(message), ANNOUNCE_DELAY_MS);
  };

  // Focus. The element the focus came from, while it is in the snackbar

  let returnTo: Element | null = null;
  const onFocusIn = (event: FocusEvent) => {
    const from = event.relatedTarget as Node | null;
    if (!focused && !(from && root.contains(from))) returnTo = from as Element | null;
    focused = true;
    tick();
  };
  const onFocusOut = (event: FocusEvent) => {
    const to = event.relatedTarget as Node | null;
    if (to && root.contains(to)) return;
    focused = false;
    returnTo = null;
    tick();
  };
  // Without it, the focus leaves for the page, which the browser gives the next Tab a place in,
  // rather than staying on a button that is fading out.
  const giveBackFocus = () => {
    if (!focused) return;
    const target = returnTo as HTMLElement | null;
    focused = false;
    returnTo = null;
    if (target?.isConnected && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
    const still = document.activeElement as HTMLElement | null;
    if (still && root.contains(still)) still.blur();
  };

  const onPointerEnter = () => {
    hovered = true;
    tick();
  };
  const onPointerLeave = () => {
    hovered = false;
    tick();
  };
  const onVisibilityChange = () => tick();

  // Keys

  const active = () => phase === 'showing' && !queue.ended();
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || !active()) return;
    event.preventDefault();
    queue.end('dismissed');
  };
  const onDocumentKeydown = (event: KeyboardEvent) => {
    const text = options.shortcut?.();
    if (!text || event.defaultPrevented || event.isComposing || !active()) return;
    const shortcut = parseShortcut(text);
    if (!shortcut || !matchesShortcut(event, shortcut)) return;
    const first = tabbablesIn(root)[0];
    // Under a modal dialog, the snackbar takes no focus: the key goes on.
    if (!first || blocked()) return;
    first.focus();
    if (root.contains(document.activeElement)) event.preventDefault();
  };

  // Modal dialogs. While one that doesn't hold the host is open, the next snackbar waits; changes
  // to any dialog's `open` are watched meanwhile, and nodes leaving: an open dialog taken out of
  // the document is no longer modal, though its `open` stays, as when a framework unmounts it open.

  const blocked = () =>
    [...document.querySelectorAll('dialog:modal')].some((dialog) => !dialog.contains(root));
  const dialogs = new MutationObserver(() => sync());
  let waiting = false;
  const wait = (on: boolean) => {
    if (on === waiting) return;
    waiting = on;
    if (on) {
      dialogs.observe(document, {
        attributes: true,
        attributeFilter: ['open'],
        childList: true,
        subtree: true,
      });
    } else {
      dialogs.disconnect();
    }
  };

  // Placing. The snackbar's width and height are its layout's, which the showing motion's scale
  // leaves alone, as it does the center.

  let clearance: SnackbarClearance = { lift: 0, start: 0, end: 0 };
  /** Whether a box scrolls its content: it can, and has more than it shows */
  const scrolls = (element: Element) => {
    const { overflowY } = getComputedStyle(element);
    return (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      element.scrollHeight > element.clientHeight
    );
  };
  /**
   * Whether an element stays put on the screen: it, or something around it, is fixed or sticky; or
   * nothing around it scrolls, the document included.
   */
  const pinned = (element: Element) => {
    let moves = false;
    for (let at: Element | null = element; at; at = at.parentElement) {
      const { position } = getComputedStyle(at);
      if (position === 'fixed' || position === 'sticky') return true;
      if (
        at !== element &&
        at !== document.documentElement &&
        at !== document.body &&
        scrolls(at)
      ) {
        moves = true;
      }
    }
    if (moves) return false;
    const page = document.scrollingElement ?? document.documentElement;
    const { overflowY } = getComputedStyle(document.documentElement);
    return overflowY === 'hidden' || overflowY === 'clip' || page.scrollHeight <= page.clientHeight;
  };
  const shows = (element: Element) => !root.contains(element) && isVisible(element as HTMLElement);
  /** What the snackbar keeps clear of: Rio's components that stay put, and the app's `anchor` */
  const keptClear = (anchor: SnackbarPlacement['anchor']) => {
    const found = [...document.querySelectorAll(KEPT_CLEAR)].filter(pinned);
    if (typeof anchor === 'string') found.push(...document.querySelectorAll(anchor));
    else if (anchor) found.push(anchor);
    return found.filter(shows);
  };
  /** What the snackbar keeps beside: navigation rails that stay put */
  const keptBeside = () => [...document.querySelectorAll(KEPT_BESIDE)].filter(pinned).filter(shows);
  // Watching sizes. Observing an element reports its size once more, so only a new set is
  // observed anew, or each report would bring another.
  const resizes = new ResizeObserver(() => place());
  // What it keeps clear of may also move without changing size, as a bar hiding as the page scrolls
  // (`primitives/scroll-follow`) does, through its inline style: placed again by the next frame.
  let placing: number | undefined;
  const placeSoon = () => {
    if (placing !== undefined) return;
    placing = requestAnimationFrame(() => {
      placing = undefined;
      place();
    });
  };
  const moves = new MutationObserver(placeSoon);
  let watched: Element[] = [];
  const watchSizes = (elements: Element[]) => {
    const next = [root, ...elements];
    if (next.length === watched.length && next.every((element, i) => element === watched[i])) {
      return;
    }
    resizes.disconnect();
    moves.disconnect();
    watched = next;
    for (const element of watched) resizes.observe(element);
    // A toolbar with a FAB hides with it, the group of the two moving.
    for (const element of elements) {
      moves.observe(element.closest('.rio-toolbar-group') ?? element, {
        attributes: true,
        attributeFilter: ['style'],
      });
    }
  };
  const unwatchSizes = () => {
    resizes.disconnect();
    moves.disconnect();
    if (placing !== undefined) cancelAnimationFrame(placing);
    placing = undefined;
    watched = [];
  };
  const place = () => {
    if (phase !== 'showing') return;
    const { offset, anchor } = options.placement();
    const elements = keptClear(anchor);
    const rails = keptBeside();
    watchSizes([...elements, ...rails]);
    const bottom = document.documentElement.clientHeight;
    const width = document.documentElement.clientWidth;
    // It places in the page's px, as the boxes and the window are, and reports in the snackbar's
    // own px, as its offset and size are.
    const zoom = zoomOf(root);
    const gap = offset * zoom;
    const height = root.offsetHeight * zoom;
    const half = (root.offsetWidth * zoom) / 2;
    /**
     * The window's width a rail by its place keeps: one in the left half up to its right edge, one
     * in the right half from its left edge
     */
    let [left, right] = [0, 0];
    for (const rect of rails.map((rail) => rail.getBoundingClientRect())) {
      if (!rect.width || rect.bottom <= bottom - gap - height) continue;
      if (rect.left + rect.width / 2 < width / 2) left = Math.max(left, rect.right);
      else right = Math.max(right, width - rect.left);
    }
    const box = root.getBoundingClientRect();
    const center = box.left + box.width / 2;
    const [from, to] = [center - half, center + half];
    const rects = elements
      .map((element) => element.getBoundingClientRect())
      .filter((rect) => rect.width && rect.height && rect.left < to && rect.right > from);
    /**
     * The line the snackbar sits `offset` above: the window's bottom, or the top of what reaches
     * up into its place, and then of what reaches into the place above that.
     */
    let floor = bottom;
    for (;;) {
      const top = floor - gap - height;
      const reaching = rects.filter((rect) => rect.top < floor && rect.bottom > top);
      const next = Math.min(floor, ...reaching.map((rect) => rect.top));
      if (next >= floor) break;
      floor = next;
    }
    const rtl = isRtl(root);
    const next: SnackbarClearance = {
      lift: (bottom - floor) / zoom,
      start: (rtl ? right : left) / zoom,
      end: (rtl ? left : right) / zoom,
    };
    if (
      next.lift === clearance.lift &&
      next.start === clearance.start &&
      next.end === clearance.end
    ) {
      return;
    }
    clearance = next;
    options.onClearanceChange?.(clearance);
  };
  const onWindowResize = () => place();

  // Showing and leaving

  const show = (entry: SnackbarEntry) => {
    phase = 'showing';
    shown = entry;
    remaining = entry.duration;
    hovered = false;
    if (!isOpen()) root.showPopover();
    announce(entry.message);
    tick();
    place();
  };

  /** Counts closings, so only the last one moves the queue on */
  let closings = 0;
  const leave = () => {
    const leaving = shown;
    phase = 'closing';
    shown = undefined;
    stopTimer();
    remaining = Infinity;
    unwatchSizes();
    announce(undefined);
    giveBackFocus();
    if (isOpen()) root.hidePopover();
    // The closing motion is the root's own transitions, which start as it closes.
    const closing = ++closings;
    const motion = root.getAnimations().map((animation) => animation.finished.catch(() => {}));
    void Promise.all(motion).then(() => {
      if (detached || closing !== closings) return;
      phase = 'idle';
      // The adapter renders the next one, then syncs.
      if (queue.current() === leaving) queue.next();
      else sync();
    });
  };

  function sync() {
    if (detached || !root.isConnected) return;
    const entry = queue.current();
    if (phase === 'showing') {
      if (entry !== shown || queue.ended()) leave();
      return;
    }
    if (phase === 'closing' || !entry) {
      wait(false);
      return;
    }
    // Ended before it showed, as dismissed while it waited
    if (queue.ended()) {
      wait(false);
      queue.next();
      return;
    }
    if (blocked()) {
      wait(true);
      return;
    }
    wait(false);
    show(entry);
  }

  root.addEventListener('keydown', onKeydown);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  root.addEventListener('pointerenter', onPointerEnter);
  root.addEventListener('pointerleave', onPointerLeave);
  document.addEventListener('keydown', onDocumentKeydown);
  document.addEventListener('visibilitychange', onVisibilityChange);
  document.defaultView?.addEventListener('resize', onWindowResize);

  return {
    sync,
    update: place,
    detach() {
      if (detached) return;
      detached = true;
      wait(false);
      clearTimeout(timer);
      clearTimeout(announceTimer);
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      root.removeEventListener('pointerenter', onPointerEnter);
      root.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('keydown', onDocumentKeydown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.defaultView?.removeEventListener('resize', onWindowResize);
      unwatchSizes();
      if (isOpen()) root.hidePopover();
      // Nothing is announced, nor kept clear of, any more.
      if (announcement !== '') reportAnnouncement('');
      if (clearance.lift !== 0 || clearance.start !== 0 || clearance.end !== 0) {
        clearance = { lift: 0, start: 0, end: 0 };
        options.onClearanceChange?.(clearance);
      }
    },
  };
}
