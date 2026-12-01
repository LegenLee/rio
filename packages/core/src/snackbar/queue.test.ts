import { describe, expect, test, vi } from 'vitest';
import { createSnackbarQueue, type SnackbarResult } from './queue';

/** Settles pending promise callbacks. */
const flush = () => new Promise((resolve) => setTimeout(resolve));

describe('createSnackbarQueue', () => {
  test('one at a time, in the order asked, each moving on after it ends and leaves', async () => {
    const onChange = vi.fn();
    const queue = createSnackbarQueue({ onChange });
    const results: [string, SnackbarResult][] = [];
    void queue.show({ message: 'A' }).then((result) => results.push(['A', result]));
    void queue.show({ message: 'B', action: 'Undo' }).then((result) => results.push(['B', result]));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(queue.current()?.message).toBe('A');
    expect(queue.ended()).toBe(false);

    // Ending settles the promise now; the snackbar stays at the front until it has left.
    queue.end();
    await flush();
    expect(results).toEqual([['A', 'dismissed']]);
    expect([queue.current()?.message, queue.ended()]).toEqual(['A', true]);
    expect(onChange).toHaveBeenCalledTimes(2);
    queue.next();
    expect([queue.current()?.message, queue.ended()]).toEqual(['B', false]);
    expect(onChange).toHaveBeenCalledTimes(3);

    queue.end('action');
    queue.next();
    await flush();
    expect(results).toEqual([
      ['A', 'dismissed'],
      ['B', 'action'],
    ]);
    expect(queue.current()).toBeUndefined();
  });

  test('moves on only past a snackbar that ended, and ends one only once', async () => {
    const queue = createSnackbarQueue();
    const result = queue.show({ message: 'A' });
    queue.next();
    expect(queue.current()?.message).toBe('A');
    queue.end('action');
    queue.end('dismissed');
    expect(await result).toBe('action');
  });

  test('stays indefinitely with an action and 4 seconds without, unless it says otherwise', () => {
    const queue = createSnackbarQueue();
    const duration = (request: Parameters<typeof queue.show>[0]) => {
      void queue.show(request);
      const entry = queue.current()!;
      queue.end();
      queue.next();
      return entry.duration;
    };
    expect(duration({ message: 'Saved' })).toBe(4000);
    expect(duration({ message: 'Deleted', action: 'Undo' })).toBe(Infinity);
    expect(duration({ message: 'Saved', duration: 'long' })).toBe(10000);
    expect(duration({ message: 'Saved', duration: 'indefinite' })).toBe(Infinity);
    expect(duration({ message: 'Deleted', action: 'Undo', duration: 'short' })).toBe(4000);
    expect(duration({ message: 'Saved', duration: 2500 })).toBe(2500);
    expect(duration({ message: 'Saved', duration: -1 })).toBe(0);
    // Not a number, or past what a timer can wait: until it is ended
    expect(duration({ message: 'Saved', duration: Number.NaN })).toBe(Infinity);
    expect(duration({ message: 'Saved', duration: 2 ** 31 })).toBe(Infinity);
    expect(duration({ message: 'Saved', duration: 2 ** 31 - 1 })).toBe(2 ** 31 - 1);
  });

  test('each entry has its own id, and only what the host renders', () => {
    const queue = createSnackbarQueue();
    void queue.show({ message: 'A', action: '', dismissible: true });
    const first = queue.current()!;
    expect(first).toEqual({
      id: first.id,
      message: 'A',
      action: undefined,
      dismissible: true,
      actionOnNewLine: false,
      duration: 4000,
    });
    void queue.show({ message: 'B' });
    queue.end();
    queue.next();
    expect(queue.current()!.id).not.toBe(first.id);
  });

  test('an aborted signal takes a snackbar back: from the queue, or off the screen', async () => {
    const onChange = vi.fn();
    const queue = createSnackbarQueue({ onChange });
    const front = new AbortController();
    const waiting = new AbortController();
    const shown = queue.show({ message: 'A', signal: front.signal });
    const queued = queue.show({ message: 'B', signal: waiting.signal });
    void queue.show({ message: 'C' });

    waiting.abort();
    expect(await queued).toBe('dismissed');
    // Not at the front, so nothing there changed.
    expect(onChange).toHaveBeenCalledTimes(1);

    front.abort();
    expect(await shown).toBe('dismissed');
    expect([queue.current()?.message, queue.ended()]).toEqual(['A', true]);
    expect(onChange).toHaveBeenCalledTimes(2);
    queue.next();
    expect(queue.current()?.message).toBe('C');

    // Aborted already: never queued
    expect(await queue.show({ message: 'D', signal: AbortSignal.abort() })).toBe('dismissed');
    // After it ended, aborting does nothing.
    const late = new AbortController();
    queue.end();
    queue.next();
    const after = queue.show({ message: 'E', signal: late.signal });
    queue.end('action');
    late.abort();
    expect(await after).toBe('action');
  });

  test('clear ends them all, the one at the front staying as it leaves', async () => {
    const queue = createSnackbarQueue();
    const results = [queue.show({ message: 'A' }), queue.show({ message: 'B' })];
    queue.clear();
    expect(await Promise.all(results)).toEqual(['dismissed', 'dismissed']);
    expect([queue.current()?.message, queue.ended()]).toEqual(['A', true]);
    queue.next();
    expect(queue.current()).toBeUndefined();
  });
});
