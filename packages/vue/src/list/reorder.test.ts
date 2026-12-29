import {
  attachListReorder,
  type ListReorderDomHandle,
  type ListReorderDomOptions,
} from '@rio-m3e/core';
import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest';

// core's `attachListReorder` on plain elements, as a list's items stand: the moves, the pointer and
// the keys, and the scrolling. `List.test.ts` reorders through the component.

let handle: ListReorderDomHandle | undefined;
let root: HTMLElement;
let box: HTMLElement | undefined;

/** Four 50px items in a column, each with a button, the second with a handle */
const setup = (
  options: Partial<ListReorderDomOptions> = {},
  { scroller = false, disabled = '' } = {},
) => {
  root = document.createElement('div');
  for (const label of ['A', 'B', 'C', 'D']) {
    const item = document.createElement('div');
    item.className = 'rio-list-item';
    item.style.cssText = 'height: 50px;';
    if (label === disabled) item.setAttribute('data-disabled', '');
    item.innerHTML = `<button>${label}</button>`;
    if (label === 'B') item.insertAdjacentHTML('beforeend', '<span data-reorder-handle>≡</span>');
    root.append(item);
  }
  if (scroller) {
    box = document.createElement('div');
    box.style.cssText = 'height: 120px; overflow: auto;';
    box.append(root);
    document.body.append(box);
  } else document.body.append(root);
  const onReorder = vi.fn();
  handle = attachListReorder(root, {
    onReorder,
    announcement: (position, count) => `Moved to position ${position} of ${count}`,
    ...options,
  });
  return {
    onReorder,
    items: () => [...root.querySelectorAll<HTMLElement>(':scope > .rio-list-item')],
  };
};

/** Springs jump to their targets. */
const reduceMotion = () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)',
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  onTestFinished(() => {
    vi.unstubAllGlobals();
  });
};

/**
 * A pointer's event, its main button held but on its up, as a browser sends it, or with `buttons`
 */
const pointer = (
  target: Element,
  type: string,
  clientY: number,
  pointerType = 'mouse',
  buttons = type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      isPrimary: true,
      pointerId: 5,
      pointerType,
      button: 0,
      buttons,
      clientX: 20,
      clientY,
    }),
  );

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const offset = (item: HTMLElement) => item.style.transform;
const middleOf = (item: Element) => {
  const rect = item.getBoundingClientRect();
  return rect.top + rect.height / 2;
};

afterEach(() => {
  handle?.detach();
  handle = undefined;
  root?.remove();
  box?.remove();
  box = undefined;
});

