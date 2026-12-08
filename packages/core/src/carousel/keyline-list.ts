// Keylines: fixed places along a carousel's scrolling axis that set the size of an item whose
// center sits on them, and lists of them.
//
// Ported from Compose Material3, carousel/KeylineList.kt, at androidx 079e2e3. Copyright 2024 The
// Android Open Source Project, licensed under the Apache License, Version 2.0. Changed: ported to
// TypeScript, with 64-bit numbers; a keyline and a keyline list are plain objects rather than
// classes (the list's keylines are in `keylines`), the list's methods and computed properties are
// functions, `equals` is `keylinesEqual` and `keylineListsEqual`, and `hashCode` is left out.
// The `KeylineList` constructor is `createKeylineList`, the pivot overload of `keylineListOf` is
// `keylineListWithPivot`, the `lerp` overloads are `lerpKeyline` and `lerpKeylineList`, and
// Compose's `androidx.compose.ui.util.lerp` is `lerp`.

import type { CarouselAlignment } from './item';

/**
 * A place fixed along the scrolling axis, at `offset`, that sets the size of an item whose center
 * is there.
 *
 * Keylines are the main structure of any carousel. With several keylines along its axis, a
 * scrolled item is always between two of them. How far the item is from one to the other is a
 * fraction that interpolates a keyline, which sets the item's size and translation.
 */
export interface Keyline {
  /** The size, in pixels, of an item whose center is at `offset`. */
  readonly size: number;
  /**
   * Where the keyline is along the scrolling axis: where the center of an item should be
   * (usually translated to) when it is at `unadjustedOffset` in the end-to-end scrolling model.
   */
  readonly offset: number;
  /**
   * Where the keyline is in the end-to-end scrolling model, where every item is laid out at its
   * full size, one after the other.
   */
  readonly unadjustedOffset: number;
  /** Whether an item at this keyline is focal, fully visible. */
  readonly isFocal: boolean;
  /** Whether the keyline stays in place when the list shifts. */
  readonly isAnchor: boolean;
  /** Whether this is the keyline the list's other offsets and unadjusted offsets were set from. */
  readonly isPivot: boolean;
  /**
   * How far an item at this keyline bleeds past the container's bounds: 0 if it is fully inside
   * or fully outside them.
   */
  readonly cutoff: number;
}

/**
 * A list of keylines, with what a carousel needs to know about it.
 *
 * Use `createKeylineList` only for an interpolated list. A new list, for a strategy or a shifted
 * step, comes from `keylineListOf` or `keylineListWithPivot`, which set every offset and
 * unadjusted offset from a pivot keyline.
 */
export interface KeylineList {
  readonly keylines: readonly Keyline[];
  readonly minSize: number;
  readonly maxSize: number;
  /** The index of the keyline the other offsets and unadjusted offsets were set from. */
  readonly pivotIndex: number;
  /** The index of the first keyline that isn't an anchor, or -1 if there is none. */
  readonly firstNonAnchorIndex: number;
  /** The index of the last keyline that isn't an anchor, or -1 if there is none. */
  readonly lastNonAnchorIndex: number;
  /** The index of the first focal keyline, or -1 if there is none. */
  readonly firstFocalIndex: number;
  /** The index of the last focal keyline, or -1 if there is none. */
  readonly lastFocalIndex: number;
  /** The number of focal keylines. */
  readonly focalCount: number;
}

function indexOfFirst(keylines: readonly Keyline[], predicate: (k: Keyline) => boolean): number {
  return keylines.findIndex(predicate);
}

function indexOfLast(keylines: readonly Keyline[], predicate: (k: Keyline) => boolean): number {
  for (let i = keylines.length - 1; i >= 0; i--) {
    if (predicate(keylines[i]!)) return i;
  }
  return -1;
}

/** Kotlin's `List.get`, which throws rather than return undefined. */
function get(list: KeylineList, index: number): Keyline {
  const keyline = list.keylines[index];
  if (keyline === undefined) {
    throw new RangeError(`Index ${index} out of bounds for length ${list.keylines.length}`);
  }
  return keyline;
}

/** Makes a keyline list of the given keylines as they are. */
export function createKeylineList(keylines: readonly Keyline[]): KeylineList {
  let min = Number.MAX_VALUE;
  let max = 0;
  for (const it of keylines) {
    if (it.size < min) {
      min = it.size;
    }
    if (it.size > max) {
      max = it.size;
    }
  }
  const firstFocalIndex = indexOfFirst(keylines, (it) => it.isFocal);
  const lastFocalIndex = indexOfLast(keylines, (it) => it.isFocal);
  return {
    keylines,
    minSize: min,
    maxSize: max,
    pivotIndex: indexOfFirst(keylines, (it) => it.isPivot),
    firstNonAnchorIndex: indexOfFirst(keylines, (it) => !it.isAnchor),
    lastNonAnchorIndex: indexOfLast(keylines, (it) => !it.isAnchor),
    firstFocalIndex,
    lastFocalIndex,
    focalCount: lastFocalIndex - firstFocalIndex + 1,
  };
}

