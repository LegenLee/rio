// When a closing motion ends: the animations and transitions running on an element as it closes,
// and in it with `subtree`, its `::backdrop` included. Only the last wait reports: one started
// again, or cancelled, before the motion ends, reports nothing. An animation that never ends, as an
// indeterminate progress indicator's inside, isn't waited for. For the modal, the snackbar, and
// the side sheet. Not exported.

export interface MotionEnd {
  /**
   * Waits for the motion running now to end, and then for `settle`'s, if any: then calls `then`,
   * unless `wait` or `cancel` came since.
   */
  wait(then: () => void, settle?: () => Promise<unknown>): void;
  /** Stops waiting, as the element opens again or goes. */
  cancel(): void;
  /** Whether a wait is on, till it calls its `then` or is cancelled */
  waiting(): boolean;
}

/** The end of the motion that runs on `element`, as it closes */
export function createMotionEnd(element: Element, options: { subtree?: boolean } = {}): MotionEnd {
  /** Counts waits and cancels, so only the last wait reports */
  let waits = 0;
  let waiting = false;
  return {
    wait(then, settle) {
      const current = ++waits;
      waiting = true;
      const motion = element
        .getAnimations({ subtree: options.subtree })
        .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
        .map((animation) => animation.finished.catch(() => undefined));
      void Promise.all(motion)
        .then(() => settle?.())
        .then(() => {
          if (current !== waits) return;
          waiting = false;
          then();
        });
    },
    cancel() {
      waits++;
      waiting = false;
    },
    waiting: () => waiting,
  };
}
