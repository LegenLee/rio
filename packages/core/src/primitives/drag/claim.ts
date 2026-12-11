// Which of the behaviors around one another takes a press, as a switch's handle in a list item
// that swipes, in a sheet whose content drags. Each behavior that may take the press enters it as
// the press goes down, which reaches the innermost element first, so they enter from the inside
// out. One about to take the press waits while one inside it may still take it, and once one
// takes it, the others give it up: what is inside an element comes before the element, and the
// element before what drags or scrolls around it. For attachDrag, the slider, and the list's
// reorder. Not exported from the package: a helper of those.
//
// A press is its `pointerdown` event, which each listener hears: a mouse's pointer is the same for
// every press, and a press whose up never came leaves nothing to the next.

/** A behavior tracking a press, among the others that track it */
export interface PressClaim {
  /**
   * Whether a behavior inside this one may still take the press, as the pointer moves (`move`), so
   * this one waits for it: one whose element the pointer is over. A mouse's moves go to what is
   * under it, so a behavior the mouse left before it took the press hears no more of them.
   */
  waits(move: Event): boolean;
  /** Takes the press: each other behavior tracking it gives it up (`lost`) */
  take(): void;
  /** Leaves the press to the others, as the behavior gives it up, or the press ends */
  leave(): void;
}

interface Tracker {
  element: Element;
  state: 'tracking' | 'taken' | 'left';
  lost: () => void;
}

/** The behaviors tracking each press, inside out, by its `pointerdown` */
const presses = new WeakMap<Event, Tracker[]>();

/**
 * Enters a behavior on `element` tracking the press `down` starts, from its `pointerdown`
 * listener: `lost` is called as another behavior takes the press. None when one inside has taken
 * it already, so this one leaves it alone.
 */
export function trackPress(
  down: PointerEvent,
  element: Element,
  lost: () => void,
): PressClaim | undefined {
  let trackers = presses.get(down);
  if (!trackers) presses.set(down, (trackers = []));
  if (trackers.some((tracker) => tracker.state === 'taken')) return undefined;
  const own: Tracker = { element, state: 'tracking', lost };
  trackers.push(own);
  const inner = trackers.slice(0, -1);
  return {
    waits(move) {
      const path = move.composedPath();
      return inner.some((other) => other.state === 'tracking' && path.includes(other.element));
    },
    take() {
      if (own.state !== 'tracking') return;
      own.state = 'taken';
      for (const other of trackers) {
        if (other === own || other.state !== 'tracking') continue;
        other.state = 'left';
        other.lost();
      }
    },
    leave() {
      own.state = 'left';
    },
  };
}
