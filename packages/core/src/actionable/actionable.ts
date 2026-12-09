// An element that acts as a whole, as a card or a carousel item: a link with `href`, a button for
// a press, which the adapter tells by its click listener, or neither. The button is an element
// with `role="button"`, which can hold headings, images, and blocks, as a `<button>` can't.

import type { CancelableEvent, PartAttrs } from '../parts';
import { linkAttrs } from '../utils/link';

/** What it is: a link with `href`, a button with a click listener, or neither */
export const actionKind = (
  href: string | undefined,
  listens: boolean | undefined,
): 'link' | 'button' | undefined => (href !== undefined ? 'link' : listens ? 'button' : undefined);

/** A link's or a button's attributes; while disabled, out of the tab order, as a disabled button */
export const actionAttrs = (
  kind: 'link' | 'button',
  href: string | undefined,
  disabled: boolean,
): PartAttrs =>
  kind === 'link'
    ? linkAttrs({ href, disabled })
    : {
        role: 'button',
        tabindex: disabled ? undefined : '0',
        'aria-disabled': disabled ? 'true' : undefined,
      };

/** A click on it: nothing for neither, canceled while disabled, and otherwise reported */
export function actionClick<E extends CancelableEvent>(
  event: E,
  action: { acts: boolean; disabled: boolean; onClick?: (event: E) => void },
) {
  if (!action.acts) return;
  if (action.disabled) {
    event.preventDefault();
    return;
  }
  action.onClick?.(event);
}
