import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  attachSwipe,
  swipeRest,
  type SwipeHandle,
  type SwipeMode,
  type SwipeSide,
  type SwipeWidths,
} from './swipe';

let handle: SwipeHandle | undefined;
let root: HTMLElement;
const state: { revealed: SwipeSide | undefined; widths: SwipeWidths } = {
  revealed: undefined,
  widths: {},
};

/** Two 40px actions on each side given, so each side opens 80px; the item is 300px wide. */
const setup = ({
  sides = ['start', 'end'] as SwipeSide[],
  mode = 'reveal' as SwipeMode,
  revealed = undefined as SwipeSide | undefined,
  dir = 'ltr',
} = {}) => {
  root = document.createElement('div');
  root.dataset.swipe = mode;
  root.dir = dir;
  root.style.cssText = 'position: relative; width: 300px; height: 56px;';
  for (const side of sides) {
    const actions = document.createElement('div');
    actions.dataset.swipeActions = side;
    actions.style.cssText = 'position: absolute; display: flex; inset-block: 0;';
    for (const label of ['A', 'B']) {
      const button = document.createElement('button');
      button.textContent = label;
      button.style.cssText = 'flex: none; width: 40px; margin: 0; padding: 0; border: 0;';
      actions.append(button);
    }
    root.append(actions);
  }
  document.body.append(root);
  state.revealed = revealed;
  state.widths = {};
  const callbacks = {
    onRevealedChange: vi.fn((side: SwipeSide | undefined) => (state.revealed = side)),
    onWidthsChange: vi.fn((widths: SwipeWidths) => (state.widths = widths)),
    onDismiss: vi.fn(),
  };
  handle = attachSwipe(root, { mode: () => mode, revealed: () => state.revealed, ...callbacks });
  return callbacks;
};

const pointer = (type: string, clientX: number, clientY = 20) =>
  root.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      isPrimary: true,
      pointerId: 3,
      pointerType: 'touch',
      clientX,
      clientY,
    }),
  );

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Swipes by `dx` in steps, and lets go: at once, a fling, or after holding still, so the release
 * is slow and it goes to the nearest stop.
 */
const swipe = async (dx: number, { hold = true } = {}) => {
  pointer('pointerdown', 100);
  for (let step = 1; step <= 4; step++) pointer('pointermove', 100 + (dx * step) / 4);
  if (hold) await wait(130);
  pointer('pointerup', 100 + dx);
};

const offset = () => root.style.getPropertyValue('--rio-swipe-offset');

/** Renders where the item rests, as an adapter's parts do, and syncs. */
const render = () => {
  const rest = swipeRest(state.revealed, state.widths);
  if (rest) root.style.setProperty('--rio-swipe-rest', rest);
  else root.style.removeProperty('--rio-swipe-rest');
  handle!.sync();
};

afterEach(() => {
  handle?.detach();
  handle = undefined;
  root?.remove();
});

