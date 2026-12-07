// The port against the Kotlin original: each golden case, built with the port, matches what the
// original computed (scripts/carousel-goldens), up to the rounding of the original's 32-bit
// Floats: the keylines, the strategy and its steps, the snap positions, and at each scroll offset,
// the keylines and where every item goes. Where a choice falls exactly on its boundary, rounding
// can take the original one way and the port the other; those ties are checked as ties
// (`Comparison.cutoff`, `Comparison.keylines`).

import { describe, expect, test } from 'vitest';
import {
  asKeyline,
  asKeylineList,
  buildKeylines,
  buildStrategy,
  goldenCases,
  type GoldenCase,
  type GoldenKeyline,
} from './goldens';
import { calculateCurrentScrollOffset, calculateMaxScrollOffset, placeCarouselItem } from './item';
import type { Keyline, KeylineList } from './keyline-list';
import { getSnapPositionOffset } from './keyline-snap-position';
import type { Strategy } from './strategy';

const EPSILON = 1e-4;

/** The largest magnitude among a golden's numbers */
function largest(value: unknown): number {
  if (typeof value === 'number') return Math.abs(value);
  if (Array.isArray(value)) return value.reduce((max: number, v) => Math.max(max, largest(v)), 0);
  if (typeof value === 'object' && value !== null) return largest(Object.values(value));
  return 0;
}

/**
 * Where the port and the original differ, collected to report them all at once. Numbers match
 * within 1e-4, or within a millionth of the case's largest number where that is more: Float's
 * rounding grows with the numbers it rounds, and a carousel's reach thousands of pixels, where
 * Float's step is 1.2e-4 (from 1024 to 2048) and more. Over these cases, the original's rounding
 * comes to 1.7e-7 of the largest number at most.
 */
class Comparison {
  readonly mismatches: string[] = [];
  readonly tolerance: number;
  private readonly width: number;

  constructor(golden: GoldenCase) {
    this.tolerance = Math.max(EPSILON, 1e-6 * largest(golden));
    this.width = golden.input.args.carouselMainAxisSize;
  }

  private near(expected: number, actual: number) {
    return Math.abs(expected - actual) < this.tolerance;
  }

  number(expected: number, actual: number, path: string) {
    if (!this.near(expected, actual)) {
      this.mismatches.push(`${path}: expected ${expected}, got ${actual}`);
    }
  }

  same(expected: unknown, actual: unknown, path: string) {
    if (expected !== actual) this.mismatches.push(`${path}: expected ${expected}, got ${actual}`);
  }

  numbers(expected: readonly number[], actual: readonly number[], path: string) {
    this.same(expected.length, actual.length, `${path} length`);
    expected.forEach((v, i) => this.number(v, actual[i]!, `${path}[${i}]`));
  }

  keyline(expected: GoldenKeyline, actual: Keyline, path: string, flags = true) {
    const [size, offset, unadjustedOffset, isFocal, isAnchor, isPivot] = expected;
    this.number(size, actual.size, `${path}.size`);
    this.number(offset, actual.offset, `${path}.offset`);
    this.number(unadjustedOffset, actual.unadjustedOffset, `${path}.unadjustedOffset`);
    if (flags) {
      this.same(isFocal, actual.isFocal, `${path}.isFocal`);
      this.same(isAnchor, actual.isAnchor, `${path}.isAnchor`);
      this.same(isPivot, actual.isPivot, `${path}.isPivot`);
    }
    this.cutoff(expected, actual, path);
  }

  /**
   * The cutoff, but for a keyline whose edge sits on the container's start or end from outside:
   * whether it is cut off is then a tie, which the rounding of its edge decides. Its cutoff is
   * either 0 or its whole size, in the original and in the port, and either is right.
   */
  private cutoff(expected: GoldenKeyline, actual: Keyline, path: string) {
    const [size, offset, , , , , cutoff] = expected;
    const onEdge = this.near(offset + size / 2, 0) || this.near(offset - size / 2, this.width);
    const tied = (c: number) => this.near(c, 0) || this.near(c, size);
    if (onEdge && tied(cutoff) && tied(actual.cutoff)) return;
    this.number(cutoff, actual.cutoff, `${path}.cutoff`);
  }

