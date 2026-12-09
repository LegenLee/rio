// The modal bottom sheet's behavior in the DOM. The sheet is a `<dialog>` shown with `showModal()`
// (`primitives/modal`): it sits in the top layer above a scrim, the rest of the page is inert and
// doesn't scroll, and Tab goes round its elements. Escape, or a click on the scrim, asks to close.
//
// - Opening starts the content at its top, and measures the sheet (`onLayoutChange`): how far a
//   partly expanded sheet sits below its full height, where it is taller than half the window. It
//   opens at that height if it has it (`onDetentChange`), and expanded otherwise. It measures again
//   as the sheet or the window changes size.
// - The top of the sheet drags it, with any pointer, and so does the content by touch: while the
//   sheet is partly expanded, any way up or down; while it is expanded, down from the content's
//   top, which `onScrolledChange` reports, for the content's part to leave that way to the drag.
//   Caught on its way, it is dragged from where it is. It follows the pointer, no higher than
//   expanded, through `--rio-bottom-sheet-drag`, written on the root's style each move. Let go,
//   it goes to the next height the way it was flung, or down past the last one to ask to close;
//   let go slowly, it goes to the height nearest where it is, past 56px from where it started,
//   and back otherwise. A closing the app turns down takes it back to its height.

import { attachDrag, type DragHandle, type DragInfo } from '../primitives/drag/drag';
import { zoomOf } from '../primitives/zoom/zoom';
import { attachModal } from '../primitives/modal/modal';
import { BOTTOM_SHEET_CLASS, type BottomSheetDetent, type BottomSheetLayout } from './bottom-sheet';

export interface BottomSheetDomOptions {
  /** Escape, a click on the scrim, or a drag down past the last height asks to close. */
  onOpenChange: (open: boolean) => void;
  /**
   * The height the sheet moves to, as it opens or a drag ends, for `createBottomSheet`'s `detent`
   */
  onDetentChange: (detent: BottomSheetDetent) => void;
  /**
   * What it measured, as it opens and as the sheet or the window changes size; none once
   * detached
   */
  onLayoutChange: (layout: BottomSheetLayout | undefined) => void;
  /** Whether the content is scrolled from its top, as it changes, for `createBottomSheet` */
  onScrolledChange?: (scrolled: boolean) => void;
  /**
   * The closing motion ended, and the sheet hasn't opened again since. The adapter renders the
   * content from opening until then.
   */
  onClosed?: () => void;
  /** The height it is at now (`createBottomSheet`'s `detent`) */
  detent: () => BottomSheetDetent;
  /** Whether it shows the drag handle, without which it has only the expanded height */
  dragHandle: () => boolean;
}

export interface BottomSheetDomHandle {
  /** Brings the sheet in line with `open`. Call it once attached, and whenever `open` changes. */
  sync(open: boolean): void;
  /** Call it after each render: the content may have changed. */
  update(): void;
  detach(): void;
}

/** A fling faster than this, in px per second, goes on to the next height that way. */
const VELOCITY_THRESHOLD = 125;
/** A slow drag goes on to the next height once this far, in px, from where it started. */
const POSITIONAL_THRESHOLD = 56;

const HEADER = `:scope > .${BOTTOM_SHEET_CLASS.header}`;
const CONTENT = `:scope > .${BOTTOM_SHEET_CLASS.content}`;
const DRAG = '--rio-bottom-sheet-drag';

/**
 * `root` is the sheet's `<dialog>`, which it shows with `showModal()`. It drags the sheet by its
 * children with the classes `rio-bottom-sheet__header` and `rio-bottom-sheet__content`, as the
 * parts write them, and writes `--rio-bottom-sheet-drag` on the root's style while a drag moves
 * it. Call `sync(open)` once attached and as `open` changes, and `update()` after each render.
 */
