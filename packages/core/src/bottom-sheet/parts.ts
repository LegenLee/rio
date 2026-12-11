// What the bottom sheet's two DOM behaviors share, a modal sheet's (`interaction.ts`) and a
// standard one's (`standard.ts`): the parts it drags by, followed as they render, whether its
// content is scrolled from its top, and the sizes it measures.
//
// - The top of the sheet and the headline's row, or the app's own row, drag it with any pointer.
//   The content drags it by touch or pen, unless the sheet is expanded with the content scrolled
//   from its top: that touch is the browser's, for scrolling.
// - At the lower height, the content goes on below what shows of the sheet, where scrolling it
//   wouldn't bring its end into sight. A scroll of the content down, by whatever scrolls it, and
//   the keyboard's focus on an element below what shows, raise the sheet to expanded (`onExpand`).
//   A wheel down raises it in place of scrolling the content, unless an element in the content
//   took the wheel, or a modifier key, Shift included, makes it another gesture.
// - Each behavior moves the sheet as the drag reports, and measures it as the elements it names
//   change size. Measured as it opens, or as the app asks for another height, it reports the one
//   it is at where it can't take that one (`createDetentReport`). A height it loses while open
//   isn't reported, so the sheet goes back to the one asked for as that comes back.

import { attachDrag, type DragHandle, type DragInfo } from '../primitives/drag/drag';
import { hasModifier } from '../utils/keyboard';
import { BOTTOM_SHEET_CLASS, type BottomSheetDetent } from './bottom-sheet';

/** The custom property a drag moves the sheet by, written on the element that moves */
export const DRAG = '--rio-bottom-sheet-drag';

/** A part of the sheet's own, inside its surface, by its class */
export const partSelector = (name: Exclude<keyof typeof BOTTOM_SHEET_CLASS, 'surface'>) =>
  `:scope > .${BOTTOM_SHEET_CLASS.surface} > .${BOTTOM_SHEET_CLASS[name]}`;

const SURFACE = `:scope > .${BOTTOM_SHEET_CLASS.surface}`;

/** What `createDetentReport` reads: `attachBottomSheet`'s options give it */
export interface DetentReportOptions {
  /** The height the sheet is at (`createBottomSheet`'s `detent`) */
  detent: () => BottomSheetDetent;
  /** The height the app asks for (`BottomSheetProps.detent`) */
  asked: () => BottomSheetDetent | undefined;
  /** Reports a height the sheet moves to (`attachBottomSheet`'s `onDetentChange`) */
  onDetentChange: (detent: BottomSheetDetent) => void;
}

/** Every height a sheet's DOM behavior reports, through one place */
export interface DetentReport {
  /** Call it as the sheet opens, before it shows: it looks at the height asked for, as it is. */
  open(): void;
  /** Reports a height the sheet moves to (`onDetentChange`): every report goes through it. */
  change(detent: BottomSheetDetent): void;
  /** Call it after the sheet measures, open: it looks where the height asked for is new. */
  measured(): void;
}

/**
 * Reports the heights a sheet's DOM behavior moves it to, and, where the sheet can't take the
 * height the app asks for, the one it is at: as it opens, and as the app asks for another. A
 * height it loses while open, as its drag handle goes or its content shrinks, it doesn't report:
 * it goes back to the one asked for as that comes back.
 */
export function createDetentReport(options: DetentReportOptions): DetentReport {
  /** Whether it opened since it last looked */
  let opened = false;
  /** The height asked for as it last looked, or reported one */
  let lastAsked: BottomSheetDetent | undefined;
  // Until the adapter renders a height reported, it has the one asked for before: that one counts
  // as looked at, and isn't reported over, the sheet just opened or not.
  const change = (detent: BottomSheetDetent) => {
    opened = false;
    lastAsked = options.asked();
    options.onDetentChange(detent);
  };
  return {
    open() {
      opened = true;
    },
    change,
    measured() {
      const asked = options.asked();
      if (!opened && asked === lastAsked) return;
      opened = false;
      lastAsked = asked;
      const at = options.detent();
      if (at !== asked) change(at);
    },
  };
}

/** The parts as last found, which render while the sheet shows */
export interface SheetParts {
  surface: HTMLElement | null;
  content: HTMLElement | null;
}

export interface SheetPartsOptions {
  /** A drag starts, from the top or from the content. */
  onStart: () => void;
  onMove: (info: DragInfo) => void;
  onEnd: (info: DragInfo) => void;
  onCancel: () => void;
  /** The height the sheet is at */
  detent: () => BottomSheetDetent;
  /** Whether the content is scrolled from its top, as it changes */
  onScrolledChange?: (scrolled: boolean) => void;
  /**
   * At the lower height, the content scrolled down, or a wheel would have scrolled it (`scroll`),
   * or the keyboard's focus went to an element below what shows (`focus`)
   */
  onExpand: (by: 'scroll' | 'focus') => void;
  /** Where what shows of the sheet ends, in the page's px */
  visibleBottom: () => number;
  /** The elements the sheet measures, of its parts and around it */
  sized: (parts: SheetParts) => (Element | null)[];
  /** One of them changed size. */
  onResize: () => void;
}

