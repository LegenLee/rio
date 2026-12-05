import { describe, expect, test } from 'vitest';
import { hasModifier, MODIFIER_KEYS } from './keyboard';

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
