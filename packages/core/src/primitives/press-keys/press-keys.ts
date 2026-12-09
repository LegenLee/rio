// A button's and a link's keys, for an element that acts as one but can't be one, as a card or a
// carousel item that holds headings, images, and blocks: an element with `role="button"` gets a
// `<button>`'s keys, which the browser gives it none of, Enter clicking it as the key goes down
// and Space as it comes up; a link follows itself with Space too, as the key goes down, as Enter
// does, once however long the key is held (`followLinkOnSpace`, which a navigation's and a list's
// links take too). Space going down scrolls nothing. A key a control inside handled, or one held
// with a modifier, is left alone.

import { hasModifier } from '../../utils/keyboard';

/** Whether an element is a link the browser follows: an `<a>` with `href` */
const isLink = (element: Element) => element.localName === 'a' && element.hasAttribute('href');

/**
 * For a `keydown` on `element`: Space on a link follows it as the key goes down, as Enter does,
 * once however long the key is held, and scrolls nothing. Whether it was Space on a link.
 */
export function followLinkOnSpace(event: KeyboardEvent, element: HTMLElement): boolean {
  if (event.key !== ' ' || !isLink(element)) return false;
  event.preventDefault();
  if (!event.repeat) element.click();
  return true;
}

export interface PressKeysHandle {
  detach(): void;
}

/**
 * Gives `root` a `<button>`'s keys while it has `role="button"` and isn't `aria-disabled`, or a
 * link's while it is an `<a>` with `href`.
 */
export function attachPressKeys(root: HTMLElement): PressKeysHandle {
  const button = () =>
    root.getAttribute('role') === 'button' && root.getAttribute('aria-disabled') !== 'true';
  const own = (event: KeyboardEvent) =>
    event.target === root && !event.defaultPrevented && !hasModifier(event);
  /** Whether Space went down on the element, for its coming up to click it */
  let spacing = false;
  const onKeydown = (event: KeyboardEvent) => {
    if (!own(event) || followLinkOnSpace(event, root)) return;
    if (event.key === 'Enter' && button()) {
      event.preventDefault();
      root.click();
    } else if (event.key === ' ' && button()) {
      event.preventDefault();
      spacing = true;
    }
  };
  const onKeyup = (event: KeyboardEvent) => {
    if (event.key !== ' ' || !spacing) return;
    spacing = false;
    if (!own(event)) return;
    event.preventDefault();
    root.click();
  };
  const onBlur = () => (spacing = false);
  root.addEventListener('keydown', onKeydown);
  root.addEventListener('keyup', onKeyup);
  root.addEventListener('blur', onBlur);
  return {
    detach() {
      root.removeEventListener('keydown', onKeydown);
      root.removeEventListener('keyup', onKeyup);
      root.removeEventListener('blur', onBlur);
    },
  };
}
