import { describe, expect, test } from 'vitest';
import { createDivider, DIVIDER_INSETS, type DividerProps } from './divider';

const root = (props: DividerProps) => createDivider({ props: () => props }).parts.root();

describe('createDivider', () => {
  test('horizontal and full width by default', () => {
    expect(root({})).toEqual({
      class: 'rio-divider',
      'data-orientation': 'horizontal',
      'data-inset': undefined,
    });
  });

  test('inset at the start or at both ends; vertical', () => {
    expect(DIVIDER_INSETS).toEqual(['none', 'start', 'middle']);
    expect(root({ inset: 'middle' })['data-inset']).toBe('middle');
    expect(root({ orientation: 'vertical', inset: 'start' })).toMatchObject({
      'data-orientation': 'vertical',
      'data-inset': 'start',
    });
  });
});
