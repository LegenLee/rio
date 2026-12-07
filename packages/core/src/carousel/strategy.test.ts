// Ported from Compose Material3's carousel tests, StrategyTest.kt, at androidx 079e2e3. Copyright
// 2024 The Android Open Source Project, licensed under the Apache License, Version 2.0. Changed:
// ported to TypeScript and Vitest; the checks of `hashCode`, which has no counterpart, are left
// out, and a check of rounding to the nearest step is just past halfway rather than exactly there
// (see the test). The original runs at a density of 1, so its dp are pixels, as Rio's 1dp is 1
// CSS pixel.

import { describe, expect, test } from 'vitest';
import {
  emptyKeylineList,
  firstFocal,
  firstNonAnchor,
  keylineListOf,
  keylineListWithPivot,
  lastFocal,
  lastNonAnchor,
  type Keyline,
  type KeylineList,
} from './keyline-list';
import { multiBrowseKeylineList } from './keylines';
import { createStrategy, strategiesEqual } from './strategy';

const large = 100;
const small = 20;
const medium = (large + small) / 2;
const xSmall = 5;

function createCenterAlignedKeylineList(): KeylineList {
  // [xs | s s m l l m s s | xs]
  const carouselMainAxisSize = small * 2 + medium + large * 2 + medium + small * 2;
  return keylineListOf(carouselMainAxisSize, 0, 'center', (s) => {
    s.add(xSmall, true);
    s.add(small);
    s.add(small);
    s.add(medium);
    s.add(large);
    s.add(large);
    s.add(medium);
    s.add(small);
    s.add(small);
    s.add(xSmall, true);
  });
}

function createStartAlignedKeylineList(): KeylineList {
  // [xs | l m s | xs]
  return keylineListOf(large + medium + small, 0, 'start', (s) => {
    s.add(xSmall, true);
    s.add(large);
    s.add(medium);
    s.add(small);
    s.add(xSmall, true);
  });
}

function createStartAlignedCutoffKeylineList(cutoff: number): KeylineList {
  // [xs | l m m | xs]
  return keylineListOf(large + medium + medium, 0, 'start', (s) => {
    s.add(xSmall, true);
    s.add(large + cutoff);
    s.add(medium);
    s.add(medium);
    s.add(xSmall, true);
  });
}

function createEndAlignedCutoffKeylineList(cutoff: number): KeylineList {
  // [xs | m m l | xs]
  return keylineListOf(large + medium + medium, 0, 'end', (s) => {
    s.add(xSmall, true);
    s.add(medium);
    s.add(medium);
    s.add(large + cutoff);
    s.add(xSmall, true);
  });
}

/** The original's `isWithin(0.01f)`, as two decimal places. */
function assertEqualWithFloatTolerance(actual: Keyline, expected: Keyline) {
  expect(actual.size).toBeCloseTo(expected.size, 2);
  expect(actual.offset).toBeCloseTo(expected.offset, 2);
  expect(actual.unadjustedOffset).toBeCloseTo(expected.unadjustedOffset, 2);
  expect(actual.isFocal).toBe(expected.isFocal);
  expect(actual.isAnchor).toBe(expected.isAnchor);
  expect(actual.isPivot).toBe(expected.isPivot);
  expect(actual.cutoff).toBeCloseTo(expected.cutoff, 2);
}

const first = (list: KeylineList) => list.keylines[0]!;
const last = (list: KeylineList) => list.keylines.at(-1)!;
const offsetsOf = (list: KeylineList) => list.keylines.map((it) => it.offset);
const unadjustedOffsetsOf = (list: KeylineList) => list.keylines.map((it) => it.unadjustedOffset);

