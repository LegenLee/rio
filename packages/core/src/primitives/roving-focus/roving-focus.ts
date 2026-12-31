// The focus moving through a group of elements, as a chip set's, a list's, a toolbar's, and a
// navigation's.
//
// `moveFocus`: the arrow keys along the group move the focus to the next element or the one before
// it, and Home and End to the first and the last. Along a row, the arrows go the way the line
// goes: right to left, the left arrow goes to the next one. A group that takes both arrows, as a
// list, goes on with Down and Right, back with Up and Left. At the ends, they wrap around, or stop.
//
// `attachTabStop`: a group that is one stop in the tab order, its elements' `tabindex` rendered
// from a key the adapter keeps.
// - The tab stop is the key of the element the focus is on, which it reports (`onTabStopChange`).
//   Until the focus comes in, and after the stop's element leaves, it is where Tab enters: the
//   first element's key, or the group's choice (`entry`).
// - When the element with the focus goes away, the focus goes to the one with the key that takes
//   its key's place, or the one before it if it was the last. One removed after the focus has left
//   leaves the focus where it is.
// - A group can bring the stop back to where Tab enters as the focus leaves it, and keep it there
//   as that moves, as with a list's selected item, until the focus comes in again (`returns`).

import { focusIsNowhere } from '../focus/focus';

export interface MoveFocusOptions {
  /** The way the elements run: a row, a column, or both, as a list's arrows */
  axis: 'horizontal' | 'vertical' | 'both';
  /** Whether the line goes right to left, which turns the horizontal arrows around */
  rtl: boolean;
  /** Whether the arrows go round at the ends. Defaults to true. */
  wrap?: boolean;
  /** Whether Home and End go to the first and the last. Defaults to true. */
  ends?: boolean;
}

/**
 * Moves the focus from `items[index]` for an arrow key, Home, or End, and cancels the key; whether
 * it took the key. Past an end without wrapping, it takes nothing.
 */
export function moveFocus(
  event: KeyboardEvent,
  items: readonly HTMLElement[],
  index: number,
  options: MoveFocusOptions,
): boolean {
  const { axis, rtl, wrap = true, ends = true } = options;
  const horizontal = axis !== 'vertical';
  const vertical = axis !== 'horizontal';
  const step: Record<string, number> = {
    ...(horizontal ? { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 } : {}),
    ...(vertical ? { ArrowDown: 1, ArrowUp: -1 } : {}),
  };
  const count = items.length;
  let next: number | undefined;
  if (ends && event.key === 'Home') next = 0;
  else if (ends && event.key === 'End') next = count - 1;
  else if (event.key in step) {
    const to = index + step[event.key]!;
    next = wrap ? (to + count) % count : to;
  }
  const target = next === undefined ? undefined : items[next];
  if (!target) return false;
  event.preventDefault();
  target.focus();
  return true;
}

export interface TabStopOptions {
  /** The elements the focus moves through, in order */
  stops: () => HTMLElement[];
  /** The key of the tab stop an element stands for; elements may share one, as a chip's parts */
  keyOf: (stop: HTMLElement) => string;
  /** The key the tab stop is on, as the adapter has it */
  tabStop: () => string | undefined;
  /** The tab stop moved to another key, or to none when the group has no element */
  onTabStopChange: (key: string | undefined) => void;
  /** Where Tab enters, of the keys there are. Without it, the first. */
  entry?: (keys: string[]) => string | undefined;
  /** Whether the stop is where Tab enters whenever the focus is outside the group */
  returns?: boolean;
}

export interface TabStopHandle {
  /** Checks the tab stop against the elements, and gives a removed one's focus on. */
  sync(): void;
  detach(): void;
}

/** `root` holds the group's elements. */
export function attachTabStop(root: HTMLElement, options: TabStopOptions): TabStopHandle {
  const document = root.ownerDocument;
  const keys = () => [...new Set(options.stops().map(options.keyOf))];
  const entry = (all: string[]) => (options.entry ? options.entry(all) : all[0]);
  const report = (key: string | undefined) => {
    if (key !== options.tabStop()) options.onTabStopChange(key);
  };
  /** The element the focus was last on, and its key's place among the keys */
  let last: { element: HTMLElement; at: number } | undefined;

  const sync = () => {
    const all = keys();
    if (last && !last.element.isConnected) {
      const { at } = last;
      last = undefined;
      if (focusIsNowhere(document) && all.length > 0) {
        const key = all[Math.min(at, all.length - 1)];
        // The focus event reports the new tab stop.
        options
          .stops()
          .find((stop) => options.keyOf(stop) === key)
          ?.focus();
        return;
      }
    }
    const stop = options.tabStop();
    const outside = options.returns && !root.contains(document.activeElement);
    if (outside || stop === undefined || !all.includes(stop)) report(entry(all));
  };

  const onFocusIn = (event: FocusEvent) => {
    const element = event.target as HTMLElement;
    if (!options.stops().includes(element)) return;
    const key = options.keyOf(element);
    last = { element, at: keys().indexOf(key) };
    report(key);
  };

  // The focus left the group, so an element removed later didn't have it. The focus also goes as
  // the focused element is removed, while it is still in the document; the removal reaches `sync`
  // first, so the forgetting waits for the next task.
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  const onFocusOut = (event: FocusEvent) => {
    if (root.contains(event.relatedTarget as Node | null)) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      if (root.contains(document.activeElement)) return;
      if (last?.element.isConnected) last = undefined;
      if (options.returns) {
        const all = keys();
        if (all.length) report(entry(all));
      }
    });
  };

  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  sync();

  return {
    sync,
    detach() {
      clearTimeout(leaveTimer);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
    },
  };
}
