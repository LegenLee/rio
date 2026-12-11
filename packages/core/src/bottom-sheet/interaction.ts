// The bottom sheet's behavior in the DOM: a modal sheet's here, a standard one's in `standard.ts`,
// and the parts both drag by in `parts.ts`.
//
// A modal sheet is a `<dialog>` shown with `showModal()` (`primitives/modal`): it sits in the top
// layer above a scrim, the rest of the page is inert and doesn't scroll, and Tab goes round its
// elements. Escape, or a click on the scrim, asks to close.
//
// - Opening starts the content at its top, and measures the sheet (`onLayoutChange`): how far a
//   partly expanded sheet sits below its full height, where it is taller than half the window. It
//   measures again as the sheet or the window changes size. It opens at the height the app asks for
//   (`asked`), or, where the height is the sheet's own (`ownDetent`), at its lower one, partly
//   expanded, where it has that height, and expanded otherwise (`onDetentChange`). As it opens,
//   and as the app asks for another height, where it can't take that one, it reports the one it is
//   at (`createBottomSheet`'s `detent`, `createDetentReport`).
// - The top of the sheet, and the headline's row, drag it, with any pointer, and so does the
//   content by touch: while the sheet is partly expanded, any way up or down; while it is
//   expanded, down from the content's top, which `onScrolledChange` reports, for the content's
//   part to leave that way to the drag. Caught on its way, it is dragged from where it is. It
//   follows the pointer, no higher than expanded, through `--rio-bottom-sheet-drag`, written on
//   the root's style each move. Let go, it goes to a height as `settleHeight` picks it, or down
//   past the last one to ask to close. A closing the app turns down takes it back to its height.
// - Partly expanded, a scroll of the content down, and the keyboard's focus below the window's
//   edge, raise it to expanded (`parts.ts`), but not while it closes.
// - As `modal` changes, the sheet is a new element, a standard sheet's or a modal one's, which
//   takes over from the one before (`from`): the element to give the focus back to as it closes,
//   and the focus, which the element before lost as it went, for the new one's first element. A
//   modal sheet that took over the focus gives it back to that element as it closes, where its
//   `<dialog>` would give it to nowhere.

import type { DragInfo } from '../primitives/drag/drag';
import { attachFocusReturn, type FocusReturnHandle } from '../primitives/focus-return/focus-return';
import { zoomOf } from '../primitives/zoom/zoom';
import { attachModal } from '../primitives/modal/modal';
import type { BottomSheetDetent, BottomSheetLayout } from './bottom-sheet';
import { attachSheetParts, DRAG, createDetentReport } from './parts';
import { settleHeight } from './settle';
import { attachStandardSheet } from './standard';

export interface BottomSheetDomOptions {
  /**
   * Escape, a click on the scrim, or a drag down past the last height asks to close a modal one.
   */
  onOpenChange: (open: boolean) => void;
  /**
   * The height the sheet moves to, as it opens with a height of its own (`ownDetent`), as a drag
   * ends, or as a scroll or the focus raises it, and the one it is at where it can't take the one
   * the app asks for (`asked`), as it opens and as the app asks for another
   */
  onDetentChange: (detent: BottomSheetDetent) => void;
  /**
   * What it measured, as it opens and as the sheet, what holds it, or the window changes size;
   * none once detached
   */
  onLayoutChange: (layout: BottomSheetLayout | undefined) => void;
  /** Whether the content is scrolled from its top, as it changes, for `createBottomSheet` */
  onScrolledChange?: (scrolled: boolean) => void;
  /**
   * The closing motion ended, and the sheet hasn't opened again since. The adapter renders a modal
   * sheet's parts from opening until then.
   */
  onClosed?: () => void;
  /** The height it is at now (`createBottomSheet`'s `detent`) */
  detent: () => BottomSheetDetent;
  /** The height the app asks for (`BottomSheetProps.detent`), which it is at where it can */
  asked: () => BottomSheetDetent | undefined;
  /**
   * Whether the height is the sheet's own, as the app gives none: it opens at its lower height each
   * time, where it has one, and expanded otherwise. Without it, it opens at the one asked for.
   */
  ownDetent?: () => boolean;
  /** Whether it shows the drag handle, without which it has only the expanded height */
  dragHandle: () => boolean;
  /** How much of a standard sheet its preview shows, in px (`previewHeight`). Defaults to 56. */
  previewHeight?: () => number | undefined;
  /** The handle of the sheet's element before, as `modal` changes: this one takes over from it. */
  from?: BottomSheetDomHandle;
}

export interface BottomSheetDomHandle {
  /** Brings the sheet in line with `open`. Call it once attached, and whenever `open` changes. */
  sync(open: boolean): void;
  /** Call it after each render: the content may have changed. */
  update(): void;
  detach(): void;
}

