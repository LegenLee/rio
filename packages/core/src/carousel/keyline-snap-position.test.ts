// Ported from Compose Material3's carousel tests, KeylineSnapPositionTest.kt, at androidx 079e2e3.
// Copyright 2024 The Android Open Source Project, licensed under the Apache License, Version 2.0.
// Changed: ported to TypeScript and Vitest.

import { describe, expect, test } from 'vitest';
import { keylineListOf } from './keyline-list';
import { getSnapPositionOffset } from './keyline-snap-position';
import { createStrategy, type Strategy } from './strategy';

const snapPositionsOf = (strategy: Strategy, itemCount: number) =>
  Array.from({ length: itemCount }, (_, i) => getSnapPositionOffset(strategy, i, itemCount));

/**
 * A center-aligned strategy with complex keylines, [xsmall - small - medium - large - medium -
 * small - xsmall], which snaps at:
 *
 * - item 0: [xs-l-m-m-s-s-xs]
 * - item 1: [xs-m-l-m-s-s-xs]
 * - item 2: [xs-s-m-l-m-s-xs]
 * - ...
 * - the third to last item: [xs-s-m-l-m-s-xs]
 * - the second to last item: [xs-s-m-m-l-m-xs]
 * - the last item: [xs-s-s-m-m-l-xs]
 */
function testCenterAlignedStrategy(): Strategy {
  const xSmallSize = 5;
  const smallSize = 100;
  const mediumSize = 200;
  const largeSize = 400;
  const keylineList = keylineListOf(1000, 0, 'center', (s) => {
    s.add(xSmallSize, true);
    s.add(smallSize);
    s.add(mediumSize);
    s.add(largeSize);
    s.add(mediumSize);
    s.add(smallSize);
    s.add(xSmallSize, true);
  });

  return createStrategy(keylineList, 1000, 0, 0, 0);
}

/**
 * A start-aligned strategy, [xs - large - medium - medium - small - small - xsmall], which snaps
 * at:
 *
 * - item 0: [xs-l-m-m-s-s-xs]
 * - item 1: [xs-l-m-m-s-s-xs]
 * - item 2: [xs-s-l-m-m-s-xs]
 * - item 3: [xs-s-s-l-m-m-xs]
 * - item 4: [xs-s-s-m-l-m-xs]
 * - item 5: [xs-s-s-m-m-l-xs]
 */
function testStartAlignedStrategy(): Strategy {
  const xSmallSize = 5;
  const smallSize = 100;
  const mediumSize = 200;
  const largeSize = 400;
  const keylineList = keylineListOf(1000, 0, 'start', (s) => {
    s.add(xSmallSize, true);
    s.add(largeSize);
    s.add(mediumSize);
    s.add(mediumSize);
    s.add(smallSize);
    s.add(smallSize);
    s.add(xSmallSize, true);
  });
  return createStrategy(keylineList, 1000, 0, 0, 0);
}

/**
 * A start-aligned strategy, [xs - large - large - medium - small - xsmall], which snaps at:
 *
 * - item 0: [xs-l-l-m-s-xs]
 * - the third to last item: [xs-s-l-l-m-xs]
 * - the second to last item: [xs-s-m-l-l-xs]
 * - the last item: [xs-s-m-l-l-xs]
 */
function testStartAlignedStrategyWithMultipleFocal(): Strategy {
  const xSmallSize = 5;
  const smallSize = 75;
  const mediumSize = 125;
  const largeSize = 400;
  const keylineList = keylineListOf(1000, 0, 'start', (s) => {
    s.add(xSmallSize, true);
    s.add(largeSize);
    s.add(largeSize);
    s.add(mediumSize);
    s.add(smallSize);
    s.add(xSmallSize, true);
  });
  return createStrategy(keylineList, 1000, 0, 0, 0);
}

