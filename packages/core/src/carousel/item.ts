// Where a carousel item goes at a scroll offset: its visible size, its translation, and its mask.
//
// Ported from Compose Material3, carousel/Carousel.kt, at androidx 079e2e3. Copyright 2024 The
// Android Open Source Project, licensed under the Apache License, Version 2.0. Changed: ported to
// TypeScript, with 64-bit numbers, and only the pure math of it: what `Modifier.carouselItem`
// computes for its layout, as `placeCarouselItem`, with `getProgress`,
// `calculateCurrentScrollOffset` and `calculateMaxScrollOffset`, which take numbers rather than a
// `CarouselState`, the `CarouselAlignment` values, as a string union, and the sizes of
// `CarouselDefaults`, as constants in pixels, 1dp being 1 CSS pixel. The rest isn't ported: the
// composables and their Pager wiring, `CarouselPageSize`, the fling behaviors, `drawDebugLines`,
// and the item's z-index, which comes from the pager's current page.

import {
  getKeylineAfter,
  getKeylineBefore,
  keylinesEqual,
  lerpKeyline,
  type Keyline,
} from './keyline-list';
import { getSnapPositionOffset } from './keyline-snap-position';
import type { Strategy } from './strategy';

/** `CarouselDefaults.MinSmallItemSize`: the smallest a strategy may make small items, in px. */
export const MIN_SMALL_ITEM_SIZE = 40;

/** `CarouselDefaults.MaxSmallItemSize`: the largest a strategy may make small items, in px. */
export const MAX_SMALL_ITEM_SIZE = 56;

/** `CarouselDefaults.AnchorSize`: the size of the anchor keylines off either end, in px. */
export const ANCHOR_SIZE = 10;

/**
 * `CarouselDefaults.MediumLargeItemDiffThreshold`: the share of the large item's size above which
 * an uncontained carousel's cut-off item is too close to it in size.
 */
export const MEDIUM_LARGE_ITEM_DIFF_THRESHOLD = 0.85;

/**
 * How items align along a carousel's main axis: `start` places the focal items at the start (or
 * top) of the container, `center` in its middle, and `end` at its end (or bottom).
 */
export type CarouselAlignment = 'start' | 'center' | 'end';

/** Where an item goes, as `placeCarouselItem` works it out. */
export interface CarouselItemPlacement {
  /** The keyline the item takes its size and offset from, interpolated between two. */
  readonly keyline: Keyline;
  /** The item's visible size along the main axis: the keyline's. */
  readonly size: number;
  /**
   * Where the item's center is laid out, before its translation, along the main axis, from the
   * start of the container (its right in a right-to-left horizontal carousel): with every item
   * laid out at `strategy.itemMainAxisSize`, one after the other, `itemSpacing` apart.
   */
  readonly unadjustedCenter: number;
  /**
   * How far to move the item along the main axis from where it is laid out, which pins the edges
   * of the masked items together: a translation on x for a horizontal carousel, negated for
   * right to left, or on y for a vertical one.
   */
  readonly translation: number;
  /**
   * Where the mask starts along the main axis, from the start of the item, which is laid out at
   * `strategy.itemMainAxisSize`. The mask is centered on the item, so it is as far from either end.
   */
  readonly maskStart: number;
  /** Where the mask ends along the main axis, from the start of the item. */
  readonly maskEnd: number;
}

export interface PlaceCarouselItemOptions {
  /** The index of the item in the carousel. */
  index: number;
  /** The strategy that masks and translates the carousel's items. */
  strategy: Strategy;
  /**
   * The scroll offset, from 0 to `maxScrollOffset`: how far the content, the items laid out at
   * `strategy.itemMainAxisSize`, one after the other, `itemSpacing` apart, has scrolled past the
   * start of the container (see `calculateCurrentScrollOffset`).
   */
  scrollOffset: number;
  /** The largest scroll offset (see `calculateMaxScrollOffset`). */
  maxScrollOffset: number;
  /** Whether a horizontal carousel lays out right to left. False if left out. */
  isRtl?: boolean;
}

/**
 * Where the item at `index` goes at a scroll offset, as `Modifier.carouselItem` places, masks,
 * and translates it as the carousel scrolls. Undefined for a strategy that isn't valid: Compose
 * then shows nothing of the item.
 */
