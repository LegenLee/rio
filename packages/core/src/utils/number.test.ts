import { describe, expect, test } from 'vitest';
import { addSteps, clamp, parseFloatStrict, zeroPad } from './number';

describe('parseFloatStrict', () => {
  test.each([
    ['1', 1],
    ['-10.5555', -10.5555],
    ['+.5', 0.5],
    ['3.', 3],
    [' \t12\n', 12],
    ['0.30000000000000004', 0.30000000000000004],
  ])('reads %j as %d', (text, value) => {
    expect(parseFloatStrict(text)).toBe(value);
  });

  test.each(['', ' ', '.', '-', '-1.45-1.32', '3.41.81', '1 2', 'one'])(
    'throws for %j, as Kotlin does',
    (text) => {
      expect(() => parseFloatStrict(text)).toThrow();
    },
  );
});

describe('addSteps', () => {
  test('steps from a start, rounded to their decimals', () => {
    expect(addSteps(0, 0.1, 3)).toBe(0.3);
    expect(addSteps(1.25, 0.5, 2)).toBe(2.25);
    expect(addSteps(10, 5, 4)).toBe(30);
    expect(addSteps(0, 1e-7, 3)).toBe(3e-7);
  });
});

describe('zeroPad', () => {
  test('zeros in front, up to two digits or the length asked for', () => {
    expect(zeroPad(7)).toBe('07');
    expect(zeroPad(12)).toBe('12');
    expect(zeroPad(123)).toBe('123');
    expect(zeroPad(26, 4)).toBe('0026');
  });
});

describe('clamp', () => {
  test('between the two, and the maximum when the minimum is above it', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
    expect(clamp(5, 3, 1)).toBe(1);
  });
});
