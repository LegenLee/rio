// Strategies: the keyline list a carousel uses at each scroll offset, shifting the focal range to
// the start and end of the container at the ends of the list.
//
// Ported from Compose Material3, carousel/Strategy.kt, at androidx 079e2e3. Copyright 2024 The
// Android Open Source Project, licensed under the Apache License, Version 2.0. Changed: ported to
// TypeScript, with 64-bit numbers; `createStrategy` returns an object rather than constructing a
// class, with `getKeylineListForScrollOffset` as its only method, the private constructor is
// `strategyOf`, `Strategy.Empty` is `EMPTY_STRATEGY`, `equals` is `strategiesEqual`, `hashCode` is
// left out, and the five-argument `lerp` is `lerpRange`. The shift distances and points, private
// in the original, are readonly properties, for `strategiesEqual`.

import {
  createKeylineList,
  emptyKeylineList,
  firstFocal,
  firstIndexAfterFocalRangeWithSize,
  isFirstFocalItemAtStartOfContainer,
  isLastFocalItemAtEndOfContainer,
  keylineListsEqual,
  keylineListWithPivot,
  lastFocal,
  lastIndexBeforeFocalRangeWithSize,
  lerp,
  lerpKeylineList,
  pivot,
  type Keyline,
  type KeylineList,
} from './keyline-list';

/**
 * What a carousel takes its keyline list from: one corrected for the scroll offset and for
 * snapping. Make one with `createStrategy`.
 */
export interface Strategy {
  /** The keylines that arrange items in their default state. */
  readonly defaultKeylines: KeylineList;
  /**
   * The keyline lists that move the focal range from where it is in `defaultKeylines` to the start
   * of the container, one keyline per step.
   */
  readonly startKeylineSteps: readonly KeylineList[];
  /**
   * The keyline lists that move the focal range from where it is in `defaultKeylines` to the end
   * of the container, one keyline per step.
   */
  readonly endKeylineSteps: readonly KeylineList[];
  /** The space available along the main axis. */
  readonly availableSpace: number;
  /** The space between items. */
  readonly itemSpacing: number;
  /** The padding before the first item of the list. */
  readonly beforeContentPadding: number;
  /** The padding after the last item of the list. */
  readonly afterContentPadding: number;
  /** The smallest keyline size of the default keylines and every step. */
  readonly minItemSize: number;
  /** The largest keyline size of the default keylines and every step. */
  readonly maxItemSize: number;
  /** The scroll distance that moves through all the start steps. */
  readonly startShiftDistance: number;
  /** The scroll distance that moves through all the end steps. */
  readonly endShiftDistance: number;
  /**
   * For each start step, the share of `startShiftDistance` scrolled when that step is in use, from
   * 0 to 1.
   */
  readonly startShiftPoints: readonly number[];
  /**
   * For each end step, the share of `endShiftDistance` scrolled when that step is in use, from 0
   * to 1.
   */
  readonly endShiftPoints: readonly number[];
  /** The size of items when focal, fully unmasked. Throws if there is no focal keyline. */
  readonly itemMainAxisSize: number;
  /** Whether the strategy has a valid arrangement of keylines, for a valid container. */
  readonly isValid: boolean;
  /**
   * The keyline list for `scrollOffset`.
   *
   * @param scrollOffset the current scroll offset of the scrolling container
   * @param maxScrollOffset the largest scroll offset
   * @param roundToNearestStep whether to return a whole shift step rather than one in between
   */
  getKeylineListForScrollOffset(
    scrollOffset: number,
    maxScrollOffset: number,
    roundToNearestStep?: boolean,
  ): KeylineList;
}

interface StrategyProperties {
  defaultKeylines: KeylineList;
  startKeylineSteps: readonly KeylineList[];
  endKeylineSteps: readonly KeylineList[];
  availableSpace: number;
  itemSpacing: number;
  beforeContentPadding: number;
  afterContentPadding: number;
}

