// The keys of a navigation's destinations, as the navigation rail and the navigation bar take them,
// besides Tab, which goes through every destination:
// - Space follows a link destination, as Enter does, the way it presses a button one.
// - The arrow keys along the navigation move the focus between its destinations, wrapping around at
//   the ends, and Home and End go to the first and the last. A destination that doesn't show is
//   skipped. Along a horizontal navigation, the arrows go the way the line goes: right to left, the
//   left arrow goes to the next one.
// - A key with Alt, Ctrl, Meta, or Shift, or one handled already, is left alone.

import { isVisible } from '../../utils/focus';
import { hasModifier } from '../../utils/keyboard';
import { isRtl } from '../direction/direction';

export interface DestinationKeysOptions {
  /** Selects a destination's action, the `<a>` or `<button>` the focus is on */
  action: string;
  /** What holds the destinations the arrows move between, from the action with the focus */
  group: (action: HTMLElement) => Element | null;
  /** The way the destinations run */
  axis: 'horizontal' | 'vertical';
}

/** Call it with each `keydown` in the navigation. */
export function handleDestinationKeys(event: KeyboardEvent, options: DestinationKeysOptions): void {
  if (event.defaultPrevented || hasModifier(event) || event.shiftKey) return;
  const action = (event.target as HTMLElement).closest?.<HTMLElement>(options.action);
  if (!action) return;
  if (event.key === ' ' && action instanceof HTMLAnchorElement && action.hasAttribute('href')) {
    event.preventDefault();
    action.click();
    return;
  }
  const [back, forth] =
    options.axis === 'vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
  if (![back, forth, 'Home', 'End'].includes(event.key)) return;
  const group = options.group(action);
  const list = [...(group?.querySelectorAll<HTMLElement>(options.action) ?? [])].filter(isVisible);
  const index = list.indexOf(action);
  if (index < 0) return;
  let next: number;
  if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = list.length - 1;
  else {
    const reversed = options.axis === 'horizontal' && isRtl(action);
    const forward = (event.key === forth) !== reversed;
    next = (index + (forward ? 1 : -1) + list.length) % list.length;
  }
  event.preventDefault();
  list[next]!.focus();
}
