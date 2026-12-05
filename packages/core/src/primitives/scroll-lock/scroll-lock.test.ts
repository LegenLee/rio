import { afterEach, describe, expect, test } from 'vitest';
import { lockScroll, unlockScroll } from './scroll-lock';

const html = document.documentElement;

afterEach(() => {
  html.style.overflow = '';
  html.style.scrollbarGutter = '';
});

describe('lockScroll', () => {
  test("hides the root's overflow until the last lock is released", () => {
    lockScroll(document);
    lockScroll(document);
    expect(html.style.overflow).toBe('hidden');
    unlockScroll(document);
    expect(html.style.overflow).toBe('hidden');
    unlockScroll(document);
    expect(html.style.overflow).toBe('');
  });

  test('gives the root its own inline values back', () => {
    html.style.overflow = 'clip';
    lockScroll(document);
    expect(html.style.overflow).toBe('hidden');
    unlockScroll(document);
    expect(html.style.overflow).toBe('clip');
  });

  test('a release without a lock does nothing', () => {
    html.style.overflow = 'auto';
    unlockScroll(document);
    expect(html.style.overflow).toBe('auto');
  });
});
