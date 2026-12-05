import { afterEach, describe, expect, test, vi } from 'vitest';
import { attachScrimClick } from './scrim';

afterEach(() => document.body.replaceChildren());

/** A modal dialog, 200px square in the middle of the window */
const setup = (covered = false) => {
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'inline-size: 200px; block-size: 200px; padding: 0';
  document.body.append(dialog);
  dialog.showModal();
  const onClick = vi.fn();
  const handle = attachScrimClick(dialog, { covered: () => covered, onClick });
  const box = dialog.getBoundingClientRect();
  const outside = { clientX: box.left - 20, clientY: box.top - 20 };
  const inside = { clientX: box.left + 20, clientY: box.top + 20 };
  const press = (down: typeof inside, up: typeof inside) => {
    dialog.dispatchEvent(new PointerEvent('pointerdown', { ...down, bubbles: true }));
    dialog.dispatchEvent(new MouseEvent('click', { ...up, bubbles: true }));
  };
  return { dialog, onClick, handle, outside, inside, press };
};

describe('attachScrimClick', () => {
  test('a press that starts and ends on the scrim', () => {
    const { onClick, press, outside } = setup();
    press(outside, outside);
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('not a press in the dialog, nor one that starts there and ends on the scrim', () => {
    const { onClick, press, outside, inside } = setup();
    press(inside, inside);
    press(inside, outside);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('not a press while another overlay covers the dialog', () => {
    const { onClick, press, outside } = setup(true);
    press(outside, outside);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('nothing once detached', () => {
    const { onClick, press, outside, handle } = setup();
    handle.detach();
    press(outside, outside);
    expect(onClick).not.toHaveBeenCalled();
  });
});
