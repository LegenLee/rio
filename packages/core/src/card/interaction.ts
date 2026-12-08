// An actionable card's keys in the DOM, from `primitives/press-keys`: a button card, an element
// with `role="button"`, gets a `<button>`'s keys, which the browser gives it none of: Enter clicks
// it as the key goes down, and Space as it comes up. A link card follows its link with Space too,
// as with Enter. Space going down scrolls nothing. A key a control inside handled, or one held
// with a modifier, is left alone.

import { attachPressKeys } from '../primitives/press-keys/press-keys';

export interface CardDomHandle {
  detach(): void;
}

/** An actionable card's keys: `root` is its root, a button card's or a link card's */
export function attachCard(root: HTMLElement): CardDomHandle {
  return attachPressKeys(root);
}