/** The keyline the list's other offsets and unadjusted offsets were set from. */
export function pivot(list: KeylineList): Keyline {
  return get(list, list.pivotIndex);
}

/** The first keyline that isn't an anchor. Throws if there is none. */
export function firstNonAnchor(list: KeylineList): Keyline {
  return get(list, list.firstNonAnchorIndex);
}

/** The last keyline that isn't an anchor. Throws if there is none. */
export function lastNonAnchor(list: KeylineList): Keyline {
  return get(list, list.lastNonAnchorIndex);
}

/** The first focal keyline. Throws if there is none. */
export function firstFocal(list: KeylineList): Keyline {
  const keyline = list.keylines[list.firstFocalIndex];
  if (keyline === undefined) {
    throw new Error('All KeylineLists must have at least one focal keyline');
  }
  return keyline;
}

/** The last focal keyline. Throws if there is none. */
export function lastFocal(list: KeylineList): Keyline {
  const keyline = list.keylines[list.lastFocalIndex];
  if (keyline === undefined) {
    throw new Error('All KeylineLists must have at least one focal keyline');
  }
  return keyline;
}

/**
 * Whether the first focal item's left (or top) is inside the container and it is the first
 * keyline that isn't an anchor.
 *
 * If so, the focal range can't shift further left (or up), or already has as far as it can. If
 * not, keylines can be swapped to shift the first focal item closer to the container's left (or
 * top) while it stays visible.
 */
export function isFirstFocalItemAtStartOfContainer(list: KeylineList): boolean {
  const focal = firstFocal(list);
  const firstFocalLeft = focal.offset - focal.size / 2;
  return firstFocalLeft >= 0 && keylinesEqual(focal, firstNonAnchor(list));
}

/**
 * Whether the last focal item's right (or bottom) is inside the container and it is the last
 * keyline that isn't an anchor.
 *
 * If so, the focal range can't shift further right (or down), or already has as far as it can.
 * If not, keylines can be swapped to shift the last focal item closer to the container's right
 * (or bottom) while it stays visible.
 */
export function isLastFocalItemAtEndOfContainer(
  list: KeylineList,
  carouselMainAxisSize: number,
): boolean {
  const focal = lastFocal(list);
  const lastFocalRight = focal.offset + focal.size / 2;
  return lastFocalRight <= carouselMainAxisSize && keylinesEqual(focal, lastNonAnchor(list));
}

/**
 * The index of the first keyline from the last focal one on whose size is `size`, or the last
 * index if there is none.
 *
 * For moving keylines from one side of the focal range to the other (shifting): it finds where, on
 * the other side, the moved keyline keeps the list's visual balance.
 */
export function firstIndexAfterFocalRangeWithSize(list: KeylineList, size: number): number {
  const lastIndex = list.keylines.length - 1;
  for (let i = list.lastFocalIndex; i <= lastIndex; i++) {
    if (get(list, i).size === size) return i;
  }
  return lastIndex;
}

/**
 * The index of the last keyline before the focal range whose size is `size`, or 0 if there is
 * none.
 *
 * For moving keylines from one side of the focal range to the other (shifting): it finds where, on
 * the other side, the moved keyline keeps the list's visual balance.
 */
export function lastIndexBeforeFocalRangeWithSize(list: KeylineList, size: number): number {
  for (let i = list.firstFocalIndex - 1; i >= 0; i--) {
    if (get(list, i).size === size) return i;
  }
  return 0;
}

/**
 * The last keyline whose unadjusted offset is less than `unadjustedOffset`, or the first keyline
 * if there is none.
 */
export function getKeylineBefore(list: KeylineList, unadjustedOffset: number): Keyline {
  for (let index = list.keylines.length - 1; index >= 0; index--) {
    const k = get(list, index);
    if (k.unadjustedOffset < unadjustedOffset) {
      return k;
    }
  }

  return get(list, 0);
}

/**
 * The first keyline whose unadjusted offset is at least `unadjustedOffset`, or the last keyline if
 * there is none.
 */
