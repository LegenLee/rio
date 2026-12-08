// A `<dialog>` shown modally, for a dialog, a sheet, a modal navigation rail, and a search view: it
// sits in the top layer above a scrim, and the rest of the page is inert (`attachOverlay`'s `modal`
// mode, see "Overlays" in docs/conventions.md). On top of that:
//
// - Escape, or the back gesture, asks to close (`'escape'`), and so does a click on the scrim
//   (`'scrim'`) while nothing covers the dialog (`scrim.ts`). The browser closing it on its
//   own is `'dismiss'`. The adapter sets its state to closed, or turns a request down.
// - The page behind doesn't scroll from opening until it closes (`scroll-lock.ts`).
// - Tab and Shift+Tab go round its elements (`tab-wrap.ts`).
// - `onClosed` reports the end of the closing motion: the transitions of the dialog, what it holds,
//   and its scrim, which start as it closes, and then what `settle` waits for, as long as it has
//   stayed closed.

import { attachOverlay } from '../overlay/overlay';
import { attachScrimClick } from './scrim';
import { lockScroll, unlockScroll } from './scroll-lock';
import { wrapTab } from './tab-wrap';

/** Why a modal asks to close, or closed on its own */
export type ModalCloseReason = 'escape' | 'scrim' | 'dismiss';

export interface ModalOptions {
  /**
   * Escape or a click on the scrim asks to close, or the browser closed it (`'dismiss'`). The
   * adapter sets its state to closed, or keeps a request's open.
   */
  onClose: (reason: ModalCloseReason) => void;
  /** The closing motion ended, and it hasn't opened again since. */
  onClosed?: () => void;
  /** What else the closing waits for before `onClosed`, after the dialog's own motion */
  settle?: () => Promise<unknown>;
}

export interface ModalHandle {
  /** Shows it, and locks the page's scroll. */
  show(): void;
  /** Closes it, if it is still open, and lets the page scroll once nothing else holds it. */
  hide(): void;
  /** Whether another overlay that opened after it is still open */
  covered(): boolean;
  /** Stops, and lets the page scroll, without reporting the end of a closing. */
  detach(): void;
}

/**
 * Shows `dialog` modally, above a scrim, as the adapter's state says: the adapter calls `show()`
 * and `hide()` to match it, and `onClose` asks it to change.
 */
export function attachModal(dialog: HTMLDialogElement, options: ModalOptions): ModalHandle {
  const document = dialog.ownerDocument;
  const overlay = attachOverlay(dialog, {
    mode: 'modal',
    onClose: (reason) => options.onClose(reason === 'escape' ? 'escape' : 'dismiss'),
  });
  const scrim = attachScrimClick(dialog, {
    covered: () => overlay.covered(),
    onClick: () => options.onClose('scrim'),
  });
  const onKeydown = (event: KeyboardEvent) => wrapTab(dialog, event);
  dialog.addEventListener('keydown', onKeydown);

  /** Whether it holds a lock on the page's scroll: from showing until it is hidden */
  let locked = false;
  /** Counts closings, so only the last one reports its end, and only if it stayed closed */
  let closings = 0;
  const unlock = () => {
    if (!locked) return;
    locked = false;
    unlockScroll(document);
  };

  return {
    show() {
      if (!dialog.open) overlay.show();
      if (!locked) {
        locked = true;
        lockScroll(document);
      }
    },
    hide() {
      // It may have closed on its own already.
      if (dialog.open) overlay.hide();
      if (!locked) return;
      unlock();
      const closing = ++closings;
      const motion = dialog
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished.catch(() => undefined));
      void Promise.all(motion)
        .then(() => options.settle?.())
        .then(() => {
          if (closing === closings && !dialog.open) options.onClosed?.();
        });
    },
    covered: () => overlay.covered(),
    detach() {
      dialog.removeEventListener('keydown', onKeydown);
      scrim.detach();
      overlay.detach();
      closings++;
      unlock();
    },
  };
}
