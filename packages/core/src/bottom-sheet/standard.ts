// A standard bottom sheet's behavior in the DOM. The root is the sheet's place at the bottom of
// what holds it, as the app lays it out; the surface rises from the root's bottom over what is
// above, and the stylesheet hides what of it is below.
//
// - Opening starts the content at its top, and measures the sheet (`onLayoutChange`): its room,
//   from the root's bottom up to the top of the root's parent, or, where the root is fixed, of the
//   window or the ancestor that holds it; how far its preview sits below its expanded height, where
//   it shows more than the preview; and whether, expanded, it fills its room. It measures again as
//   the sheet, its parent, or the window changes size. It opens at the height the app asks for
//   (`asked`), or, where the height is the sheet's own (`ownDetent`), at its preview, where it has
//   one, and expanded otherwise (`onDetentChange`). As it opens, and as the app asks for another
//   height, where it can't take that one, it reports the one it is at (`createBottomSheet`'s
//   `detent`, `createDetentReport`).
// - The top of the sheet, and the headline's row, drag it, with any pointer, and so does the
//   content by touch: at its preview, any way up or down; expanded, down from the content's top,
//   which `onScrolledChange` reports. Caught on its way, it is dragged from where it is. It follows
//   the pointer between its two heights, no further, through `--rio-bottom-sheet-drag`, written on
//   the surface's style each move. Let go, it goes to a height as `settleHeight` picks it: dragged
//   down, it never closes.
// - The focus from the keyboard on what the preview doesn't show, and a scroll of the content down,
//   raise the sheet to expanded (`parts.ts`). The focus moving on to an element outside takes it
//   back to its preview, if the focus raised it and nothing has moved it since.
// - At its full height, the drag handle gives way to the collapse button: the focus on one moves
//   to the other as they swap.
// - The page stays in reach: it takes no keys, and doesn't move the focus as it opens. Closing with
//   the focus in it gives the focus back to the element outside that had it last
//   (`primitives/focus-return`), and `onClosed` tells when the closing motion has ended. Turned
//   standard while open, it opens with the focus the modal sheet lost, on its first element.

import type { DragInfo } from '../primitives/drag/drag';
import type { FocusReturnHandle } from '../primitives/focus-return/focus-return';
import { focusIsNowhere, tabbablesIn } from '../primitives/focus/focus';
import { createMotionEnd } from '../primitives/motion-end/motion-end';
import { zoomOf } from '../primitives/zoom/zoom';
import { BOTTOM_SHEET_CLASS, bottomSheetDefaults, type BottomSheetLayout } from './bottom-sheet';
import type { BottomSheetDomHandle, BottomSheetDomOptions } from './interaction';
import { attachSheetParts, DRAG, partSelector, createDetentReport } from './parts';
import { settleHeight } from './settle';

const HANDLE = `${partSelector('header')} > .${BOTTOM_SHEET_CLASS.handle}`;
const COLLAPSE = `${partSelector('bar')} > .${BOTTOM_SHEET_CLASS.collapse}`;

