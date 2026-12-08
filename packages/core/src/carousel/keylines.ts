// The keyline lists of the carousel layouts: multi-browse, uncontained, and hero, start-aligned or
// centered.
//
// Ported from Compose Material3, carousel/Keylines.kt, at androidx 079e2e3. Copyright 2024 The
// Android Open Source Project, licensed under the Apache License, Version 2.0. Changed: ported to
// TypeScript, with 64-bit numbers; the public functions take an options object for their named
// arguments, and sizes in pixels, with no `Density`: the `CarouselDefaults` sizes in dp are used
// as pixels, 1dp being 1 CSS pixel (see item.ts). `heroKeylineList`'s null `preferredItemSize` is
// undefined, and `coerceIn` is `Math.min(Math.max(…))`, which doesn't throw when the minimum is
// above the maximum. Fixed: `uncontainedKeylineList` made its large items `itemSize` and the
// spacing wide, as MDC Android's items hold their margins, while the spacing also comes between
// them; they are `itemSize` wide, as Compose documents `itemWidth`, and the spacing counts once.

import { arrangementItemCount, findLowestCostArrangement, type Arrangement } from './arrangement';
import {
  ANCHOR_SIZE,
  MAX_SMALL_ITEM_SIZE,
  MEDIUM_LARGE_ITEM_DIFF_THRESHOLD,
  MIN_SMALL_ITEM_SIZE,
} from './item';
import { emptyKeylineList, keylineListOf, type KeylineList } from './keyline-list';

/** Kotlin's `IntArray(maxLargeCount - minLargeCount + 1) { maxLargeCount - it }`. */
function largeCountsFrom(minLargeCount: number, maxLargeCount: number): number[] {
  return Array.from({ length: maxLargeCount - minLargeCount + 1 }, (_, it) => maxLargeCount - it);
}

export interface MultiBrowseKeylineListOptions {
  /** The carousel container's size along the scrolling axis, in pixels. */
  carouselMainAxisSize: number;
  /** The size large items would like to be along the scrolling axis, in pixels. */
  preferredItemSize: number;
  /** The space between items, in pixels. */
  itemSpacing: number;
  /** The number of items in the carousel. */
  itemCount: number;
  /** The smallest size small items may be, in pixels. `MIN_SMALL_ITEM_SIZE` if left out. */
  minSmallItemSize?: number;
  /** The largest size small items may be, in pixels. `MAX_SMALL_ITEM_SIZE` if left out. */
  maxSmallItemSize?: number;
}

/**
 * The keylines of a multi-browse carousel.
 *
 * It may change the size of large items: so that large, medium, and small items fit the available
 * space exactly, in a pleasing and opinionated number and order, it finds the number of large
 * items closest to an approved arrangement that needs the least change in size.
 *
 * See the [design guidelines](https://m3.material.io/components/carousel/overview).
 */
