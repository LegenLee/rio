// Ported from Compose Material3's carousel tests, MultiBrowseTest.kt, UncontainedTest.kt, and
// CenteredHeroTest.kt, at androidx 079e2e3. Copyright 2024 The Android Open Source Project,
// licensed under the Apache License, Version 2.0. Changed: ported to TypeScript and Vitest. The
// originals run at a density of 1, so their dp are pixels, as Rio's 1dp is 1 CSS pixel.

import { describe, expect, test } from 'vitest';
import { ANCHOR_SIZE, MAX_SMALL_ITEM_SIZE, MIN_SMALL_ITEM_SIZE } from './item';
import { firstFocal, firstNonAnchor, lastFocal, lastNonAnchor } from './keyline-list';
import { heroKeylineList, multiBrowseKeylineList, uncontainedKeylineList } from './keylines';
import { createStrategy } from './strategy';

describe('multiBrowseKeylineList', () => {
  test("doesn't resize large items when there's enough room", () => {
    const itemSize = 120; // minSmallItemSize = 40dp * 3
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: 500,
      preferredItemSize: itemSize,
      itemSpacing: 0,
      itemCount: 10,
    });
    const strategy = createStrategy(keylineList, 500, 0, 0, 0);

    expect(strategy.itemMainAxisSize).toBe(itemSize);
  });

  test('resizes an item larger than the container to fit one small item', () => {
    const itemSize = 200;
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: 100,
      preferredItemSize: itemSize,
      itemSpacing: 0,
      itemCount: 10,
    });
    const strategy = createStrategy(keylineList, 100, 0, 0, 0);
    const minSmallItemSize = MIN_SMALL_ITEM_SIZE;
    const keylines = strategy.defaultKeylines.keylines;

    // With an item size larger than the container, the multi-browse keylines should be adjusted
    // to [xSmall-Large-Small-xSmall]
    expect(strategy.itemMainAxisSize).toBeLessThanOrEqual(100);
    expect(keylines).toHaveLength(4);
    expect(keylines[0]!.unadjustedOffset).toBeLessThan(0);
    expect(keylines.at(-1)!.unadjustedOffset).toBeGreaterThan(100);
    expect(keylines[1]!.isFocal).toBe(true);
    expect(keylines[2]!.size).toBe(minSmallItemSize);
  });

  test("has no small items if there's not enough room", () => {
    const minSmallItemSize = MIN_SMALL_ITEM_SIZE;
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: minSmallItemSize,
      preferredItemSize: 200,
      itemSpacing: 0,
      itemCount: 10,
    });
    const strategy = createStrategy(keylineList, minSmallItemSize, 0, 0, 0);
    const keylines = strategy.defaultKeylines;

    expect(strategy.itemMainAxisSize).toBe(minSmallItemSize);
    expect(firstFocal(keylines)).toEqual(firstNonAnchor(keylines));
    expect(lastFocal(keylines)).toEqual(lastNonAnchor(keylines));
  });

  test('is empty if the available space is 0', () => {
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: 0,
      preferredItemSize: 200,
      itemSpacing: 0,
      itemCount: 10,
    });
    expect(keylineList.keylines).toHaveLength(0);
  });

  test('is empty for a negative carousel size', () => {
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: -10,
      preferredItemSize: 200,
      itemSpacing: 0,
      itemCount: 10,
    });
    expect(keylineList.keylines).toHaveLength(0);
  });

  test('adjusts the medium size to be proportional', () => {
    const maxSmallItemSize = MAX_SMALL_ITEM_SIZE;
    const preferredItemSize = 200;
    const carouselSize = preferredItemSize * 2 + maxSmallItemSize * 2;
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: carouselSize,
      preferredItemSize,
      itemSpacing: 0,
      itemCount: 10,
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);
    const keylines = strategy.defaultKeylines.keylines;

    // Only one small item, and a medium item between the large and small sizes:
    // [xSmall-Large-Large-Medium-Small-xSmall]
    expect(keylines).toHaveLength(6);
    expect(keylines[1]!.isFocal).toBe(true);
    expect(keylines[2]!.isFocal).toBe(true);
    expect(keylines[3]!.size).toBeLessThan(keylines[2]!.size);
    expect(keylines[4]!.size).toBeLessThan(keylines[3]!.size);
  });

  test('with fewer items than keylines', () => {
    const maxSmallItemSize = MAX_SMALL_ITEM_SIZE;
    const preferredItemSize = 200;
    const carouselSize = preferredItemSize * 2 + maxSmallItemSize * 2;
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: carouselSize,
      preferredItemSize,
      itemSpacing: 0,
      itemCount: 3,
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);
    const keylines = strategy.defaultKeylines.keylines;

    // [xSmall-Large-Large-Medium-Small-xSmall] at first, but with at most 3 keylines,
    // [xSmall-Large-Large-Small-xSmall]
    expect(keylines).toHaveLength(5);
    expect(keylines[1]!.isFocal).toBe(true);
    expect(keylines[2]!.isFocal).toBe(true);
    expect(keylines[3]!.size).toBeLessThan(keylines[2]!.size);
  });

  test('adjusts for the item spacing', () => {
    const keylineList = multiBrowseKeylineList({
      carouselMainAxisSize: 380,
      preferredItemSize: 186,
      itemSpacing: 8,
      itemCount: 10,
    });
    const strategy = createStrategy(keylineList, 380, 8, 0, 0);

    expect(firstFocal(keylineList).size).toBe(186);
    // The first visible item is large and aligned to the start of the container
    expect(firstFocal(keylineList).offset).toBe(186 / 2);
    // The last visible item is aligned to the end of the container
    expect(lastNonAnchor(keylineList).offset + lastNonAnchor(keylineList).size / 2).toBe(380);

    expect(strategy.itemMainAxisSize).toBe(186);
    const lastVisible = strategy.defaultKeylines.keylines[3]!;
    expect(lastVisible.size).toBe(56);
    expect(lastVisible.offset).toBe(380 - 56 / 2);

    const maxScrollOffset = 186 * 10 + 8 * 10 - 380;
    const defaultActualUnadjustedOffsets = strategy
      .getKeylineListForScrollOffset(0, maxScrollOffset)
      .keylines.map((it) => it.unadjustedOffset);
    expect(defaultActualUnadjustedOffsets).toEqual([-101, 93, 287, 481, 675]);
  });
});

