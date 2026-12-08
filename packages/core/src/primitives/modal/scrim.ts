// A click on the scrim of a `<dialog>` shown with `showModal()`, as a dialog or a modal navigation
// rail takes it to close. A click on the `::backdrop` targets the dialog, outside its box. A press
// that starts in the dialog and ends on the scrim, as selecting text may, isn't a click on the
// scrim, nor is a press that starts while another overlay covers the dialog: that one is the other
// overlay's. Each press is seen while capturing, even one that something inside keeps from
// bubbling, as a menu does.

export interface ScrimClickOptions {
  /** Whether another overlay covers the dialog, as `attachOverlay`'s `covered()` tells */
  covered: () => boolean;
  /** A press started and ended on the scrim. */
  onClick: () => void;
}

export interface ScrimClickHandle {
  detach(): void;
}

/** Calls `onClick` at a click on the scrim of `dialog`, shown with `showModal()`. */
export function attachScrimClick(
  dialog: HTMLElement,
  options: ScrimClickOptions,
): ScrimClickHandle {
  const onScrim = (event: MouseEvent) => {
    if (event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  };
  let pressed = false;
  const onPointerDown = (event: PointerEvent) => {
    pressed = onScrim(event) && !options.covered();
  };
  const onClick = (event: MouseEvent) => {
    const started = pressed;
    pressed = false;
    if (started && onScrim(event)) options.onClick();
  };
  dialog.addEventListener('pointerdown', onPointerDown, { capture: true });
  dialog.addEventListener('click', onClick);
  return {
    detach() {
      dialog.removeEventListener('pointerdown', onPointerDown, { capture: true });
      dialog.removeEventListener('click', onClick);
    },
  };
}