export function multiBrowseKeylineList(options: MultiBrowseKeylineListOptions): KeylineList {
  const { carouselMainAxisSize, preferredItemSize, itemSpacing, itemCount } = options;
  const minSmallItemSize = options.minSmallItemSize ?? MIN_SMALL_ITEM_SIZE;
  const maxSmallItemSize = options.maxSmallItemSize ?? MAX_SMALL_ITEM_SIZE;
  if (carouselMainAxisSize === 0 || preferredItemSize === 0) {
    return emptyKeylineList();
  }

  let smallCounts = [1];
  const mediumCounts = [1, 0];

  const targetLargeSize = Math.min(preferredItemSize, carouselMainAxisSize);
  // A balanced arrangement has small items a third of the size of large items, and medium items
  // in between: keep the small target size within the allowed range and as close to a third of
  // the large target size as possible.
  const targetSmallSize = Math.min(
    Math.max(targetLargeSize / 3, minSmallItemSize),
    maxSmallItemSize,
  );
  const targetMediumSize = (targetLargeSize + targetSmallSize) / 2;

  if (carouselMainAxisSize < minSmallItemSize * 2) {
    // Without the space for a large and a small item (where a large item is bigger than a small
    // one), allow arrangements with no small items.
    smallCounts = [0];
  }

  /**
   * The space left for large items after filling the carousel with as many medium and small items
   * as allowed, for a plausible minimum number of large items
   */
  const minAvailableLargeSpace =
    carouselMainAxisSize -
    targetMediumSize * Math.max(...mediumCounts) -
    maxSmallItemSize * Math.max(...smallCounts);
  const minLargeCount = Math.max(1, Math.floor(minAvailableLargeSpace / targetLargeSize));
  const maxLargeCount = Math.ceil(carouselMainAxisSize / targetLargeSize);

  const largeCounts = largeCountsFrom(minLargeCount, maxLargeCount);
  const anchorSize = ANCHOR_SIZE;
  let arrangement = findLowestCostArrangement({
    availableSpace: carouselMainAxisSize,
    itemSpacing,
    targetSmallSize,
    minSmallSize: minSmallItemSize,
    maxSmallSize: maxSmallItemSize,
    smallCounts,
    targetMediumSize,
    mediumCounts,
    targetLargeSize,
    largeCounts,
  });

  if (arrangement !== undefined && arrangementItemCount(arrangement) > itemCount) {
    let keylineSurplus = arrangementItemCount(arrangement) - itemCount;
    let smallCount = arrangement.smallCount;
    let mediumCount = arrangement.mediumCount;
    while (keylineSurplus > 0) {
      if (smallCount > 0) {
        smallCount -= 1;
      } else if (mediumCount > 1) {
        // Keep at least one medium item, so the large items don't fill the whole carousel
        mediumCount -= 1;
      }
      // Surplus large items needn't go, since they are fully unmasked already
      keylineSurplus -= 1;
    }
    arrangement = findLowestCostArrangement({
      availableSpace: carouselMainAxisSize,
      itemSpacing,
      targetSmallSize,
      minSmallSize: minSmallItemSize,
      maxSmallSize: maxSmallItemSize,
      smallCounts: [smallCount],
      targetMediumSize,
      mediumCounts: [mediumCount],
      targetLargeSize,
      largeCounts,
    });
  }

  if (arrangement === undefined) {
    return emptyKeylineList();
  }

  return createLeftAlignedKeylineList(
    carouselMainAxisSize,
    itemSpacing,
    anchorSize,
    anchorSize,
    arrangement,
  );
}

export interface UncontainedKeylineListOptions {
  /** The carousel container's size along the scrolling axis, in pixels. */
  carouselMainAxisSize: number;
  /** The size of large items along the scrolling axis, in pixels. */
  itemSize: number;
  /** The space between items, in pixels. */
  itemSpacing: number;
}

/**
 * The keylines of an uncontained carousel: as many items of the given size as fit without being
 * cut off, and in the space left, a cut-off item whose size keeps enough motion when it scrolls
 * off-screen.
 *
 * See the [design guidelines](https://m3.material.io/components/carousel/overview).
 */
export function uncontainedKeylineList(options: UncontainedKeylineListOptions): KeylineList {
  const { carouselMainAxisSize, itemSize, itemSpacing } = options;
  if (carouselMainAxisSize === 0 || itemSize === 0) {
    return emptyKeylineList();
  }

  // The original makes the large items `itemSize + itemSpacing` wide, and puts the spacing between
  // them too, so an item shows wider than `itemWidth`, which it documents as "the width of items".
  // Rio makes them `itemSize` wide, and counts the spacing once, after each.
  const largeItemSize = Math.min(itemSize, carouselMainAxisSize);
  // The space left after fitting in as many large items as possible
  const largeCount = Math.max(
    1,
    Math.floor((carouselMainAxisSize + itemSpacing) / (largeItemSize + itemSpacing)),
  );
  const remainingSpace = Math.max(
    0,
    carouselMainAxisSize - largeCount * (largeItemSize + itemSpacing),
  );

  const mediumCount = remainingSpace > 0 ? 1 : 0;

  const defaultAnchorSize = ANCHOR_SIZE;
  const mediumItemSize = calculateMediumChildSize(defaultAnchorSize, largeItemSize, remainingSpace);
  const arrangement: Arrangement = {
    priority: 0,
    smallSize: 0,
    smallCount: 0,
    mediumSize: mediumItemSize,
    mediumCount,
    largeSize: largeItemSize,
    largeCount,
  };

  const xSmallSize = Math.min(defaultAnchorSize, itemSize);
  // The left anchor is half the cut-off item's size, so the motion at the left is closer to the
  // motion at the right, where the item is cut off.
  const leftAnchorSize = Math.max(xSmallSize, mediumItemSize * 0.5);
  return createLeftAlignedKeylineList(
    carouselMainAxisSize,
    itemSpacing,
    leftAnchorSize,
    defaultAnchorSize,
    arrangement,
  );
}

