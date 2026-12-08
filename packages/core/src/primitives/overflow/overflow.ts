// Moves a row's trailing items into an overflow menu when they don't fit, for app bar actions,
// toolbars, and button groups.
//
// - The container lays its items out in a row, or a column (`axis`), and is as large as it may be:
//   its own size, or a size it shrinks to fit up to a maximum. The items that may go (`items`) are
//   the app's buttons the container lays out itself, through elements with no box of their own, in
//   their order there; a button inside another component in it, as a text field's, or inside an
//   overlay open in it, stays with what holds it, and anything else stays too. A container that
//   takes the size of its content, as an app bar's trailing buttons do, says what room it has
//   instead (`room`).
// - It measures with every item shown, the indicator, the button that opens the menu, left out:
//   what the content needs past the container's size is the overflow. What the content needs is
//   the sum of the boxes the container lays out, their margins, its gaps, and its padding, rather
//   than its scroll size, which leaves out content a centered row pushes past its start. Then it
//   takes items away from the end, the indicator taking their place, until what is left fits.
//   `maxItems`, a whole number from 1, caps how many show: past it, `maxItems - 1` show, and the
//   indicator takes the last place.
// - The items that go get `data-overflowed`, the primitive's own mark, which the stylesheet takes
//   out of the layout. `onOverflowedChange` reports them, as it first measures and as they change,
//   for the adapter to put them in the menu, and to render the container's `data-overflowing` while
//   any have gone, which shows the indicator.
// - An item that goes with the focus gives it to the indicator; the indicator, going with the focus
//   as every item fits again, gives it to the last item.
// - It measures again as the container, its parent, the items, or the window change size, and
//   after each render (`update`), in the next frame: measuring shows and hides items, which inside
//   a `ResizeObserver` callback would ask for another round in the same frame. While the
//   container's length is held (`held`), as a toolbar's collapsing into its FAB, it doesn't
//   measure, and the items stay as they are.

import { inDocumentOrder } from '../../utils/document-order';

/** A component's props for its overflow menu: an app bar's actions, a toolbar, a button group */
export interface OverflowProps {
  /**
   * Moves the trailing buttons that don't fit into a menu, which a "More options" button opens at
   * the end. Other content stays. Defaults to false.
   */
  overflow?: boolean;
  /**
   * With `overflow`, the most buttons that show, as for a smaller window: past it, one fewer
   * shows, and the "More options" button takes the last place. None by default.
   */
  maxItems?: number;
}

/** How a component's overflow menu goes: whether it is on, the most items, and its button's look */
export interface OverflowSettings {
  enabled: boolean;
  maxItems: number | undefined;
  /** The "More options" icon button's variant */
  indicatorVariant: 'standard' | 'filled';
  /**
   * Whether the container's length is held for now, as a toolbar's while it collapses into its
   * FAB or expands: the items stay as they are until it is let go. Defaults to false.
   */
  held?: boolean;
}

export interface OverflowOptions {
  /**
   * The items that may go into the menu, in any order: the ones the container lays out itself, in
   * their order there, count, and the trailing ones go first.
   */
  items: () => readonly HTMLElement[];
  /** The button that opens the menu, inside the container, shown while any items have gone */
  indicator: () => HTMLElement | null | undefined;
  /** The most items that show, the indicator taking the last place past it. None by default. */
  maxItems?: () => number | undefined;
  /** Whether the items run down a column rather than along a row. Defaults to a row. */
  axis?: () => 'horizontal' | 'vertical';
  /**
   * The room the container has along the axis, for one whose layout gives it the size of its
   * content: what the content needs past it overflows. Defaults to the container's own size.
   */
  room?: () => number;
  /**
   * Whether the container's length is held for now, as a toolbar's while it collapses into its
   * FAB or expands: it doesn't measure then, and measures again at `update` once let go. Defaults
   * to false.
   */
  held?: () => boolean;
  /** The items in the menu, in their order in the row, whenever they change; none once detached */
  onOverflowedChange: (overflowed: readonly HTMLElement[]) => void;
}

export interface OverflowHandle {
  /** The items in the menu now, in their order in the row */
  readonly overflowed: readonly HTMLElement[];
  /** Measures again, in the next frame. Call it after each render: the items may have changed. */
  update(): void;
  detach(): void;
}

const OVERFLOWED = 'data-overflowed';
const OVERFLOWING = 'data-overflowing';

