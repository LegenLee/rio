// A finger swiping across an element, for the components that swipe (`attachSwipe`).

/** No springs: a swiped item goes to its stop at once. */
export const NO_SPRINGS = {
  '--rio-motion-fast-spatial-stiffness': 'none',
  '--rio-motion-standard-fast-spatial-stiffness': 'none',
};

const touch = (element: Element, type: string, clientX: number, clientY: number) =>
  element.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 11,
      pointerType: 'touch',
      clientX,
      clientY,
    }),
  );

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Presses a finger on the middle of `element`, moves it `dx` sideways in steps, and lets go: after
 * holding still, so it goes to the nearest stop, or at once, a fling (`hold: false`). With
 * `release: false`, it holds on, for a look mid-swipe; `release()` lets go.
 */
export async function swipe(
  element: Element,
  dx: number,
  { hold = true, release = true } = {},
): Promise<{ release: () => void }> {
  const { left, top, width, height } = element.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  touch(element, 'pointerdown', x, y);
  for (let step = 1; step <= 4; step++) touch(element, 'pointermove', x + (dx * step) / 4, y);
  const letGo = () => touch(element, 'pointerup', x + dx, y);
  if (!release) return { release: letGo };
  if (hold) await wait(130);
  letGo();
  return { release: letGo };
}