export function placeCarouselItem(
  options: PlaceCarouselItemOptions,
): CarouselItemPlacement | undefined {
  const { index, strategy: strategyResult, scrollOffset, maxScrollOffset } = options;
  if (!strategyResult.isValid) {
    // Without a strategy, show no content
    return undefined;
  }

  const isRtl = options.isRtl ?? false;

  const keylines = strategyResult.getKeylineListForScrollOffset(scrollOffset, maxScrollOffset);

  // The center of the item at this index
  const itemSizeWithSpacing = strategyResult.itemMainAxisSize + strategyResult.itemSpacing;
  const unadjustedCenter =
    index * itemSizeWithSpacing + strategyResult.itemMainAxisSize / 2 - scrollOffset;

  // The keylines before and after the item's center, and the keyline interpolated between them
  // that the item takes its mask and offset from
  const keylineBefore = getKeylineBefore(keylines, unadjustedCenter);
  const keylineAfter = getKeylineAfter(keylines, unadjustedCenter);
  const progress = getProgress(keylineBefore, keylineAfter, unadjustedCenter);
  const interpolatedKeyline = lerpKeyline(keylineBefore, keylineAfter, progress);
  const isOutOfKeylineBounds = keylinesEqual(keylineBefore, keylineAfter);

  // The mask, centered on the item along the main axis (Compose's mask rect takes the whole cross
  // axis)
  const center = strategyResult.itemMainAxisSize / 2;
  const halfMaskSize = interpolatedKeyline.size / 2;
  const maskStart = center - halfMaskSize;
  const maskEnd = center + halfMaskSize;

  // Masking leaves space between the items: translate them to pin their edges together
  let translation = interpolatedKeyline.offset - unadjustedCenter;
  if (isOutOfKeylineBounds) {
    // Past the first or last keyline, keep offsetting the item, cutting its unadjusted offset by
    // its masked size. As the original has it: a ratio, px over px, added to a translation in px,
    // so under a pixel for an item already past the off-screen anchors. MDC Android multiplies by
    // the size over the item's size instead; the intent isn't clear enough to change it.
    const outOfBoundsOffset =
      (unadjustedCenter - interpolatedKeyline.unadjustedOffset) / interpolatedKeyline.size;
    translation += outOfBoundsOffset;
  }

  return {
    keyline: interpolatedKeyline,
    size: interpolatedKeyline.size,
    unadjustedCenter,
    translation: isRtl ? -translation : translation,
    maskStart,
    maskEnd,
  };
}

/**
 * The scroll offset of a carousel scrolled `currentPageOffsetFraction` of an item past the item
 * at `currentPage`, snapped as `getSnapPositionOffset` has it: the scroll offset that
 * `placeCarouselItem` takes. The original takes the page, the fraction, and the page count from a
 * `CarouselState`.
 */
export function calculateCurrentScrollOffset(
  currentPage: number,
  currentPageOffsetFraction: number,
  pageCount: number,
  strategy: Strategy,
): number {
  const itemSizeWithSpacing = strategy.itemMainAxisSize + strategy.itemSpacing;
  const currentItemScrollOffset =
    currentPage * itemSizeWithSpacing + currentPageOffsetFraction * itemSizeWithSpacing;
  return currentItemScrollOffset - getSnapPositionOffset(strategy, currentPage, pageCount);
}

/**
 * The largest scroll offset of `itemCount` items laid out at the strategy's item size, its item
 * spacing apart, in its available space; never below 0. The original takes the item count from a
 * `CarouselState`.
 */
export function calculateMaxScrollOffset(itemCount: number, strategy: Strategy): number {
  const maxScrollPossible =
    strategy.itemMainAxisSize * itemCount + strategy.itemSpacing * (itemCount - 1);

  return Math.max(maxScrollPossible - strategy.availableSpace, 0);
}

/**
 * How far `unadjustedOffset` is from `before` to `after`, from 0 to 1.
 *
 * @param before the first keyline whose unadjusted offset is less than `unadjustedOffset`
 * @param after the first keyline whose unadjusted offset is greater than `unadjustedOffset`
 * @param unadjustedOffset the unadjusted offset, between `before`'s and `after`'s, to find the
 *   progress of
 */
function getProgress(before: Keyline, after: Keyline, unadjustedOffset: number): number {
  if (keylinesEqual(before, after)) {
    return 1;
  }

  const total = after.unadjustedOffset - before.unadjustedOffset;
  return (unadjustedOffset - before.unadjustedOffset) / total;
}
