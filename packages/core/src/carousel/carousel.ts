// M3 carousels: a row of items about one subject that scrolls sideways, its items growing and
// shrinking between keylines on the way. Props, parts, and the items.
//
// - Four layouts: multi-browse, large, medium, and small items at once; hero, one large item and a
//   small one after it; centered hero, a large item between two small ones; and uncontained, items
//   of one width, cut off at the edges. All but uncontained snap, an item at a time.
// - The carousel is a list (`<ul>`) of items (`<li>`), each laid out at the large item's width,
//   side by side, which the list scrolls. `attachCarousel` places and masks each one every frame,
//   as the keylines have it (`keylines.ts`, `strategy.ts`, and `item.ts`, ported from Compose),
//   and measures the large item's width and where each item snaps, which the parts render.
// - An item is a link with `href`, a button for a press, as the adapter has a click listener (an
//   element with `role="button"`, as a button card is, since it holds images and blocks), or else
//   static: the keys move through them all, so a static one takes the focus too, as a group, which
//   takes a name.

import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { isBlocked } from '../utils/disabled';
import { actionAttrs, actionClick, actionKind } from '../actionable/actionable';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';

/**
 * How a carousel lays its items out: large, medium, and small ones at once (`multi-browse`); one
 * large item and a small one after it (`hero`); a large item between two small ones
 * (`centered-hero`); or items of one width, cut off at the edges (`uncontained`)
 */
export const CAROUSEL_LAYOUTS = ['multi-browse', 'hero', 'centered-hero', 'uncontained'] as const;
export type CarouselLayout = (typeof CAROUSEL_LAYOUTS)[number];

export interface CarouselProps {
  /** Defaults to `'multi-browse'`. */
  layout?: CarouselLayout;
  /**
   * The large item's width, in px: the most a multi-browse or a hero carousel's items take, which
   * they take less of to fit the carousel, or an uncontained carousel's items' width. Defaults to
   * 186px; a hero carousel's, to as wide as fits.
   */
  itemWidth?: number;
  /** Names the carousel's list for assistive technology, as "Events" */
  label?: string;
}

export const carouselDefaults = {
  layout: 'multi-browse',
} satisfies Pick<Required<CarouselProps>, 'layout'>;

/** The width a multi-browse or an uncontained carousel's items take without `itemWidth` */
export const CAROUSEL_ITEM_WIDTH = 186;

/** What `attachCarousel` measures: the width the items are laid out at, and where each snaps */
export interface CarouselLayoutInfo {
  /** The large item's width, in px, which every item is laid out at before its mask */
  itemSize: number;
  /** How far before each item, in px, the list's scroll stops at it */
  snaps: readonly number[];
}

export interface CarouselOptions {
  props: () => CarouselProps;
  /** What `attachCarousel` measured, as the adapter keeps it; nothing before it does */
  layout?: () => CarouselLayoutInfo | undefined;
}

export interface CarouselParts {
  /** The carousel: a `<div>` with its padding */
  root: () => PartAttrs;
  /** The `<ul>` that scrolls the items (`carouselItemSkeleton`) */
  list: () => PartAttrs;
}

/** The carousel's markup: a `<div>` around the `<ul>` of the items (`carouselItemSkeleton`) */
export const carouselSkeleton: PartNode<keyof CarouselParts> = {
  part: 'root',
  tag: 'div',
  children: [{ part: 'list', tag: 'ul', content: true }],
};

export interface CarouselApi {
  parts: CarouselParts;
  layout: () => CarouselLayout;
  /**
   * The large item's width the strategy starts from, in px, or none for a hero's, as wide as fits
   */
  preferredItemWidth: () => number | undefined;
  /** Where the item at `index` snaps, as measured, for its `snap` */
  snapOf: (index: number) => number | undefined;
}

/** A carousel: its parts, its layout, and where each item snaps, as `attachCarousel` measures it */
export function createCarousel(options: CarouselOptions): CarouselApi {
  const props = () => resolveProps(carouselDefaults, options.props());
  const preferredItemWidth = () => {
    const p = props();
    if (p.itemWidth !== undefined && p.itemWidth > 0) return p.itemWidth;
    return p.layout === 'hero' || p.layout === 'centered-hero' ? undefined : CAROUSEL_ITEM_WIDTH;
  };
  return {
    parts: {
      root() {
        const measured = options.layout?.();
        const size = measured?.itemSize ?? preferredItemWidth();
        return {
          class: 'rio-carousel',
          'data-layout': props().layout,
          style: partStyle({
            '--rio-carousel-item-size': px(size),
          }),
        };
      },
      list: () => ({ class: 'rio-carousel__list', role: 'list', 'aria-label': props().label }),
    },
    layout: () => props().layout,
    preferredItemWidth,
    snapOf: (index) => options.layout?.()?.snaps[index],
  };
}

