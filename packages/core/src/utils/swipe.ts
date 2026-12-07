import type { SwipeMode, SwipeSide } from '../primitives/swipe/swipe';
import type { PartAttrs } from '../parts';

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
