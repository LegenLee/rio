import { afterEach, describe, expect, test, vi } from 'vitest';
import { createScrollEnd } from './scroll-end';

afterEach(() => vi.useRealTimers());

describe('createScrollEnd', () => {
  test('without `scrollend`, it ends 150ms after the last scroll', () => {
    vi.useFakeTimers();
    const onEnd = vi.fn();
    const end = createScrollEnd({} as Window, onEnd);
    expect(end.native).toBe(false);
    end.soon();
    vi.advanceTimersByTime(100);
    end.soon();
    vi.advanceTimersByTime(100);
    expect(onEnd).not.toHaveBeenCalled();
    vi.advanceTimersByTime(50);
    expect(onEnd).toHaveBeenCalledOnce();
  });

  test('cancel stops the wait', () => {
    vi.useFakeTimers();
    const onEnd = vi.fn();
    const end = createScrollEnd({} as Window, onEnd);
    end.soon();
    end.cancel();
    vi.advanceTimersByTime(200);
    expect(onEnd).not.toHaveBeenCalled();
  });

  test('with `scrollend`, it leaves the end to it', () => {
    vi.useFakeTimers();
    const onEnd = vi.fn();
    const end = createScrollEnd(window, onEnd);
    expect(end.native).toBe('onscrollend' in window);
    end.soon();
    vi.advanceTimersByTime(200);
    expect(onEnd).toHaveBeenCalledTimes(end.native ? 0 : 1);
  });
});
