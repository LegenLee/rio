// Ported from Compose Material3's carousel tests, KeylineTest.kt, at androidx 079e2e3. Copyright
// 2024 The Android Open Source Project, licensed under the Apache License, Version 2.0. Changed:
// ported to TypeScript and Vitest; the checks of `hashCode`, which has no counterpart, are left
// out.

import { describe, expect, test } from 'vitest';
import {
  createKeylineList,
  firstIndexAfterFocalRangeWithSize,
  getKeylineAfter,
  getKeylineBefore,
  keylineListOf,
  keylineListsEqual,
  keylineListWithPivot,
  lastIndexBeforeFocalRangeWithSize,
  lerpKeylineList,
  type KeylineList,
} from './keyline-list';

const LargeSize = 100;
const SmallSize = 20;
const XSmallSize = 5;
const MediumSize = (LargeSize + SmallSize) / 2;

// StrategyTest's sizes
const large = 100;
const small = 20;
const medium = (large + small) / 2;
const xSmall = 5;

/** A list of keylines arranged [xs-s-s-m-l-l-m-s-s-xs]. */
function createTestKeylineList(): KeylineList {
  const carouselMainAxisSize = XSmallSize * 2 + SmallSize * 4 + MediumSize * 2 + LargeSize * 2;
  return keylineListOf(carouselMainAxisSize, 0, 'center', (s) => {
    s.add(XSmallSize, true);
    s.add(SmallSize);
    s.add(SmallSize);
    s.add(MediumSize);
    s.add(LargeSize);
    s.add(LargeSize);
    s.add(MediumSize);
    s.add(SmallSize);
    s.add(SmallSize);
    s.add(XSmallSize, true);
  });
}

const offsetsOf = (list: KeylineList) => list.keylines.map((it) => it.offset);
const unadjustedOffsetsOf = (list: KeylineList) => list.keylines.map((it) => it.unadjustedOffset);

