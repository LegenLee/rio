// The focus given back as an element in the page goes out of reach, for the sheets: a standard one
// that closes with the focus in it, as from its own button, would otherwise drop the focus to the
// page, and so would a sheet turned modal while open, whose `<dialog>` gives the focus back to
// where it was as it opened, nowhere, the standard sheet's element having gone. It keeps the
// element outside that had the focus last as the focus came in, and gives the focus back to it, if
// that is still in the page, shown, and not inert.
//
// As the focused element leaves the page, Chromium sends `focusout` at once, and as it goes out
// of reach, by the next frame; another browser may send nothing. So whether the focus is inside
// is as it was last seen, which `giveBack` reads as the element goes, and `handOver` as the one
// after it comes, both before that event's microtask settles it.
//
// An element may take over from another, as a sheet's new element as `modal` changes: the element
// to give the focus back to, and the focus, which the one before lost as it went.

import { focusIsNowhere, isVisible, tabbablesIn } from '../focus/focus';

/** Where an element's focus stands, which the element after it may take over */
interface FocusReturnState {
  /** The element outside that had the focus as it came in */
  returning: HTMLElement | null;
  /** Whether the focus is inside, as last seen */
  inside: boolean;
}

/** Where each element's focus stands, by the key it keeps it under, for the element after it */
const states = new WeakMap<object, FocusReturnState>();

export interface FocusReturnHandle {
  /** Whether the focus is lost, or in the element, which is about to go out of reach */
  lost(): boolean;
  /**
   * Whether the focus the element before (`from`) lost as it went comes to this one: it was in
   * that one, and is nowhere now. Only the first to ask hears so.
   */
  handOver(): boolean;
  /**
   * Gives the element the focus, its first element's, or as `move` moves it in, as a `<dialog>`
   * shown modally does: the focus that comes from nowhere keeps the element to give it back to.
   */
  take(move?: () => void): void;
  /**
   * The element goes out of reach: the focus inside, which it lost, goes back to the element that
   * had it last, if that is still in reach.
   */
  giveBack(): void;
  /**
   * Keeps where the focus stands under `key`, as the handle of the behavior on the element, for an
   * element that takes over from this one (`from`).
   */
  keep(key: object): void;
  detach(): void;
}

/**
 * `root` is the element that goes out of reach, as a standard sheet's as it closes. Call
 * `giveBack()` as it does. `from` is the key the element it takes over from kept its focus under
 * (`keep`), as the handle of a sheet's element before it.
 */
export function attachFocusReturn(
  root: HTMLElement,
  options: { from?: object } = {},
): FocusReturnHandle {
  const document = root.ownerDocument;
  const view = document.defaultView!;
  const before = options.from && states.get(options.from);
  const state: FocusReturnState = { returning: before?.returning ?? null, inside: false };

  const lost = () => focusIsNowhere(document) || root.contains(document.activeElement);
  const inReach = (element: HTMLElement | null): element is HTMLElement =>
    !!element?.isConnected && isVisible(element) && !element.closest('[inert]');

  /** Whether `take` is giving the root the focus */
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

  return {
    lost,
    handOver() {
      if (!before?.inside || !lost()) return false;
      before.inside = false;
      return true;
    },
    take(move = () => tabbablesIn(root)[0]?.focus()) {
      taking = true;
      try {
        move();
      } finally {
        taking = false;
      }
    },
    giveBack() {
      if (!state.inside) return;
      state.inside = false;
      if (lost() && inReach(state.returning)) state.returning.focus();
    },
    keep(key) {
      states.set(key, state);
    },
    detach() {
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
    },
  };
}
