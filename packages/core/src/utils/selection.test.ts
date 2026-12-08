import { describe, expect, test } from 'vitest';
import { isSelected, nextSelection, selectedValues } from './selection';

describe('selectedValues', () => {
  test('a single value, a list, or none, as a list', () => {
    expect(selectedValues('a')).toEqual(['a']);
    expect(selectedValues(['a', 'b'])).toEqual(['a', 'b']);
    expect(selectedValues(undefined)).toEqual([]);
    expect(selectedValues(0)).toEqual([0]);
  });
});

describe('isSelected', () => {
  test('in the selection, and never without one', () => {
    expect(isSelected({ selection: 'single', selected: 'a' }, 'a')).toBe(true);
    expect(isSelected({ selection: 'multiple', selected: ['a', 'b'] }, 'b')).toBe(true);
    expect(isSelected({ selection: 'multiple', selected: ['a'] }, 'b')).toBe(false);
    expect(isSelected({ selection: 'none', selected: 'a' }, 'a')).toBe(false);
  });
});

describe('nextSelection', () => {
  test('one at a time, any number, and none', () => {
    const p = (selection: 'none' | 'single' | 'multiple', selected?: string | string[]) => ({
      selection,
      required: false,
      selected,
    });
    expect(nextSelection(p('single', 'a'), 'b', true)).toEqual({ selected: 'b' });
    expect(nextSelection(p('single', 'a'), 'a', false)).toEqual({ selected: undefined });
    expect(nextSelection(p('single', 'a'), 'a', true)).toBeUndefined();
    expect(nextSelection(p('multiple', ['a']), 'b', true)).toEqual({ selected: ['a', 'b'] });
    expect(nextSelection(p('multiple', ['a', 'b']), 'a', false)).toEqual({ selected: ['b'] });
    expect(nextSelection(p('none'), 'a', true)).toBeUndefined();
  });

  test('required keeps the last one', () => {
    expect(
      nextSelection({ selection: 'single', required: true, selected: 'a' }, 'a', false),
    ).toBeUndefined();
    expect(
      nextSelection({ selection: 'multiple', required: true, selected: ['a'] }, 'a', false),
    ).toBeUndefined();
    expect(
      nextSelection({ selection: 'multiple', required: true, selected: ['a', 'b'] }, 'a', false),
    ).toEqual({ selected: ['b'] });
  });
});