export function attachBottomSheet(
  root: HTMLDialogElement,
  options: BottomSheetDomOptions,
): BottomSheetDomHandle {
  const view = root.ownerDocument.defaultView!;
  const modal = attachModal(root, {
    onClose: () => options.onOpenChange(false),
    onClosed: () => options.onClosed?.(),
  });

  // Measuring

  let layout: BottomSheetLayout | undefined;
  const reportLayout = (next: BottomSheetLayout | undefined) => {
    if (next?.partialOffset === layout?.partialOffset && !!next === !!layout) return;
    layout = next;
    options.onLayoutChange(next);
  };
  // The box and the window's height are the page's px; the offsets are the sheet's own.
  const measure = () => {
    if (!root.open) return;
    const height = root.getBoundingClientRect().height;
    const half = view.innerHeight / 2;
    const partial = options.dragHandle() && height > half + 0.5;
    reportLayout({ partialOffset: partial ? (height - half) / zoomOf(root) : undefined });
  };
  const resizes = new ResizeObserver(measure);

  // Scrolling

  let scrolled = false;
  const reportScrolled = (next: boolean) => {
    if (next === scrolled) return;
    scrolled = next;
    options.onScrolledChange?.(next);
  };
  const onScroll = (event: Event) => reportScrolled((event.target as HTMLElement).scrollTop > 0);

  // Dragging

  /** Where the height the drag started from sits below the expanded one, in px */
  let base = 0;
  /** Where the sheet was as the drag started, below the expanded height, in px */
  let from = 0;
  /** Whether this drag moves the sheet */
  let dragging = false;
  const clearDrag = () => root.style.removeProperty(DRAG);
  const offsetOf = (detent: BottomSheetDetent) =>
    detent === 'partial' ? (layout?.partialOffset ?? 0) : 0;
  const start = () => {
    // Not while it closes
    dragging = root.open;
    if (!dragging) return;
    base = offsetOf(options.detent());
    // On its way to a height, it is where it shows now.
    const box = root.getBoundingClientRect();
    from = Math.max(0, box.top - (view.innerHeight - box.height)) / zoomOf(root);
  };
  const move = ({ dy }: DragInfo) => {
    if (!dragging) return;
    root.style.setProperty(DRAG, `${Math.max(0, from + dy) - base}px`);
  };
  const end = ({ dy, velocityY }: DragInfo) => {
    if (!dragging) return;
    dragging = false;
    const at = Math.max(0, from + dy);
    const hidden = root.getBoundingClientRect().height / zoomOf(root);
    const heights = [0, layout?.partialOffset, hidden].filter(
      (each): each is number => each !== undefined,
    );
    let target: number;
    if (Math.abs(velocityY) > VELOCITY_THRESHOLD) {
      target =
        velocityY > 0
          ? (heights.find((each) => each > at + 0.5) ?? hidden)
          : (heights.filter((each) => each < at - 0.5).at(-1) ?? 0);
    } else if (Math.abs(at - base) <= POSITIONAL_THRESHOLD) {
      target = base;
    } else {
      // Of the heights past where it started, the way it went, the nearest
      const ahead = heights.filter((each) => (at > base ? each > base : each < base));
      target = ahead.reduce((best, each) =>
        Math.abs(each - at) < Math.abs(best - at) ? each : best,
      );
    }
    if (target === hidden) {
      // Closing goes on from where it is, which `sync` lets go of; turned down, it goes back.
      options.onOpenChange(false);
      view.requestAnimationFrame(() => {
        if (root.open) clearDrag();
      });
      return;
    }
    options.onDetentChange(target === 0 ? 'expanded' : 'partial');
    clearDrag();
  };
  const cancel = () => {
    if (!dragging) return;
    dragging = false;
    clearDrag();
  };
  const onStart = start;
  // The content's touch, once scrolled from its top while expanded, is the browser's.
  const onContentStart = () => {
    if (scrolled && options.detent() === 'expanded') return;
    start();
  };

  let header: HTMLElement | null = null;
  let content: HTMLElement | null = null;
  let drags: DragHandle[] = [];
  /** Follows the parts, which render while the sheet shows */
  const watchParts = () => {
    const nextHeader = root.querySelector<HTMLElement>(HEADER);
    const nextContent = root.querySelector<HTMLElement>(CONTENT);
    if (nextHeader === header && nextContent === content) return;
    for (const drag of drags) drag.detach();
    content?.removeEventListener('scroll', onScroll);
    resizes.disconnect();
    header = nextHeader;
    content = nextContent;
    const callbacks = { onMove: move, onEnd: end, onCancel: cancel };
    drags = [
      ...(header
        ? [attachDrag(header, { pointerTypes: ['mouse', 'touch', 'pen'], onStart, ...callbacks })]
        : []),
      ...(content
        ? [
            attachDrag(content, {
              pointerTypes: ['touch', 'pen'],
              onStart: onContentStart,
              ...callbacks,
            }),
          ]
        : []),
    ];
    content?.addEventListener('scroll', onScroll, { passive: true });
    reportScrolled((content?.scrollTop ?? 0) > 0);
    resizes.observe(root);
    if (content) resizes.observe(content);
  };

  return {
    sync(open) {
      if (open && !root.open) {
        clearDrag();
        modal.show();
        watchParts();
        if (content) content.scrollTop = 0;
        reportScrolled(false);
        measure();
        options.onDetentChange(layout?.partialOffset !== undefined ? 'partial' : 'expanded');
        view.addEventListener('resize', measure);
      } else if (!open) {
        view.removeEventListener('resize', measure);
        modal.hide();
        clearDrag();
      }
    },
    update() {
      if (!root.open) return;
      watchParts();
      measure();
    },
    detach() {
      view.removeEventListener('resize', measure);
      for (const drag of drags) drag.detach();
      drags = [];
      content?.removeEventListener('scroll', onScroll);
      resizes.disconnect();
      modal.detach();
      clearDrag();
      reportLayout(undefined);
    },
  };
}
