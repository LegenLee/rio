import { describe, expect, test } from 'vitest';
import { ARROW_KEYS, hasModifier, MODIFIER_KEYS } from './keyboard';

// TEXT_ENTRY_SELECTOR and FIELD_SELECTOR match elements, so their test runs in the browser, with
// primitives/focus's.

const keys = { altKey: false, ctrlKey: false, metaKey: false };

describe('hasModifier', () => {
  test('Alt, Ctrl, or Meta', () => {
    expect(hasModifier(keys)).toBe(false);
    expect(hasModifier({ ...keys, altKey: true })).toBe(true);
    expect(hasModifier({ ...keys, ctrlKey: true })).toBe(true);
    expect(hasModifier({ ...keys, metaKey: true })).toBe(true);
  });

  test('the modifier keys are the three, by their fields', () => {
    expect(MODIFIER_KEYS).toEqual(['altKey', 'ctrlKey', 'metaKey']);
  });

  test('not Shift', () => {
    expect(hasModifier({ ...keys, shiftKey: true } as typeof keys)).toBe(false);
  });
});

test('the arrow keys are the four, by their `key`', () => {
  expect([...ARROW_KEYS].sort()).toEqual(['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp']);
});