export function getKeylineAfter(list: KeylineList, unadjustedOffset: number): Keyline {
  return (
    list.keylines.find((it) => it.unadjustedOffset >= unadjustedOffset) ??
    get(list, list.keylines.length - 1)
  );
}

/**
 * Whether two keylines are equal, as Kotlin's data classes are: their numbers compare as
 * `Object.is` does, so 0 and -0 differ and NaN equals itself.
 */
export function keylinesEqual(a: Keyline, b: Keyline): boolean {
  return (
    Object.is(a.size, b.size) &&
    Object.is(a.offset, b.offset) &&
    Object.is(a.unadjustedOffset, b.unadjustedOffset) &&
    a.isFocal === b.isFocal &&
    a.isAnchor === b.isAnchor &&
    a.isPivot === b.isPivot &&
    Object.is(a.cutoff, b.cutoff)
  );
}

/** Whether two keyline lists have equal keylines in the same order. */
export function keylineListsEqual(a: KeylineList, b: KeylineList): boolean {
  if (a === b) return true;
  if (a.keylines.length !== b.keylines.length) return false;

  return a.keylines.every((keyline, i) => keylinesEqual(keyline, b.keylines[i]!));
}

const EMPTY = createKeylineList([]);

export function emptyKeylineList(): KeylineList {
  return EMPTY;
}

/** Makes a keyline list whose focal range is aligned to the carousel container. */
export function keylineListOf(
  carouselMainAxisSize: number,
  itemSpacing: number,
  carouselAlignment: CarouselAlignment,
  keylines: (scope: KeylineListScope) => void,
): KeylineList {
  const keylineListScope = new KeylineListScopeImpl();
  keylines(keylineListScope);
  return keylineListScope.createWithAlignment(carouselMainAxisSize, itemSpacing, carouselAlignment);
}

/**
 * Makes a keyline list whose keylines' offsets and unadjusted offsets are all set from one pivot
 * keyline. The pivot overload of the original's `keylineListOf`.
 */
export function keylineListWithPivot(
  carouselMainAxisSize: number,
  itemSpacing: number,
  pivotIndex: number,
  pivotOffset: number,
  keylines: (scope: KeylineListScope) => void,
): KeylineList {
  const keylineListScope = new KeylineListScopeImpl();
  keylines(keylineListScope);
  return keylineListScope.createWithPivot(
    carouselMainAxisSize,
    itemSpacing,
    pivotIndex,
    pivotOffset,
  );
}

/** What `keylineListOf` and `keylineListWithPivot` hand their callback to add keylines. */
export interface KeylineListScope {
  /**
   * Adds a keyline to the list, in the order they appear.
   *
   * @param size the size, in pixels, of an item at this keyline
   * @param isAnchor whether this keyline should never shift: usually the first and last ones,
   *   fully off-screen
   */
  add(size: number, isAnchor?: boolean): void;
}

interface TmpKeyline {
  readonly size: number;
  readonly isAnchor: boolean;
}

class KeylineListScopeImpl implements KeylineListScope {
  private firstFocalIndex = -1;
  private focalItemSize = 0;
  private pivotIndex = -1;
  private pivotOffset = 0;
  private readonly tmpKeylines: TmpKeyline[] = [];

  add(size: number, isAnchor = false): void {
    this.tmpKeylines.push({ size, isAnchor });
    // Save the first focal item: the first index of the largest item added. `create…` finds the
    // last focal item by walking up from it while the next item's size is the focal item size.
    if (!isAnchor && size > this.focalItemSize) {
      this.firstFocalIndex = this.tmpKeylines.length - 1;
      this.focalItemSize = size;
    }
  }

  createWithPivot(
    carouselMainAxisSize: number,
    itemSpacing: number,
    pivotIndex: number,
    pivotOffset: number,
  ): KeylineList {
    const keylines = this.createKeylinesWithPivot(
      pivotIndex,
      pivotOffset,
      this.firstFocalIndex,
      this.findLastFocalIndex(),
      this.focalItemSize,
      carouselMainAxisSize,
      itemSpacing,
      this.tmpKeylines,
    );
    return createKeylineList(keylines);
  }

