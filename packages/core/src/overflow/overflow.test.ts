import { describe, expect, test, vi } from 'vitest';
import { messagesFor } from '../locale/messages';
import { createOverflowItem, createOverflowMenu, type OverflowMenuItem } from './overflow';

/** A plain item 1, a toggle 2 that is on, and a toggle 3 that is off */
const items: OverflowMenuItem[] = [
  { id: 1 },
  { id: 2, selected: () => true },
  { id: 3, selected: () => false },
];

const setup = (open = false) => {
  const onChoose = vi.fn();
  const onOpenChange = vi.fn();
  const menu = createOverflowMenu({
    overflowed: () => items,
    variant: () => 'standard',
    open: () => open,
    messages: () => messagesFor('en').overflow,
    onOpenChange,
    onChoose,
  });
  return { menu, onChoose, onOpenChange };
};

describe('createOverflowMenu', () => {
  test('the button says what it opens, and whether it is open', () => {
    expect(setup().menu.parts.button()).toEqual({
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
    });
    expect(setup(true).menu.parts.button()['aria-expanded']).toBe('true');
    expect(setup().menu.moreButton()).toEqual({
      label: 'More options',
      variant: 'standard',
      icon: 'more',
    });
    expect(setup().menu.parts.root()).toEqual({ class: 'rio-overflow' });
  });

  test('a press on the button opens the menu, or closes it', () => {
    const closed = setup();
    closed.menu.handleButtonClick();
    expect(closed.onOpenChange).toHaveBeenCalledWith(true);
    const open = setup(true);
    open.menu.handleButtonClick();
    expect(open.onOpenChange).toHaveBeenCalledWith(false);
  });

  test('toggles are the menu’s selection; a plain item has no value', () => {
    const { menu } = setup();
    expect(items.map(menu.valueOf)).toEqual([undefined, 2, 3]);
    expect(menu.selected()).toEqual([2]);
  });

  test('a new selection chooses each toggle it turns; a plain item is chosen on its click', () => {
    const { menu, onChoose } = setup();
    menu.handleSelect([2, 3]);
    expect(onChoose.mock.calls.map(([item]) => item.id)).toEqual([3]);
    onChoose.mockClear();
    menu.handleSelect([]);
    expect(onChoose.mock.calls.map(([item]) => item.id)).toEqual([2]);
    onChoose.mockClear();
    menu.choose(items[1]!);
    expect(onChoose).not.toHaveBeenCalled();
    menu.choose(items[0]!);
    expect(onChoose).toHaveBeenCalledWith(items[0]);
  });
});

test('an item of the app’s own in the row', () => {
  expect(createOverflowItem().parts.root()).toEqual({ class: 'rio-overflow-item' });
});
