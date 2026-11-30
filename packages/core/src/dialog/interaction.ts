// The dialog's behavior in the DOM. `root` is a `<dialog>` shown with `showModal()`: it sits in the
// top layer above a scrim, and the rest of the page is inert. Built on `attachOverlay` (see
// "Overlays" in docs/conventions.md).
//
// - Opening moves the focus to `initialFocus`, or else to the element marked `autofocus`, or else
//   to the first element Tab reaches in the dialog. Closing returns it to where it was, which the
//   browser does.
// - Tab and Shift+Tab go round the dialog's elements instead of leaving for the browser's own UI.
//   Content that scrolls, with nothing inside that takes the focus, takes it itself, so the
//   keyboard can scroll it: `onOverflowChange` reports it `focusable`, for its `tabindex`.
// - Escape, or a click on the scrim, asks to close: `onCancel` gets an event it can cancel, and the
//   dialog closes unless it does. While a menu or another dialog opened from this one is open, a
//   click on the scrim closes only that.
// - The content scrolls when the dialog doesn't fit the window. `onOverflowChange` reports where
//   more of it is hidden, for the dividers. Each opening starts it at the top.
// - The page behind doesn't scroll while a dialog is open: the document's root gets
//   `overflow: hidden`. A page that had a scrollbar keeps its space (`scrollbar-gutter: stable`),
//   so the page doesn't shift sideways.
// - `onClosed` tells the adapter when the closing motion has ended, so it can stop rendering the
//   content: a closed dialog leaves no headline or ids in the page.
// - `onCompactChange` reports whether the window is compact, narrower than 600px, as it changes,
//   for an adaptive dialog to show full-screen there.
// - `dismiss` asks to close, as Escape does, for the close or Cancel button the adapter renders.

import type { CancelableEvent } from '../parts';
import { breakpointQuery } from '../layout/breakpoints';
import { attachOverlay } from '../primitives/overlay/overlay';
import { attachScrimClick } from '../primitives/scrim/scrim';
import { lockScroll, unlockScroll } from '../primitives/scroll-lock/scroll-lock';
import { wrapTab } from '../primitives/tab-wrap/tab-wrap';
import { tabbablesIn } from '../utils/focus';
import type { DialogOverflow } from './dialog';

/**
 * What asks the dialog to close: Escape (or the back gesture), a click on the scrim, or the close
 * or Cancel button of a full-screen or adaptive dialog (`dismiss`)
 */
export type DialogCancelReason = 'escape' | 'scrim' | 'dismiss';

export interface DialogCancelEvent extends CancelableEvent {
  readonly reason: DialogCancelReason;
  readonly defaultPrevented: boolean;
}

export interface DialogDomOptions {
  /** Escape or a click on the scrim asks to close. Canceling the event keeps the dialog open. */
  onCancel?: (event: DialogCancelEvent) => void;
  /** The dialog closes on its own, or is asked to and isn't kept open. The adapter sets `open`. */
  onOpenChange: (open: boolean) => void;
  /**
   * The dialog finished closing, its motion included, and hasn't opened again since. The adapter
   * renders the content from opening until then.
   */
  onClosed?: () => void;
  /**
   * The element to focus as the dialog opens, read then. Without it, or when it returns nothing,
   * the focus goes to the element marked `autofocus`, or else to the first element Tab reaches.
   */
  initialFocus?: () => HTMLElement | null | undefined;
  /** How the content overflows, as it changes, for `createDialog`'s `overflow` */
  onOverflowChange?: (overflow: DialogOverflow) => void;
  /** Whether the window is compact, narrower than 600px, as it changes, for `createDialog` */
  onCompactChange?: (compact: boolean) => void;
}

export interface DialogDomHandle {
  /** Brings the dialog in line with `open`. Call it once attached, and whenever `open` changes. */
  sync(open: boolean): void;
  /** Call it after each render: the content may scroll now, or take the focus it was due. */
  update(): void;
  /** Asks to close, as Escape does: `onCancel` gets an event with the `'dismiss'` reason. */
  dismiss(): void;
  detach(): void;
}

/** A compact window: narrower than 600px */
const COMPACT = breakpointQuery('compact');

/** How far, in px, the content may scroll and still count as at its end */
const SCROLL_SLOP = 1;

