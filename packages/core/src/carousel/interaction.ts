// The carousel's behavior in the DOM: the keylines for the list's width, each item moved and masked
// as they have it every frame, and the keys.
//
// - The list lays its items out at the large item's width, side by side, the spacing apart, with
//   no padding, so its scroll is the keylines' scroll offset (`item.ts`). `attachCarousel` builds
//   the keylines for the list's width and its layout (`keylines.ts`), with an uncontained
//   carousel's 16px of leading padding in them (`strategy.ts`), and reports the large item's width
//   and where each item snaps (`getSnapPositionOffset`), which the parts render: as the list
//   changes size, and as its items come and go.
// - As the list scrolls, every frame, it writes on each item how far it moves, how much its mask
//   cuts off either side, and how open it is, as `placeCarouselItem` has it
//   (`--rio-carousel-shift`, `--rio-carousel-mask`, `--rio-carousel-open`), which `carousel.css`
//   moves and masks it with.
// - Under reduced motion, it moves and masks nothing: every item is the large item's width, as the
//   spec has it ("All items are the same size").
// - Left and Right move the focus to the item beside, the way the line goes, right to left too;
//   Up and Down leave the carousel, to what Tab stops at before or after it, as the spec's keys
//   have them. An item the keyboard focuses scrolls to where it snaps.
//
// An item (`attachCarouselItem`) that is a button, an element with `role="button"`, gets a
// button's keys (`primitives/press-keys`), and a link Space too.

import { isRtl } from '../primitives/direction/direction';
import { attachPressKeys } from '../primitives/press-keys/press-keys';
import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import { tabbablesIn } from '../utils/focus';
import { hasModifier } from '../utils/keyboard';
import { CAROUSEL_ITEM_WIDTH, type CarouselLayout, type CarouselLayoutInfo } from './carousel';
import { calculateMaxScrollOffset, placeCarouselItem } from './item';
import { getSnapPositionOffset } from './keyline-snap-position';
import { heroKeylineList, multiBrowseKeylineList, uncontainedKeylineList } from './keylines';
import { createStrategy, type Strategy } from './strategy';

export interface CarouselDomOptions {
  /** The carousel's layout (`createCarousel`'s `layout`) */
  layout: () => CarouselLayout;
  /** The large item's width it starts from, or none for a hero's, as wide as fits */
  preferredItemWidth: () => number | undefined;
  /** The large item's width and where each item snaps, as they change; none once detached */
  onLayoutChange: (layout: CarouselLayoutInfo | undefined) => void;
}

export interface CarouselDomHandle {
  /** Measures the list and its items again, and places them. Call it after each render. */
  sync(): void;
  detach(): void;
}

/** An uncontained carousel's padding at the start, which its items bleed over as they scroll */
const UNCONTAINED_PADDING = 16;

const actionOf = (item: Element) => item.querySelector<HTMLElement>(':scope > .rio-carousel-item');