/**
 * `root` is the sheet's root, as `createBottomSheet` renders it: a `<dialog>` for a modal sheet,
 * which it shows with `showModal()`, and else a standard sheet's place, which the app lays out.
 * It drags the sheet by the children of its surface with the classes `rio-bottom-sheet__header`,
 * `rio-bottom-sheet__bar`, and `rio-bottom-sheet__content`, as the parts write them, and writes
 * `--rio-bottom-sheet-drag` on the element that moves, the `<dialog>` or the surface, while a
 * drag moves it. Call `sync(open)` once attached and as `open` changes, and `update()` after each
 * render. As `modal` changes, the root is a new element: attach to it, with the handle before as
 * `from`.
 */
export function attachBottomSheet(
  root: HTMLElement,
  options: BottomSheetDomOptions,
): BottomSheetDomHandle {
  const view = root.ownerDocument.defaultView!;
  const focus = attachFocusReturn(root, { from: options.from });
  const handle =
    root instanceof view.HTMLDialogElement
      ? attachModalSheet(root, options, focus)
      : attachStandardSheet(root, options, focus);
  focus.keep(handle);
  return handle;
}

function attachModalSheet(
  root: HTMLDialogElement,
  options: BottomSheetDomOptions,
  focus: FocusReturnHandle,
): BottomSheetDomHandle {
  const view = root.ownerDocument.defaultView!;
  const modal = attachModal(root, {
    onClose: () => options.onOpenChange(false),
    onClosed: () => options.onClosed?.(),
  });

  // Measuring

  const report = createDetentReport(options);
  let layout: BottomSheetLayout | undefined;
  const reportLayout = (next: BottomSheetLayout | undefined) => {
    if (next?.offset === layout?.offset && !!next === !!layout) return;
    layout = next;
    options.onLayoutChange(next);
  };
  // The box and the window's height are the page's px; the offsets are the sheet's own.
  const measure = () => {
    if (!root.open) return;
    const height = root.getBoundingClientRect().height;
    const half = view.innerHeight / 2;
    const partial = options.dragHandle() && height > half + 0.5;
    reportLayout({ offset: partial ? (height - half) / zoomOf(root) : undefined });
    report.measured();
  };

  // Dragging

  /** Where the height the drag started from sits below the expanded one, in px */
  let base = 0;
  /** Where the sheet was as the drag started, below the expanded height, in px */
  let from = 0;
  /** Whether this drag moves the sheet */
  let dragging = false;
  const clearDrag = () => root.style.removeProperty(DRAG);
  const offsetOf = (detent: BottomSheetDetent) =>
    detent === 'partial' ? (layout?.offset ?? 0) : 0;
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
    const heights = [0, layout?.offset, hidden].filter(
      (each): each is number => each !== undefined,
    );
    const target = settleHeight({ heights, base, at, velocity: velocityY });
    if (target === hidden) {
      // Closing goes on from where it is, which `sync` lets go of; turned down, it goes back.
      options.onOpenChange(false);
      view.requestAnimationFrame(() => {
        if (root.open) clearDrag();
      });
      return;
    }
    report.change(target === 0 ? 'expanded' : 'partial');
    clearDrag();
  };
  const cancel = () => {
    if (!dragging) return;
    dragging = false;
    clearDrag();
  };

  /** Follows the parts, which render while the sheet shows */
  const sheet = attachSheetParts(root, {
    onStart: start,
    onMove: move,
    onEnd: end,
    onCancel: cancel,
    detent: options.detent,
    onScrolledChange: options.onScrolledChange,
    onExpand() {
      if (root.open) report.change('expanded');
    },
    // Partly expanded, the sheet goes on below the window's edge.
    visibleBottom: () => view.innerHeight,
    // What it measures is the root's height: the content grows it, or the room holds it.
    sized: () => [root],
    onResize: measure,
  });

  return {
    sync(open) {
      if (open && !root.open) {
        clearDrag();
        // Before the focus coming in as it shows raises it
        report.open();
        // The focus the element before lost comes in as it shows.
        if (focus.handOver()) focus.take(() => modal.show());
        else modal.show();
        sheet.watch();
        sheet.toTop();
        measure();
        if (options.ownDetent?.()) {
          report.change(layout?.offset !== undefined ? 'partial' : 'expanded');
        }
        view.addEventListener('resize', measure);
      } else if (!open) {
        view.removeEventListener('resize', measure);
        modal.hide();
        clearDrag();
        focus.giveBack();
      }
    },
    update() {
      if (!root.open) return;
      sheet.watch();
      measure();
    },
    detach() {
      view.removeEventListener('resize', measure);
      sheet.detach();
      focus.detach();
      modal.detach();
      clearDrag();
      reportLayout(undefined);
    },
  };
}
