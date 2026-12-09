// The side sheet's behavior in the DOM.
//
// - A modal sheet is a `<dialog>` shown with `showModal()` (`primitives/modal`): it sits in the top
//   layer above a scrim, the rest of the page is inert and doesn't scroll, and Tab goes round its
//   elements. Escape, or a click on the scrim, asks to close. Opening starts the content at its
//   top.
// - A standard sheet leaves the page as it is. Closing with the focus in it, as from its close
//   button, gives the focus back to the element outside it that had it last, if that is still in
//   reach, rather than losing it with the sheet going out of reach.
// - `onClosed` tells the adapter when the closing motion has ended, a modal sheet's or a standard
//   one's, so it can stop rendering a modal sheet's content, and a standard sheet turned modal
//   while closed renders none.
// - As `modal` changes, the sheet is a new element, which takes over from the one before
//   (`from`): the element to give the focus back to, and the focus, which the element before
//   lost as it went, for the new one's first element.

import { attachModal } from '../primitives/modal/modal';
import { createMotionEnd } from '../primitives/motion-end/motion-end';
import { focusIsNowhere, isVisible, tabbablesIn } from '../primitives/focus/focus';
import { SIDE_SHEET_CLASS } from './side-sheet';

export interface SideSheetDomOptions {
  /** Escape or a click on the scrim asks to close a modal sheet. The adapter sets `open`. */
  onOpenChange: (open: boolean) => void;
  /** The sheet's closing motion ended, a modal or a standard one's, and it hasn't opened since. */
  onClosed?: () => void;
  /** The handle of the sheet's element before, as `modal` changes: this one takes over from it. */
  from?: SideSheetDomHandle;
}

export interface SideSheetDomHandle {
  /** Brings the sheet in line with `open`. Call it once attached, and whenever `open` changes. */
  sync(open: boolean): void;
  detach(): void;
}

/** Where a sheet's focus stands, which the next element of the sheet takes over */
interface FocusState {
  /** The element outside the sheet that had the focus as it came in */
  returning: HTMLElement | null;
  /**
   * Whether the focus is in the sheet. A browser drops it without an event as the sheet goes out
   * of reach, or out of the page, so this stays true then.
   */
  inside: boolean;
}

const states = new WeakMap<SideSheetDomHandle, FocusState>();

const CONTENT = `.${SIDE_SHEET_CLASS.content}`;

/**
 * `root` is the sheet's root, as `createSideSheet` renders it: a `<dialog>` for a modal sheet. It
 * finds the content by its class, to start it at its top. Call `sync(open)` once attached and as
 * `open` changes. As `modal` changes, attach to the new root, with the handle before as `from`.
 */
export function attachSideSheet(
  root: HTMLElement,
  options: SideSheetDomOptions,
): SideSheetDomHandle {
  const document = root.ownerDocument;
  const view = document.defaultView!;
  const before = options.from && states.get(options.from);
  const state: FocusState = { returning: before?.returning ?? null, inside: false };

  const lost = () => focusIsNowhere(document) || root.contains(document.activeElement);
  const inReach = (element: HTMLElement | null): element is HTMLElement =>
    !!element?.isConnected && isVisible(element) && !element.closest('[inert]');

  /** Whether this sheet is giving its first element the focus the element before lost */
  let taking = false;
  const onFocusIn = (event: FocusEvent) => {
    state.inside = true;
    const from = event.relatedTarget;
    if (from instanceof view.HTMLElement && !root.contains(from)) state.returning = from;
    // From nowhere, nothing to give it back to
    else if (!from && !taking) state.returning = null;
  };
  const onFocusOut = () => {
    queueMicrotask(() => (state.inside = root.contains(document.activeElement)));
  };
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);

  /** Whether a standard sheet is open, as `sync` last had it */
  let opened = false;
  /** The end of a standard sheet's closing motion: its transitions and what it holds */
  const closing = createMotionEnd(root, { subtree: true });

  const dialog = root instanceof view.HTMLDialogElement ? root : undefined;
  const modal = dialog
    ? attachModal(dialog, {
        onClose: () => options.onOpenChange(false),
        onClosed: () => options.onClosed?.(),
      })
    : undefined;

  const handle: SideSheetDomHandle = {
    sync(open) {
      if (dialog && modal) {
        if (open && !dialog.open) {
          modal.show();
          const content = dialog.querySelector<HTMLElement>(CONTENT);
          if (content) content.scrollTop = 0;
        } else if (!open) {
          modal.hide();
        }
        return;
      }
      // A standard sheet
      if (open !== opened) {
        opened = open;
        if (open) closing.cancel();
        else closing.wait(() => options.onClosed?.());
      }
      // The focus the element before lost goes to this one, while it is open.
      if (before?.inside && open && lost()) {
        before.inside = false;
        taking = true;
        tabbablesIn(root)[0]?.focus();
        taking = false;
        return;
      }
      if (open || !state.inside) return;
      state.inside = false;
      if (lost() && inReach(state.returning)) state.returning.focus();
    },
    detach() {
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      // Gone before its closing motion ended, as turned modal: the closing is over.
      if (closing.waiting()) {
        closing.cancel();
        options.onClosed?.();
      }
      modal?.detach();
    },
  };
  states.set(handle, state);
  return handle;
}
