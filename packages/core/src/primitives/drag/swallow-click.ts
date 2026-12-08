// Swallows the click that follows the end of a drag, so the drag doesn't also count as a click on
// what it was dragged over, for attachDrag and the list's reorder. A new press's click, however
// soon, is its own. Not exported from the package: a helper of those two.

/** How long to wait for the click that follows a drag before giving up on swallowing it */
const CLICK_WINDOW_MS = 400;

/**
 * Swallows the next click on `element`, within a moment, unless a press comes first. Returns what
 * stops it early, as a detach does, so no listener outlives what set it.
 */
export function swallowNextClick(element: HTMLElement): () => void {
  const stop = () => {
    clearTimeout(timer);
    element.removeEventListener('click', swallow, { capture: true });
    element.removeEventListener('pointerdown', stop, { capture: true });
  };
  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
  };
  element.addEventListener('click', swallow, { capture: true });
  // The click of a press that comes first is the new press's.
  element.addEventListener('pointerdown', stop, { capture: true });
  const timer = setTimeout(stop, CLICK_WINDOW_MS);
  return stop;
}
