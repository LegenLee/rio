// The chip set's behavior in the DOM.
//
// - The set is one stop in the tab order. Tab enters at one chip, and the arrow keys move the focus
//   through the chips and their remove buttons, wrapping around at the ends; Home and End go to
//   the first and the last. Right to left, the arrows go the other way.
// - The chip Tab enters at is the set's tab stop: the chip the focus was last on, which it reports
//   (`onTabStopChange`). Until the focus comes in, and after the tab stop's chip leaves or can no
//   longer take the focus, it is the first chip that can.
// - When the chip with the focus is removed, the focus goes to the chip that takes its place, or
//   to the one before it if it was the last. A chip removed after the focus has left the set
//   leaves the focus where it is.
// - The tab stop and the arrows are `primitives/roving-focus`'s.

import { isRtl } from '../primitives/direction/direction';
import { attachTabStop, moveFocus } from '../primitives/roving-focus/roving-focus';
import { hasModifier } from '../utils/keyboard';

export interface ChipSetDomOptions {
  /** The key of the chip the tab stop is on, as the adapter has it. */
  tabStop: () => string | undefined;
  /**
   * The tab stop moved to another chip, or to none when the set has no chip that takes focus. The
   * adapter keeps it for `createChipSet`'s `tabStop`, which the chips' parts render as `tabindex`.
   */
  onTabStopChange: (key: string | undefined) => void;
}

export interface ChipSetDomHandle {
  /** Checks the tab stop against the chips. Call it after each render. */
  sync(): void;
  detach(): void;
}

/**
 * `root` is the chip set's root. The elements the arrow keys go through carry `data-chip-focus`
 * with their chip's key, as the chips' parts write it. Call `sync()` after each render.
 */
export function attachChipSet(root: HTMLElement, options: ChipSetDomOptions): ChipSetDomHandle {
  const items = () => [...root.querySelectorAll<HTMLElement>('[data-chip-focus]')];
  const stop = attachTabStop(root, {
    stops: items,
    keyOf: (el) => el.dataset.chipFocus!,
    tabStop: options.tabStop,
    onTabStopChange: options.onTabStopChange,
  });

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event)) return;
    if (event.shiftKey) return;
    const list = items();
    const index = list.findIndex((el) => el.contains(event.target as Node));
    if (index < 0) return;
    moveFocus(event, list, index, { axis: 'horizontal', rtl: isRtl(root) });
  };

  // Chips come and go, and turn disabled, as the app renders them.
  const observer = new MutationObserver(() => stop.sync());
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-chip-focus'],
  });
  root.addEventListener('keydown', onKeydown);

  return {
    sync: () => stop.sync(),
    detach() {
      observer.disconnect();
      stop.detach();
      root.removeEventListener('keydown', onKeydown);
    },
  };
}