export interface HeroKeylineListOptions {
  /** The carousel container's size along the scrolling axis, in pixels. */
  carouselMainAxisSize: number;
  /**
   * The size large items aim for along the scrolling axis, in pixels. The arrangement whose large
   * size comes closest wins, so the final size may differ. Left out, one large item fills the
   * viewport but for the small items' space; given, more large items are added as space allows.
   * Large items always end up bigger than the small items beside them, which are never smaller
   * than `minSmallItemSize`, so sizes at or below it can't be honored.
   */
  preferredItemSize?: number;
  /** The space between items, in pixels. */
  itemSpacing: number;
  /** The number of items in the carousel. */
  itemCount: number;
  /** Whether the large item is centered in the viewport. False if left out. */
  isCentered?: boolean;
  /** The smallest size small items may be, in pixels. `MIN_SMALL_ITEM_SIZE` if left out. */
  minSmallItemSize?: number;
  /** The largest size small items may be, in pixels. `MAX_SMALL_ITEM_SIZE` if left out. */
  maxSmallItemSize?: number;
}

/** The keylines of a hero carousel, start-aligned or centered. */
export function heroKeylineList(options: HeroKeylineListOptions): KeylineList {
  const { carouselMainAxisSize, preferredItemSize, itemSpacing, itemCount } = options;
  const isCentered = options.isCentered ?? false;
  const minSmallItemSize = options.minSmallItemSize ?? MIN_SMALL_ITEM_SIZE;
  const maxSmallItemSize = options.maxSmallItemSize ?? MAX_SMALL_ITEM_SIZE;
  if (carouselMainAxisSize === 0) {
    return emptyKeylineList();
  }

  // Fewer than three items can't be centered: they are start-aligned
  const shouldCenter = isCentered && itemCount >= 3;

  let smallCounts: number[];
  if (itemCount <= 1) {
    // A single item is large, with no small items
    smallCounts = [0];
  } else if (shouldCenter) {
    // Centered arrangements always need an even number of small items
    smallCounts = [2];
  } else {
    // Otherwise a start-aligned hero carousel, with one small item
    smallCounts = [1];
  }

  const targetLargeSize = Math.min(preferredItemSize ?? carouselMainAxisSize, carouselMainAxisSize);
  // Balanced layouts aim for small items a third of the size of large items
  const targetSmallSize = Math.min(
    Math.max(targetLargeSize / 3, minSmallItemSize),
    maxSmallItemSize,
  );

  // Make sure there's space for the small items and a large item at least 25% larger than them
  const fullscreenThreshold = minSmallItemSize * Math.max(...smallCounts) + minSmallItemSize * 1.25;
  if (carouselMainAxisSize < fullscreenThreshold) {
    smallCounts = [0];
  }

  const minAvailableLargeSpace = carouselMainAxisSize - minSmallItemSize * Math.max(...smallCounts);
  const minLargeCount = Math.max(1, Math.floor(minAvailableLargeSpace / targetLargeSize));
  const maxLargeCount = Math.ceil(carouselMainAxisSize / targetLargeSize);
  const largeCounts = largeCountsFrom(minLargeCount, maxLargeCount);
  const anchorSize = ANCHOR_SIZE;
  // The original's TODO(b/420998605): let Arrangement take a maximum large size.
  const arrangement = findLowestCostArrangement({
    availableSpace: carouselMainAxisSize,
    itemSpacing,
    targetSmallSize,
    minSmallSize: minSmallItemSize,
    maxSmallSize: maxSmallItemSize,
    smallCounts,
    targetMediumSize: 0,
    mediumCounts: [0],
    targetLargeSize,
    largeCounts,
  });

  if (arrangement === undefined) {
    return emptyKeylineList();
  }

  if (shouldCenter && itemCount >= arrangementItemCount(arrangement)) {
    // Centered, with enough items to fill every keyline
    return createCenterAlignedKeylineList(
      carouselMainAxisSize,
      itemSpacing,
      anchorSize,
      anchorSize,
      arrangement,
    );
  }
  return createLeftAlignedKeylineList(
    carouselMainAxisSize,
    itemSpacing,
    anchorSize,
    anchorSize,
    arrangement,
  );
}