  /**
   * Keylines, and with `around`, at a point where their flags flip: halfway between two steps, an
   * interpolated keyline takes its flags from the step it is nearer, and rounding decides which
   * that is at the halfway point itself (`lerpKeyline`). The flags are then right if they are the
   * port's on either side of it, at the keylines `around`.
   */
  keylines(
    expected: readonly GoldenKeyline[],
    actual: KeylineList,
    path: string,
    around: readonly KeylineList[] = [],
  ) {
    this.same(expected.length, actual.keylines.length, `${path} length`);
    const flagsOf = (keylines: readonly Keyline[]) =>
      keylines.map((k) => [k.isFocal, k.isAnchor, k.isPivot].join()).join(' ');
    const expectedFlags = flagsOf(expected.map(asKeyline));
    const tied =
      flagsOf(actual.keylines) !== expectedFlags &&
      around.some((list) => flagsOf(list.keylines) === expectedFlags);
    expected.forEach((k, i) => {
      if (i < actual.keylines.length) {
        this.keyline(k, actual.keylines[i]!, `${path}[${i}]`, !tied);
      }
    });
  }

  steps(expected: readonly GoldenKeyline[][], actual: readonly KeylineList[], path: string) {
    this.same(expected.length, actual.length, `${path} length`);
    expected.forEach((list, i) => {
      if (i < actual.length) this.keylines(list, actual[i]!, `${path}[${i}]`);
    });
  }
}

/** The strategy, snap positions, and scrolling of `strategy` against the case's */
function compareCarousel(golden: GoldenCase, strategy: Strategy, c: Comparison) {
  const g = golden.strategy;
  c.same(g.isValid, strategy.isValid, 'isValid');
  if (!g.isValid || !strategy.isValid) return;

  c.number(g.itemMainAxisSize, strategy.itemMainAxisSize, 'itemMainAxisSize');
  c.number(g.minItemSize, strategy.minItemSize, 'minItemSize');
  c.number(g.maxItemSize, strategy.maxItemSize, 'maxItemSize');
  c.number(g.startShiftDistance, strategy.startShiftDistance, 'startShiftDistance');
  c.number(g.endShiftDistance, strategy.endShiftDistance, 'endShiftDistance');
  c.numbers(g.startShiftPoints, strategy.startShiftPoints, 'startShiftPoints');
  c.numbers(g.endShiftPoints, strategy.endShiftPoints, 'endShiftPoints');
  c.steps(g.startKeylineSteps, strategy.startKeylineSteps, 'startKeylineSteps');
  c.steps(g.endKeylineSteps, strategy.endKeylineSteps, 'endKeylineSteps');

  const { itemCount } = golden.input;
  const max = golden.maxScrollOffset!;
  c.number(max, calculateMaxScrollOffset(itemCount, strategy), 'maxScrollOffset');
  golden.snapPositions!.forEach((position, i) =>
    c.same(position, getSnapPositionOffset(strategy, i, itemCount), `snapPositions[${i}]`),
  );

  // At the original's scroll offsets and largest one, so both get the same input
  for (const { scrollOffset, keylines, page, pageOffsetFraction, items } of golden.scroll!) {
    const at = `at ${scrollOffset}`;
    c.number(
      scrollOffset,
      calculateCurrentScrollOffset(page, pageOffsetFraction, itemCount, strategy),
      `${at}: the scroll offset of page ${page} + ${pageOffsetFraction}`,
    );
    const keylinesAt = (offset: number) => strategy.getKeylineListForScrollOffset(offset, max);
    c.keylines(keylines, keylinesAt(scrollOffset), `${at}: keylines`, [
      keylinesAt(scrollOffset - c.tolerance),
      keylinesAt(scrollOffset + c.tolerance),
    ]);
    items.forEach(([size, translation, maskStart, maskEnd, unadjustedCenter], index) => {
      const p = placeCarouselItem({ index, strategy, scrollOffset, maxScrollOffset: max });
      const item = `${at}: item ${index}`;
      if (p === undefined) {
        c.mismatches.push(`${item}: not placed`);
        return;
      }
      c.number(size, p.size, `${item} size`);
      c.number(translation, p.translation, `${item} translation`);
      c.number(maskStart, p.maskStart, `${item} maskStart`);
      c.number(maskEnd, p.maskEnd, `${item} maskEnd`);
      c.number(unadjustedCenter, p.unadjustedCenter, `${item} unadjustedCenter`);
    });
  }
}

