// Arrangements: how many large, medium, and small items fit a carousel, and at what sizes.
//
// Ported from Compose Material3, carousel/Arrangement.kt, at androidx 079e2e3. Copyright 2023 The
// Android Open Source Project, licensed under the Apache License, Version 2.0. Changed: ported to
// TypeScript, with 64-bit numbers; an arrangement is a plain object rather than a class, its
// methods are functions (`itemCount` is `arrangementItemCount`), `findLowestCostArrangement` and
// `fit` take an options object for their named arguments, and `coerceIn` is
// `Math.min(Math.max(…))`, which doesn't throw when the minimum is above the maximum.

/**
 * A combination of large, medium, and small items. `findLowestCostArrangement` alters one to fit
 * an available space, and assesses how desirable it is by a priority heuristic.
 */
export interface Arrangement {
  readonly priority: number;
  readonly smallSize: number;
  readonly smallCount: number;
  readonly mediumSize: number;
  readonly mediumCount: number;
  readonly largeSize: number;
  readonly largeCount: number;
}

function isValid(arrangement: Arrangement): boolean {
  const { largeCount, smallCount, mediumCount, largeSize, mediumSize, smallSize } = arrangement;
  if (largeCount > 0 && smallCount > 0 && mediumCount > 0) {
    return largeSize > mediumSize && mediumSize > smallSize;
  } else if (largeCount > 0 && smallCount > 0) {
    return largeSize > smallSize;
  }
  return true;
}

/**
 * The cost of an arrangement, for its visual desirability and how true it is to the inputs: from
 * its priority and how far its large size is from `targetLargeSize`. The closer the priority is to
 * 1 and the less the large size is altered, the lower the cost, and the better the arrangement.
 */
function cost(arrangement: Arrangement, targetLargeSize: number): number {
  if (!isValid(arrangement)) {
    return Number.MAX_VALUE;
  }
  return Math.abs(targetLargeSize - arrangement.largeSize) * arrangement.priority;
}

/** The number of items (keylines) in the arrangement. */
export function arrangementItemCount(arrangement: Arrangement): number {
  return arrangement.largeCount + arrangement.mediumCount + arrangement.smallCount;
}

/**
 * A percentage of a medium item's size by which it can grow or shrink, to help fit an arrangement
 * into the carousel's available space.
 */
const MEDIUM_ITEM_FLEX_PERCENTAGE = 0.1;

export interface FindLowestCostArrangementOptions {
  /** The space the arrangement needs to fit. */
  availableSpace: number;
  /** The space between items in the arrangement. */
  itemSpacing: number;
  /** The size small items would like to be. */
  targetSmallSize: number;
  /** The smallest size small items may be. */
  minSmallSize: number;
  /** The largest size small items may be. */
  maxSmallSize: number;
  /** The numbers of small items of a valid arrangement, by priority. */
  smallCounts: readonly number[];
  /** The size medium items would like to be. */
  targetMediumSize: number;
  /** The numbers of medium items of a valid arrangement, by priority. */
  mediumCounts: readonly number[];
  /** The size large items would like to be. */
  targetLargeSize: number;
  /** The numbers of large items of a valid arrangement, by priority. */
  largeCounts: readonly number[];
}

/**
 * Makes an arrangement for every combination of the small, medium, and large counts, fits each to
 * the available space, and returns the one with the lowest cost, or undefined if there is no
 * combination.
 *
 * The arrangements tried don't all fit the carousel's available space: they take more or less of
 * it. The caller sorts them, picks the most desirable one, and fits it to the carousel.
 */
export function findLowestCostArrangement(
  options: FindLowestCostArrangementOptions,
): Arrangement | undefined {
  const { smallCounts, mediumCounts, largeCounts, targetLargeSize } = options;
  let lowestCostArrangement: Arrangement | undefined;
  let priority = 1;
  for (const largeCount of largeCounts) {
    for (const mediumCount of mediumCounts) {
      for (const smallCount of smallCounts) {
        const arrangement = fit({
          priority,
          availableSpace: options.availableSpace,
          itemSpacing: options.itemSpacing,
          smallCount,
          smallSize: options.targetSmallSize,
          minSmallSize: options.minSmallSize,
          maxSmallSize: options.maxSmallSize,
          mediumCount,
          mediumSize: options.targetMediumSize,
          largeCount,
          largeSize: targetLargeSize,
        });
        if (
          lowestCostArrangement === undefined ||
          cost(arrangement, targetLargeSize) < cost(lowestCostArrangement, targetLargeSize)
        ) {
          lowestCostArrangement = arrangement;
          if (cost(lowestCostArrangement, targetLargeSize) === 0) {
            // A cost of 0 means the large size wasn't altered at all, and the arrangements come
            // in order of priority, so none after this one can have a better cost or priority.
            return lowestCostArrangement;
          }
        }
        priority++;
      }
    }
  }
  return lowestCostArrangement;
}