/** Kotlin's `repeat`. */
function repeat(times: number, action: () => void): void {
  for (let i = 0; i < times; i++) action();
}

/** The keylines of an arrangement, its large items first, aligned to the container's start. */
export function createLeftAlignedKeylineList(
  carouselMainAxisSize: number,
  itemSpacing: number,
  leftAnchorSize: number,
  rightAnchorSize: number,
  arrangement: Arrangement,
): KeylineList {
  return keylineListOf(carouselMainAxisSize, itemSpacing, 'start', (scope) => {
    scope.add(leftAnchorSize, true);

    repeat(arrangement.largeCount, () => scope.add(arrangement.largeSize));
    repeat(arrangement.mediumCount, () => scope.add(arrangement.mediumSize));
    repeat(arrangement.smallCount, () => scope.add(arrangement.smallSize));

    scope.add(rightAnchorSize, true);
  });
}

/**
 * The keylines of an arrangement, its large items in the middle, between halves of its medium and
 * small items, centered in the container.
 */
export function createCenterAlignedKeylineList(
  carouselMainAxisSize: number,
  itemSpacing: number,
  leftAnchorSize: number,
  rightAnchorSize: number,
  arrangement: Arrangement,
): KeylineList {
  return keylineListOf(carouselMainAxisSize, itemSpacing, 'center', (scope) => {
    scope.add(leftAnchorSize, true);

    repeat(Math.trunc(arrangement.smallCount / 2), () => scope.add(arrangement.smallSize));
    repeat(Math.trunc(arrangement.mediumCount / 2), () => scope.add(arrangement.mediumSize));
    repeat(arrangement.largeCount, () => scope.add(arrangement.largeSize));
    repeat(Math.trunc(arrangement.mediumCount / 2), () => scope.add(arrangement.mediumSize));
    repeat(Math.trunc(arrangement.smallCount / 2), () => scope.add(arrangement.smallSize));

    scope.add(rightAnchorSize, true);
  });
}

/**
 * The size of a medium item no bigger than a large one, picked small enough to differ from the
 * large size, but large enough to be cut off by a good share.
 */
function calculateMediumChildSize(
  minimumMediumSize: number,
  largeItemSize: number,
  remainingSpace: number,
): number {
  // The medium item in the remaining space should be cut off enough: ideally by a third, so 1.5
  // times the remaining space.
  let mediumItemSize = minimumMediumSize;
  const sizeWithThirdCutOff = remainingSpace * 1.5;
  mediumItemSize = Math.max(sizeWithThirdCutOff, mediumItemSize);

  // A medium item larger than this share of the large item is too similar to it, and won't move
  // enough as items scroll between the large and the medium item.
  const largeItemThreshold = largeItemSize * MEDIUM_LARGE_ITEM_DIFF_THRESHOLD;
  if (mediumItemSize > largeItemThreshold) {
    // The larger of the threshold and a size that has only 20% cut off
    const sizeWithFifthCutOff = remainingSpace * 1.2;
    // But no larger than the large item
    mediumItemSize = Math.min(Math.max(largeItemThreshold, sizeWithFifthCutOff), largeItemSize);
  }
  return mediumItemSize;
}
