// What the focus can reach in the DOM: the elements Tab stops at, and whether an element is shown,
// or has a box at all.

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
