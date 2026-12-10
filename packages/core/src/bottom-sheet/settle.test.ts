import { describe, expect, test } from 'vitest';
import { POSITIONAL_THRESHOLD, settleHeight, VELOCITY_THRESHOLD } from './settle';

// Expanded, a lower height 300px below it, and closed 800px below
const HEIGHTS = [0, 300, 800];

describe('settleHeight', () => {
  test('the thresholds: 125px a second, and 56px (Compose’s BottomSheetDefaults)', () => {
    expect([VELOCITY_THRESHOLD, POSITIONAL_THRESHOLD]).toEqual([125, 56]);
  });

  test('flung, it goes on to the next height the way it went', () => {
    expect(settleHeight({ heights: HEIGHTS, base: 300, at: 320, velocity: 400 })).toBe(800);
    expect(settleHeight({ heights: HEIGHTS, base: 300, at: 280, velocity: -400 })).toBe(0);
    expect(settleHeight({ heights: HEIGHTS, base: 0, at: 20, velocity: 400 })).toBe(300);
    // Past the last height that way, to the last one
    expect(settleHeight({ heights: [0, 300], base: 300, at: 300, velocity: 400 })).toBe(300);
    expect(settleHeight({ heights: [0, 300], base: 0, at: 0, velocity: -400 })).toBe(0);
  });

  test('let go slowly, back where it started within 56px, and else the nearest one ahead', () => {
    expect(settleHeight({ heights: HEIGHTS, base: 300, at: 250, velocity: 0 })).toBe(300);
    expect(settleHeight({ heights: HEIGHTS, base: 300, at: 240, velocity: 0 })).toBe(0);
    // The nearest of those ahead the way it went
    expect(settleHeight({ heights: HEIGHTS, base: 0, at: 500, velocity: 0 })).toBe(300);
    expect(settleHeight({ heights: HEIGHTS, base: 0, at: 600, velocity: 0 })).toBe(800);
    // Ahead the way it went, though where it started is nearer
    expect(settleHeight({ heights: HEIGHTS, base: 300, at: 200, velocity: 0 })).toBe(0);
    // Nothing ahead: where it started
    expect(settleHeight({ heights: [0, 300], base: 300, at: 300 + 80, velocity: 0 })).toBe(300);
  });
});
