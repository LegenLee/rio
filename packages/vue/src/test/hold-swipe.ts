// A finger held mid-swipe on an element, for a screenshot of an item on its way (`attachSwipe`).

/** Presses a touch on the middle of `element` and moves it `dx` sideways, without letting go. */
export function holdSwipe(element: Element, dx: number) {
  const { left, top, width, height } = element.getBoundingClientRect();
  const touch = (type: string, clientX: number) =>
    element.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        isPrimary: true,
        pointerId: 21,
        pointerType: 'touch',
        clientX,
        clientY: top + height / 2,
      }),
    );
  const x = left + width / 2;
  touch('pointerdown', x);
  for (let step = 1; step <= 4; step++) touch('pointermove', x + (dx * step) / 4);
}
