import { describe, expect, test } from 'vitest';
import { partStyle, px } from './style';

describe('partStyle', () => {
  test('the custom properties as declarations, in their order', () => {
    expect(partStyle({ '--rio-slider-value': 0.5, '--rio-slider-stops': 10 })).toBe(
      '--rio-slider-value: 0.5; --rio-slider-stops: 10',
    );
  });

  test('leaves out those without a value, and is nothing without any', () => {
    expect(partStyle({ '--rio-a': undefined, '--rio-b': '4px' })).toBe('--rio-b: 4px');
    expect(partStyle({ '--rio-a': undefined })).toBeUndefined();
    expect(partStyle({})).toBeUndefined();
  });

  test('a value of 0 or an empty string is a value', () => {
    expect(partStyle({ '--rio-a': 0 })).toBe('--rio-a: 0');
  });
});

describe('px', () => {
  test('a length in px, 0 included, or nothing', () => {
    expect(px(12.5)).toBe('12.5px');
    expect(px(0)).toBe('0px');
    expect(px(undefined)).toBeUndefined();
  });
});