export function attachCarousel(
  root: HTMLElement,
  list: HTMLElement,
  options: CarouselDomOptions,
): CarouselDomHandle {
  const document = root.ownerDocument;
  const view = document.defaultView ?? window;
  const items = () => [...list.children] as HTMLElement[];

  let strategy: Strategy | undefined;
  let reported: CarouselLayoutInfo | undefined;
  const report = (next: CarouselLayoutInfo | undefined) => {
    const same =
      next === reported ||
      (!!next &&
        !!reported &&
        next.itemSize === reported.itemSize &&
        next.snaps.length === reported.snaps.length &&
        next.snaps.every((snap, i) => snap === reported!.snaps[i]));
    if (same) return;
    reported = next;
    options.onLayoutChange(next);
  };

  const unplace = () => {
    for (const item of items()) {
      item.style.removeProperty('--rio-carousel-shift');
      item.style.removeProperty('--rio-carousel-mask');
      item.style.removeProperty('--rio-carousel-open');
    }
  };

  /** Each item moved and masked as the keylines have it at the list's scroll */
  const place = () => {
    if (!strategy || prefersReducedMotion()) return;
    const all = items();
    const max = calculateMaxScrollOffset(all.length, strategy);
    const scrollOffset = Math.min(Math.abs(list.scrollLeft), max);
    const rtl = isRtl(list);
    const { minItemSize, maxItemSize } = strategy;
    all.forEach((item, index) => {
      const placement = placeCarouselItem({
        index,
        strategy: strategy!,
        scrollOffset,
        maxScrollOffset: max,
        isRtl: rtl,
      });
      if (!placement) return;
      // Toward the inline end: the stylesheet mirrors it right to left.
      const shift = rtl ? -placement.translation : placement.translation;
      const open =
        maxItemSize > minItemSize
          ? (placement.size - minItemSize) / (maxItemSize - minItemSize)
          : 1;
      item.style.setProperty('--rio-carousel-shift', `${shift}px`);
      item.style.setProperty('--rio-carousel-mask', `${placement.maskStart}px`);
      item.style.setProperty('--rio-carousel-open', String(Math.min(Math.max(open, 0), 1)));
    });
  };

  /** The keylines for the list's width and its items, and where each item snaps */
  const measure = () => {
    const width = list.clientWidth;
    const count = items().length;
    const spacing = parseFloat(getComputedStyle(list).columnGap) || 0;
    if (!width || !count) {
      strategy = undefined;
      report(undefined);
      unplace();
      return;
    }
    const layout = options.layout();
    const preferred = options.preferredItemWidth();
    const keylines =
      layout === 'uncontained'
        ? uncontainedKeylineList({
            carouselMainAxisSize: width,
            itemSize: preferred ?? CAROUSEL_ITEM_WIDTH,
            itemSpacing: spacing,
          })
        : layout === 'multi-browse'
          ? multiBrowseKeylineList({
              carouselMainAxisSize: width,
              preferredItemSize: preferred ?? CAROUSEL_ITEM_WIDTH,
              itemSpacing: spacing,
              itemCount: count,
            })
          : heroKeylineList({
              carouselMainAxisSize: width,
              preferredItemSize: preferred,
              itemSpacing: spacing,
              itemCount: count,
              isCentered: layout === 'centered-hero',
            });
    const padding = layout === 'uncontained' ? UNCONTAINED_PADDING : 0;
    const next = createStrategy(keylines, width, spacing, padding, 0);
    if (!next.isValid) {
      strategy = undefined;
      report(undefined);
      unplace();
      return;
    }
    strategy = next;
    const reduced = prefersReducedMotion();
    report({
      itemSize: next.itemMainAxisSize,
      snaps: items().map((_, i) => (reduced ? 0 : getSnapPositionOffset(next, i, count))),
    });
    if (reduced) unplace();
    else place();
  };

  let frame: number | undefined;
  const onScroll = () => {
    if (frame !== undefined) return;
    frame = view.requestAnimationFrame(() => {
      frame = undefined;
      place();
    });
  };

  /** Scrolls the list to where the item at `index` snaps */
  const scrollToItem = (index: number) => {
    if (!strategy || !reported) return;
    const count = items().length;
    const max = calculateMaxScrollOffset(count, strategy);
    const step = reported.itemSize + strategy.itemSpacing;
    const to = Math.min(Math.max(index * step - (reported.snaps[index] ?? 0), 0), max);
    list.scrollTo({
      left: to * (isRtl(list) ? -1 : 1),
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  };

  /** The items' actions the keys move through, as they take the focus */
  const actions = () =>
    items()
      .map(actionOf)
      .filter((action): action is HTMLElement => !!action && action.tabIndex >= 0);

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || hasModifier(event)) return;
    const target = event.target as HTMLElement;
    const all = actions();
    const index = all.indexOf(target);
    if (index < 0) return;
    const rtl = isRtl(list);
    const step: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    };
    if (event.key in step) {
      const next = all[index + step[event.key]!];
      event.preventDefault();
      next?.focus({ preventScroll: true });
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    // Out of the carousel, to what Tab stops at after it, or before it
    const outside = tabbablesIn(document.body).filter((el) => !list.contains(el));
    const after = (el: HTMLElement) =>
      !!(list.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    const next =
      event.key === 'ArrowDown' ? outside.find(after) : outside.filter((el) => !after(el)).at(-1);
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  const onFocusIn = (event: FocusEvent) => {
    const target = event.target as HTMLElement;
    // From the keyboard: a press on an item leaves it where it is.
    if (!target.matches(':focus-visible')) return;
    const index = items().findIndex((item) => actionOf(item) === target);
    if (index >= 0) scrollToItem(index);
  };

  const resizes = new ResizeObserver(measure);
  resizes.observe(list);
  const mutations = new MutationObserver(measure);
  mutations.observe(list, { childList: true });
  list.addEventListener('scroll', onScroll, { passive: true });
  list.addEventListener('keydown', onKeydown);
  list.addEventListener('focusin', onFocusIn);
  measure();

  return {
    sync: measure,
    detach() {
      if (frame !== undefined) view.cancelAnimationFrame(frame);
      resizes.disconnect();
      mutations.disconnect();
      list.removeEventListener('scroll', onScroll);
      list.removeEventListener('keydown', onKeydown);
      list.removeEventListener('focusin', onFocusIn);
      unplace();
      if (reported) options.onLayoutChange(undefined);
      reported = undefined;
    },
  };
}

export interface CarouselItemDomHandle {
  detach(): void;
}

/** A carousel item's keys: a button's, for an element with `role="button"`, and a link's Space */
export function attachCarouselItem(action: HTMLElement): CarouselItemDomHandle {
  return attachPressKeys(action);
}