/** The original's private constructor: a strategy of steps already made. */
function strategyOf(properties: StrategyProperties): Strategy {
  const { defaultKeylines, startKeylineSteps, endKeylineSteps, availableSpace } = properties;
  const { beforeContentPadding, afterContentPadding } = properties;

  let min = defaultKeylines.minSize;
  let max = defaultKeylines.maxSize;

  for (const step of startKeylineSteps) {
    if (step.minSize < min) min = step.minSize;
    if (step.maxSize > max) max = step.maxSize;
  }

  for (const step of endKeylineSteps) {
    if (step.minSize < min) min = step.minSize;
    if (step.maxSize > max) max = step.maxSize;
  }

  const startShiftDistance = getStartShiftDistance(startKeylineSteps, beforeContentPadding);
  const endShiftDistance = getEndShiftDistance(endKeylineSteps, afterContentPadding);
  const startShiftPoints = getStepInterpolationPoints(startShiftDistance, startKeylineSteps, true);
  const endShiftPoints = getStepInterpolationPoints(endShiftDistance, endKeylineSteps, false);

  const itemMainAxisSize = () => firstFocal(defaultKeylines).size;

  const isValid =
    defaultKeylines.keylines.length > 0 && availableSpace !== 0 && itemMainAxisSize() !== 0;

  // Kept so that getKeylineListForScrollOffset doesn't make a new list each time.
  /**
   * The last start step and the last end step, for when the carousel skips interpolating through
   * the default keylines
   */
  let lastStartAndEndKeylineListSteps: KeylineList[] | undefined;

  let cachedScrollOffset = -1;
  let cachedMaxScrollOffset = -1;
  let cachedRoundToNearestStep = false;
  let cachedKeylineList: KeylineList | undefined;

  function getKeylineListForScrollOffsetInternal(
    scrollOffset: number,
    maxScrollOffset: number,
    roundToNearestStep = false,
  ): KeylineList {
    // The scroll offset can be slightly negative from rounding; it should always be positive
    const positiveScrollOffset = Math.max(0, scrollOffset);
    const startShiftOffset = startShiftDistance;
    const endShiftOffset = Math.max(0, maxScrollOffset - endShiftDistance);

    // Outside both shift ranges, the default keylines
    if (startShiftOffset <= positiveScrollOffset && positiveScrollOffset <= endShiftOffset) {
      return defaultKeylines;
    }

    let interpolation = lerpRange(1, 0, 0, startShiftOffset, positiveScrollOffset);
    let shiftPoints = startShiftPoints;
    let steps = startKeylineSteps;

    if (positiveScrollOffset > endShiftOffset) {
      interpolation = lerpRange(0, 1, endShiftOffset, maxScrollOffset, positiveScrollOffset);
      shiftPoints = endShiftPoints;
      steps = endKeylineSteps;

      // If end shifting starts at the start of the list (at 0, but checked as under 0.01 for
      // floating-point error), interpolate straight from the last start step to the last end
      // step, skipping the default step.
      if (endShiftOffset < 0.01 && startKeylineSteps.length === 2 && endKeylineSteps.length === 2) {
        // Made once and kept, rather than at every change of scroll offset.
        lastStartAndEndKeylineListSteps ??= [startKeylineSteps.at(-1)!, endKeylineSteps.at(-1)!];
        // The interpolation and shift points are right as they are: two end steps always have
        // the shift points [0, 1].
        steps = lastStartAndEndKeylineListSteps;
      }
    }

    let fromStepIndex = 0;
    let toStepIndex = 0;
    let steppedInterpolation = 0;
    let lowerBounds = shiftPoints[0]!;
    for (let i = 1; i < steps.length; i++) {
      const upperBounds = shiftPoints[i]!;
      if (interpolation <= upperBounds) {
        fromStepIndex = i - 1;
        toStepIndex = i;
        steppedInterpolation = lerpRange(0, 1, lowerBounds, upperBounds, interpolation);
        break;
      }
      lowerBounds = upperBounds;
    }

    if (roundToNearestStep) {
      const roundedStepIndex = Math.round(steppedInterpolation) === 0 ? fromStepIndex : toStepIndex;
      return steps[roundedStepIndex]!;
    }

    return lerpKeylineList(steps[fromStepIndex]!, steps[toStepIndex]!, steppedInterpolation);
  }

  return {
    defaultKeylines,
    startKeylineSteps,
    endKeylineSteps,
    availableSpace,
    itemSpacing: properties.itemSpacing,
    beforeContentPadding,
    afterContentPadding,
    minItemSize: min,
    maxItemSize: max,
    startShiftDistance,
    endShiftDistance,
    startShiftPoints,
    endShiftPoints,
    get itemMainAxisSize() {
      return itemMainAxisSize();
    },
    isValid,
    getKeylineListForScrollOffset(scrollOffset, maxScrollOffset, roundToNearestStep = false) {
      if (
        scrollOffset === cachedScrollOffset &&
        maxScrollOffset === cachedMaxScrollOffset &&
        roundToNearestStep === cachedRoundToNearestStep &&
        cachedKeylineList !== undefined
      ) {
        return cachedKeylineList;
      }

      const result = getKeylineListForScrollOffsetInternal(
        scrollOffset,
        maxScrollOffset,
        roundToNearestStep,
      );

      cachedScrollOffset = scrollOffset;
      cachedMaxScrollOffset = maxScrollOffset;
      cachedRoundToNearestStep = roundToNearestStep;
      cachedKeylineList = result;

      return result;
    },
  };
}

