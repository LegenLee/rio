// Time standing still, for the tests of what comes after a while, as an announcement a moment after
// something shows. Against the page's own clock, such a test fails when the browser is busy for
// longer than the while.
import { onTestFinished, vi } from 'vitest';
import { nextTick } from 'vue';

/**
 * Stops the page's timers, and `performance.now()`, until the test ends; motion goes on. What it
 * returns lets `ms` go by, then waits for Vue to render.
 *
 * Vitest lets the time go by on its own during `userEvent`, `expect.element`, and `vi.waitFor`: a
 * test dispatches its events itself from here on, and waits with `nextTick`.
 */
export const stopClock = () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  onTestFinished(() => void vi.useRealTimers());
  return async (ms: number) => {
    vi.advanceTimersByTime(ms);
    await nextTick();
  };
};
