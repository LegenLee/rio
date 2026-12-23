// Drawing on every frame while something runs, as a progress indicator's wave or a loading
// indicator's loop. A frame while the element isn't rendered, as under `display: none`, draws
// nothing. For progress and loading indicators. Not exported.

import { hasBox } from '../focus/focus';

export interface FrameLoopHandle {
  /** Starts the loop if it runs now; it stops itself once it doesn't. Call it after each render. */
  sync(): void;
  detach(): void;
}

/** Calls `draw` with each frame's time while `running()` and `root` is rendered. */
export function attachFrameLoop(
  root: HTMLElement,
  running: () => boolean,
  draw: (time: number) => void,
): FrameLoopHandle {
  let frame: number | undefined;
  const tick = (time: number) => {
    frame = undefined;
    if (!running()) return;
    // Asked for before `draw`, which may detach the loop, and so cancel the frame, or sync it.
    frame = requestAnimationFrame(tick);
    if (hasBox(root)) draw(time);
  };
  const stop = () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
  };
  return {
    sync() {
      if (!running()) stop();
      else if (frame === undefined) frame = requestAnimationFrame(tick);
    },
    detach: stop,
  };
}