describe('KeylineList', () => {
  test('finds the first and last focal keylines', () => {
    const keylineList = createTestKeylineList();
    expect(keylineList.firstFocalIndex).toBe(4);
    expect(keylineList.lastFocalIndex).toBe(5);
  });

  test('pivots with the right cutoffs on the right', () => {
    const carouselMainAxisSize = LargeSize + Math.round(MediumSize * 0.75);
    const keylineList = keylineListOf(carouselMainAxisSize, 0, 'start', (s) => {
      s.add(SmallSize, true);
      s.add(LargeSize);
      s.add(MediumSize);
      s.add(SmallSize, true);
    });

    expect(keylineList.keylines[2]!.cutoff).toBe(MediumSize - Math.round(MediumSize * 0.75));
  });

  test('pivots with the right cutoffs on the left', () => {
    const carouselMainAxisSize = Math.round(MediumSize * 0.75) + LargeSize;
    const keylineList = keylineListOf(carouselMainAxisSize, 0, 'end', (s) => {
      s.add(SmallSize, true);
      s.add(MediumSize);
      s.add(LargeSize);
      s.add(SmallSize, true);
    });

    expect(keylineList.keylines[1]!.cutoff).toBe(MediumSize * 0.25);
  });

  test('finds the first index after the focal range with a size', () => {
    const keylineList = createTestKeylineList();
    expect(firstIndexAfterFocalRangeWithSize(keylineList, SmallSize)).toBe(7);
  });

  test('finds the last index before the focal range with a size', () => {
    const keylineList = createTestKeylineList();
    expect(lastIndexBeforeFocalRangeWithSize(keylineList, SmallSize)).toBe(2);
  });

  test('getKeylineBefore', () => {
    const keylineList = createTestKeylineList();

    expect(getKeylineBefore(keylineList, 60)).toEqual(keylineList.keylines[3]);
    expect(getKeylineBefore(keylineList, -Number.MAX_VALUE)).toEqual(keylineList.keylines[0]);
    expect(getKeylineBefore(keylineList, Number.MAX_VALUE)).toEqual(keylineList.keylines.at(-1));
  });

  test('getKeylineAfter', () => {
    const keylineList = createTestKeylineList();

    expect(getKeylineAfter(keylineList, 60)).toEqual(keylineList.keylines[4]);
    expect(getKeylineAfter(keylineList, -Number.MAX_VALUE)).toEqual(keylineList.keylines[0]);
    expect(getKeylineAfter(keylineList, Number.MAX_VALUE)).toEqual(keylineList.keylines.at(-1));
  });

  test('lerp', () => {
    const carouselMainAxisSize = large + medium + small;
    const from = keylineListWithPivot(carouselMainAxisSize, 0, 1, large / 2, (s) => {
      s.add(xSmall, true);
      s.add(large);
      s.add(medium);
      s.add(small);
      s.add(xSmall, true);
    });
    const to = keylineListWithPivot(carouselMainAxisSize, 0, 2, small + large / 2, (s) => {
      s.add(xSmall, true);
      s.add(small);
      s.add(large);
      s.add(medium);
      s.add(xSmall, true);
    });

    // The expected list comes straight from createKeylineList: keylineListOf would set offsets
    // and unadjusted offsets from the pivot offset, unlike what lerp interpolates.
    const keyline = (
      size: number,
      offset: number,
      unadjustedOffset: number,
      isFocal: boolean,
      isAnchor: boolean,
      isPivot: boolean,
      cutoff: number,
    ) => ({ size, offset, unadjustedOffset, isFocal, isAnchor, isPivot, cutoff });
    const half = createKeylineList([
      keyline(xSmall, -2.5, -90, false, true, false, 0),
      keyline(60, 30, 10, false, false, false, 0),
      keyline(80, 100, 110, true, false, true, 0),
      keyline(40, 160, 210, false, false, false, 0),
      keyline(xSmall, 182.5, 310, false, true, false, 0),
    ]);

    expect(keylineListsEqual(lerpKeylineList(from, to, 0), from)).toBe(true);
    expect(keylineListsEqual(lerpKeylineList(from, to, 1), to)).toBe(true);
    expect(keylineListsEqual(lerpKeylineList(from, to, 0.5), half)).toBe(true);
    expect(lerpKeylineList(from, to, 0.5)).toEqual(half);
  });

  test('keyline lists of the same keylines are equal', () => {
    const keylineList1 = keylineListOf(120, 0, 'start', (s) => {
      s.add(10, true);
      s.add(100);
      s.add(20);
      s.add(10, true);
    });
    const keylineList2 = keylineListOf(120, 0, 'start', (s) => {
      s.add(10, true);
      s.add(100);
      s.add(20);
      s.add(10, true);
    });

    expect(keylineListsEqual(keylineList1, keylineList2)).toBe(true);
  });

  test('keyline lists of differently sized keylines are not equal', () => {
    const keylineList1 = keylineListOf(120, 0, 'start', (s) => {
      s.add(11, true);
      s.add(100);
      s.add(20);
      s.add(10, true);
    });
    const keylineList2 = keylineListOf(120, 0, 'start', (s) => {
      s.add(10, true);
      s.add(100);
      s.add(20);
      s.add(10, true);
    });

    expect(keylineListsEqual(keylineList1, keylineList2)).toBe(false);
  });

  test('start keylines add the spacing between items', () => {
    const keylines = keylineListOf(380, 8, 'start', (s) => {
      s.add(10, true);
      s.add(186);
      s.add(122);
      s.add(56);
      s.add(10, true);
    });

    expect(offsetsOf(keylines)).toEqual([-13, 93, 255, 352, 393]);
    expect(unadjustedOffsetsOf(keylines)).toEqual([-101, 93, 287, 481, 675]);
  });

  test('centered keylines add the spacing between items', () => {
    const keylines = keylineListOf(768, 8, 'center', (s) => {
      s.add(10, true);
      s.add(56);
      s.add(122);
      s.add(186);
      s.add(186);
      s.add(122);
      s.add(56);
      s.add(10, true);
    });

    expect(offsetsOf(keylines)).toEqual([-13, 28, 125, 287, 481, 643, 740, 781]);
    expect(unadjustedOffsetsOf(keylines)).toEqual([-295, -101, 93, 287, 481, 675, 869, 1063]);
  });

  test('end keylines add the spacing between items', () => {
    const keylines = keylineListOf(380, 8, 'end', (s) => {
      s.add(10, true);
      s.add(56);
      s.add(122);
      s.add(186);
      s.add(10, true);
    });

    expect(offsetsOf(keylines)).toEqual([-13, 28, 125, 287, 393]);
    expect(unadjustedOffsetsOf(keylines)).toEqual([-295, -101, 93, 287, 481]);
  });

  test('an empty scope makes an empty list', () => {
    const keylineList = keylineListOf(100, 0, 'start', () => {});
    expect(keylineList.keylines).toHaveLength(0);
  });

  test('only anchors make an empty list', () => {
    const keylineList = keylineListOf(100, 0, 'start', (s) => {
      s.add(10, true);
      s.add(10, true);
    });
    expect(keylineList.keylines).toHaveLength(0);
  });

  test('sizes that are not positive make an empty list', () => {
    const keylineList = keylineListOf(100, 0, 'start', (s) => {
      s.add(0, false);
      s.add(-10, false);
    });
    expect(keylineList.keylines).toHaveLength(0);
  });

  test('a pivot index out of range makes an empty list', () => {
    const keylineList = keylineListWithPivot(100, 0, 10, 50, (s) => {
      s.add(100);
    });
    expect(keylineList.keylines).toHaveLength(0);
  });
});
