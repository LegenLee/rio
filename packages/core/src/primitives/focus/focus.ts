// What the focus can reach in the DOM: the elements Tab stops at, and whether an element is shown,
// or has a box at all. And where the focus is: nowhere, or in an element, also as what had it there
// has just gone.

const TABBABLE = [
  'a[href]',
  'area[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'iframe',
  'audio[controls]',
  'video[controls]',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

/** Whether an element is a radio button */
export const isRadio = (element: Element): element is HTMLInputElement =>
  element.localName === 'input' && (element as HTMLInputElement).type === 'radio';

/** Whether an element has a box: rendered, though `visibility` may hide it */
export const hasBox = (element: Element) => element.getClientRects().length > 0;

/** Whether an element is shown: rendered, and not hidden by `visibility` */
export const isVisible = (element: HTMLElement) =>
  typeof element.checkVisibility === 'function'
    ? element.checkVisibility({ visibilityProperty: true })
    : hasBox(element);

/**
 * The elements Tab stops at in `root`, in order: enabled, shown, and not inert. Tab stops at one
 * radio button of a group: the checked one, or else the first. Elements inside shadow roots aren't
 * found.
 */
export const tabbablesIn = (root: HTMLElement) => {
  const all = [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (element) =>
      // Chromium reads an editable element's `tabIndex` as -1 without `tabindex`, though Tab stops
      // at it.
      (element.tabIndex >= 0 || (element.isContentEditable && !element.hasAttribute('tabindex'))) &&
      !element.matches(':disabled') &&
      !element.closest('[inert]') &&
      isVisible(element),
  );
  return all.filter((element) => {
    if (!isRadio(element) || !element.name) return true;
    const group = all.filter(
      (other) => isRadio(other) && other.name === element.name && other.form === element.form,
    ) as HTMLInputElement[];
    const checked = group.find((radio) => radio.checked);
    return element === (checked ?? group[0]);
  });
};

/**
 * Whether the focus is nowhere: on no element, back on the body, or on an element gone from the
 * page, as after the focused element was taken out.
 */
export function focusIsNowhere(document: Document): boolean {
  const active = document.activeElement;
  return !active || active === document.body || !active.isConnected;
}

export interface FocusWithinHandle {
  /** Whether the focus is in the element, or was until what had it there went, just now */
  held(): boolean;
  detach(): void;
}

/**
 * Follows the focus in `root`, for a list that closes in the render that takes out the item chosen
 * in it, as one that another takes the place of: the focus is nowhere by then, and `held()` still
 * tells that it was in the list, so the list gives it back. Not once the focus has left on its own,
 * as with a click elsewhere.
 */
export function attachFocusWithin(root: HTMLElement): FocusWithinHandle {
  const document = root.ownerDocument;
  /** Whether the focus is inside, as last seen */
  let inside = false;
  const onFocusIn = () => (inside = true);
  // Chromium sends `focusout` as the focused element leaves the page, where another browser may
  // send nothing. Settled a microtask later, after the render that took the element out.
  const onFocusOut = () => {
    queueMicrotask(() => (inside = root.contains(document.activeElement)));
  };
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  return {
    held: () => root.contains(document.activeElement) || (inside && focusIsNowhere(document)),
    detach() {
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
    },
  };
}