export function attachDialog(root: HTMLDialogElement, options: DialogDomOptions): DialogDomHandle {
  const document = root.ownerDocument;

  // Each Escape and click on the scrim asks again: the app may turn a request down by leaving
  // `open` as it is, and then the next one has to reach it.
  const cancel = (reason: DialogCancelReason) => {
    let prevented = false;
    options.onCancel?.({
      reason,
      get defaultPrevented() {
        return prevented;
      },
      preventDefault() {
        prevented = true;
      },
    });
    if (!prevented) options.onOpenChange(false);
  };

  const overlay = attachOverlay(root, {
    mode: 'modal',
    onClose: (reason) => (reason === 'escape' ? cancel('escape') : options.onOpenChange(false)),
  });

  // Whether the window is compact or wider
  const compact = root.ownerDocument.defaultView?.matchMedia(COMPACT);
  const onCompactChange = () => options.onCompactChange?.(!!compact?.matches);
  compact?.addEventListener('change', onCompactChange);
  onCompactChange();

  // Tab

  const onKeydown = (event: KeyboardEvent) => wrapTab(root, event);

  // A click on the scrim asks to close.
  const scrim = attachScrimClick(root, {
    covered: () => overlay.covered(),
    onClick: () => cancel('scrim'),
  });

  // Overflow

  const content = () => root.querySelector<HTMLElement>(':scope > .rio-dialog__content');
  const NONE: DialogOverflow = { top: false, bottom: false, focusable: false };
  let reported = NONE;
  const report = (next: DialogOverflow) => {
    if (
      Object.entries(next).every(([key, value]) => reported[key as keyof DialogOverflow] === value)
    )
      return;
    reported = next;
    options.onOverflowChange?.(next);
  };
  const updateDividers = () => {
    const element = content();
    if (!element) return;
    const hidden = element.scrollHeight - element.clientHeight;
    report({
      ...reported,
      top: element.scrollTop >= SCROLL_SLOP,
      bottom: hidden - element.scrollTop >= SCROLL_SLOP,
    });
  };
  const updateOverflow = () => {
    updateDividers();
    const element = content();
    const scrolls = !!element && element.scrollHeight - element.clientHeight >= SCROLL_SLOP;
    report({ ...reported, focusable: scrolls && tabbablesIn(element).length === 0 });
  };
  // The content's box changes with the window, and its children's with what they hold.
  const resizes = new ResizeObserver(updateOverflow);
  let watched: HTMLElement | null = null;
  const watch = () => {
    resizes.disconnect();
    watched?.removeEventListener('scroll', updateDividers);
    watched = content();
    if (!watched) return;
    watched.addEventListener('scroll', updateDividers, { passive: true });
    resizes.observe(watched);
    for (const child of watched.children) resizes.observe(child);
  };
  const unwatch = () => {
    resizes.disconnect();
    watched?.removeEventListener('scroll', updateDividers);
    watched = null;
    report(NONE);
  };

  // Focus. Browsers differ on what they focus first: some pick the content when it scrolls, some
  // the first radio button of a group rather than the checked one.

  /** Whether the opening's focus waits for the content, which takes it once the adapter renders */
  let focusDue = false;
  const focusFirst = () => {
    focusDue = false;
    const chosen = options.initialFocus?.();
    if (chosen) {
      chosen.focus();
      return;
    }
    // The browser has focused it already.
    if (root.querySelector('[autofocus]')) return;
    const tabbables = tabbablesIn(root);
    const element = content();
    // Something to act on comes before the content it would scroll.
    const first = tabbables.find((each) => each !== element) ?? tabbables[0];
    if (first) first.focus();
    else focusDue = reported.focusable;
  };

  // Opening and closing. The closing motion is the dialog's and its scrim's transitions, which
  // start as the dialog closes.

  /** Whether this dialog holds a lock on the page's scroll: from opening until it closes */
  let locked = false;
  /** Counts closings, so only the last one reports its end, and only if the dialog stayed closed */
  let closings = 0;
  const closed = () => {
    if (!locked) return;
    locked = false;
    unlockScroll(document);
    const closing = ++closings;
    const motion = root
      .getAnimations({ subtree: true })
      .map((animation) => animation.finished.catch(() => undefined));
    void Promise.all(motion).then(() => {
      if (closing === closings && !root.open) options.onClosed?.();
    });
  };

  root.addEventListener('keydown', onKeydown);

  return {
    sync(open) {
      if (open && !root.open) {
        overlay.show();
        if (!locked) {
          locked = true;
          lockScroll(document);
        }
        const element = content();
        if (element) element.scrollTop = 0;
        watch();
        updateOverflow();
        focusFirst();
      } else if (!open) {
        // It may have closed on its own already.
        if (root.open) overlay.hide();
        unwatch();
        closed();
      }
    },
    update() {
      if (!root.open) return;
      watch();
      updateOverflow();
      if (focusDue) focusFirst();
    },
    dismiss() {
      cancel('dismiss');
    },
    detach() {
      compact?.removeEventListener('change', onCompactChange);
      root.removeEventListener('keydown', onKeydown);
      scrim.detach();
      unwatch();
      overlay.detach();
      closings++;
      if (locked) {
        locked = false;
        unlockScroll(document);
      }
    },
  };
}
