import { afterEach, describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { attachModal, type ModalHandle, type ModalOptions } from './modal';

let handle: ModalHandle | undefined;

afterEach(() => {
  handle?.detach();
  handle = undefined;
  document.body.replaceChildren();
});

/** A 200px dialog with two buttons, a button outside it, and the modal attached */
const setup = (options: Partial<ModalOptions> = {}) => {
  const outside = document.body.appendChild(document.createElement('button'));
  outside.textContent = 'Outside';
  const dialog = document.body.appendChild(document.createElement('dialog'));
  dialog.style.cssText = 'inline-size: 200px; block-size: 200px; padding: 0';
  const [first, last] = ['First', 'Last'].map((text) => {
    const button = dialog.appendChild(document.createElement('button'));
    button.textContent = text;
    return button;
  });
  const onClose = vi.fn();
  handle = attachModal(dialog, { onClose, ...options });
  return { dialog, outside, first: first!, last: last!, onClose, handle };
};

const locked = () => document.documentElement.style.overflow === 'hidden';

describe('attachModal', () => {
  test('shows it modally, the page locked from scrolling, until it is hidden', () => {
    const { dialog, handle } = setup();
    handle.show();
    expect(dialog.matches(':modal')).toBe(true);
    expect(locked()).toBe(true);
    handle.hide();
    expect(dialog.open).toBe(false);
    expect(locked()).toBe(false);
  });

  test('Escape asks to close, the dialog still open', async () => {
    const { dialog, handle, first, onClose } = setup();
    handle.show();
    first.focus();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledWith('escape');
    expect(dialog.open).toBe(true);
  });

  test('a click on the scrim asks to close', async () => {
    const { handle, onClose } = setup();
    handle.show();
    await userEvent.click(document.body, { position: { x: 5, y: 5 } });
    expect(onClose).toHaveBeenCalledWith('scrim');
  });

  test('Tab goes round its elements', async () => {
    const { handle, first, last } = setup();
    handle.show();
    last.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(first);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(last);
  });

  test('reports the end of the closing motion and of what it settles, if it stays closed', async () => {
    let settled!: () => void;
    const onClosed = vi.fn();
    const { dialog, handle } = setup({
      onClosed,
      settle: () => new Promise<void>((resolve) => (settled = resolve)),
    });
    dialog.style.transition = 'opacity 200ms';
    handle.show();
    dialog.style.opacity = '0';
    handle.hide();
    await new Promise((resolve) => setTimeout(resolve, 300));
    // Its own motion is over; what it settles isn't.
    expect(onClosed).not.toHaveBeenCalled();
    settled();
    await vi.waitFor(() => expect(onClosed).toHaveBeenCalledOnce());
    // Shown again before the end: no report
    onClosed.mockClear();
    dialog.style.opacity = '1';
    handle.hide();
    handle.show();
    settled();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onClosed).not.toHaveBeenCalled();
  });

  test('detach lets the page scroll and reports nothing', async () => {
    const onClosed = vi.fn();
    const { handle } = setup({ onClosed });
    handle.show();
    handle.detach();
    expect(locked()).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(onClosed).not.toHaveBeenCalled();
  });
});
