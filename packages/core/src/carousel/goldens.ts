// Reads the goldens that scripts/carousel-goldens writes from the Kotlin original, and builds the
// keylines and strategy each case describes with the port. For tests only.

import hero from './__goldens__/hero.json';
import multiBrowse from './__goldens__/multi-browse.json';
import uncontained from './__goldens__/uncontained.json';
import { createKeylineList, type Keyline, type KeylineList } from './keyline-list';
import { heroKeylineList, multiBrowseKeylineList, uncontainedKeylineList } from './keylines';
import { createStrategy, type Strategy } from './strategy';

/** A keyline, its properties in the order of the original's `Keyline` */
export type GoldenKeyline = [
  size: number,
  offset: number,
  unadjustedOffset: number,
  isFocal: boolean,
  isAnchor: boolean,
  isPivot: boolean,
  cutoff: number,
];

/** Where the original's `Modifier.carouselItem` put an item, left to right */
export type GoldenPlacement = [
  size: number,
  translation: number,
  maskStart: number,
  maskEnd: number,
  unadjustedCenter: number,
];

/**
 * How a case was built, in the original's function and parameter names: the keyline function and
 * its arguments (but `density`, which is 1), then the strategy's content padding and the number
 * of items. The strategy's available space and item spacing are the keylines'.
 */
export interface GoldenInput {
  fn: 'multiBrowseKeylineList' | 'heroKeylineList' | 'uncontainedKeylineList';
  args: {
    carouselMainAxisSize: number;
    itemSpacing: number;
    /** Multi-browse and hero; left out for a hero carousel's null */
    preferredItemSize?: number;
    /** Uncontained */
    itemSize?: number;
    /** Multi-browse and hero */
    itemCount?: number;
    /** Hero */
    isCentered?: boolean;
  };
  itemCount: number;
  beforeContentPadding: number;
  afterContentPadding: number;
}

export type GoldenStrategy =
  | { isValid: false }
  | {
      isValid: true;
      itemMainAxisSize: number;
      minItemSize: number;
      maxItemSize: number;
      startShiftDistance: number;
      endShiftDistance: number;
      startShiftPoints: number[];
      endShiftPoints: number[];
      startKeylineSteps: GoldenKeyline[][];
      endKeylineSteps: GoldenKeyline[][];
    };

/**
 * The carousel at one scroll offset: the strategy's keylines there, and where each item goes. The
 * page and offset fraction are the pager state that gives the scroll offset.
 */
export interface GoldenScroll {
  scrollOffset: number;
  keylines: GoldenKeyline[];
  page: number;
  pageOffsetFraction: number;
  items: GoldenPlacement[];
}

/** One carousel. A case whose strategy isn't valid has no scrolling. */
export interface GoldenCase {
  name: string;
  input: GoldenInput;
  defaultKeylines: GoldenKeyline[];
  strategy: GoldenStrategy;
  maxScrollOffset?: number;
  /** `getSnapPositionOffset` of each item */
  snapPositions?: number[];
  scroll?: GoldenScroll[];
}

export const goldenCases = [...multiBrowse, ...hero, ...uncontained] as unknown as GoldenCase[];

export const asKeyline = ([
  size,
  offset,
  unadjustedOffset,
  isFocal,
  isAnchor,
  isPivot,
  cutoff,
]: GoldenKeyline): Keyline => ({
  size,
  offset,
  unadjustedOffset,
  isFocal,
  isAnchor,
  isPivot,
  cutoff,
});

/** The original's keylines as a keyline list of the port */
export const asKeylineList = (keylines: readonly GoldenKeyline[]): KeylineList =>
  createKeylineList(keylines.map(asKeyline));

/** The case's default keylines, built with the port */
export function buildKeylines({ fn, args }: GoldenInput): KeylineList {
  switch (fn) {
    case 'multiBrowseKeylineList':
      return multiBrowseKeylineList({
        carouselMainAxisSize: args.carouselMainAxisSize,
        preferredItemSize: args.preferredItemSize!,
        itemSpacing: args.itemSpacing,
        itemCount: args.itemCount!,
      });
    case 'heroKeylineList':
      return heroKeylineList({
        carouselMainAxisSize: args.carouselMainAxisSize,
        preferredItemSize: args.preferredItemSize,
        itemSpacing: args.itemSpacing,
        itemCount: args.itemCount!,
        isCentered: args.isCentered,
      });
    case 'uncontainedKeylineList':
      return uncontainedKeylineList({
        carouselMainAxisSize: args.carouselMainAxisSize,
        itemSize: args.itemSize!,
        itemSpacing: args.itemSpacing,
      });
    default:
      throw new Error(`Unknown keyline function ${fn as string}`);
  }
}

/** The case's strategy, built with the port, from the given keylines or its own */
export function buildStrategy(
  input: GoldenInput,
  keylines: KeylineList = buildKeylines(input),
): Strategy {
  return createStrategy(
    keylines,
    input.args.carouselMainAxisSize,
    input.args.itemSpacing,
    input.beforeContentPadding,
    input.afterContentPadding,
  );
}
