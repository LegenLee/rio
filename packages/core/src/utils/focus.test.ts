import { expect, test } from 'vitest';
import { rovingTabindex } from './focus';

// FOCUSABLE_SELECTOR matches elements, so its test runs in the browser, with primitives/focus's.

test('rovingTabindex: the group’s stop, another of its elements, or none', () => {
  expect([true, false, undefined].map(rovingTabindex)).toEqual(['0', '-1', undefined]);
});
