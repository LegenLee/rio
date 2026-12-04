// Moves a row's trailing items into an overflow menu when they don't fit, for app bar actions,
// toolbars, and button groups, as Compose's `AppBarRow` and `ButtonGroup` do. The button group's
// spec: "Buttons at the trailing edge of the button group can be customized to collapse into an
// overflow menu at smaller breakpoints, and become visible again at larger sizes."
//
// - The container lays its items out in a row, or a column (`axis`), and is as large as it may be:
//   its own size, or a size it shrinks to fit up to a maximum. The items that may go (`items`) are
//   the app's buttons; anything else in it stays. A container that takes the size of its content,
//   as an app bar's trailing buttons do, says what room it has instead (`room`).
// - It measures with every item shown, the indicator, the button that opens the menu, left out:
//   what the content needs past the container's size is the overflow. What the content needs is
//   the sum of the boxes the container lays out, their margins, its gaps, and its padding, rather
//   than its scroll size, which leaves out content a centered row pushes past its start. Then it
//   takes items away from the end, the indicator taking their place, until what is left fits, as
//   Compose's measure policies do. `maxItems` caps how many show: past it, `maxItems - 1` show, and
//   the indicator takes the last place.
// - The items that go get `data-overflowed`, the primitive's own mark, which the stylesheet takes
//   out of the layout; the container gets `data-overflowing` while any have gone, which shows the
//   indicator. `onCountChange` reports how many show, for the adapter to put the rest in the menu.
// - It measures again as the container, its parent, the items, or the window change size, and
//   after each render (`update`), in the next frame: measuring shows and hides items, which inside
//   a `ResizeObserver` callback would ask for another round in the same frame.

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

export interface OverflowOptions {
  /** The items that may go into the menu, in their order in the row: the trailing ones go first. */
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
  /** How many items show, from the first, whenever it changes */
  onCountChange: (count: number) => void;
}

export interface OverflowHandle {
  /** How many items show */
  readonly count: number;
  /** Measures again, in the next frame. Call it after each render: the items may have changed. */
  update(): void;
  detach(): void;
}

const OVERFLOWED = 'data-overflowed';
const OVERFLOWING = 'data-overflowing';

export function attachOverflow(container: HTMLElement, options: OverflowOptions): OverflowHandle {
  const view = container.ownerDocument.defaultView!;
  let count = -1;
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

  const measure = () => {
    frame = undefined;
    if (detached) return;
    const items = options.items();
    const indicator = options.indicator();
    // Everything shown, the indicator too, for its size
    for (const item of items) item.removeAttribute(OVERFLOWED);
    container.setAttribute(OVERFLOWING, '');
    const style = getComputedStyle(container);
    const gap = parseFloat(vertical() ? style.rowGap : style.columnGap) || 0;
    const indicatorSize = indicator ? sizeOf(indicator) + gap : 0;
    // and then without it: what the content needs past the container's size
    container.removeAttribute(OVERFLOWING);
    const room = options.room?.() ?? (vertical() ? container.clientHeight : container.clientWidth);
    const excess = needed(style, gap) - room;

    const max = options.maxItems?.();
    let next = items.length;
    if (excess > 0.5 || (max !== undefined && items.length > max)) {
      if (max !== undefined && items.length > max) next = Math.max(0, max - 1);
      let freed = items.slice(next).reduce((sum, item) => sum + sizeOf(item) + gap, 0);
      while (next > 0 && freed < excess + indicatorSize - 0.5) {
        next--;
        freed += sizeOf(items[next]!) + gap;
      }
    }

    items.forEach((item, i) => {
      if (i >= next) item.setAttribute(OVERFLOWED, '');
    });
    if (next < items.length) container.setAttribute(OVERFLOWING, '');
    if (next === count) return;
    count = next;
    options.onCountChange(count);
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
    get count() {
      return Math.max(count, 0);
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
      container.removeAttribute(OVERFLOWING);
    },
  };
}
