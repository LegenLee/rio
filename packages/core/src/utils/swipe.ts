// What cards and list items that swipe share: where an item rests, and the actions behind a side,
// by `primitives/swipe`'s sides and modes.

import type { PartAttrs } from '../parts';
import type { SwipeMode, SwipeSide, SwipeWidths } from '../primitives/swipe/swipe';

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