/** A standard sheet's `attachBottomSheet`, on its root */
export function attachStandardSheet(
  root: HTMLElement,
  options: BottomSheetDomOptions,
  focus: FocusReturnHandle,
): BottomSheetDomHandle {
  const document = root.ownerDocument;
  const view = document.defaultView!;
  const previewHeight = () => options.previewHeight?.() ?? bottomSheetDefaults.previewHeight;
  /** The end of its closing motion: its transitions and what it holds */
  const closing = createMotionEnd(root, { subtree: true });
  /** Whether it is open, as `sync` last had it */
  let opened = false;

  // Measuring

  const report = createDetentReport(options);
  let layout: BottomSheetLayout | undefined;
  const reportLayout = (next: BottomSheetLayout | undefined) => {
    const same =
      next?.offset === layout?.offset &&
      next?.room === layout?.room &&
      next?.full === layout?.full &&
      !!next === !!layout;
    if (same) return;
    layout = next;
    options.onLayoutChange(next);
  };
  /**
   * The top of what the root rises to, in the page's px: its parent's, or, where it is fixed, its
   * containing block's, the window's unless an ancestor holds fixed elements, as one with a
   * `transform` does. That one's is found back from the root's used `top`.
   */
  const roomTop = (box: DOMRect, zoom: number) => {
    const style = view.getComputedStyle(root);
    if (style.position !== 'fixed') return root.parentElement?.getBoundingClientRect().top ?? 0;
    const inset = parseFloat(style.top) + parseFloat(style.marginTop);
    return Number.isNaN(inset) ? 0 : box.top - inset * zoom;
  };
  // The boxes are the page's px; what it reports is the sheet's own.
  const measure = () => {
    const surface = sheet.parts.surface;
    if (!opened || !surface) return;
    const zoom = zoomOf(root);
    const box = root.getBoundingClientRect();
    const room = Math.max(0, box.bottom - roomTop(box, zoom)) / zoom;
    // Its own height, with what of the content the room it is held to hides: held to the room it
    // had, as the room grows, it would fall short of its full height for a frame. No higher than
    // its room, which the stylesheet holds it to once it has it.
    const shown = surface.getBoundingClientRect().height / zoom;
    const held = shown >= parseFloat(view.getComputedStyle(surface).maxBlockSize) - 0.5;
    const content = sheet.parts.content;
    const hidden = held && content ? content.scrollHeight - content.clientHeight : 0;
    const height = Math.min(shown + hidden, room);
    const preview = previewHeight();
    const lower = options.dragHandle() && height > preview + 0.5;
    reportLayout({
      offset: lower ? height - preview : undefined,
      room,
      full: height >= room - 0.5,
    });
    report.measured();
  };

  // Focus

  /** Whether the focus raised the sheet from its preview, and nothing has moved it since */
  let raised = false;
  /** The control that had the focus last: the drag handle, the collapse button, or another */
  let control: 'handle' | 'collapse' | undefined;
  /** Whether it was at its full height as of the last render */
  let wasFull = false;
  /**
   * Whether the focus the element before lost comes in, to its first element, after the render
   * of what it measured as it opened, which enables the drag handle
   */
  let handover = false;
  const onFocusIn = (event: FocusEvent) => {
    const target = event.target;
    if (!(target instanceof view.HTMLElement)) return;
    const collapse = root.querySelector(COLLAPSE);
    if (target === root.querySelector(HANDLE)) control = 'handle';
    else control = collapse?.contains(target) ? 'collapse' : undefined;
  };
  // On an element outside, whenever it comes there: the focus that left for the browser's own UI
  // comes back later, and the focus lost as the window lost it, or as its element went, comes to
  // no element.
  const onDocumentFocusIn = (event: FocusEvent) => {
    if (!raised || !(event.target instanceof view.Node) || root.contains(event.target)) return;
    raised = false;
    if (options.detent() === 'expanded') report.change('preview');
  };
  root.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusin', onDocumentFocusIn);
  /**
   * As the full height comes or goes, the focus on the drag handle or the collapse button, which
   * gave way, goes to the other. After the render, which marks the full height (`data-full`).
   */
  const passFocus = () => {
    const full = root.hasAttribute('data-full');
    if (full === wasFull) return;
    wasFull = full;
    const handle = root.querySelector<HTMLElement>(HANDLE);
    const collapse = root.querySelector<HTMLElement>(COLLAPSE);
    const lost = focusIsNowhere(document) || (!!handle?.inert && document.activeElement === handle);
    if (!lost) return;
    if (full && control === 'handle' && collapse) tabbablesIn(collapse)[0]?.focus();
    else if (!full && control === 'collapse' && handle) handle.focus();
  };

  // Dragging

  /** Where the height the drag started from sits below the expanded one, in px */
  let base = 0;
  /** Where the sheet was as the drag started, below the expanded height, in px */
  let from = 0;
  /** The surface this drag moves, while it does */
  let dragged: HTMLElement | null = null;
  /** How far below expanded it may go: its preview, or nowhere without one */
  const lowest = () => layout?.offset ?? 0;
  const position = (dy: number) => Math.min(lowest(), Math.max(0, from + dy));
  const start = () => {
    dragged = opened ? sheet.parts.surface : null;
    if (!dragged) return;
    raised = false;
    base = options.detent() === 'preview' ? lowest() : 0;
    // On its way to a height, it is where it shows now.
    const below = dragged.getBoundingClientRect().bottom - root.getBoundingClientRect().bottom;
    from = Math.min(lowest(), Math.max(0, below / zoomOf(root)));
  };
  const move = ({ dy }: DragInfo) => {
    dragged?.style.setProperty(DRAG, `${position(dy) - base}px`);
  };
  const end = ({ dy, velocityY }: DragInfo) => {
    if (!dragged) return;
    const heights = layout?.offset === undefined ? [0] : [0, layout.offset];
    const target = settleHeight({ heights, base, at: position(dy), velocity: velocityY });
    report.change(target === 0 ? 'expanded' : 'preview');
    cancel();
  };
  /** Lets go of the surface, which moves on to its height from there */
  const cancel = () => {
    dragged?.style.removeProperty(DRAG);
    dragged = null;
  };

  /** Follows the parts: the headline's row comes and goes with the full height. */
  const sheet = attachSheetParts(root, {
    onStart: start,
    onMove: move,
    onEnd: end,
    onCancel: cancel,
    detent: options.detent,
    onScrolledChange: options.onScrolledChange,
    onExpand(by) {
      if (!opened) return;
      if (by === 'focus') raised = true;
      report.change('expanded');
    },
    // What of the surface is below the root doesn't show.
    visibleBottom: () => root.getBoundingClientRect().bottom,
    sized: ({ surface, content }) => [root, surface, content, root.parentElement],
    onResize: measure,
  });
  sheet.watch();

  return {
    sync(open) {
      if (open === opened) return;
      opened = open;
      if (open) {
        closing.cancel();
        report.open();
        sheet.watch();
        sheet.toTop();
        measure();
        if (options.ownDetent?.()) {
          report.change(layout?.offset !== undefined ? 'preview' : 'expanded');
        }
        view.addEventListener('resize', measure);
        if (focus.handOver()) handover = true;
      } else {
        view.removeEventListener('resize', measure);
        raised = false;
        handover = false;
        cancel();
        closing.wait(() => options.onClosed?.());
        focus.giveBack();
      }
    },
    update() {
      sheet.watch();
      measure();
      if (options.detent() !== 'expanded') raised = false;
      passFocus();
      if (handover) {
        handover = false;
        if (focus.lost()) focus.take();
      }
    },
    detach() {
      view.removeEventListener('resize', measure);
      root.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusin', onDocumentFocusIn);
      sheet.detach();
      focus.detach();
      // Gone before its closing motion ended: the closing is over.
      if (closing.waiting()) {
        closing.cancel();
        options.onClosed?.();
      }
      cancel();
      reportLayout(undefined);
    },
  };
}
