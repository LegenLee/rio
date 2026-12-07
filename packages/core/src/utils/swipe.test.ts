import { describe, expect, test } from 'vitest';
import { swipeActionsAttrs } from './swipe';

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
