// Where a bar that moves with the scrolling sits, and how that moves it, for the app bar, the
// navigation bar, and the toolbar (`primitives/scroll-follow`). Not exported.
//
// - In the page's flow up to what scrolls, a bar's negative margin gives its room to the content
//   around (`inFlowUpTo`): an app bar's in a row above what scrolls, a bottom bar's in the last row
//   of a column. Fixed, or in a fixed or absolute element of the app's, as a fixed header or
//   footer, it would give its room to that element alone, so it moves over the content.
// - Sticky at the bottom of what scrolls (`stickyIn`), a bar keeps its room. A margin doesn't move
//   it, and a translation would make what scrolls longer by as much, so it moves through the bottom
//   inset on its style (`createStickyMove`): inline, as the app's own inset outside a layer would
//   win over a rule of Rio's, from the app's, which it puts back.
// - A bottom bar that hides, a navigation bar or a docked toolbar, goes one of those ways
//   (`createBottomBarHide`).

/** Positions out of the page's flow, whose margins give no room to the content around */
const OUT_OF_FLOW = new Set(['fixed', 'absolute']);

/**
 * Whether `element` is in the page's flow up to what holds `target`, the element that scrolls, or
 * the document for `undefined`: neither it nor an element around it is fixed or absolute. A
 * margin of its then gives room to the content around, and not to a fixed header or footer of the
 * app's alone.
 */
export function inFlowUpTo(element: Element, target: Element | undefined): boolean {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (target && node.contains(target)) return true;
    if (OUT_OF_FLOW.has(getComputedStyle(node).position)) return false;
  }
  return true;
}

/**
 * Whether `element` sticks to the bottom of what scrolls, `target` or the document for
 * `undefined`: inside it, with `position: sticky` and a bottom inset.
 */
export function stickyIn(element: Element, target: Element | undefined): boolean {
  if (target && !target.contains(element)) return false;
  const style = getComputedStyle(element);
  return style.position === 'sticky' && style.bottom !== 'auto';
}

export interface StickyMove {
  /** Moves it down by `offset` px, or back in place for 0. */
  move(offset: number): void;
  /**
   * The bottom inset it moves from, in px, or 0 below the bottom: it goes its height and this far
   * out of sight
   */
  inset(): number;
}

/**
 * Moves a sticky `element` down through the bottom inset on its style: from the inset it had
 * before it moved, which it has again in place, with what its style had. An inset the app writes
 * on its style meanwhile, as a render does, is the one it moves from next, and stays.
 */
export function createStickyMove(element: HTMLElement): StickyMove {
  /** The inset it had before it moved, and what its style had */
  let from: { inset: string; style: string } | undefined;
  /** The inset it wrote last, as its style gives it back */
  let written = '';
  /** Where it moved from, while its style has the inset it wrote, and not one of the app's */
  const own = () => (from && element.style.bottom === written ? from : undefined);
  return {
    move(offset) {
      from = own();
      if (offset) {
        from ??= { inset: getComputedStyle(element).bottom, style: element.style.bottom };
        element.style.bottom = `calc(${from.inset} - ${offset}px)`;
        written = element.style.bottom;
      } else if (from) {
        element.style.bottom = from.style;
        from = undefined;
      }
    },
    inset: () => Math.max(0, parseFloat(own()?.inset ?? getComputedStyle(element).bottom) || 0),
  };
}

export interface BottomBarHideOptions {
  /** The element whose scrolling hides it, or `undefined` for the document's */
  target: () => Element | undefined;
  /** The custom property on its style that carries the offset, its negative bottom margin */
  property: string;
}

/** A bottom bar's `range`, `apply`, and `givesRoom`, for `attachScrollFollow` */
export interface BottomBarHide {
  /** How far it goes: its height, and its bottom inset too, sticky */
  range(): number;
  /** Moves it down by `offset` px: through its margin, or, sticky, its inset */
  apply(offset: number): void;
  /** Whether its margin gives its room to the content: in the page's flow, and not sticky */
  givesRoom(): boolean;
}

/**
 * A bar at the bottom that hides as the content scrolls, a navigation bar or a docked toolbar:
 * down by its height, through `property` on its style, a negative bottom margin, or, sticky at the
 * bottom of what scrolls, through its inset.
 */
export function createBottomBarHide(
  root: HTMLElement,
  options: BottomBarHideOptions,
): BottomBarHide {
  const sticky = () => stickyIn(root, options.target());
  const stickyMove = createStickyMove(root);
  return {
    range: () => root.offsetHeight + (sticky() ? stickyMove.inset() : 0),
    apply(offset) {
      const stuck = offset > 0 && sticky();
      stickyMove.move(stuck ? offset : 0);
      if (offset && !stuck) root.style.setProperty(options.property, `${offset}px`);
      else root.style.removeProperty(options.property);
    },
    givesRoom: () => !sticky() && inFlowUpTo(root, options.target()),
  };
}
