// Ported from Compose Material3's carousel tests, ArrangementTest.kt, at androidx 079e2e3.
// Copyright 2023 The Android Open Source Project, licensed under the Apache License, Version 2.0.
// Changed: ported to TypeScript and Vitest.

import { describe, expect, test } from 'vitest';
import { findLowestCostArrangement } from './arrangement';

describe('findLowestCostArrangement', () => {
  test('1L1M1S: no adjustments made', () => {
    const targetSmallSize = 56;
    const targetLargeSize = 56 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;

    const arrangement = findLowestCostArrangement({
      availableSpace: targetLargeSize + targetMediumSize + targetSmallSize,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [1],
      targetMediumSize,
      mediumCounts: [1],
      targetLargeSize,
      largeCounts: [1],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(arrangement?.mediumSize).toBe(targetMediumSize);
    expect(arrangement?.smallSize).toBe(targetSmallSize);
  });

  test('1L1M1S: decreases the small size', () => {
    const targetSmallSize = 56;
    const targetLargeSize = 56 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const arrangement = findLowestCostArrangement({
      availableSpace: targetLargeSize + targetMediumSize + targetSmallSize - 10,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [1],
      targetMediumSize,
      mediumCounts: [1],
      targetLargeSize,
      largeCounts: [1],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(Math.round(targetMediumSize));
    expect(arrangement?.smallSize).toBe(targetSmallSize - 10);
  });

  test('1L1M1S: increases the small size', () => {
    const targetSmallSize = 40;
    const targetLargeSize = 40 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const arrangement = findLowestCostArrangement({
      availableSpace: targetLargeSize + targetMediumSize + targetSmallSize + 10,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [1],
      targetMediumSize,
      mediumCounts: [1],
      targetLargeSize,
      largeCounts: [1],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(Math.round(targetMediumSize));
    expect(arrangement?.smallSize).toBe(targetSmallSize + 10);
  });

  test('1L1M1S: decreases the medium size', () => {
    const targetSmallSize = 40;
    const targetLargeSize = 40 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const mediumAdjustment = targetMediumSize * 0.05;
    const arrangement = findLowestCostArrangement({
      availableSpace: targetLargeSize + targetMediumSize + targetSmallSize - mediumAdjustment,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [1],
      targetMediumSize,
      mediumCounts: [1],
      targetLargeSize,
      largeCounts: [1],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(
      Math.round(targetMediumSize - mediumAdjustment),
    );
    expect(arrangement?.smallSize).toBe(targetSmallSize);
  });

  test('1L1M1S: increases the medium size', () => {
    const targetSmallSize = 56;
    const targetLargeSize = 56 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const mediumAdjustment = targetMediumSize * 0.05;
    const arrangement = findLowestCostArrangement({
      availableSpace: targetLargeSize + targetMediumSize + targetSmallSize + mediumAdjustment,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [1],
      targetMediumSize,
      mediumCounts: [1],
      targetLargeSize,
      largeCounts: [1],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(
      Math.round(targetMediumSize + mediumAdjustment),
    );
    expect(arrangement?.smallSize).toBe(targetSmallSize);
  });

  test('1L1M2S: increases the small size', () => {
    const targetSmallSize = 40;
    const targetLargeSize = 40 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const smallAdjustment = 10;
    const arrangement = findLowestCostArrangement({
      availableSpace:
        targetLargeSize + targetMediumSize + targetSmallSize * 2 + smallAdjustment * 2,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [2],
      targetMediumSize,
      mediumCounts: [1],
      targetLargeSize,
      largeCounts: [1],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(Math.round(targetMediumSize));
    expect(arrangement?.smallSize).toBe(targetSmallSize + smallAdjustment);
  });

  test('1L1M2S: decreases the small size', () => {
    const targetSmallSize = 56;
    const targetLargeSize = 56 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const smallAdjustment = 10;

    const arrangement = findLowestCostArrangement({
      availableSpace:
        targetLargeSize + targetMediumSize + targetSmallSize * 2 - smallAdjustment * 2,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [2],
      targetMediumSize,
      mediumCounts: [1],
      targetLargeSize,
      largeCounts: [1],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(Math.round(targetMediumSize));
    expect(arrangement?.smallSize).toBe(targetSmallSize - smallAdjustment);
  });

  test('2L2M2S: increases the medium size', () => {
    const targetSmallSize = 56;
    const targetLargeSize = 56 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const mediumAdjustment = targetMediumSize * 0.05;
    const arrangement = findLowestCostArrangement({
      availableSpace:
        targetLargeSize * 2 + targetMediumSize * 2 + targetSmallSize * 2 + mediumAdjustment * 2,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [2],
      targetMediumSize,
      mediumCounts: [2],
      targetLargeSize,
      largeCounts: [2],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(
      Math.round(targetMediumSize + mediumAdjustment),
    );
    expect(arrangement?.smallSize).toBe(targetSmallSize);
  });

  test('2L2M2S: decreases the medium size', () => {
    const targetSmallSize = 40;
    const targetLargeSize = 40 * 3;
    const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;
    const mediumAdjustment = targetMediumSize * 0.05;
    const arrangement = findLowestCostArrangement({
      availableSpace:
        targetLargeSize * 2 + targetMediumSize * 2 + targetSmallSize * 2 - mediumAdjustment * 2,
      itemSpacing: 0,
      targetSmallSize,
      minSmallSize: 40,
      maxSmallSize: 56,
      smallCounts: [2],
      targetMediumSize,
      mediumCounts: [2],
      targetLargeSize,
      largeCounts: [2],
    });
    expect(arrangement?.largeSize).toBe(targetLargeSize);
    expect(Math.round(arrangement!.mediumSize)).toBe(
      Math.round(targetMediumSize - mediumAdjustment),
    );
    expect(arrangement?.smallSize).toBe(targetSmallSize);
  });
});
