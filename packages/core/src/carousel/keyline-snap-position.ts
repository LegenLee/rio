// Where a carousel snaps to each item: the offset from the start of the container at which the
// item is focal.
//
// Ported from Compose Material3, carousel/KeylineSnapPosition.kt, at androidx 079e2e3. Copyright
// 2024 The Android Open Source Project, licensed under the Apache License, Version 2.0. Changed:
// ported to TypeScript, with 64-bit numbers. `KeylineSnapPosition`, which only wraps
// `getSnapPositionOffset` in Compose's `SnapPosition` for Pager, is left out.

import { firstFocal, lastFocal } from './keyline-list';
import type { Strategy } from './strategy';

/**
 * The offset from the start of the carousel container, in whole pixels, at which the carousel
 * snaps to the item at `itemIndex`.
 *
 * It takes the keyline list in which the item is fully visible and at a focal keyline: a start or
 * end step at the ends of the list, the default keylines elsewhere. 0 for an invalid strategy.
 */
export function getSnapPositionOffset(
  strategy: Strategy,
  itemIndex: number,
  itemCount: number,
): number {
  if (!strategy.isValid) return 0;

  // By default, snap the first focal keyline to its resting place. That covers every item that
  // needn't shift to come into the focal range: those after the start steps and before the end
  // steps.
  let offset = Math.round(
    firstFocal(strategy.defaultKeylines).unadjustedOffset - strategy.itemMainAxisSize / 2,
  );

  const startStepsLastIndex = strategy.startKeylineSteps.length - 1;
  if (itemIndex <= startStepsLastIndex) {
    // Items at the start of the list line up with the step of their index when in focus. The
    // steps go from the default step to the last start step, so take them from last to first.
    const stepIndex = Math.min(Math.max(startStepsLastIndex - itemIndex, 0), startStepsLastIndex);
    const startKeylines = strategy.startKeylineSteps[stepIndex]!;
    offset = Math.round(firstFocal(startKeylines).unadjustedOffset - strategy.itemMainAxisSize / 2);
  }

  const lastItemIndex = itemCount - 1;
  const endStepsLastIndex = strategy.endKeylineSteps.length - 1;
  if (
    itemIndex >= lastItemIndex - endStepsLastIndex &&
    // If every item is on a focal keyline, skip the end steps
    itemCount > strategy.defaultKeylines.focalCount
  ) {
    // How far the item is from the end of the list gives its end step. The steps go from the
    // default step to the last end step, so take them from last to first.
    const stepIndex = Math.min(
      Math.max(endStepsLastIndex - (lastItemIndex - itemIndex), 0),
      endStepsLastIndex,
    );
    const endKeylines = strategy.endKeylineSteps[stepIndex]!;
    offset = Math.round(lastFocal(endKeylines).unadjustedOffset - strategy.itemMainAxisSize / 2);
  }

  return offset;
}