/**
 * Makes a strategy for a keyline list and a carousel container.
 *
 * `defaultKeylines` arranges items, from left to right (or top to bottom), the way the carousel
 * should look: a start-aligned large item, then a medium and a small item, for a multi-browse
 * carousel, or a small item, a centered large item, and a small item, for a centered hero
 * carousel. From it, the strategy derives the keyline lists the carousel uses as it scrolls. If
 * the default keylines center the large item, for one, it makes lists that shift the large item
 * to the start or the end of the container at either end of the list, so that every item can
 * become large without coming away from the container's edges.
 *
 * @param defaultKeylines the arrangement of items, left to right (or top to bottom)
 * @param availableSpace the size of the carousel container along the scrolling axis
 * @param itemSpacing the space between items
 * @param beforeContentPadding the padding before the content of the list
 * @param afterContentPadding the padding after the content of the list
 */
export function createStrategy(
  defaultKeylines: KeylineList,
  availableSpace: number,
  itemSpacing: number,
  beforeContentPadding: number,
  afterContentPadding: number,
): Strategy {
  return strategyOf({
    defaultKeylines,
    startKeylineSteps: getStartKeylineSteps(
      defaultKeylines,
      availableSpace,
      itemSpacing,
      beforeContentPadding,
    ),
    endKeylineSteps: getEndKeylineSteps(
      defaultKeylines,
      availableSpace,
      itemSpacing,
      afterContentPadding,
    ),
    availableSpace,
    itemSpacing,
    beforeContentPadding,
    afterContentPadding,
  });
}

/** Whether two strategies are equal, as the original's `equals` has it. */
export function strategiesEqual(a: Strategy, b: Strategy): boolean {
  if (a === b) return true;

  // Two invalid strategies are equal
  if (!a.isValid && !b.isValid) return true;

  if (a.isValid !== b.isValid) return false;
  if (a.availableSpace !== b.availableSpace) return false;
  if (a.itemSpacing !== b.itemSpacing) return false;
  if (a.beforeContentPadding !== b.beforeContentPadding) return false;
  if (a.afterContentPadding !== b.afterContentPadding) return false;
  if (a.itemMainAxisSize !== b.itemMainAxisSize) return false;
  if (a.startShiftDistance !== b.startShiftDistance) return false;
  if (a.endShiftDistance !== b.endShiftDistance) return false;
  if (!numbersEqual(a.startShiftPoints, b.startShiftPoints)) return false;
  if (!numbersEqual(a.endShiftPoints, b.endShiftPoints)) return false;
  // Only the default keylines, since every other keyline list comes from them
  if (!keylineListsEqual(a.defaultKeylines, b.defaultKeylines)) return false;

  return true;
}

function numbersEqual(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((n, i) => n === b[i]);
}

