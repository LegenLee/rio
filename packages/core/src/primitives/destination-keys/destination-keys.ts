// The keys of a navigation's destinations, as the navigation rail and the navigation bar take them,
// besides Tab, which goes through every destination:
// - Space follows a link destination, as Enter does, the way it presses a button one, once however
//   long the key is held.
// - The arrow keys along the navigation move the focus between its destinations, wrapping around at
//   the ends, and Home and End go to the first and the last. A destination that doesn't show is
//   skipped. Along a horizontal navigation, the arrows go the way the line goes: right to left, the
//   left arrow goes to the next one.
// - A key with Alt, Ctrl, Meta, or Shift, or one handled already, is left alone.

import { isVisible } from '../focus/focus';
import { hasModifier } from '../../utils/keyboard';
import { isRtl } from '../direction/direction';
import { moveFocus } from '../roving-focus/roving-focus';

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
    if (!event.repeat) action.click();
    return;
  }
  if (!/^(Arrow(Up|Down|Left|Right)|Home|End)$/.test(event.key)) return;
  const group = options.group(action);
  const list = [...(group?.querySelectorAll<HTMLElement>(options.action) ?? [])].filter(isVisible);
  const index = list.indexOf(action);
  if (index < 0) return;
  moveFocus(event, list, index, { axis: options.axis, rtl: isRtl(action) });
}