export function attachOverflow(container: HTMLElement, options: OverflowOptions): OverflowHandle {
  const view = container.ownerDocument.defaultView!;
  const document = container.ownerDocument;
  let overflowed: readonly HTMLElement[] = [];
  /** Whether it has reported once: the first measurement reports, whatever it finds */
  let reported = false;
  let frame: number | undefined;
  let detached = false;

  const vertical = () => options.axis?.() === 'vertical';
  /** An element's size along the axis, its margins included */
  const sizeOf = (element: Element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return vertical()
      ? box.height + parseFloat(style.marginBlockStart) + parseFloat(style.marginBlockEnd)
      : box.width + parseFloat(style.marginInlineStart) + parseFloat(style.marginInlineEnd);
  };

  /** The boxes the container lays out: its children, through those with no box of their own */
  const boxesIn = (parent: Element): Element[] =>
    [...parent.children].flatMap((child) => {
      const { display, position } = getComputedStyle(child);
      if (display === 'contents') return boxesIn(child);
      return display === 'none' || position === 'absolute' || position === 'fixed' ? [] : [child];
    });
  /** What the content needs along the axis, its padding included */
  const needed = (style: CSSStyleDeclaration, gap: number) => {
    const boxes = boxesIn(container);
    const padding = vertical()
      ? parseFloat(style.paddingBlockStart) + parseFloat(style.paddingBlockEnd)
      : parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd);
    const sizes = boxes.reduce((sum, box) => sum + sizeOf(box), 0);
    return padding + sizes + gap * Math.max(0, boxes.length - 1);
  };

  /** The items the container lays out itself, outside its overlays, in their order there */
  const itemsIn = () => {
    const candidates = options.items();
    for (const item of candidates) item.removeAttribute(OVERFLOWED);
    const laidOut = new Set(boxesIn(container));
    const items = candidates.filter((item) => {
      const overlay = item.closest('[popover], dialog');
      return laidOut.has(item) && !(overlay && container.contains(overlay));
    });
    return inDocumentOrder(items, (item) => item);
  };
  /** The most items that show: a whole number from 1, or none */
  const maxItems = () => {
    const max = options.maxItems?.();
    return max === undefined || Number.isNaN(max) ? undefined : Math.max(1, Math.floor(max));
  };

  const measure = () => {
    frame = undefined;
    if (detached || options.held?.()) return;
    const indicator = options.indicator();
    const wasOverflowing = container.hasAttribute(OVERFLOWING);
    // Everything shown, the indicator too, for its size
    const items = itemsIn();
    container.setAttribute(OVERFLOWING, '');
    const style = getComputedStyle(container);
    const gap = parseFloat(vertical() ? style.rowGap : style.columnGap) || 0;
    const indicatorSize = indicator ? sizeOf(indicator) + gap : 0;
    // and then without it: what the content needs past the container's size
    container.removeAttribute(OVERFLOWING);
    const room = options.room?.() ?? (vertical() ? container.clientHeight : container.clientWidth);
    const excess = needed(style, gap) - room;

    const max = maxItems();
    let next = items.length;
    if (excess > 0.5 || (max !== undefined && items.length > max)) {
      if (max !== undefined && items.length > max) next = Math.max(0, max - 1);
      let freed = items.slice(next).reduce((sum, item) => sum + sizeOf(item) + gap, 0);
      while (next > 0 && freed < excess + indicatorSize - 0.5) {
        next--;
        freed += sizeOf(items[next]!) + gap;
      }
    }

    const going = items.slice(next);
    const focused = document.activeElement;
    // The focus goes with neither an item into the menu nor the indicator out of the row.
    if (going.some((item) => item.contains(focused)) && indicator) {
      container.setAttribute(OVERFLOWING, '');
      indicator.focus();
    } else if (!going.length && indicator?.contains(focused) && items.length) {
      items.at(-1)!.focus();
    }
    for (const item of going) item.setAttribute(OVERFLOWED, '');
    // The adapter renders it from what is reported; it is as it was until then.
    if (wasOverflowing) container.setAttribute(OVERFLOWING, '');
    else container.removeAttribute(OVERFLOWING);
    const same =
      going.length === overflowed.length && going.every((item, i) => item === overflowed[i]);
    if (reported && same) return;
    reported = true;
    overflowed = going;
    options.onOverflowedChange(overflowed);
  };

  const measureSoon = () => {
    if (detached || frame !== undefined) return;
    frame = view.requestAnimationFrame(measure);
  };

  // What changes the room or what fills it: the container, its parent, the items, the window
  const resizes = new ResizeObserver(measureSoon);
  let watched: Element[] = [];
  const watch = () => {
    const next = [container, container.parentElement, ...options.items()].filter(
      (element): element is HTMLElement => !!element,
    );
    if (next.length === watched.length && next.every((element, i) => element === watched[i])) {
      return;
    }
    resizes.disconnect();
    watched = next;
    for (const element of watched) resizes.observe(element);
  };

  watch();
  view.addEventListener('resize', measureSoon);
  measureSoon();

  return {
    get overflowed() {
      return overflowed;
    },
    update() {
      watch();
      measureSoon();
    },
    detach() {
      detached = true;
      if (frame !== undefined) view.cancelAnimationFrame(frame);
      resizes.disconnect();
      view.removeEventListener('resize', measureSoon);
      for (const item of options.items()) item.removeAttribute(OVERFLOWED);
      // Every item is back in the row, so none is in the menu.
      if (overflowed.length > 0) {
        overflowed = [];
        options.onOverflowedChange(overflowed);
      }
    },
  };
}