/** The strategy of no keylines, for no container. It is never valid. */
export const EMPTY_STRATEGY: Strategy = strategyOf({
  defaultKeylines: emptyKeylineList(),
  startKeylineSteps: [],
  endKeylineSteps: [],
  availableSpace: 0,
  itemSpacing: 0,
  beforeContentPadding: 0,
  afterContentPadding: 0,
});

/** The scroll offset that moves through all of `startKeylineSteps`. */
function getStartShiftDistance(
  startKeylineSteps: readonly KeylineList[],
  beforeContentPadding: number,
): number {
  if (startKeylineSteps.length === 0) return 0;
  return Math.max(
    startKeylineSteps.at(-1)!.keylines[0]!.unadjustedOffset -
      startKeylineSteps[0]!.keylines[0]!.unadjustedOffset,
    beforeContentPadding,
  );
}

/** The scroll offset that moves through all of `endKeylineSteps`. */
function getEndShiftDistance(
  endKeylineSteps: readonly KeylineList[],
  afterContentPadding: number,
): number {
  if (endKeylineSteps.length === 0) return 0;
  return Math.max(
    endKeylineSteps[0]!.keylines.at(-1)!.unadjustedOffset -
      endKeylineSteps.at(-1)!.keylines.at(-1)!.unadjustedOffset,
    afterContentPadding,
  );
}

/**
 * The discrete steps that move the focal range from where it is until it reaches the start of the
 * carousel container.
 *
 * Each step moves the focal range by one keyline only, so that every item of the list passes
 * through it. Each one takes the keyline at the start of the container out and puts it back after
 * the focal range, in an order that keeps the visual balance, until the first focal keyline is at
 * the start of the container. To keep the balance, it looks at the size of the keyline next to
 * the one it moves, and finds a match on the other side of the focal range.
 *
 * The first list returned is always the default keyline list, and the last is the start state,
 * with the focal range at the start of the carousel.
 */
function getStartKeylineSteps(
  defaultKeylines: KeylineList,
  carouselMainAxisSize: number,
  itemSpacing: number,
  beforeContentPadding: number,
): KeylineList[] {
  if (defaultKeylines.keylines.length === 0) return [];

  const steps: KeylineList[] = [];
  steps.push(defaultKeylines);

  if (isFirstFocalItemAtStartOfContainer(defaultKeylines)) {
    if (beforeContentPadding !== 0) {
      steps.push(
        createShiftedKeylineListForContentPadding(
          defaultKeylines,
          carouselMainAxisSize,
          itemSpacing,
          beforeContentPadding,
          firstFocal(defaultKeylines),
          defaultKeylines.firstFocalIndex,
        ),
      );
    }
    return steps;
  }

  const startIndex = defaultKeylines.firstNonAnchorIndex;
  const endIndex = defaultKeylines.firstFocalIndex;
  const numberOfSteps = endIndex - startIndex;

  // With no steps but a cutoff to account for, a list of keylines shifted for the cutoff
  if (numberOfSteps <= 0 && firstFocal(defaultKeylines).cutoff > 0) {
    steps.push(
      moveKeylineAndCreateShiftedKeylineList(
        defaultKeylines,
        0,
        0,
        carouselMainAxisSize,
        itemSpacing,
      ),
    );
    return steps;
  }

  let i = 0;
  while (i < numberOfSteps) {
    const prevStep = steps.at(-1)!;
    const originalItemIndex = startIndex + i;
    let dstIndex = defaultKeylines.keylines.length - 1;
    if (originalItemIndex > 0) {
      const originalNeighborBeforeSize = defaultKeylines.keylines[originalItemIndex - 1]!.size;
      dstIndex = firstIndexAfterFocalRangeWithSize(prevStep, originalNeighborBeforeSize) - 1;
    }

    steps.push(
      moveKeylineAndCreateShiftedKeylineList(
        prevStep,
        defaultKeylines.firstNonAnchorIndex,
        dstIndex,
        carouselMainAxisSize,
        itemSpacing,
      ),
    );
    i++;
  }

  if (beforeContentPadding !== 0) {
    const last = steps.at(-1)!;
    steps[steps.length - 1] = createShiftedKeylineListForContentPadding(
      last,
      carouselMainAxisSize,
      itemSpacing,
      beforeContentPadding,
      firstFocal(last),
      last.firstFocalIndex,
    );
  }

  return steps;
}

