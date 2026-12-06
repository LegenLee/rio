// The tabs' behavior in the DOM: the keys, the active indicator moving to the selected tab, and a
// scrollable row bringing it into view.
//
// - The arrow keys along the row move the focus between the tabs, wrapping around at the ends, and
//   Home and End go to the first and the last, the way the line goes right to left too
//   (`primitives/destination-keys`). They only move the focus: Space or Enter selects, as the
//   spec's keyboard has it ("Don't use Space/Enter for navigating tabs").
// - Each tab draws its own indicator where it sits, so a page draws the selected one right before
//   any script runs, and keeps it in place as the row changes size. As the selection moves, the
//   newly selected tab's indicator comes from where the indicator was, its two ends on two springs:
//   the end leading the way on the theme's default spatial spring, the other on its slow spatial
//   one, so it stretches on the way and gathers as it lands. Turned
//   back part way, it goes on from where it is. Under reduced motion, or without the theme's
//   springs, it moves at once.
// - A scrollable row brings the selected tab to its middle as far as it can scroll, smoothly unless
//   motion is reduced, and at once as it first shows: as it is attached, or later as it gets its
//   size, for a row hidden at first, as in a closed dialog.

import { handleDestinationKeys } from '../primitives/destination-keys/destination-keys';
import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import { createSpring, readSpringParams } from '../primitives/spring/spring';

export interface TabsDomOptions {
  /** Whether the row scrolls (`createTabs`'s `scrollable`) */
  scrollable: () => boolean;
}

export interface TabsDomHandle {
  /** Follows the selected tab after each render: moves the indicator, and scrolls to it. */
  sync(): void;
  detach(): void;
}

/** The tabs the keys move between: a disabled one can't take the focus. */
const TAB = '[role="tab"]:not(:disabled)';

/** An indicator's ends, from the tab list's start, in px */
interface Span {
  left: number;
  right: number;
}

export function attachTabs(
  root: HTMLElement,
  list: HTMLElement,
  options: TabsDomOptions,
): TabsDomHandle {
  /** The tab the indicator is at, or heads for */
  let current: HTMLElement | null = null;
  /** The indicator that moves, until it lands */
  let moving: HTMLElement | undefined;
  /** Where the moving indicator lands */
  let goal: Span | undefined;

  const indicatorOf = (tab: Element) => tab.querySelector<HTMLElement>('.rio-tab__indicator');
  /** Where an indicator sits, from its tab's place */
  const spanOf = (indicator: HTMLElement): Span => {
    const box = indicator.getBoundingClientRect();
    const start = list.getBoundingClientRect().left;
    return { left: box.left - start, right: box.right - start };
  };

  const draw = () => {
    if (!moving || !goal) return;
    const left = ends.left.value;
    const right = ends.right.value;
    // The indicator is centered where it sits: it keeps its middle, and moves from there.
    moving.style.width = `${right - left}px`;
    moving.style.translate = `${(left + right) / 2 - (goal.left + goal.right) / 2}px 0`;
  };
  const land = () => {
    if (ends.left.moving || ends.right.moving) return;
    moving?.style.removeProperty('width');
    moving?.style.removeProperty('translate');
    moving = undefined;
    goal = undefined;
  };
  const ends = {
    left: createSpring({ value: 0, onUpdate: draw, onRest: land }),
    right: createSpring({ value: 0, onUpdate: draw, onRest: land }),
  };

  /** Where the indicator is now: part way, or at the tab it sits under */
  const now = (from: HTMLElement): Span | undefined => {
    if (moving) return { left: ends.left.value, right: ends.right.value };
    const indicator = indicatorOf(from);
    return indicator?.isConnected ? spanOf(indicator) : undefined;
  };

  const move = (from: HTMLElement, to: HTMLElement) => {
    const start = now(from);
    const indicator = indicatorOf(to);
    // The one moving stops where it is, and the new one takes over from there.
    if (moving) {
      ends.left.stop();
      ends.right.stop();
      const previous = moving;
      moving = undefined;
      previous.style.removeProperty('width');
      previous.style.removeProperty('translate');
    }
    if (!start || !indicator) return;
    const lead = readSpringParams(list, 'default-spatial');
    const trail = readSpringParams(list, 'slow-spatial');
    if (!lead || !trail || prefersReducedMotion()) return;
    const end = spanOf(indicator);
    // The end on the way leads.
    const forward = end.left + end.right > start.left + start.right;
    ends.left.jump(start.left);
    ends.right.jump(start.right);
    moving = indicator;
    goal = end;
    draw();
    ends.left.to(end.left, forward ? trail : lead);
    ends.right.to(end.right, forward ? lead : trail);
  };

  /** Brings a tab to the middle of a scrollable row, as far as the row scrolls. */
  const reveal = (tab: HTMLElement, smooth: boolean) => {
    if (!options.scrollable()) return;
    const row = root.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    const left = root.scrollLeft + box.left - row.left - (row.width - box.width) / 2;
    const behavior = smooth && !prefersReducedMotion() ? 'smooth' : 'instant';
    root.scrollTo({ left, behavior });
  };

  const onKeydown = (event: KeyboardEvent) =>
    handleDestinationKeys(event, { action: TAB, group: () => list, axis: 'horizontal' });
  list.addEventListener('keydown', onKeydown);

  // A row without a size can't scroll: it brings the selected tab in once it has one.
  let shown = root.clientWidth > 0;
  const resizes = new ResizeObserver(() => {
    const now = root.clientWidth > 0;
    if (now && !shown && current) reveal(current, false);
    shown = now;
  });
  resizes.observe(root);

  const sync = () => {
    const selected = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (selected === current) return;
    const previous = current;
    current = selected;
    if (!selected) return;
    if (previous) move(previous, selected);
    reveal(selected, previous !== null);
  };
  sync();

  return {
    sync,
    detach() {
      list.removeEventListener('keydown', onKeydown);
      resizes.disconnect();
      ends.left.stop();
      ends.right.stop();
      moving?.style.removeProperty('width');
      moving?.style.removeProperty('translate');
      moving = undefined;
    },
  };
}
