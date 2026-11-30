// Keeps Tab and Shift+Tab inside a modal overlay, as a dialog or a modal navigation rail: from the
// last element Tab reaches, the focus goes round to the first, and from the first back to the
// last, instead of leaving for the browser's own UI. With nothing to move to, it stays.

import { tabbablesIn } from '../../utils/focus';
import { hasModifier } from '../../utils/keyboard';

/** Call it with each `keydown` in `container`; it acts only on an unhandled Tab at an edge. */
export function wrapTab(container: HTMLElement, event: KeyboardEvent): void {
  if (event.key !== 'Tab' || event.defaultPrevented || hasModifier(event)) return;
  const tabbables = tabbablesIn(container);
  const first = tabbables[0];
  const last = tabbables.at(-1);
  if (!first || !last) {
    event.preventDefault();
    return;
  }
  const focused = container.ownerDocument.activeElement;
  const atEdge = event.shiftKey ? focused === first || focused === container : focused === last;
  if (!atEdge) return;
  event.preventDefault();
  (event.shiftKey ? last : first).focus();
}
