import { afterEach, describe, expect, test, vi } from 'vitest';
import { attachTabStop, moveFocus, type TabStopHandle } from './roving-focus';

let root: HTMLElement;
let handle: TabStopHandle | undefined;
/** Buttons in a new element in the page, keyed A, B, C... */
const mount = (count = 3) => {
  root = document.createElement('div');
  for (let i = 0; i < count; i++) {
    const button = document.createElement('button');
    button.dataset.key = String.fromCharCode(65 + i);
    root.append(button);
  }
  document.body.append(root);
  return [...root.querySelectorAll('button')];
};
afterEach(() => {
  handle?.detach();
  handle = undefined;
  root.remove();
});

const key = (name: string) => new KeyboardEvent('keydown', { key: name, cancelable: true });

describe('moveFocus', () => {
  test('along a row: the arrows, wrapping, and Home and End', () => {
    const items = mount();
    const move = (name: string, from: number, rtl = false) => {
      const event = key(name);
      const took = moveFocus(event, items, from, { axis: 'horizontal', rtl });
      return {
        took,
        prevented: event.defaultPrevented,
        focused: items.indexOf(document.activeElement as HTMLButtonElement),
      };
    };
    expect(move('ArrowRight', 0)).toEqual({ took: true, prevented: true, focused: 1 });
    expect(move('ArrowRight', 2).focused).toBe(0);
    expect(move('ArrowLeft', 0).focused).toBe(2);
    expect(move('End', 0).focused).toBe(2);
    expect(move('Home', 2).focused).toBe(0);
    // Right to left, the left arrow goes on.
    expect(move('ArrowLeft', 0, true).focused).toBe(1);
    // A row doesn't take Up and Down.
    expect(move('ArrowDown', 0).took).toBe(false);
  });

  test('a column takes Up and Down; a list, both', () => {
    const items = mount();
    expect(moveFocus(key('ArrowDown'), items, 0, { axis: 'vertical', rtl: false })).toBe(true);
    expect(document.activeElement).toBe(items[1]);
    expect(moveFocus(key('ArrowRight'), items, 0, { axis: 'vertical', rtl: false })).toBe(false);
    expect(moveFocus(key('ArrowRight'), items, 1, { axis: 'both', rtl: false })).toBe(true);
    expect(document.activeElement).toBe(items[2]);
    expect(moveFocus(key('ArrowUp'), items, 2, { axis: 'both', rtl: false })).toBe(true);
    expect(document.activeElement).toBe(items[1]);
  });

  test('without wrapping, the ends take nothing; without ends, Home and End neither', () => {
    const items = mount();
    const options = { axis: 'horizontal', rtl: false, wrap: false, ends: false } as const;
    const end = key('ArrowRight');
    expect(moveFocus(end, items, 2, options)).toBe(false);
    expect(end.defaultPrevented).toBe(false);
    expect(moveFocus(key('Home'), items, 2, options)).toBe(false);
    expect(moveFocus(key('ArrowLeft'), items, 2, options)).toBe(true);
    expect(document.activeElement).toBe(items[1]);
  });
});

describe('attachTabStop', () => {
  const setup = (
    options: { entry?: (keys: string[]) => string | undefined; returns?: boolean } = {},
  ) => {
    const items = mount();
    let stop: string | undefined;
    const onTabStopChange = vi.fn((key: string | undefined) => (stop = key));
    handle = attachTabStop(root, {
      stops: () => [...root.querySelectorAll<HTMLElement>('button')],
      keyOf: (el) => el.dataset.key!,
      tabStop: () => stop,
      onTabStopChange,
      ...options,
    });
    return { items, onTabStopChange, stop: () => stop };
  };

  test('Tab enters at the first, or the group’s choice; the focus moves the stop', () => {
    const { items, stop } = setup();
    expect(stop()).toBe('A');
    items[2]!.focus();
    expect(stop()).toBe('C');
    handle!.detach();
    expect(setup({ entry: (keys) => keys[1] }).stop()).toBe('B');
  });

  test('a stop whose element left goes back to where Tab enters', () => {
    const { items, stop } = setup();
    items[1]!.focus();
    root.querySelector('[data-key="B"]')!.remove();
    // The focus goes with it; the one that takes its place takes it.
    handle!.sync();
    expect(document.activeElement).toBe(items[2]);
    expect(stop()).toBe('C');
  });

  test('the last one removed gives the focus to the one before it', () => {
    const { items, stop } = setup();
    items[2]!.focus();
    items[2]!.remove();
    handle!.sync();
    expect(document.activeElement).toBe(items[1]);
    expect(stop()).toBe('B');
  });

  test('with `returns`, leaving brings the stop back to where Tab enters', async () => {
    const outside = document.body.appendChild(document.createElement('button'));
    try {
      const { items, stop } = setup({ returns: true });
      items[2]!.focus();
      expect(stop()).toBe('C');
      outside.focus();
      await vi.waitFor(() => expect(stop()).toBe('A'));
    } finally {
      outside.remove();
    }
  });

  test('with `returns`, the stop goes where Tab enters as that moves, but not under the focus', () => {
    let entry = 'B';
    const { items, stop } = setup({ returns: true, entry: () => entry });
    expect(stop()).toBe('B');
    entry = 'C';
    handle!.sync();
    expect(stop()).toBe('C');
    items[0]!.focus();
    entry = 'B';
    handle!.sync();
    expect(stop()).toBe('A');
  });
});