describe('attachSwipe', () => {
  test('follows the finger, and opens the start’s actions past halfway', async () => {
    const { onRevealedChange } = setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 130);
    expect(root.dataset.swiping).toBe('');
    expect(offset()).toBe('30px');
    pointer('pointermove', 150);
    await wait(130);
    pointer('pointerup', 150);
    // No spring in the theme: it goes there at once.
    expect(offset()).toBe('80px');
    expect(onRevealedChange).toHaveBeenCalledWith('start');
    expect('swiping' in root.dataset).toBe(false);
  });

  test('short of halfway, and slow, it goes back', async () => {
    const { onRevealedChange } = setup();
    await swipe(-30);
    expect(offset()).toBe('');
    expect(onRevealedChange).not.toHaveBeenCalled();
  });

  test('a quick swipe opens the actions however short', async () => {
    const { onRevealedChange } = setup();
    await swipe(-30, { hold: false });
    expect(offset()).toBe('-80px');
    expect(onRevealedChange).toHaveBeenCalledWith('end');
  });

  test('goes 16px past its actions at most', () => {
    setup();
    pointer('pointerdown', 100);
    pointer('pointermove', 290);
    expect(offset()).toBe('96px');
    pointer('pointercancel', 290);
  });

  test('a side without actions doesn’t move', () => {
    setup({ sides: ['end'] });
    pointer('pointerdown', 100);
    pointer('pointermove', 160);
    expect(offset()).toBe('0px');
    pointer('pointermove', 40);
    expect(offset()).toBe('-60px');
    pointer('pointercancel', 40);
  });

  test('without actions, it takes no swipes', () => {
    setup({ sides: [] });
    pointer('pointerdown', 100);
    pointer('pointermove', 160);
    expect('swiping' in root.dataset).toBe(false);
  });

  test('a press that sets off up or down is left to the page', () => {
    setup();
    pointer('pointerdown', 100, 20);
    pointer('pointermove', 103, 40);
    pointer('pointermove', 160, 44);
    expect(offset()).toBe('');
  });

  test('open, a swipe back closes it', async () => {
    const { onRevealedChange } = setup({ revealed: 'start' });
    expect(offset()).toBe('80px');
    await swipe(-70);
    expect(offset()).toBe('');
    expect(onRevealedChange).toHaveBeenCalledWith(undefined);
  });

  test('right to left, a swipe toward the end, to the left, opens the start’s actions', async () => {
    const { onRevealedChange } = setup({ dir: 'rtl' });
    await swipe(-60);
    expect(offset()).toBe('80px');
    expect(onRevealedChange).toHaveBeenCalledWith('start');
  });

  test('follows the adapter, as the app closing it after an action', () => {
    const { onRevealedChange } = setup();
    state.revealed = 'end';
    handle!.sync();
    expect(offset()).toBe('-80px');
    state.revealed = undefined;
    handle!.sync();
    expect(offset()).toBe('');
    expect(onRevealedChange).not.toHaveBeenCalled();
  });

  test('swiped away, it reports the side, and comes back if the app keeps it', async () => {
    const { onDismiss } = setup({ mode: 'dismiss' });
    pointer('pointerdown', 100);
    pointer('pointermove', 280);
    expect(root.style.getPropertyValue('--rio-swipe-fade')).not.toBe('');
    await wait(130);
    pointer('pointerup', 280);
    expect(onDismiss).toHaveBeenCalledWith('start');
    expect(offset()).toBe('300px');
    await vi.waitFor(() => expect(offset()).toBe(''));
    expect(root.style.getPropertyValue('--rio-swipe-fade')).toBe('');
  });

  test('swiped away and taken out, it stays away', async () => {
    const { onDismiss } = setup({ mode: 'dismiss' });
    onDismiss.mockImplementation(() => handle!.detach());
    await swipe(-200);
    expect(onDismiss).toHaveBeenCalledWith('end');
    await wait(50);
    expect(root.isConnected).toBe(true);
    expect(offset()).toBe('');
    expect('swiping' in root.dataset).toBe(false);
  });

  test('to swipe away, it goes past halfway; short of it, it goes back', async () => {
    const { onDismiss } = setup({ mode: 'dismiss' });
    await swipe(120);
    expect(offset()).toBe('');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  test('revealing and dismissing: a quick swipe from rest opens the actions', async () => {
    const { onDismiss, onRevealedChange } = setup({ mode: 'reveal-dismiss' });
    await swipe(-250, { hold: false });
    expect(offset()).toBe('-80px');
    expect(onRevealedChange).toHaveBeenCalledWith('end');
    expect(onDismiss).not.toHaveBeenCalled();
  });

  test('revealing and dismissing: swiped on past the actions, it goes away', async () => {
    const { onDismiss } = setup({ mode: 'reveal-dismiss', revealed: 'end' });
    await swipe(-140);
    expect(onDismiss).toHaveBeenCalledWith('end');
  });

  test('springs to its stop with the theme’s springs, moving until it rests', async () => {
    const { onRevealedChange } = setup();
    for (const [name, value] of Object.entries({
      '--rio-motion-fast-spatial-damping': '0.6',
      '--rio-motion-fast-spatial-stiffness': '800',
      '--rio-motion-standard-fast-spatial-damping': '0.9',
      '--rio-motion-standard-fast-spatial-stiffness': '1400',
    }))
      root.style.setProperty(name, value);
    await swipe(50);
    expect(root.dataset.swiping).toBe('');
    expect(onRevealedChange).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(onRevealedChange).toHaveBeenCalledWith('start'));
    expect(offset()).toBe('80px');
    expect('swiping' in root.dataset).toBe(false);
  });

  test('at rest, it holds where it is until the parts render it, and then gives way', async () => {
    const { onWidthsChange } = setup({ sides: ['start'] });
    expect(onWidthsChange).not.toHaveBeenCalled();
    await swipe(60);
    expect(onWidthsChange).toHaveBeenCalledWith({ start: 80 });
    expect(offset()).toBe('80px');
    render();
    expect(root.style.getPropertyValue('--rio-swipe-rest')).toBe('80px');
    expect(offset()).toBe('');
    // A render that leaves it out puts it back: where the item is stays the swipe's.
    root.style.removeProperty('--rio-swipe-rest');
    handle!.sync();
    expect(offset()).toBe('80px');
  });

  test('where an item rests: its open side’s width, toward the other side', () => {
    expect(swipeRest('start', { start: 80, end: 96 })).toBe('80px');
    expect(swipeRest('end', { start: 80, end: 96 })).toBe('-96px');
    expect(swipeRest(undefined, { start: 80 })).toBeUndefined();
    expect(swipeRest('end', { start: 80 })).toBeUndefined();
  });

  test('detaching takes off what it wrote, and reports the widths gone', () => {
    const { onWidthsChange } = setup({ revealed: 'start' });
    expect(offset()).toBe('80px');
    expect(onWidthsChange).toHaveBeenCalledWith({ start: 80, end: 80 });
    handle!.detach();
    expect(offset()).toBe('');
    expect(onWidthsChange).toHaveBeenLastCalledWith({});
  });
});