/**
 * The discrete steps that move the focal range from where it is until it reaches the end of the
 * carousel container.
 *
 * Each step moves the focal range by one keyline only, so that every item of the list passes
 * through it. Each one takes the keyline at the end of the container out and puts it back before
 * the focal range, in an order that keeps the visual balance, until the last focal keyline is at
 * the end of the container. To keep the balance, it looks at the size of the keyline next to the
 * one it moves, and finds a match on the other side of the focal range.
 *
 * The first list returned is always the default keyline list, and the last is the end state, with
 * the focal range at the end of the carousel.
 */
function getEndKeylineSteps(
  defaultKeylines: KeylineList,
  carouselMainAxisSize: number,
  itemSpacing: number,
  afterContentPadding: number,
): KeylineList[] {
  if (defaultKeylines.keylines.length === 0) return [];
  const steps: KeylineList[] = [];
  steps.push(defaultKeylines);

  if (isLastFocalItemAtEndOfContainer(defaultKeylines, carouselMainAxisSize)) {
    if (afterContentPadding !== 0) {
      steps.push(
        createShiftedKeylineListForContentPadding(
          defaultKeylines,
          carouselMainAxisSize,
          itemSpacing,
          -afterContentPadding,
          lastFocal(defaultKeylines),
          defaultKeylines.lastFocalIndex,
        ),
      );
    }
    return steps;
  }

  const startIndex = defaultKeylines.lastFocalIndex;
  const endIndex = defaultKeylines.lastNonAnchorIndex;
  const numberOfSteps = endIndex - startIndex;

  // With no steps but a cutoff to account for, a list of keylines shifted for the cutoff
  if (numberOfSteps <= 0 && lastFocal(defaultKeylines).cutoff > 0) {
    steps.push(
      moveKeylineAndCreateShiftedKeylineList(
        defaultKeylines,
        0,
        0,
        carouselMainAxisSize,
        itemSpacing,
      ),
    );
    return steps;
  }

  let i = 0;
  while (i < numberOfSteps) {
    const prevStep = steps.at(-1)!;
    const originalItemIndex = endIndex - i;
    let dstIndex = 0;

    if (originalItemIndex < defaultKeylines.keylines.length - 1) {
      const originalNeighborAfterSize = defaultKeylines.keylines[originalItemIndex + 1]!.size;
      dstIndex = lastIndexBeforeFocalRangeWithSize(prevStep, originalNeighborAfterSize) + 1;
    }

    const keylines = moveKeylineAndCreateShiftedKeylineList(
      prevStep,
      defaultKeylines.lastNonAnchorIndex,
      dstIndex,
      carouselMainAxisSize,
      itemSpacing,
    );
    steps.push(keylines);
    i++;
  }

  if (afterContentPadding !== 0) {
    const last = steps.at(-1)!;
    steps[steps.length - 1] = createShiftedKeylineListForContentPadding(
      last,
      carouselMainAxisSize,
      itemSpacing,
      -afterContentPadding,
      lastFocal(last),
      last.lastFocalIndex,
    );
  }

  return steps;
}

/** A keyline list like `from`, with every keyline's offset shifted by `contentPadding`. */
function createShiftedKeylineListForContentPadding(
  from: KeylineList,
  carouselMainAxisSize: number,
  itemSpacing: number,
  contentPadding: number,
  pivot: Keyline,
  pivotIndex: number,
): KeylineList {
  const numberOfNonAnchorKeylines = from.keylines.filter((it) => !it.isAnchor).length;
  const sizeReduction = contentPadding / numberOfNonAnchorKeylines;
  // keylineListWithPivot makes the new list, with offsets adjusted for each item's smaller size
  const newKeylines = keylineListWithPivot(
    carouselMainAxisSize,
    itemSpacing,
    pivotIndex,
    pivot.offset - sizeReduction / 2 + contentPadding,
    (scope) => {
      for (const k of from.keylines) scope.add(k.size - Math.abs(sizeReduction), k.isAnchor);
    },
  );

  // Then put each item's unadjusted offset back to what it was in `from`: Pager still lays items
  // out end to end at the original page size, not the new smaller one.
  return createKeylineList(
    newKeylines.keylines.map((k, i) => ({
      ...k,
      unadjustedOffset: from.keylines[i]!.unadjustedOffset,
    })),
  );
}

