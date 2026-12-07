// The cases of Compose Material3's carousel tests, CarouselTest.kt, at androidx 079e2e3, that
// come down to plain numbers, and Rio's own checks of placeCarouselItem. Copyright 2024 The
// Android Open Source Project, licensed under the Apache License, Version 2.0. Changed: ported to
// TypeScript and Vitest; the original's carousels are composed and measured on a device, so these
// ask the math where the item goes rather than the layout where it went (an item's center is
// where it's laid out plus its translation), at a density of 1, so dp are pixels, as Rio's 1dp is
// 1 CSS pixel. Its tests of gestures, flings, clicks, state, and accessibility bounds need
// Compose and are left out.

import { describe, expect, test } from 'vitest';
import {
  calculateCurrentScrollOffset,
  calculateMaxScrollOffset,
  placeCarouselItem,
  type CarouselItemPlacement,
} from './item';
import { emptyKeylineList, keylineListOf } from './keyline-list';
import { heroKeylineList, multiBrowseKeylineList } from './keylines';
import { createStrategy, type Strategy } from './strategy';

/** A centered hero carousel's strategy, as `HorizontalCenteredHeroCarousel` makes it. */
function centeredHeroStrategy(width: number, itemCount: number): Strategy {
  return createStrategy(
    heroKeylineList({ carouselMainAxisSize: width, itemSpacing: 0, itemCount, isCentered: true }),
    width,
    0,
    0,
    0,
  );
}

/** The item at `index`, with the carousel settled on `currentPage`. */
function placeSettled(
  strategy: Strategy,
  index: number,
  currentPage: number,
  itemCount: number,
  isRtl = false,
): CarouselItemPlacement {
  const placement = placeCarouselItem({
    index,
    strategy,
    scrollOffset: calculateCurrentScrollOffset(currentPage, 0, itemCount, strategy),
    maxScrollOffset: calculateMaxScrollOffset(itemCount, strategy),
    isRtl,
  });
  expect(placement).toBeDefined();
  return placement!;
}

describe('calculateMaxScrollOffset', () => {
  test('adds the item spacing only between items', () => {
    const strategy = createStrategy(
      keylineListOf(380, 0, 'start', (s) => {
        s.add(10, true);
        s.add(186);
        s.add(122);
        s.add(56);
        s.add(10, true);
      }),
      380,
      8,
      0,
      0,
    );

    const expectedMaxScrollOffset = 186 * 10 + 8 * 9 - 380;

    expect(calculateMaxScrollOffset(10, strategy)).toBe(expectedMaxScrollOffset);
  });
});

describe('placeCarouselItem', () => {
  test('a centered hero carousel centers the focal item once it settles', () => {
    // The original swipes from item 5 to the next one, and checks that the carousel settles there
    const itemCount = 10;
    const strategy = centeredHeroStrategy(412, itemCount);
    const placement = placeSettled(strategy, 6, 6, itemCount);

    expect(placement.unadjustedCenter + placement.translation).toBeCloseTo(412 / 2, 0);
    expect(placement.keyline.isFocal).toBe(true);
  });

  test('a centered hero carousel with no items places nothing, and does not throw', () => {
    const strategy = centeredHeroStrategy(412, 0);
    expect(calculateMaxScrollOffset(0, strategy)).toBe(0);
    expect(calculateCurrentScrollOffset(0, 0, 0, strategy)).toBe(0);
  });

  test('a centered hero carousel with a single item centers it', () => {
    const strategy = centeredHeroStrategy(412, 1);
    const placement = placeSettled(strategy, 0, 0, 1);

    expect(placement.unadjustedCenter + placement.translation).toBeCloseTo(412 / 2, 0);
  });

  test('a centered hero carousel in an extremely small container does not throw', () => {
    const strategy = centeredHeroStrategy(10, 10);
    for (let index = 0; index < 10; index++) placeSettled(strategy, index, 0, 10);
  });

  test('a right-to-left centered hero carousel centers the focal item', () => {
    const itemCount = 10;
    const strategy = centeredHeroStrategy(412, itemCount);
    const placement = placeSettled(strategy, 5, 5, itemCount, true);

    // Laid out from the right, then translated on x
    const center = 412 - placement.unadjustedCenter + placement.translation;
    expect(center).toBeCloseTo(412 / 2, 0);
  });

  test('a multi-browse carousel at rest shows a large, a medium, and a small item', () => {
    // 380px wide, 186px items, 8px apart: [186 | 8 | 122 | 8 | 56]
    const strategy = createStrategy(
      multiBrowseKeylineList({
        carouselMainAxisSize: 380,
        preferredItemSize: 186,
        itemSpacing: 8,
        itemCount: 10,
      }),
      380,
      8,
      0,
      0,
    );
    const visible = [0, 1, 2].map((index) => {
      const p = placeSettled(strategy, index, 0, 10);
      const center = p.unadjustedCenter + p.translation;
      return [center - p.size / 2, center + p.size / 2];
    });

    expect(visible).toEqual([
      [0, 186],
      [194, 316],
      [324, 380],
    ]);
  });

  test('the mask is centered on the item', () => {
    const strategy = createStrategy(
      multiBrowseKeylineList({
        carouselMainAxisSize: 380,
        preferredItemSize: 186,
        itemSpacing: 8,
        itemCount: 10,
      }),
      380,
      8,
      0,
      0,
    );
    const p = placeCarouselItem({ index: 1, strategy, scrollOffset: 40, maxScrollOffset: 1552 })!;

    expect(p.maskEnd - p.maskStart).toBeCloseTo(p.size);
    expect(p.maskStart).toBeCloseTo(strategy.itemMainAxisSize - p.maskEnd);
  });

  test('an invalid strategy places nothing', () => {
    const strategy = createStrategy(emptyKeylineList(), 380, 8, 0, 0);
    expect(
      placeCarouselItem({ index: 0, strategy, scrollOffset: 0, maxScrollOffset: 0 }),
    ).toBeUndefined();
  });
});
