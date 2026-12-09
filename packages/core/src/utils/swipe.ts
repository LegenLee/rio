// What cards and list items that swipe share with `primitives/swipe`: the sides, the modes, and
// where an item rests.

import type { PartAttrs } from '../parts';

/** The sides an item's actions sit at, behind it: they show as it moves the other way. */
export const SWIPE_SIDES = ['start', 'end'] as const;
export type SwipeSide = (typeof SWIPE_SIDES)[number];

/**
 * What a swipe does: reveals the actions, which stay open; swipes the item away; or reveals them,
 * and, swiped on past them, swipes it away.
 */
export const SWIPE_MODES = ['reveal', 'dismiss', 'reveal-dismiss'] as const;
export type SwipeMode = (typeof SWIPE_MODES)[number];

/** The width of each side's actions, as measured, in px: where the item rests with them open */
export type SwipeWidths = Partial<Record<SwipeSide, number>>;

/**
 * Where an item rests, its actions open on a side or closed, as the parts render it on the root:
 * `--rio-swipe-rest`, in px, positive toward the inline end
 */
export function swipeRest(
  revealed: SwipeSide | undefined,
  widths: SwipeWidths | undefined,
): string | undefined {
  const width = revealed && widths?.[revealed];
  return width ? `${revealed === 'start' ? width : -width}px` : undefined;
}

/**
 * The actions behind a side of an item that swipes (`attachSwipe`), for cards and list items: out
 * of reach until that side is open, and always where a swipe only takes the item away, as what
 * shows there then only says what the swipe does.
 */
export function swipeActionsAttrs(
  className: string,
  side: SwipeSide,
  mode: SwipeMode,
  revealed: SwipeSide | undefined,
): PartAttrs {
  return {
    class: className,
    'data-swipe-actions': side,
    inert: mode !== 'dismiss' && revealed === side ? undefined : '',
  };
}
