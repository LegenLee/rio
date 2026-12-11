// A finger, or a mouse, swiping across an element, for the components that swipe (`attachSwipe`).

/** No springs: a swiped item goes to its stop at once. */
export const NO_SPRINGS = {
  '--rio-motion-fast-spatial-stiffness': 'none',
  '--rio-motion-standard-fast-spatial-stiffness': 'none',
};

/** A pointer's event, a mouse's main button held but on its up, as a browser sends it */
const press = (
  element: Element,
  type: string,
  pointerType: string,
  clientX: number,
  clientY: number,
) =>
  element.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 11,
      pointerType,
      clientX,
      clientY,
      button: type === 'pointermove' ? -1 : 0,
      buttons: type === 'pointerup' ? 0 : 1,
    }),
  );

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Presses a finger, or another pointer (`pointerType`), on the middle of `element`, moves it `dx`
 * sideways in steps, and lets go: after holding still, so it goes to the nearest stop, or at once,
 * a fling (`hold: false`). With `release: false`, it holds on, for a look mid-swipe; `release()`
 * lets go.
 */
export async function swipe(
  element: Element,
  dx: number,
  { hold = true, release = true, pointerType = 'touch' } = {},
): Promise<{ release: () => void }> {
  const { left, top, width, height } = element.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  press(element, 'pointerdown', pointerType, x, y);
  for (let step = 1; step <= 4; step++) {
    press(element, 'pointermove', pointerType, x + (dx * step) / 4, y);
  }
  const letGo = () => press(element, 'pointerup', pointerType, x + dx, y);
  if (!release) return { release: letGo };
  if (hold) await wait(130);
  letGo();
  return { release: letGo };
}

/**
 * A trackpad's sideways scroll over `element`, `dx` in steps, after a pause, as the scroll's first
 * events come, and then another, as the fingers lift. Positive `dx` scrolls toward the right, and
 * moves what follows it to the left.
 */
export async function scrollSideways(element: Element, dx: number): Promise<void> {
  await wait(110);
  for (let step = 1; step <= 4; step++) {
    element.dispatchEvent(
      new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaX: dx / 4 }),
    );
  }
  await wait(130);
}
