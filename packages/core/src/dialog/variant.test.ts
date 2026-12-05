import { expect, test } from 'vitest';
import { showsFullScreen } from './variant';

test('full-screen always, adaptive only in a compact window, basic never', () => {
  expect(
    [true, false, undefined].map((compact) => showsFullScreen('full-screen', compact)),
  ).toEqual([true, true, true]);
  expect([true, false, undefined].map((compact) => showsFullScreen('adaptive', compact))).toEqual([
    true,
    false,
    false,
  ]);
  expect([true, false, undefined].map((compact) => showsFullScreen('basic', compact))).toEqual([
    false,
    false,
    false,
  ]);
});
