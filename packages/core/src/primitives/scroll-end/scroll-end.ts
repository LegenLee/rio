// When a scroll stops: at `scrollend`, or, where the browser has none, 150ms after the last scroll.
// For snap-scroll and scroll-follow. Not exported.

/** How long after the last scroll the scrolling counts as stopped, without `scrollend` */
const SCROLL_END_MS = 150;

export interface ScrollEnd {
  /** Whether the browser fires `scrollend`: listen to it, and call `onEnd` there. */
  readonly native: boolean;
  /** At each scroll, or what may end one: without `scrollend`, `onEnd` waits 150ms again. */
  soon(): void;
  /** Stops waiting, as once the scroll has ended or no longer counts. */
  cancel(): void;
}

/** When a scroll in `view` stops, for `onEnd`, with or without the browser's `scrollend` */
export function createScrollEnd(view: Window, onEnd: () => void): ScrollEnd {
  const native = 'onscrollend' in view;
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    native,
    soon() {
      if (native) return;
      clearTimeout(timer);
      timer = setTimeout(onEnd, SCROLL_END_MS);
    },
    cancel() {
      clearTimeout(timer);
    },
  };
}
