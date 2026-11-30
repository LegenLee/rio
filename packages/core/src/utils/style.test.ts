import { describe, expect, test } from 'vitest';
import { partStyle } from './style';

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