describe('uncontainedKeylineList', () => {
  test('a large item as wide as the carousel', () => {
    const itemSize = 500;
    const carouselSize = 500;
    const keylineList = uncontainedKeylineList({
      carouselMainAxisSize: carouselSize,
      itemSize,
      itemSpacing: 0,
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);
    const keylines = strategy.defaultKeylines.keylines;
    const anchorSize = ANCHOR_SIZE;

    // A full-screen layout is [xSmall-large-xSmall], the xSmall items outside the container and
    // the large item as wide as it
    expect(keylines).toHaveLength(3);
    expect(keylines[0]!.offset).toBe(-anchorSize / 2);
    expect(keylines[1]!.size).toBe(carouselSize);
    expect(keylines[2]!.offset).toBe(carouselSize + anchorSize / 2);
  });

  test('a large item wider than the carousel', () => {
    const carouselSize = 400;
    const itemSize = 500;
    const keylineList = uncontainedKeylineList({
      carouselMainAxisSize: carouselSize,
      itemSize,
      itemSpacing: 0,
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);
    const keylines = strategy.defaultKeylines.keylines;
    const anchorSize = ANCHOR_SIZE;

    // [xSmall-large-xSmall], the xSmall items outside the container and the large item as wide
    // as it
    expect(keylines).toHaveLength(3);
    expect(keylines[0]!.offset).toBe(-anchorSize / 2);
    expect(keylines[1]!.size).toBe(carouselSize);
    expect(keylines[2]!.offset).toBe(carouselSize + anchorSize / 2);
  });

  test('a large item wider than half the carousel', () => {
    const carouselSize = 1000;
    // One 501px item fits in 1000px, and none is cut off
    const itemSize = 501;
    const keylineList = uncontainedKeylineList({
      carouselMainAxisSize: carouselSize,
      itemSize,
      itemSpacing: 0,
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);

    const keylines = strategy.defaultKeylines.keylines;
    const rightAnchorSize = ANCHOR_SIZE;
    expect(keylines).toHaveLength(4);
    expect(keylines[0]!.offset).toBe(-125.25);
    expect(keylines[1]!.size).toBe(itemSize);
    expect(keylines[2]!.size).toBe(itemSize);
    expect(keylines[3]!.size).toBe(rightAnchorSize);
    expect(keylines[3]!.offset).toBe(itemSize * 2 + rightAnchorSize / 2);
  });

  test('the remaining space fits an item with a third cut off', () => {
    const carouselSize = 400;
    // Three 125px items fit in 400px, with 25px left. 25px * 3 = 75px is the medium item's size,
    // since it can have a third cut off and is under the threshold share of the large item.
    const itemSize = 125;
    const keylineList = uncontainedKeylineList({
      carouselMainAxisSize: carouselSize,
      itemSize,
      itemSpacing: 0,
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);
    const keylines = strategy.defaultKeylines.keylines;
    const rightAnchorSize = ANCHOR_SIZE;

    // [xSmall-large-large-large-medium-xSmall], the medium item sized to have a third cut off
    expect(keylines).toHaveLength(6);
    expect(keylines[1]!.size).toBe(itemSize);
    expect(keylines[2]!.size).toBe(itemSize);
    expect(keylines[3]!.size).toBe(itemSize);
    // The size that has a third cut off in the remaining space, 25px as above
    expect(keylines[4]!.size).toBe(25 * 1.5);
    expect(keylines[4]!.offset).toBe(393.75); // itemSize * 3 + (25 * 1.5 / 2)
    expect(keylines[0]!.size).toBe(18.75); // The anchor is half the medium size
    expect(keylines[0]!.offset).toBe(-9.375); // -18.75 / 2
    expect(keylines[5]!.size).toBe(rightAnchorSize);
    expect(keylines[5]!.offset).toBe(itemSize * 3 + 25 * 1.5 + rightAnchorSize / 2);
  });

  test('the remaining space fits a medium item with a cutoff', () => {
    const carouselSize = 400;
    // Three 105px items fit in 400px, with 85px left. 85 * 3 = 255 is well over the large size,
    // so the medium size is the larger of 85% of the large size and 120% of the remaining space,
    // which has a fifth cut off.
    const itemSize = 105;
    const keylineList = uncontainedKeylineList({
      carouselMainAxisSize: carouselSize,
      itemSize,
      itemSpacing: 0,
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);
    const keylines = strategy.defaultKeylines.keylines;
    const rightAnchorSize = ANCHOR_SIZE;

    // [xSmall-large-large-large-medium-xSmall]
    expect(keylines).toHaveLength(6);
    expect(keylines[1]!.size).toBe(itemSize);
    expect(keylines[2]!.size).toBe(itemSize);
    expect(keylines[3]!.size).toBe(itemSize);
    // remainingSpace * 120%
    expect(keylines[4]!.size).toBe(85 * 1.2);
    expect(keylines[0]!.size).toBe(85 * 1.2 * 0.5);
    expect(keylines[5]!.size).toBe(rightAnchorSize);
    expect(keylines[0]!.offset).toBe(-(85 * 1.2 * 0.5) / 2);
    expect(keylines[5]!.offset).toBe(itemSize * 3 + 85 * 1.2 + rightAnchorSize / 2);
  });

  test('is empty for a negative carousel size', () => {
    const keylineList = uncontainedKeylineList({
      carouselMainAxisSize: -10,
      itemSize: 100,
      itemSpacing: 0,
    });
    expect(keylineList.keylines).toHaveLength(0);
  });
});

describe('heroKeylineList, centered', () => {
  test('with enough room, fits one large and two small items', () => {
    const keylineList = heroKeylineList({
      carouselMainAxisSize: 100 + 40 + 40,
      preferredItemSize: undefined,
      itemSpacing: 0,
      itemCount: 6,
      isCentered: true,
    });
    const strategy = createStrategy(keylineList, 100 + 40 + 40, 0, 0, 0);

    expect(strategy.itemMainAxisSize).toBe(100);
  });

  test('with fewer than 3 items, changes to a start-aligned arrangement', () => {
    const keylineList = heroKeylineList({
      carouselMainAxisSize: 100 + 40 + 40,
      preferredItemSize: undefined,
      itemSpacing: 0,
      itemCount: 2,
      isCentered: true,
    });
    const strategy = createStrategy(keylineList, 100 + 40 + 40, 0, 0, 0);

    expect(strategy.itemMainAxisSize).toBeGreaterThan(100);
    expect(strategy.defaultKeylines.firstFocalIndex).toBe(1);
  });

  test('with one item only, goes full-screen', () => {
    const keylineList = heroKeylineList({
      carouselMainAxisSize: 40 + 40 + 40,
      preferredItemSize: undefined,
      itemSpacing: 0,
      itemCount: 1,
      isCentered: true,
    });
    const strategy = createStrategy(keylineList, 40 + 40 + 40, 0, 0, 0);

    expect(strategy.itemMainAxisSize).toBe(120);
  });

  test('under the full-screen threshold, goes full-screen', () => {
    const keylineList = heroKeylineList({
      carouselMainAxisSize: 40 + 40 + 40,
      preferredItemSize: undefined,
      itemSpacing: 0,
      itemCount: 6,
      isCentered: true,
    });
    const strategy = createStrategy(keylineList, 40 + 40 + 40, 0, 0, 0);

    expect(strategy.itemMainAxisSize).toBe(120);
  });

  // The first and last default items align to the start and end of the container
  test('preferred item width, no item spacing: the default items reach both ends', () => {
    const keylineList = heroKeylineList({
      carouselMainAxisSize: 300 + 300 + 300 + 40 + 40,
      preferredItemSize: 300,
      itemSpacing: 0,
      itemCount: 7,
      isCentered: true,
    });

    const strategy = createStrategy(keylineList, 300 + 300 + 300 + 40 + 40, 0, 0, 0);

    expect(firstNonAnchor(strategy.defaultKeylines).offset).toBe(20);
    expect(lastNonAnchor(strategy.defaultKeylines).offset).toBe(300 + 300 + 300 + 40 + 40 - 20);
  });

  test('preferred item width, item spacing: the default items reach both ends', () => {
    // A keyline list of 3 large and 2 small items, the small items 40px
    const keylineList = heroKeylineList({
      carouselMainAxisSize: 300 + 300 + 300 + 40 + 40,
      preferredItemSize: 300,
      itemSpacing: 12,
      itemCount: 7,
      isCentered: true,
    });

    const strategy = createStrategy(keylineList, 300 + 300 + 300 + 40 + 40, 12, 0, 0);

    // The small items are at the start and end of the default keylines, flush with the container
    // (as without item spacing)
    expect(firstNonAnchor(strategy.defaultKeylines).offset).toBe(20);
    expect(lastNonAnchor(strategy.defaultKeylines).offset).toBe(300 + 300 + 300 + 40 + 40 - 20);
  });

  test('preferred item width, item spacing, even count: the default items reach both ends', () => {
    // A keyline list of 3 large and 2 small items, the small items 40px
    const keylineList = heroKeylineList({
      carouselMainAxisSize: 300 + 300 + 300 + 40 + 40,
      preferredItemSize: 300,
      itemSpacing: 12,
      itemCount: 10,
      isCentered: true,
    });

    const strategy = createStrategy(keylineList, 300 + 300 + 300 + 40 + 40, 12, 0, 0);

    // The small items are at the start and end of the default keylines, flush with the container
    // (as without item spacing)
    expect(firstNonAnchor(strategy.defaultKeylines).offset).toBe(20);
    expect(lastNonAnchor(strategy.defaultKeylines).offset).toBe(300 + 300 + 300 + 40 + 40 - 20);
  });

  test('is empty for a negative carousel size', () => {
    const keylineList = heroKeylineList({
      carouselMainAxisSize: -10,
      preferredItemSize: 100,
      itemSpacing: 0,
      itemCount: 5,
      isCentered: true,
    });
    expect(keylineList.keylines).toHaveLength(0);
  });
});

describe('uncontainedKeylineList, Rio', () => {
  test('with spacing, the large items are the item size, the spacing counted once', () => {
    // 2 items of 150 and a gap after each fit in 380; the cut-off item takes 1.5 times what's left.
    const list = uncontainedKeylineList({
      carouselMainAxisSize: 380,
      itemSize: 150,
      itemSpacing: 8,
    });
    const sizes = list.keylines.map((keyline) => keyline.size);
    expect(sizes.slice(1, 4)).toEqual([150, 150, 96]);
  });
});