describe('createStrategy', () => {
  test('a start-aligned strategy shifts to the end', () => {
    const itemCount = 10;
    const carouselMainAxisSize = large + medium + small;
    const maxScrollOffset = itemCount * large - carouselMainAxisSize;
    const defaultKeylineList = createStartAlignedKeylineList();

    const strategy = createStrategy(defaultKeylineList, carouselMainAxisSize, 0, 0, 0);

    expect(strategy.getKeylineListForScrollOffset(0, maxScrollOffset)).toEqual(defaultKeylineList);

    const lastEndStepOffsets = [-2.5, 10, 50, 130, 182.5];
    const lastEndStepUnadjustedOffsets = [130 - 300, 130 - 200, 130 - 100, 130, 130 + 100];
    const keylines = strategy.getKeylineListForScrollOffset(maxScrollOffset, maxScrollOffset);
    keylines.keylines.forEach((k, i) => {
      expect(k.offset).toBe(lastEndStepOffsets[i]);
      expect(k.unadjustedOffset).toBe(lastEndStepUnadjustedOffsets[i]);
    });
  });

  test('a start-aligned strategy with a cutoff shifts to the end with the cutoff', () => {
    const carouselMainAxisSize = large + medium + medium;
    const cutoff = 50;
    const defaultKeylineList = createStartAlignedCutoffKeylineList(cutoff);

    const strategy = createStrategy(defaultKeylineList, carouselMainAxisSize, 0, 0, 0);
    const endKeylineList = strategy.endKeylineSteps.at(-1)!;

    expect(lastNonAnchor(defaultKeylineList).cutoff).toBe(cutoff);
    expect(
      firstNonAnchor(defaultKeylineList).offset - firstNonAnchor(defaultKeylineList).size / 2,
    ).toBe(0);
    expect(firstNonAnchor(endKeylineList).cutoff).toBe(cutoff);
    expect(firstNonAnchor(endKeylineList).offset - firstNonAnchor(endKeylineList).size / 2).toBe(
      -cutoff,
    );
    expect(lastNonAnchor(endKeylineList).offset + lastNonAnchor(endKeylineList).size / 2).toBe(
      carouselMainAxisSize,
    );
  });

  test('an end-aligned strategy with a cutoff shifts to the start with the cutoff', () => {
    const carouselMainAxisSize = large + medium + medium;
    const cutoff = 50;
    const defaultKeylineList = createEndAlignedCutoffKeylineList(cutoff);

    const strategy = createStrategy(defaultKeylineList, carouselMainAxisSize, 0, 0, 0);
    const startKeylineList = strategy.startKeylineSteps.at(-1)!;

    expect(firstNonAnchor(defaultKeylineList).cutoff).toBe(cutoff);
    expect(
      lastNonAnchor(defaultKeylineList).offset + lastNonAnchor(defaultKeylineList).size / 2,
    ).toBe(carouselMainAxisSize);
    expect(lastNonAnchor(startKeylineList).cutoff).toBe(cutoff);
    expect(
      firstNonAnchor(startKeylineList).offset - firstNonAnchor(startKeylineList).size / 2,
    ).toBe(0);
    expect(lastNonAnchor(startKeylineList).offset + lastNonAnchor(startKeylineList).size / 2).toBe(
      carouselMainAxisSize + cutoff,
    );
  });

  test('overlapping shift offsets skip the default keyline list', () => {
    const itemCount = 2;
    const carouselMainAxisSize = large + small; // 120
    const maxScrollOffset = large * itemCount - carouselMainAxisSize; // 80
    const defaultKeylines = keylineListOf(carouselMainAxisSize, 0, 'start', (s) => {
      s.add(xSmall, true);
      s.add(large);
      s.add(small);
      s.add(xSmall, true);
    });

    const strategy = createStrategy(defaultKeylines, carouselMainAxisSize, 0, 24, 48);

    // The first step accounts for the padding before the content
    const startKeylineList = strategy.getKeylineListForScrollOffset(0, maxScrollOffset, false);
    expect(firstFocal(startKeylineList).offset).toBe(24 + firstFocal(startKeylineList).size / 2);

    // The last step accounts for the padding after the content
    const endKeylineList = strategy.getKeylineListForScrollOffset(
      maxScrollOffset,
      maxScrollOffset,
      false,
    );
    expect(lastFocal(endKeylineList).offset).toBe(
      carouselMainAxisSize - 48 - lastFocal(endKeylineList).size / 2,
    );

    // The keylines halfway through the scroll offset aren't the default keylines, as they are in
    // most cases, since the strategy skips the defaults and goes straight from the last start step
    // to the last end step.
    const midpointKeylineList = strategy.getKeylineListForScrollOffset(
      maxScrollOffset / 2,
      maxScrollOffset,
      true,
    );
    expect(offsetsOf(midpointKeylineList)).not.toEqual(offsetsOf(defaultKeylines));
  });

  test('a center-aligned strategy shifts to the start', () => {
    const itemCount = 12;
    const carouselMainAxisSize = small * 2 + medium + large * 2 + medium + small * 2;
    const maxScrollOffset = itemCount * large - carouselMainAxisSize;
    const defaultKeylines = createCenterAlignedKeylineList();

    const strategy = createStrategy(defaultKeylines, carouselMainAxisSize, 0, 0, 0);

    const startSteps = [
      // Default step: [xs | s s m l l m s s | xs]
      createCenterAlignedKeylineList(),
      // Step 1: [xs | s m l l m s s s | xs]
      keylineListWithPivot(carouselMainAxisSize, 0, 3, small * 1 + medium + large / 2, (s) => {
        s.add(xSmall, true);
        s.add(small);
        s.add(medium);
        s.add(large);
        s.add(large);
        s.add(medium);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(xSmall, true);
      }),
      // Step 2: [xs | m l l m s s s s | xs]
      keylineListWithPivot(carouselMainAxisSize, 0, 2, medium + large / 2, (s) => {
        s.add(xSmall, true);
        s.add(medium);
        s.add(large);
        s.add(large);
        s.add(medium);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(xSmall, true);
      }),
      // Step 3: [xs | l l m m s s s s | xs]
      keylineListWithPivot(carouselMainAxisSize, 0, 1, large / 2, (s) => {
        s.add(xSmall, true);
        s.add(large);
        s.add(large);
        s.add(medium);
        s.add(medium);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(xSmall, true);
      }),
    ];

    const shiftedStart = strategy.getKeylineListForScrollOffset(0, maxScrollOffset);
    expect(shiftedStart).toEqual(startSteps.at(-1));
    // The last shift to the start puts the first focal item against the start of the container
    expect(firstFocal(shiftedStart).offset - firstFocal(shiftedStart).size / 2).toBe(0);

    // Every start shift step: the scroll offset at each step, worked out by hand, gives the right
    // keyline list
    const totalShiftStart =
      first(startSteps.at(-1)!).unadjustedOffset - first(startSteps[0]!).unadjustedOffset;
    const startStepsScrollOffsets = [
      totalShiftStart, // Default step
      totalShiftStart -
        (first(startSteps[1]!).unadjustedOffset - first(startSteps[0]!).unadjustedOffset),
      totalShiftStart -
        (first(startSteps[2]!).unadjustedOffset - first(startSteps[0]!).unadjustedOffset),
      // All the way to the start
      totalShiftStart -
        (first(startSteps[3]!).unadjustedOffset - first(startSteps[0]!).unadjustedOffset),
    ];

    startStepsScrollOffsets.forEach((scroll, i) => {
      const keylineList = strategy.getKeylineListForScrollOffset(scroll, maxScrollOffset);
      keylineList.keylines.forEach((keyline, j) => {
        assertEqualWithFloatTolerance(keyline, startSteps[i]!.keylines[j]!);
      });
    });
  });

  test('a center-aligned strategy shifts to the end', () => {
    const itemCount = 12;
    const carouselMainAxisSize = small * 2 + medium + large * 2 + medium + small * 2;
    const maxScrollOffset = itemCount * large - carouselMainAxisSize;
    const defaultKeylines = createCenterAlignedKeylineList();

    const strategy = createStrategy(defaultKeylines, carouselMainAxisSize, 0, 0, 0);

    const endSteps = [
      // Default step
      createCenterAlignedKeylineList(),
      // Step 1: a small item moves from after the focal range to before it
      keylineListWithPivot(carouselMainAxisSize, 0, 5, small * 3 + medium + large / 2, (s) => {
        s.add(xSmall, true);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(medium);
        s.add(large);
        s.add(large);
        s.add(medium);
        s.add(small);
        s.add(xSmall, true);
      }),
      // Step 2: another small item moves from after the focal range to before it
      keylineListWithPivot(carouselMainAxisSize, 0, 6, small * 4 + medium + large / 2, (s) => {
        s.add(xSmall, true);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(medium);
        s.add(large);
        s.add(large);
        s.add(medium);
        s.add(xSmall, true);
      }),
      // Step 3: the medium item moves from after the focal range to before it
      keylineListWithPivot(carouselMainAxisSize, 0, 7, small * 4 + medium * 2 + large / 2, (s) => {
        s.add(xSmall, true);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(small);
        s.add(medium);
        s.add(medium);
        s.add(large);
        s.add(large);
        s.add(xSmall, true);
      }),
    ];

    const shiftedEnd = strategy.getKeylineListForScrollOffset(maxScrollOffset, maxScrollOffset);
    expect(shiftedEnd).toEqual(endSteps.at(-1));
    // The last shift to the end puts the last focal item against the end of the container
    expect(lastFocal(shiftedEnd).offset + lastFocal(shiftedEnd).size / 2).toBe(
      carouselMainAxisSize,
    );

    const totalShiftEnd =
      last(endSteps[0]!).unadjustedOffset - last(endSteps.at(-1)!).unadjustedOffset;
    const endStepsScrollOffsets = [
      maxScrollOffset - totalShiftEnd, // Default step
      maxScrollOffset -
        totalShiftEnd -
        (last(endSteps[1]!).unadjustedOffset - last(endSteps[0]!).unadjustedOffset),
      maxScrollOffset -
        totalShiftEnd -
        (last(endSteps[2]!).unadjustedOffset - last(endSteps[0]!).unadjustedOffset),
      // All the way to the end
      maxScrollOffset -
        totalShiftEnd -
        (last(endSteps[3]!).unadjustedOffset - last(endSteps[0]!).unadjustedOffset),
    ];

    // An exact scroll offset gives the right step
    endStepsScrollOffsets.forEach((scroll, i) => {
      const keylineList = strategy.getKeylineListForScrollOffset(scroll, maxScrollOffset);
      keylineList.keylines.forEach((keyline, j) => {
        assertEqualWithFloatTolerance(keyline, endSteps[i]!.keylines[j]!);
      });
    });

    // A scroll offset in between rounds to the right step
    const almostToStepOneOffset =
      endStepsScrollOffsets[0]! + (endStepsScrollOffsets[1]! - endStepsScrollOffsets[0]!) * 0.75;
    expect(
      strategy.getKeylineListForScrollOffset(almostToStepOneOffset, maxScrollOffset, true),
    ).toEqual(endSteps[1]);
    // The original checks exactly halfway, a tie that rounding error decides: there, its 32-bit
    // Floats land on 0.5 and round up to step 2, where 64-bit numbers land just under 0.5 and
    // round down to step 1. Just past halfway rounds to step 2 in both.
    const justPastHalfWayToStepTwo =
      endStepsScrollOffsets[1]! + (endStepsScrollOffsets[2]! - endStepsScrollOffsets[1]!) * 0.51;
    expect(
      strategy.getKeylineListForScrollOffset(justPastHalfWayToStepTwo, maxScrollOffset, true),
    ).toEqual(endSteps[2]);
    const justPastStepTwo =
      endStepsScrollOffsets[2]! + (endStepsScrollOffsets[3]! - endStepsScrollOffsets[2]!) * 0.1;
    expect(strategy.getKeylineListForScrollOffset(justPastStepTwo, maxScrollOffset, true)).toEqual(
      endSteps[2],
    );
  });

  test('the same available space makes equal strategies', () => {
    const itemSize = large;
    const itemCount = 10;
    const availableSpace = 500;
    const itemSpacing = 0;
    const keylines = () =>
      multiBrowseKeylineList({
        carouselMainAxisSize: availableSpace,
        preferredItemSize: itemSize,
        itemSpacing,
        itemCount,
      });
    const strategy1 = createStrategy(keylines(), availableSpace, itemSpacing, 0, 0);
    const strategy2 = createStrategy(keylines(), availableSpace, itemSpacing, 0, 0);

    expect(strategiesEqual(strategy1, strategy2)).toBe(true);
  });

  test('a different available space makes unequal strategies', () => {
    const itemSize = large;
    const itemSpacing = 0;
    const itemCount = 10;
    const keylines = (carouselMainAxisSize: number) =>
      multiBrowseKeylineList({
        carouselMainAxisSize,
        preferredItemSize: itemSize,
        itemSpacing,
        itemCount,
      });
    const strategy1 = createStrategy(keylines(500), 500, itemSpacing, 0, 0);
    const strategy2 = createStrategy(keylines(501), 501, itemSpacing, 0, 0);

    expect(strategiesEqual(strategy1, strategy2)).toBe(false);
  });

  test("an invalid strategy doesn't equal a valid one", () => {
    const itemSize = large;
    const availableSpace = 500;
    const itemSpacing = 0;
    const itemCount = 10;
    const strategy1 = createStrategy(
      multiBrowseKeylineList({
        carouselMainAxisSize: availableSpace,
        preferredItemSize: itemSize,
        itemSpacing,
        itemCount,
      }),
      availableSpace,
      itemSpacing,
      0,
      0,
    );
    const strategy2 = createStrategy(emptyKeylineList(), availableSpace, itemSpacing, 0, 0);

    expect(strategiesEqual(strategy1, strategy2)).toBe(false);
  });

  test('a start-aligned strategy with a negative max scroll', () => {
    const itemCount = 1;
    const carouselMainAxisSize = large + medium + small;
    const maxScrollOffset = itemCount * large - carouselMainAxisSize;
    const defaultKeylineList = createStartAlignedKeylineList();

    const strategy = createStrategy(defaultKeylineList, carouselMainAxisSize, 0, 0, 0);

    expect(strategy.getKeylineListForScrollOffset(0, maxScrollOffset)).toEqual(defaultKeylineList);
  });

  test("a start strategy's end steps account for the item spacing", () => {
    const availableSpace = 380;
    const itemSpacing = 8;
    const strategy = createStrategy(
      keylineListOf(availableSpace, itemSpacing, 'start', (s) => {
        s.add(10, true);
        s.add(186);
        s.add(122);
        s.add(56);
        s.add(10, true);
      }),
      availableSpace,
      itemSpacing,
      0,
      0,
    );

    const middleStep = strategy.endKeylineSteps[1]!;
    expect(offsetsOf(middleStep)).toEqual([-13, 28, 157, 319, 393]);
    expect(unadjustedOffsetsOf(middleStep)).toEqual([-231, -37, 157, 351, 545]);

    const endStep = strategy.endKeylineSteps[2]!;
    expect(offsetsOf(endStep)).toEqual([-13, 28, 125, 287, 393]);
    expect(unadjustedOffsetsOf(endStep)).toEqual([-295, -101, 93, 287, 481]);
  });

  test("a center strategy's start and end steps account for the item spacing", () => {
    const availableSpace = 768;
    const itemSpacing = 8;
    const strategy = createStrategy(
      keylineListOf(availableSpace, itemSpacing, 'center', (s) => {
        s.add(10, true);
        s.add(56);
        s.add(122);
        s.add(186);
        s.add(186);
        s.add(122);
        s.add(56);
        s.add(10, true);
      }),
      availableSpace,
      itemSpacing,
      0,
      0,
    );

    expect(strategy.startKeylineSteps).toHaveLength(3);
    expect(strategy.endKeylineSteps).toHaveLength(3);

    const s1 = strategy.startKeylineSteps[1]!;
    // One small item moves from the start to the end: xs, m, l, l, m, s, s, xs
    expect(offsetsOf(s1)).toEqual([-13, 61, 223, 417, 579, 676, 740, 781]);
    expect(unadjustedOffsetsOf(s1)).toEqual([-165, 29, 223, 417, 611, 805, 999, 1193]);

    const s2 = strategy.startKeylineSteps[2]!;
    // xs, l, l, m, m, s, s, xs
    expect(offsetsOf(s2)).toEqual([-13, 93, 287, 449, 579, 676, 740, 781]);
    expect(unadjustedOffsetsOf(s2)).toEqual([-101, 93, 287, 481, 675, 869, 1063, 1257]);

    const e1 = strategy.endKeylineSteps[1]!;
    // One small item moves to the start: xs, s, s, m, l, l, m, xs
    expect(offsetsOf(e1)).toEqual([-13, 28, 92, 189, 351, 545, 707, 781]);
    expect(unadjustedOffsetsOf(e1)).toEqual([-425, -231, -37, 157, 351, 545, 739, 933]);

    const e2 = strategy.endKeylineSteps[2]!;
    // One medium item moves to the end
    expect(offsetsOf(e2)).toEqual([-13, 28, 92, 189, 319, 481, 675, 781]);
    expect(unadjustedOffsetsOf(e2)).toEqual([-489, -295, -101, 93, 287, 481, 675, 869]);
  });

  test("a center strategy's steps account for the content padding", () => {
    const availableSpace = 500;
    const itemSpacing = 0;
    const strategy = createStrategy(
      keylineListOf(availableSpace, itemSpacing, 'center', (s) => {
        s.add(10, true);
        s.add(50);
        s.add(100);
        s.add(200);
        s.add(100);
        s.add(50);
        s.add(10, true);
      }),
      availableSpace,
      itemSpacing,
      16,
      24,
    );

    const lastStartStep = strategy.startKeylineSteps.at(-1)!;

    const firstFocalLeft = firstFocal(lastStartStep).offset - firstFocal(lastStartStep).size / 2;
    const lastNonAnchorRight =
      lastNonAnchor(lastStartStep).offset + lastNonAnchor(lastStartStep).size / 2;
    const lastEndStep = strategy.endKeylineSteps.at(-1)!;
    const lastFocalRight = lastFocal(lastEndStep).offset + lastFocal(lastEndStep).size / 2;
    const firstNonAnchorLeft =
      firstNonAnchor(lastEndStep).offset - firstNonAnchor(lastEndStep).size / 2;

    expect(firstFocalLeft).toBe(16);
    expect(lastNonAnchorRight).toBe(500);
    expect(lastFocalRight).toBe(500 - 24);
    expect(firstNonAnchorLeft).toBeCloseTo(0, 2);
  });

  test('a start strategy with two large items and one small accounts for the padding', () => {
    const availableSpace = 444;
    const itemSpacing = 8;
    const strategy = createStrategy(
      keylineListOf(availableSpace, itemSpacing, 'start', (s) => {
        s.add(10, true);
        s.add(186);
        s.add(186);
        s.add(56);
        s.add(10, true);
      }),
      availableSpace,
      itemSpacing,
      16,
      16,
    );

    expect(strategy.itemMainAxisSize).toBe(186);

    const lastStartStepSmallItem = strategy.startKeylineSteps.at(-1)!.keylines[3]!;
    expect(lastStartStepSmallItem.offset + lastStartStepSmallItem.size / 2).toBeCloseTo(444, 3);

    const lastEndSteps = strategy.endKeylineSteps.at(-1)!.keylines;
    expect(lastEndSteps[1]!.size + 8 + lastEndSteps[2]!.size + 8 + lastEndSteps[3]!.size).toBe(
      444 - 16,
    );

    const lastEndStepSmallItem = strategy.endKeylineSteps.at(-1)!.keylines[1]!;
    expect(lastEndStepSmallItem.offset - lastEndStepSmallItem.size / 2).toBeCloseTo(0, 3);
  });

  test('getKeylineListForScrollOffset caches its last keyline list', () => {
    const itemCount = 10;
    const carouselMainAxisSize = large + medium + small;
    const maxScrollOffset = itemCount * large - carouselMainAxisSize;
    const defaultKeylineList = createStartAlignedKeylineList();

    const strategy = createStrategy(defaultKeylineList, carouselMainAxisSize, 0, 0, 0);

    // Offsets in the end shift range (near maxScrollOffset), so that it interpolates
    const offset1 = maxScrollOffset - 20;
    const offset2 = maxScrollOffset - 10;

    // First call
    const list1 = strategy.getKeylineListForScrollOffset(offset1, maxScrollOffset);
    // The same arguments: cached, the same list
    const list2 = strategy.getKeylineListForScrollOffset(offset1, maxScrollOffset);
    expect(list1).toBe(list2);

    // Another scroll offset: worked out again (a new interpolation)
    const list3 = strategy.getKeylineListForScrollOffset(offset2, maxScrollOffset);
    expect(list1).not.toBe(list3);

    // Another max scroll offset: worked out again
    const list4 = strategy.getKeylineListForScrollOffset(offset2, maxScrollOffset + 10);
    expect(list3).not.toBe(list4);

    // Another roundToNearestStep: worked out again (a step made before rather than interpolated)
    const list5 = strategy.getKeylineListForScrollOffset(offset2, maxScrollOffset + 10, true);
    expect(list4).not.toBe(list5);
  });
});