  createWithAlignment(
    carouselMainAxisSize: number,
    itemSpacing: number,
    carouselAlignment: CarouselAlignment,
  ): KeylineList {
    const lastFocalIndex = this.findLastFocalIndex();
    const focalItemCount = lastFocalIndex - this.firstFocalIndex;
    const focalItemSize = this.focalItemSize;

    this.pivotIndex = this.firstFocalIndex;
    switch (carouselAlignment) {
      case 'center': {
        // With an even number of keylines, the item spacing is at the center of the container:
        // halve it before taking the pivot item's center away.
        const itemSpacingSplit =
          itemSpacing === 0 || positiveModulo(focalItemCount, 2) === 0 ? 0 : itemSpacing / 2;
        /**
         * The spacing between the center of the viewport and the first focal item, which the
         * pivot offset needs to take away to be accurate
         */
        const itemSpaceCounts = Math.trunc(focalItemCount / 2) * itemSpacing;

        this.pivotOffset =
          carouselMainAxisSize / 2 -
          (focalItemSize / 2) * focalItemCount -
          itemSpacingSplit -
          itemSpaceCounts;
        break;
      }
      case 'end':
        this.pivotOffset = carouselMainAxisSize - focalItemSize / 2;
        break;
      // Covers and defaults to 'start'
      default:
        this.pivotOffset = focalItemSize / 2;
    }

    const keylines = this.createKeylinesWithPivot(
      this.pivotIndex,
      this.pivotOffset,
      this.firstFocalIndex,
      lastFocalIndex,
      focalItemSize,
      carouselMainAxisSize,
      itemSpacing,
      this.tmpKeylines,
    );
    return createKeylineList(keylines);
  }

  private findLastFocalIndex(): number {
    if (this.firstFocalIndex < 0) return -1;
    // Walk up from the first focal index while items keep the focal item size: the contiguous
    // range of indices whose size is focalItemSize.
    let lastFocalIndex = this.firstFocalIndex;
    while (
      lastFocalIndex < this.tmpKeylines.length - 1 &&
      this.tmpKeylines[lastFocalIndex + 1]!.size === this.focalItemSize
    ) {
      lastFocalIndex++;
    }
    return lastFocalIndex;
  }

  /**
   * Turns the temporary keylines into keylines whose offset, unadjusted offset, and cutoff are set
   * from a pivot.
   *
   * A pivot aligns the whole arrangement to the scrolling container. To align the first focal
   * keyline to the start of the container, pivot on the first focal item, at the offset where its
   * center should be (the carousel's start plus half the item size). Every keyline before and
   * after the pivot then gets its offset, unadjusted offset, and cutoff from the pivot offset. When
   * shifting keylines and moving the alignment from start to end, the pivot aligns the last focal
   * keyline to the end of the container.
   *
   * @param pivotIndex the index in `tmpKeylines` of the keyline that aligns the arrangement
   * @param pivotOffset where along the scrolling axis the pivot keyline goes, and what the other
   *   keylines' offsets, unadjusted offsets, and cutoffs are set from
   * @param firstFocalIndex the index of the first focal item in `tmpKeylines`
   * @param lastFocalIndex the index of the last focal item in `tmpKeylines`
   * @param itemMainAxisSize the size of focal (fully unmasked) items
   * @param carouselMainAxisSize the size of the carousel container along the scrolling axis
   */
  private createKeylinesWithPivot(
    pivotIndex: number,
    pivotOffset: number,
    firstFocalIndex: number,
    lastFocalIndex: number,
    itemMainAxisSize: number,
    carouselMainAxisSize: number,
    itemSpacing: number,
    tmpKeylines: readonly TmpKeyline[],
  ): Keyline[] {
    // No keylines for no temporary keylines or a pivot index out of range (as when no focal item
    // was added, because the container or item size isn't positive)
    if (tmpKeylines.length === 0 || pivotIndex < 0 || pivotIndex >= tmpKeylines.length) {
      return [];
    }
    const isFocal = (index: number) => firstFocalIndex <= index && index <= lastFocalIndex;
    const pivot = tmpKeylines[pivotIndex]!;
    const keylines: Keyline[] = [];

    let pivotCutoff: number;
    if (isCutoffLeft(pivot.size, pivotOffset)) {
      pivotCutoff = pivotOffset - pivot.size / 2;
    } else if (isCutoffRight(pivot.size, pivotOffset, carouselMainAxisSize)) {
      pivotCutoff = pivotOffset + pivot.size / 2 - carouselMainAxisSize;
    } else {
      pivotCutoff = 0;
    }
    // The pivot keyline first
    keylines.push({
      size: pivot.size,
      offset: pivotOffset,
      unadjustedOffset: pivotOffset,
      isFocal: isFocal(pivotIndex),
      isAnchor: pivot.isAnchor,
      isPivot: true,
      cutoff: pivotCutoff,
    });

    // The keylines before the pivot, inserted at the start in their original order, with their
    // offset, unadjusted offset, and cutoff
    let offset = pivotOffset - itemMainAxisSize / 2 - itemSpacing;
    let unadjustedOffset = pivotOffset - itemMainAxisSize / 2 - itemSpacing;
    for (let originalIndex = pivotIndex - 1; originalIndex >= 0; originalIndex--) {
      const tmp = tmpKeylines[originalIndex]!;
      const tmpOffset = offset - tmp.size / 2;
      const tmpUnadjustedOffset = unadjustedOffset - itemMainAxisSize / 2;
      const cutoff = isCutoffLeft(tmp.size, tmpOffset) ? Math.abs(tmpOffset - tmp.size / 2) : 0;
      keylines.unshift({
        size: tmp.size,
        offset: tmpOffset,
        unadjustedOffset: tmpUnadjustedOffset,
        isFocal: isFocal(originalIndex),
        isAnchor: tmp.isAnchor,
        isPivot: false,
        cutoff,
      });

      offset -= tmp.size + itemSpacing;
      unadjustedOffset -= itemMainAxisSize + itemSpacing;
    }

    // The keylines after the pivot, added at the end in their original order, with their offset,
    // unadjusted offset, and cutoff
    offset = pivotOffset + itemMainAxisSize / 2 + itemSpacing;
    unadjustedOffset = pivotOffset + itemMainAxisSize / 2 + itemSpacing;
    for (let originalIndex = pivotIndex + 1; originalIndex < tmpKeylines.length; originalIndex++) {
      const tmp = tmpKeylines[originalIndex]!;
      const tmpOffset = offset + tmp.size / 2;
      const tmpUnadjustedOffset = unadjustedOffset + itemMainAxisSize / 2;
      const cutoff = isCutoffRight(tmp.size, tmpOffset, carouselMainAxisSize)
        ? tmpOffset + tmp.size / 2 - carouselMainAxisSize
        : 0;
      keylines.push({
        size: tmp.size,
        offset: tmpOffset,
        unadjustedOffset: tmpUnadjustedOffset,
        isFocal: isFocal(originalIndex),
        isAnchor: tmp.isAnchor,
        isPivot: false,
        cutoff,
      });

      offset += tmp.size + itemSpacing;
      unadjustedOffset += itemMainAxisSize + itemSpacing;
    }

    return keylines;
  }
}