describe('getSnapPositionOffset', () => {
  test('a center-aligned strategy with one focal item', () => {
    const itemCount = 6;
    const strategy = testCenterAlignedStrategy();
    // l=400, m=200, s=100
    const expectedSnapPositions = [
      0, // i=0 [l, m, m, s, s]
      200, // i=1 [m, l, m, s, s]
      300, // i=2 [s, m, l, m, s]
      300, // i=3 [s, m, l, m, s]
      400, // i=4 [s, s, m, l, m]
      600, // i=5 [s, s, m, m, l]
    ];

    expect(snapPositionsOf(strategy, itemCount)).toEqual(expectedSnapPositions);
  });

  test('a center-aligned strategy with several focal items', () => {
    const itemCount = 10;
    const carouselSize = 10 + 40 + 100 + 100 + 40 + 10;
    const keylineList = keylineListOf(carouselSize, 0, 'center', (s) => {
      s.add(5, true);
      s.add(10);
      s.add(40);
      s.add(100);
      s.add(100);
      s.add(40);
      s.add(10);
      s.add(5, true);
    });
    const strategy = createStrategy(keylineList, carouselSize, 0, 0, 0);

    // l=100, m=40, s=10
    const expectedSnapPositions = [
      /* i=0 [l, l, m, m, s, s] */ 0,
      /* i=1 [m, l, l, m, s, s] */ 40,
      /* i=2 [s, m, l, l, m, s] */ 50,
      /* i=3 [s, m, l, l, m, s] */ 50,
      /* i=4 [s, m, l, l, m, s] */ 50,
      /* i=5 [s, m, l, l, m, s] */ 50,
      /* i=6 [s, m, l, l, m, s] */ 50,
      /* i=6 [s, m, l, l, m, s] */ 10 + 40 + 100,
      /* i=7 [s, s, m, l, l, m] */ 10 + 10 + 40 + 100,
      /* i=8 [s, s, m, m, l, l] */ 10 + 10 + 40 + 40 + 100,
    ];

    expect(snapPositionsOf(strategy, itemCount)).toEqual(expectedSnapPositions);
  });

  test('a start-aligned strategy', () => {
    const itemCount = 6;
    const strategy = testStartAlignedStrategy();
    const expectedSnapPositions = [0, 0, 100, 200, 400, 600];
    for (let i = 0; i < itemCount; i++) {
      expect(getSnapPositionOffset(strategy, i, itemCount)).toBe(expectedSnapPositions[i]);
    }
  });

  test('a start-aligned strategy with several focal items', () => {
    const itemCount = 5;
    const strategy = testStartAlignedStrategyWithMultipleFocal();
    // l=400, m=125, s=75
    const expectedSnapPositions = [
      /* i=0 [l, l, m, s] */ 0,
      /* i=1 [l, l, m, s] */ 0,
      /* i=2 [l, l, m, s] */ 400,
      /* i=3 [s, l, l, m] */ 75 + 400,
      /* i=4 [s, m, l, l] */ 75 + 125 + 400,
    ];

    expect(snapPositionsOf(strategy, itemCount)).toEqual(expectedSnapPositions);
  });

  test('a start-aligned strategy with several focal items and fewer items', () => {
    const strategy = testStartAlignedStrategyWithMultipleFocal();
    // The number of keylines but the anchors
    const itemCount = strategy.defaultKeylines.keylines.length - 2; // 4
    // l=400, m=125, s=75
    const expectedSnapPositions = [
      /* i=0 [l, l, m, s] */ 0,
      /* i=1 [l, l, m, s] */ 400,
      /* i=2 [s, l, l, m] */ 75 + 400,
      /* i=3 [s, m, l, l] */ 75 + 125 + 400,
    ];

    expect(snapPositionsOf(strategy, itemCount)).toEqual(expectedSnapPositions);
  });

  test('a start-aligned strategy with fewer items than focal keylines', () => {
    const strategy = testStartAlignedStrategyWithMultipleFocal();
    // The number of focal keylines, less one
    const itemCount =
      strategy.defaultKeylines.lastFocalIndex - strategy.defaultKeylines.firstFocalIndex; // 1
    const expectedSnapPositions = [
      0, // i=0 [l]
    ];

    expect(snapPositionsOf(strategy, itemCount)).toEqual(expectedSnapPositions);
  });
});
