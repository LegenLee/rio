import { describe, expect, test } from 'vitest';
import { swipeActionsAttrs, swipeRest } from './swipe';

describe('swipeActionsAttrs', () => {
  test('marks the side, out of reach until that side is open', () => {
    expect(swipeActionsAttrs('rio-x', 'start', 'reveal', undefined)).toEqual({
      class: 'rio-x',
      'data-swipe-actions': 'start',
      inert: '',
    });
    expect(swipeActionsAttrs('rio-x', 'start', 'reveal', 'start').inert).toBeUndefined();
    expect(swipeActionsAttrs('rio-x', 'end', 'reveal-dismiss', 'end').inert).toBeUndefined();
    expect(swipeActionsAttrs('rio-x', 'end', 'reveal', 'start').inert).toBe('');
  });

  test('always out of reach where a swipe only takes the item away', () => {
    for (const revealed of ['start', 'end', undefined] as const) {
      expect(swipeActionsAttrs('rio-x', 'start', 'dismiss', revealed).inert).toBe('');
    }
  });
});

describe('swipeRest', () => {
  test('where an item rests: its open side’s width, toward the other side', () => {
    expect(swipeRest('start', { start: 80, end: 96 })).toBe('80px');
    expect(swipeRest('end', { start: 80, end: 96 })).toBe('-96px');
    expect(swipeRest(undefined, { start: 80 })).toBeUndefined();
    expect(swipeRest('end', { start: 80 })).toBeUndefined();
  });
});