// The items

/** What an item is: a link, a button, or static */
export type CarouselItemKind = 'link' | 'button' | 'static';

export interface CarouselItemProps {
  /** Makes the item a link to this address. */
  href?: string;
  /** An item that acts but can't be used now: nothing it does happens. */
  disabled?: boolean;
}

/** The listeners the adapter has, which only it can see */
export interface CarouselItemListeners {
  /** A click listener, which makes an item without `href` a button */
  action: boolean;
}

export interface CarouselItemOptions<E extends CancelableEvent = MouseEvent> {
  props: () => CarouselItemProps;
  listeners?: () => CarouselItemListeners;
  /** The carousel the item is in, and its place among the items, as the adapter keeps it */
  carousel: () => Pick<CarouselApi, 'snapOf'> | undefined;
  index: () => number;
  /** Called for each click on an item that acts and isn't disabled. */
  onClick?: (event: E) => void;
}

/**
 * The class the carousel's DOM behavior selects on (`interaction.ts`), as the items' parts write
 * it: one place for both.
 */
export const CAROUSEL_ITEM_CLASS = {
  root: 'rio-carousel-item',
} as const;

export interface CarouselItemParts {
  /** The `<li>`, laid out at the large item's width, which `attachCarousel` moves and masks */
  root: () => PartAttrs;
  /** What takes the focus: an `<a>` for a link, a `<div>` otherwise */
  action: () => PartAttrs;
  /** Holds the content, cut to the item's mask, with its container, state layer, and ripple */
  surface: () => PartAttrs;
}

/** An item's markup: the `<li>`, its action, an `<a>` or a `<div>`, and the surface in it */
export const carouselItemSkeleton = (tag: 'a' | 'div'): PartNode<keyof CarouselItemParts> => ({
  part: 'root',
  tag: 'li',
  children: [{ part: 'action', tag, children: [{ part: 'surface', tag: 'span', content: true }] }],
});

export interface CarouselItemApi<E extends CancelableEvent = MouseEvent> {
  parts: CarouselItemParts;
  kind: () => CarouselItemKind;
  /** Whether it acts as a link or a button, and so ripples */
  acts: () => boolean;
  /** The action's tag: `a` for a link, `div` otherwise */
  tag: () => 'a' | 'div';
  skeleton: () => PartNode<keyof CarouselItemParts>;
  /** Attach to the action's `click`: a disabled item's click does nothing, and is canceled. */
  handleClick: (event: E) => void;
}

/** A carousel item: its parts, what it is (a link, a button, or static), and its click */
export function createCarouselItem<E extends CancelableEvent = MouseEvent>(
  options: CarouselItemOptions<E>,
): CarouselItemApi<E> {
  const kind = (): CarouselItemKind =>
    actionKind(options.props().href, options.listeners?.().action) ?? 'static';
  const tag = () => (kind() === 'link' ? 'a' : 'div');
  const disabled = () => isBlocked({ disabled: options.props().disabled });
  return {
    parts: {
      root() {
        const snap = options.carousel()?.snapOf(options.index());
        return {
          class: 'rio-carousel__item',
          style: partStyle({ '--rio-carousel-snap': px(snap) }),
        };
      },
      action() {
        const k = kind();
        const off = disabled();
        const base = {
          class: CAROUSEL_ITEM_CLASS.root,
          'data-kind': k,
          'data-disabled': off && k !== 'static' ? '' : undefined,
        };
        if (k !== 'static') return { ...base, ...actionAttrs(k, options.props().href, off) };
        // Static, but the keys move through the items, which bring it into view.
        return { ...base, role: 'group', tabindex: '0' };
      },
      surface: () => ({ class: 'rio-carousel-item__surface' }),
    },
    kind,
    acts: () => kind() !== 'static',
    tag,
    skeleton: () => carouselItemSkeleton(tag()),
    handleClick: (event) =>
      actionClick(event, {
        acts: kind() !== 'static',
        disabled: disabled(),
        onClick: options.onClick,
      }),
  };
}