describe('attachListReorder', () => {
  test('a mouse picks an item up past 8px; it follows, and the others make room', () => {
    reduceMotion();
    const { items } = setup();
    const [a, b] = items();
    const y = middleOf(a!);
    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 5);
    expect('reorderDragged' in a!.dataset).toBe(false);
    pointer(a!, 'pointermove', y + 20);
    expect(a!.dataset.reorderDragged).toBe('');
    expect(root.dataset.reordering).toBe('');
    expect(offset(a!)).toBe('translateY(20px)');
    expect(offset(b!)).toBe('');
    pointer(a!, 'pointermove', y + 45);
    expect(offset(b!)).toBe('');
    // Its middle past the next one's, that one moves up into its place.
    pointer(a!, 'pointermove', y + 55);
    expect(offset(b!)).toBe('translateY(-50px)');
  });

  test('a mouse let go outside before it picks up picks nothing up back over it; the next press does', () => {
    reduceMotion();
    const { items } = setup();
    const [a] = items();
    const y = middleOf(a!);
    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 4);
    // Let go outside the list, before the pick-up captured the pointer: its up never comes here.
    pointer(a!, 'pointermove', y + 30, 'mouse', 0);
    expect('reorderDragged' in a!.dataset).toBe(false);
    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 20);
    expect(a!.dataset.reorderDragged).toBe('');
    pointer(a!, 'pointerup', y + 20);
  });

  test('detach takes off the swallowing of the click that follows a drop', () => {
    reduceMotion();
    const { items } = setup();
    const [a] = items();
    const onClick = vi.fn();
    a!.querySelector('button')!.addEventListener('click', onClick);
    const y = middleOf(a!);
    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 20);
    pointer(a!, 'pointerup', y + 20);
    handle!.detach();
    handle = undefined;
    a!.querySelector('button')!.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('let go, it glides into its place, the move reported; the offsets come off as it renders', () => {
    reduceMotion();
    const { onReorder, items } = setup();
    const [a, b, c] = items();
    const y = middleOf(a!);
    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 105);
    pointer(a!, 'pointerup', y + 105);
    expect(onReorder).toHaveBeenCalledWith(0, 2);
    expect('reorderDragged' in a!.dataset).toBe(false);
    // Where the order puts them, until it renders
    expect(offset(a!)).toBe('translateY(100px)');
    expect([offset(b!), offset(c!)]).toEqual(['translateY(-50px)', 'translateY(-50px)']);
    root.insertBefore(a!, c!.nextSibling);
    handle!.sync();
    expect([offset(a!), offset(b!), offset(c!)]).toEqual(['', '', '']);
  });

  test('a drop where it was reports nothing; Escape puts everything back', () => {
    reduceMotion();
    const { onReorder, items } = setup();
    const [a, b] = items();
    const y = middleOf(a!);
    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 12);
    pointer(a!, 'pointerup', y + 12);
    expect(onReorder).not.toHaveBeenCalled();
    expect(offset(a!)).toBe('');

    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 60);
    expect(offset(b!)).toBe('translateY(-50px)');
    // From wherever the focus is
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(onReorder).not.toHaveBeenCalled();
    expect([offset(a!), offset(b!)]).toEqual(['', '']);
    expect('reordering' in root.dataset).toBe(false);
  });

  test('a finger holds still for 400ms to pick up; moving first, it scrolls or swipes', async () => {
    reduceMotion();
    const { items } = setup();
    const [a] = items();
    const y = middleOf(a!);
    pointer(a!, 'pointerdown', y, 'touch');
    pointer(a!, 'pointermove', y + 12, 'touch');
    await wait(450);
    expect('reorderDragged' in a!.dataset).toBe(false);
    pointer(a!, 'pointerup', y + 12, 'touch');

    pointer(a!, 'pointerdown', y, 'touch');
    await wait(450);
    expect(a!.dataset.reorderDragged).toBe('');
    pointer(a!, 'pointermove', y + 30, 'touch');
    expect(offset(a!)).toBe('translateY(30px)');
    pointer(a!, 'pointerup', y + 30, 'touch');
  });

  test('the handle picks up at once', () => {
    const { items } = setup();
    const b = items()[1]!;
    const grip = b.querySelector('[data-reorder-handle]')!;
    pointer(grip, 'pointerdown', middleOf(b), 'touch');
    expect(b.dataset.reorderDragged).toBe('');
    pointer(grip, 'pointerup', middleOf(b), 'touch');
  });

  test('the click that ends a drag is swallowed; a press after it clicks', () => {
    reduceMotion();
    const { items } = setup();
    const a = items()[0]!;
    const button = a.querySelector('button')!;
    const onClick = vi.fn();
    button.addEventListener('click', onClick);
    const y = middleOf(a);
    pointer(button, 'pointerdown', y);
    pointer(button, 'pointermove', y + 12);
    pointer(button, 'pointerup', y + 12);
    button.click();
    expect(onClick).not.toHaveBeenCalled();
    pointer(button, 'pointerdown', y);
    pointer(button, 'pointerup', y);
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test.each(['its own', 'a fieldset’s'])(
    'an item disabled, %s, isn’t picked up nor moved',
    (by) => {
      const { onReorder, items } = setup({}, { disabled: by === 'its own' ? 'A' : '' });
      const a = items()[0]!;
      if (by !== 'its own') {
        a.querySelector('button')!.className = 'rio-list-item__action';
        const fieldset = document.createElement('fieldset');
        fieldset.disabled = true;
        root.replaceWith(fieldset);
        fieldset.append(root);
        onTestFinished(() => fieldset.remove());
      }
      const y = middleOf(a);
      pointer(a, 'pointerdown', y);
      pointer(a, 'pointermove', y + 30);
      expect('reorderDragged' in a.dataset).toBe(false);
      a.querySelector('button')!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
      );
      expect(onReorder).not.toHaveBeenCalled();
    },
  );

  test('Alt and an arrow move the focused item a place, and its new place is heard', () => {
    const { onReorder, items } = setup();
    const button = items()[1]!.querySelector('button')!;
    const key = (init: KeyboardEventInit) =>
      button.dispatchEvent(
        new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
      );
    expect(key({ key: 'ArrowDown' })).toBe(true);
    expect(onReorder).not.toHaveBeenCalled();
    expect(key({ key: 'ArrowDown', altKey: true })).toBe(false);
    expect(onReorder).toHaveBeenLastCalledWith(1, 2);
    const region = document.querySelector('[aria-live="polite"]')!;
    expect(region.textContent).toBe('Moved to position 3 of 4');
    key({ key: 'ArrowUp', altKey: true });
    expect(onReorder).toHaveBeenLastCalledWith(1, 0);
    // The first can't go further up.
    items()[0]!
      .querySelector('button')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true }));
    expect(onReorder).toHaveBeenCalledTimes(2);
    handle!.detach();
    expect(document.querySelector('[aria-live="polite"]')).toBeNull();
  });

  test('in a modal dialog, its new place is heard from inside the dialog', () => {
    const dialog = document.createElement('dialog');
    document.body.append(dialog);
    onTestFinished(() => dialog.remove());
    const { items } = setup();
    dialog.append(root);
    dialog.showModal();
    items()[1]!
      .querySelector('button')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
      );
    const region = dialog.querySelector('[aria-live="polite"]')!;
    expect(region.textContent).toBe('Moved to position 3 of 4');
    expect(document.body.querySelector(':scope > [aria-live="polite"]')).toBeNull();
    handle!.detach();
    expect(dialog.querySelector('[aria-live="polite"]')).toBeNull();
  });

  test('moved by the keys, the items slide from where they were, the focus staying', async () => {
    const { items } = setup();
    const [, b, c] = items();
    const button = b!.querySelector('button')!;
    button.focus();
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true }),
    );
    // The app moves it, as a render does, and the focus goes with the element.
    root.insertBefore(b!, c!.nextSibling);
    handle!.sync();
    expect(offset(b!)).toBe('translateY(-50px)');
    expect(offset(c!)).toBe('translateY(50px)');
    expect(document.activeElement).toBe(button);
    await vi.waitFor(() => expect([offset(b!), offset(c!)]).toEqual(['', '']));
  });

  test('past the edge of what scrolls the items, it scrolls them', async () => {
    reduceMotion();
    setup({}, { scroller: true });
    const [a] = [...root.children] as HTMLElement[];
    const y = middleOf(a!);
    pointer(a!, 'pointerdown', y);
    pointer(a!, 'pointermove', y + 110);
    await vi.waitFor(() => expect(box!.scrollTop).toBeGreaterThan(20), { timeout: 3000 });
    pointer(a!, 'pointerup', y + 110);
  });
});