/**
 * A keyline list where the keyline at `srcIndex` has moved to `dstIndex`, with its pivot and
 * offsets updated for the shift of the focal range.
 */
function moveKeylineAndCreateShiftedKeylineList(
  from: KeylineList,
  srcIndex: number,
  dstIndex: number,
  carouselMainAxisSize: number,
  itemSpacing: number,
): KeylineList {
  /** -1 if the pivot shifts left (or up), 1 if right (or down) */
  const pivotDir = srcIndex > dstIndex ? 1 : -1;
  const src = from.keylines[srcIndex]!;
  const pivotDelta = (src.size - src.cutoff + itemSpacing) * pivotDir;
  const newPivotIndex = from.pivotIndex + pivotDir;
  const newPivotOffset = pivot(from).offset + pivotDelta;
  return keylineListWithPivot(
    carouselMainAxisSize,
    itemSpacing,
    newPivotIndex,
    newPivotOffset,
    (scope) => {
      for (const k of move([...from.keylines], srcIndex, dstIndex)) scope.add(k.size, k.isAnchor);
    },
  );
}

/**
 * Points from 0 to 1, one per step: the interpolation values at which the keyline list of the
 * same index in `steps` shows.
 *
 * For 4 steps, it might return [0, .33, .66, 1]. Going through a list of keyline lists, the
 * interpolation goes from 0 to 1, and the range it falls in picks the lists to interpolate: .25
 * falls between 0 and .33, at indices 0 and 1, so steps 0 and 1 are the ones interpolated. The
 * points are usually unevenly apart, since they depend on how far keylines shift from one step to
 * the next.
 *
 * @param totalShiftDistance how far keylines shift from the first to the last list of `steps`
 * @param steps the steps to find interpolation points for
 * @param isShiftingLeft true for the points of shifting keylines to the left (or top) of the
 *   carousel, false for the right (or bottom)
 * @returns as many points as `steps`, from 0 to 1, for when each list of `steps` shows for an
 *   interpolation from 0 to 1
 */
function getStepInterpolationPoints(
  totalShiftDistance: number,
  steps: readonly KeylineList[],
  isShiftingLeft: boolean,
): number[] {
  const points = [0];
  if (totalShiftDistance === 0 || steps.length === 0) {
    return points;
  }

  for (let i = 1; i < steps.length; i++) {
    const prevKeylines = steps[i - 1]!.keylines;
    const currKeylines = steps[i]!.keylines;
    const distanceShifted = isShiftingLeft
      ? currKeylines[0]!.unadjustedOffset - prevKeylines[0]!.unadjustedOffset
      : prevKeylines.at(-1)!.unadjustedOffset - currKeylines.at(-1)!.unadjustedOffset;
    const stepPercentage = distanceShifted / totalShiftDistance;
    const point = i === steps.length - 1 ? 1 : points[i - 1]! + stepPercentage;
    points.push(point);
  }
  return points;
}

function move(keylines: Keyline[], srcIndex: number, dstIndex: number): Keyline[] {
  const [keyline] = keylines.splice(srcIndex, 1);
  keylines.splice(dstIndex, 0, keyline!);
  return keylines;
}

/**
 * `value`'s place between `inputMin` and `inputMax`, mapped to `outputMin` to `outputMax`, and
 * held at those ends outside the input range. The original's five-argument `lerp`.
 */
export function lerpRange(
  outputMin: number,
  outputMax: number,
  inputMin: number,
  inputMax: number,
  value: number,
): number {
  if (value <= inputMin) {
    return outputMin;
  } else if (value >= inputMax) {
    return outputMax;
  }

  return lerp(outputMin, outputMax, (value - inputMin) / (inputMax - inputMin));
}
