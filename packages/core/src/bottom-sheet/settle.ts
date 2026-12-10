// Where a bottom sheet goes as a drag lets go of it, modal or standard: the thresholds of how fast
// and how far it went, and the height they pick. Heights are offsets below the expanded height,
// in the sheet's own px, as the drag reports its distances and speeds.

/** A fling faster than this, in px per second, goes on to the next height that way. */
export const VELOCITY_THRESHOLD = 125;
/** A slow drag goes on to the next height once this far, in px, from where it started. */
export const POSITIONAL_THRESHOLD = 56;

export interface SettleInput {
  /** The heights the sheet rests at, as offsets below expanded, from 0 up */
  heights: readonly number[];
  /** The height the drag started from */
  base: number;
  /** Where the sheet is as the drag lets go */
  at: number;
  /** How fast it went as it let go, in px per second, down being positive */
  velocity: number;
}

/**
 * The height a let-go sheet goes to, one of `heights`. Flung, the next one the way it went, or the
 * last one that way. Let go slowly, where it started, unless it moved more than 56px: then the one
 * nearest where it is, of those past where it started the way it went.
 */
export function settleHeight({ heights, base, at, velocity }: SettleInput): number {
  if (Math.abs(velocity) > VELOCITY_THRESHOLD) {
    return velocity > 0
      ? (heights.find((each) => each > at + 0.5) ?? heights.at(-1)!)
      : (heights.filter((each) => each < at - 0.5).at(-1) ?? heights[0]!);
  }
  if (Math.abs(at - base) <= POSITIONAL_THRESHOLD) return base;
  const ahead = heights.filter((each) => (at > base ? each > base : each < base));
  if (ahead.length === 0) return base;
  return ahead.reduce((best, each) => (Math.abs(each - at) < Math.abs(best - at) ? each : best));
}
