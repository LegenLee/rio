// What the bottom sheet's two DOM behaviors share, a modal sheet's (`interaction.ts`) and a
// standard one's (`standard.ts`): the parts it drags by, followed as they render, whether its
// content is scrolled from its top, and the sizes it measures.
//
// - The top of the sheet and the headline's row, or the app's own row, drag it with any pointer.
//   The content drags it by touch or pen, unless the sheet is expanded with the content scrolled
//   from its top: that touch is the browser's, for scrolling.
// - Each behavior moves the sheet as the drag reports, and measures it as the elements it names
//   change size.

import { attachDrag, type DragHandle, type DragInfo } from '../primitives/drag/drag';
import { BOTTOM_SHEET_CLASS, type BottomSheetDetent } from './bottom-sheet';

/** The custom property a drag moves the sheet by, written on the element that moves */
export const DRAG = '--rio-bottom-sheet-drag';

/** A part of the sheet's own, inside its surface, by its class */
export const partSelector = (name: Exclude<keyof typeof BOTTOM_SHEET_CLASS, 'surface'>) =>
  `:scope > .${BOTTOM_SHEET_CLASS.surface} > .${BOTTOM_SHEET_CLASS[name]}`;

const SURFACE = `:scope > .${BOTTOM_SHEET_CLASS.surface}`;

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

  let scrolled = false;
  const reportScrolled = (next: boolean) => {
    if (next === scrolled) return;
    scrolled = next;
    options.onScrolledChange?.(next);
  };
  const onScroll = (event: Event) => reportScrolled((event.target as HTMLElement).scrollTop > 0);
  const onContentStart = () => {
    if (scrolled && options.detent() === 'expanded') return;
    options.onStart();
  };
  const release = () => {
    for (const drag of drags) drag.detach();
    drags = [];
    parts.content?.removeEventListener('scroll', onScroll);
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
        }
        reportScrolled((content?.scrollTop ?? 0) > 0);
      }
      // What the sheet measures around it may have changed without its parts.
      observe();
    },
    toTop() {
      if (parts.content) parts.content.scrollTop = 0;
      reportScrolled(false);
    },
    detach() {
      release();
      resizes.disconnect();
      observed = [];
    },
  };
}