/** Kotlin's `Int.mod`: the remainder, never negative for a positive divisor. */
function positiveModulo(num: number, mod: number): number {
  return ((num % mod) + mod) % mod;
}

/**
 * Whether an item of `size` centered at `offset` straddles the container's left (or top) edge:
 * false if it is fully visible (its left comes after the container's) or fully invisible (its
 * right comes before the container's left).
 */
function isCutoffLeft(size: number, offset: number): boolean {
  return offset - size / 2 < 0 && offset + size / 2 > 0;
}

/**
 * Whether an item of `size` centered at `offset` straddles the container's right (or bottom)
 * edge: false if it is fully visible (its right comes before the container's) or fully invisible
 * (its left comes after the container's right).
 */
function isCutoffRight(size: number, offset: number, carouselMainAxisSize: number): boolean {
  return offset - size / 2 < carouselMainAxisSize && offset + size / 2 > carouselMainAxisSize;
}

/**
 * Compose's `androidx.compose.ui.util.lerp`: `start` to `stop`, `fraction` of the way. Exactly
 * `start` at 0 and `stop` at 1.
 */
export function lerp(start: number, stop: number, fraction: number): number {
  return (1 - fraction) * start + fraction * stop;
}

/** A keyline whose values are all interpolated `fraction` of the way from `start` to `end`. */
export function lerpKeyline(start: Keyline, end: Keyline, fraction: number): Keyline {
  return {
    size: lerp(start.size, end.size, fraction),
    offset: lerp(start.offset, end.offset, fraction),
    unadjustedOffset: lerp(start.unadjustedOffset, end.unadjustedOffset, fraction),
    isFocal: fraction < 0.5 ? start.isFocal : end.isFocal,
    isAnchor: fraction < 0.5 ? start.isAnchor : end.isAnchor,
    isPivot: fraction < 0.5 ? start.isPivot : end.isPivot,
    cutoff: lerp(start.cutoff, end.cutoff, fraction),
  };
}

/**
 * A keyline list interpolated between `from` and `to`.
 *
 * Unlike `keylineListOf`, it doesn't set unadjusted offsets from a pivot: it only interpolates
 * every value of every pair of keylines.
 */
export function lerpKeylineList(from: KeylineList, to: KeylineList, fraction: number): KeylineList {
  const interpolatedKeylines = from.keylines.map((k, i) => lerpKeyline(k, get(to, i), fraction));
  return createKeylineList(interpolatedKeylines);
}