/**
 * Where the port deliberately differs from the original: an uncontained carousel with item
 * spacing. The original makes its large items `itemSize + itemSpacing` wide, and still puts the
 * spacing between them; Rio makes them `itemSize` wide, and counts the spacing once (keylines.ts).
 * These cases' keylines are checked against what Rio means them to be instead, and the rest of the
 * carousel, built on the original's keylines, against the original.
 */
const isDeviation = (golden: GoldenCase) =>
  golden.input.fn === 'uncontainedKeylineList' && golden.input.args.itemSpacing !== 0;

const named = (cases: GoldenCase[]) => cases.map((golden) => [golden.name, golden] as const);

describe('carousels match the original', () => {
  test.each(named(goldenCases.filter((golden) => !isDeviation(golden))))('%s', (_, golden) => {
    const c = new Comparison(golden);
    const keylines = buildKeylines(golden.input);
    c.keylines(golden.defaultKeylines, keylines, 'defaultKeylines');
    compareCarousel(golden, buildStrategy(golden.input, keylines), c);
    expect(c.mismatches).toEqual([]);
  });
});

describe('uncontained carousels with item spacing', () => {
  const deviations = named(goldenCases.filter(isDeviation));

  test.each(deviations)('%s: items are itemSize wide, the spacing once between', (_, golden) => {
    const { carouselMainAxisSize: width, itemSize, itemSpacing } = golden.input.args;
    const keylines = buildKeylines(golden.input).keylines;
    const large = Math.min(itemSize!, width);
    // As many large items as fit with the spacing between them, from the container's start, past
    // the left anchor
    const largeCount = Math.max(1, Math.floor((width + itemSpacing) / (large + itemSpacing)));
    for (let i = 0; i < largeCount; i++) {
      const keyline = keylines[1 + i]!;
      expect(keyline.isFocal).toBe(true);
      expect(keyline.size).toBe(large);
      expect(keyline.offset).toBeCloseTo(i * (large + itemSpacing) + large / 2, 10);
    }
    // Then the cut-off item, one spacing on, if there's space left, else the right anchor
    const next = keylines[1 + largeCount]!;
    const left = width - largeCount * (large + itemSpacing);
    expect(next.isAnchor).toBe(left <= 0);
    if (left > 0) {
      expect(next.offset - next.size / 2).toBeCloseTo(largeCount * (large + itemSpacing), 10);
    }
    // Every item, the anchors too, is the spacing away from the next
    for (let i = 1; i < keylines.length; i++) {
      const [a, b] = [keylines[i - 1]!, keylines[i]!];
      expect(b.offset - b.size / 2 - (a.offset + a.size / 2)).toBeCloseTo(itemSpacing, 10);
    }
    expect(buildStrategy(golden.input).itemMainAxisSize).toBe(large);
  });

  test.each(deviations)("%s: the rest matches the original's, from its keylines", (_, golden) => {
    const c = new Comparison(golden);
    compareCarousel(golden, buildStrategy(golden.input, asKeylineList(golden.defaultKeylines)), c);
    expect(c.mismatches).toEqual([]);
  });
});
