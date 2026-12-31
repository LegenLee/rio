// Motion held part way, or brought to its end, for the tests of how something looks on its way, or
// there: how far it has gone by a frame, or whether it has started at all, hangs on how busy the
// browser is.

/** Holds each animation and transition on the page `ms` into it, its delay included. */
export const holdMotion = (ms: number) => {
  for (const animation of document.getAnimations()) {
    animation.pause();
    animation.currentTime = ms;
  }
};

/** Brings the motion on the page to its end at once, other than one that never ends. */
export const endMotion = () => {
  for (const animation of document.getAnimations()) {
    if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
  }
};

/** Lets the motion `holdMotion` holds go on. */
export const releaseMotion = () => {
  for (const animation of document.getAnimations()) animation.play();
};
