// The snackbars an app asks for, shown one at a time, in the order asked. `show` queues one and
// returns a promise that settles as it ends: with its action, or dismissed. The host shows the one
// at the front (`attachSnackbarHost`), and moves on once it has ended and left the screen.
//
// - Without a `duration`, a snackbar with an action stays until the person acts on it or closes
//   it; one without stays 4 seconds. A duration past what a timer can wait, about 24.8 days, or
//   one that isn't a number, stays until it is ended.
// - An `AbortSignal` takes a snackbar back: from the queue, or off the screen. A snackbar whose
//   news is out of date gives way at once to the one with the new news this way.

import { snackbarDefaults } from './snackbar';

/** How long a snackbar stays, in ms: short and long */
export const SNACKBAR_DURATIONS = { short: 4000, long: 10000 } as const;

/**
 * How long a snackbar stays: `'short'` (4 seconds), `'long'` (10 seconds), `'indefinite'`, until
 * the person or the app ends it, or a number of milliseconds
 */
export type SnackbarDuration = keyof typeof SNACKBAR_DURATIONS | 'indefinite' | number;

/** A snackbar to show */
export interface SnackbarRequest {
  /** The message: a line, or two in a compact window */
  message: string;
  /** The action's label, such as "Undo": one text button */
  action?: string;
  /** Adds a close button. */
  dismissible?: boolean;
  /** Puts the action under the message, for a label too long to sit beside it. */
  actionOnNewLine?: boolean;
  /**
   * How long it stays. Defaults to `'indefinite'` with an action, and `'short'` without. The time
   * stops while the pointer is over the snackbar, the focus is in it, or the page is hidden.
   */
  duration?: SnackbarDuration;
  /** Takes the snackbar back when it aborts: it leaves the queue, or the screen, dismissed. */
  signal?: AbortSignal;
}

/** How a snackbar ended: its action, or anything else, such as its time running out */
export type SnackbarResult = 'action' | 'dismissed';

/** A snackbar in the queue, as the host renders it */
export interface SnackbarEntry {
  /** Unique in its queue, for the adapter to tell one snackbar from the next */
  readonly id: number;
  readonly message: string;
  readonly action: string | undefined;
  readonly dismissible: boolean;
  readonly actionOnNewLine: boolean;
  /** How long it stays on the screen, in ms: `Infinity` until it is ended */
  readonly duration: number;
}

export interface SnackbarQueueOptions {
  /** The front of the queue changed: a snackbar came to it, ended, or left it. */
  onChange?: () => void;
}

export interface SnackbarQueue {
  /** Queues a snackbar. The promise settles as it ends, with how. */
  show(request: SnackbarRequest): Promise<SnackbarResult>;
  /** The snackbar at the front: on the screen, about to show, or on its way off */
  current(): SnackbarEntry | undefined;
  /** Whether the snackbar at the front has ended, and only waits to leave the screen */
  ended(): boolean;
  /**
   * Ends the snackbar at the front: its promise settles with `result` now, and it leaves the
   * screen. Defaults to `'dismissed'`.
   */
  end(result?: SnackbarResult): void;
  /** Moves past the snackbar at the front once it has ended, for the host, as it leaves. */
  next(): void;
  /** Ends every snackbar, dismissed: the one at the front, and the ones waiting. */
  clear(): void;
}

/** The longest a timer waits, in ms; a longer wait ends at once. */
const LONGEST_WAIT = 2 ** 31 - 1;

const durationOf = (request: SnackbarRequest) => {
  const duration = request.duration ?? (request.action ? 'indefinite' : 'short');
  if (duration === 'indefinite') return Infinity;
  if (typeof duration === 'string') return SNACKBAR_DURATIONS[duration];
  if (Number.isNaN(duration) || duration > LONGEST_WAIT) return Infinity;
  return Math.max(0, duration);
};

interface Item {
  entry: SnackbarEntry;
  ended: boolean;
  settle: (result: SnackbarResult) => void;
}

/** A queue of snackbars, which a host shows one at a time */
export function createSnackbarQueue(options: SnackbarQueueOptions = {}): SnackbarQueue {
  const items: Item[] = [];
  let ids = 0;
  const changed = () => options.onChange?.();
  const finish = (item: Item, result: SnackbarResult) => {
    if (item.ended) return;
    item.ended = true;
    item.settle(result);
  };

  return {
    show(request) {
      return new Promise((resolve) => {
        const { signal } = request;
        if (signal?.aborted) {
          resolve('dismissed');
          return;
        }
        const onAbort = () => {
          const index = items.indexOf(item);
          if (index < 0) return;
          if (index > 0) items.splice(index, 1);
          finish(item, 'dismissed');
          // At the front, it stays there as it leaves the screen.
          if (index === 0) changed();
        };
        const item: Item = {
          entry: {
            id: ++ids,
            message: request.message,
            action: request.action || undefined,
            dismissible: request.dismissible ?? snackbarDefaults.dismissible,
            actionOnNewLine: request.actionOnNewLine ?? snackbarDefaults.actionOnNewLine,
            duration: durationOf(request),
          },
          ended: false,
          settle(result) {
            signal?.removeEventListener('abort', onAbort);
            resolve(result);
          },
        };
        signal?.addEventListener('abort', onAbort, { once: true });
        items.push(item);
        if (items.length === 1) changed();
      });
    },
    current: () => items[0]?.entry,
    ended: () => items[0]?.ended ?? false,
    end(result = 'dismissed') {
      const front = items[0];
      if (!front || front.ended) return;
      finish(front, result);
      changed();
    },
    next() {
      if (!items[0]?.ended) return;
      items.shift();
      changed();
    },
    clear() {
      const front = items[0];
      for (const item of items.splice(1)) finish(item, 'dismissed');
      if (front && !front.ended) {
        finish(front, 'dismissed');
        changed();
      }
    },
  };
}