export interface SheetPartsHandle {
  readonly parts: SheetParts;
  /** Finds the parts, and what the sheet measures, again, after a render. */
  watch(): void;
  /** Starts the content at its top, as the sheet opens. */
  toTop(): void;
  detach(): void;
}

/** Follows the parts of the sheet whose root is `root`, and drags it by them. */
export function attachSheetParts(root: HTMLElement, options: SheetPartsOptions): SheetPartsHandle {
  const parts: SheetParts = { surface: null, content: null };
  let tops: HTMLElement[] = [];
  let drags: DragHandle[] = [];
  const resizes = new ResizeObserver(() => options.onResize());
  let observed: Element[] = [];
  // Only what is new, and only what is gone: an element observed again is reported again, and
  // one observed during a report, as by the render that report led to, the browser keeps for
  // the next frame, which it reports as an error.
  const observe = () => {
    const next = options.sized(parts).filter((each): each is Element => !!each);
    for (const each of observed) if (!next.includes(each)) resizes.unobserve(each);
    for (const each of next) if (!observed.includes(each)) resizes.observe(each);
    observed = next;
  };

  const view = root.ownerDocument.defaultView!;
  const lower = () => options.detent() !== 'expanded';
  let scrolled = false;
  const reportScrolled = (next: boolean) => {
    if (next === scrolled) return;
    scrolled = next;
    options.onScrolledChange?.(next);
  };
  /** The content's scroll as of its last scroll, which tells a scroll down from one up */
  let lastTop = 0;
  const onScroll = (event: Event) => {
    const top = (event.target as HTMLElement).scrollTop;
    const down = top > lastTop;
    lastTop = top;
    reportScrolled(top > 0);
    if (down && lower()) options.onExpand('scroll');
  };
  const onWheel = (event: WheelEvent) => {
    if (event.defaultPrevented || hasModifier(event) || event.shiftKey || !lower()) return;
    if (event.deltaY <= 0 || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    options.onExpand('scroll');
  };
  const onFocusIn = (event: FocusEvent) => {
    const target = event.target;
    if (!lower() || !(target instanceof view.Element) || !target.matches(':focus-visible')) return;
    if (target.getBoundingClientRect().bottom <= options.visibleBottom() + 0.5) return;
    options.onExpand('focus');
  };
  root.addEventListener('focusin', onFocusIn);
  const onContentStart = () => {
    if (scrolled && !lower()) return;
    options.onStart();
  };
  const release = () => {
    for (const drag of drags) drag.detach();
    drags = [];
    parts.content?.removeEventListener('scroll', onScroll);
    parts.content?.removeEventListener('wheel', onWheel);
  };

  return {
    parts,
    watch() {
      const surface = root.querySelector<HTMLElement>(SURFACE);
      const nextTops = [
        ...root.querySelectorAll<HTMLElement>(`${partSelector('header')}, ${partSelector('bar')}`),
      ];
      const content = root.querySelector<HTMLElement>(partSelector('content'));
      const same =
        surface === parts.surface &&
        content === parts.content &&
        nextTops.length === tops.length &&
        nextTops.every((each, index) => each === tops[index]);
      if (!same) {
        release();
        parts.surface = surface;
        parts.content = content;
        tops = nextTops;
        const { onMove, onEnd, onCancel } = options;
        drags = tops.map((top) =>
          attachDrag(top, {
            pointerTypes: ['mouse', 'touch', 'pen'],
            onStart: options.onStart,
            onMove,
            onEnd,
            onCancel,
          }),
        );
        if (content) {
          drags.push(
            attachDrag(content, {
              pointerTypes: ['touch', 'pen'],
              onStart: onContentStart,
              onMove,
              onEnd,
              onCancel,
            }),
          );
          content.addEventListener('scroll', onScroll, { passive: true });
          content.addEventListener('wheel', onWheel, { passive: false });
        }
        lastTop = content?.scrollTop ?? 0;
        reportScrolled(lastTop > 0);
      }
      // What the sheet measures around it may have changed without its parts.
      observe();
    },
    toTop() {
      if (parts.content) parts.content.scrollTop = 0;
      lastTop = 0;
      reportScrolled(false);
    },
    detach() {
      release();
      root.removeEventListener('focusin', onFocusIn);
      resizes.disconnect();
      observed = [];
    },
  };
}