interface FitOptions {
  priority: number;
  availableSpace: number;
  itemSpacing: number;
  smallCount: number;
  smallSize: number;
  minSmallSize: number;
  maxSmallSize: number;
  mediumCount: number;
  mediumSize: number;
  largeCount: number;
  largeSize: number;
}

/**
 * Fits the item sizes of an arrangement with the given counts into the available space.
 *
 * It alters large items as little as it can: it first resizes small items as far as they may go,
 * then medium items, and only then large items, if the arrangement still doesn't fit.
 */
function fit(options: FitOptions): Arrangement {
  const { priority, itemSpacing, smallCount, minSmallSize, maxSmallSize } = options;
  const { mediumCount, largeCount, largeSize } = options;
  const totalItemCount = largeCount + mediumCount + smallCount;
  const availableSpaceWithoutSpacing = options.availableSpace - (totalItemCount - 1) * itemSpacing;
  let arrangedSmallSize = Math.min(Math.max(options.smallSize, minSmallSize), maxSmallSize);
  let arrangedMediumSize = options.mediumSize;
  let arrangedLargeSize = largeSize;

  const totalSpaceTakenByArrangement =
    arrangedLargeSize * largeCount +
    arrangedMediumSize * mediumCount +
    arrangedSmallSize * smallCount;
  const delta = availableSpaceWithoutSpacing - totalSpaceTakenByArrangement;
  // First, resize small items within their allowed range to try to fit the arrangement into the
  // available space.
  if (smallCount > 0 && delta > 0) {
    // Grow the small items
    arrangedSmallSize += Math.min(delta / smallCount, maxSmallSize - arrangedSmallSize);
  } else if (smallCount > 0 && delta < 0) {
    // Shrink the small items
    arrangedSmallSize += Math.max(delta / smallCount, minSmallSize - arrangedSmallSize);
  }

  // Zero out the small size if there are no small items
  arrangedSmallSize = smallCount > 0 ? arrangedSmallSize : 0;
  arrangedLargeSize = calculateLargeSize(
    availableSpaceWithoutSpacing,
    smallCount,
    arrangedSmallSize,
    mediumCount,
    largeCount,
  );
  arrangedMediumSize = (arrangedLargeSize + arrangedSmallSize) / 2;

  // If the large size moved away from its target to fit the arrangement, counter that as much as
  // possible by altering the medium items within their flex range.
  if (mediumCount > 0 && arrangedLargeSize !== largeSize) {
    const targetAdjustment = (largeSize - arrangedLargeSize) * largeCount;
    const availableMediumFlex = arrangedMediumSize * MEDIUM_ITEM_FLEX_PERCENTAGE * mediumCount;
    const distribute = Math.min(Math.abs(targetAdjustment), availableMediumFlex);
    if (targetAdjustment > 0) {
      // Shrink the medium items and give the space back to the large items
      arrangedMediumSize -= distribute / mediumCount;
      arrangedLargeSize += distribute / largeCount;
    } else {
      // Grow the medium items and take the space from the large items
      arrangedMediumSize += distribute / mediumCount;
      arrangedLargeSize -= distribute / largeCount;
    }
  }

  return {
    priority,
    smallSize: arrangedSmallSize,
    smallCount,
    mediumSize: arrangedMediumSize,
    mediumCount,
    largeSize: arrangedLargeSize,
    largeCount,
  };
}

/**
 * The large size that fits the available space, given the item counts, the small size, and a
 * medium size of `(largeSize + smallSize) / 2`. It solves this for `largeSize`:
 *
 * `availableSpace = (largeSize * largeCount) + (((largeSize + smallSize) / 2) * mediumCount) +
 * (smallSize * smallCount)`
 */
function calculateLargeSize(
  availableSpace: number,
  smallCount: number,
  smallSize: number,
  mediumCount: number,
  largeCount: number,
): number {
  return (
    (availableSpace - (smallCount + mediumCount / 2) * smallSize) / (largeCount + mediumCount / 2)
  );
}
