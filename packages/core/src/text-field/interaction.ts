// The text field's behavior in the DOM.
//
// - The whole container reads as the field, so a press on it outside the input, such as on the
//   padding, the label, or a decorative icon, focuses the input, with the caret at the end. Presses
//   on something that takes the focus itself, such as an icon button, are left to it.
// - A text area can be made taller by dragging the container's corner: a press there is left to
//   the browser.
// - A growing field (`growth`) fits its text area to its text, from its fewest lines to its most,
//   past which it scrolls: as the text is typed, after each render (`update`), as the field's
//   width changes, and as fonts load. `onFitChange` reports the height and whether it scrolls, for
//   the text area's part to render. The text area is measured at no height while the container
//   keeps its own, so the page under it doesn't get shorter and scroll, and is given back to its
//   part right after. A change of width or font is measured in the next frame: inside a
//   `ResizeObserver` callback, the height it changes would ask for another round in the same
//   frame.

import { FOCUSABLE_SELECTOR } from '../utils/focus';
import type { TextFieldFit, TextFieldGrowth } from './text-field';

export interface TextFieldDomOptions {
  /** For a growing field, the lines it takes, from `createTextField`'s `growth` */
  growth?: () => TextFieldGrowth | undefined;
  /**
   * A growing field's text area, fitted to its text, as it changes; none once it stops growing.
   * The adapter keeps it for `createTextField`'s `fit`.
   */
  onFitChange?: (fit: TextFieldFit | undefined) => void;
}

export interface TextFieldDomHandle {
  /** Fits a growing field to its text again. Call it after each render: the text may differ. */
  update(): void;
  detach(): void;
}

/** The corner a resizable container is dragged from, in px each way */
const RESIZE_CORNER = 16;

export function attachTextField(
  container: HTMLElement,
  input: () => HTMLInputElement | HTMLTextAreaElement | null,
  options: TextFieldDomOptions = {},
): TextFieldDomHandle {
  const view = container.ownerDocument.defaultView!;
  const onPointerDown = (event: PointerEvent) => {
    const control = input();
    if (!control || control.disabled || event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest(FOCUSABLE_SELECTOR) || target.closest('label')) return;
    // A press on a text area's resize corner drags it.
    const style = getComputedStyle(container);
    if (target === container && style.resize !== 'none') {
      const box = container.getBoundingClientRect();
      const fromEnd =
        style.direction === 'rtl' ? event.clientX - box.left : box.right - event.clientX;
      if (fromEnd <= RESIZE_CORNER && box.bottom - event.clientY <= RESIZE_CORNER) return;
    }
    // Keeps the focus from leaving the input it is in, or landing nowhere.
    event.preventDefault();
    if (control.ownerDocument.activeElement === control) return;
    control.focus();
    const end = control.value.length;
    try {
      control.setSelectionRange(end, end);
    } catch {
      // Some input types, such as email and number, have no selection.
    }
  };

  container.addEventListener('pointerdown', onPointerDown);

  /**
   * A line's height in the text area: its `line-height`, or, for `normal`, the font's own, which
   * `1lh` resolves to, as in the container's least height
   */
  const lineOf = (control: HTMLTextAreaElement) => {
    const px = parseFloat(getComputedStyle(control).lineHeight);
    if (!Number.isNaN(px)) return px;
    control.style.blockSize = '1lh';
    return control.getBoundingClientRect().height;
  };

  /** What it reported last */
  let reported: TextFieldFit | undefined;
  const report = (next: TextFieldFit | undefined) => {
    if (next?.height === reported?.height && next?.scrolls === reported?.scrolls) return;
    reported = next;
    options.onFitChange?.(next);
  };
  const fit = () => {
    const control = input();
    const growth = options.growth?.();
    if (!growth || !(control instanceof view.HTMLTextAreaElement)) {
      report(undefined);
      watch(false);
      return;
    }
    watch(true);
    const kept = {
      container: container.style.minBlockSize,
      blockSize: control.style.blockSize,
      overflowY: control.style.overflowY,
    };
    container.style.minBlockSize = `${container.offsetHeight}px`;
    try {
      // Without a scrollbar, which would narrow the text while it is measured
      control.style.overflowY = 'hidden';
      const line = lineOf(control);
      const fewest = growth.rows * line;
      const most = growth.maxRows === undefined ? Infinity : growth.maxRows * line;
      control.style.blockSize = '0px';
      const text = control.scrollHeight;
      report({ height: Math.min(Math.max(text, fewest), most), scrolls: text > most + 0.5 });
    } finally {
      control.style.blockSize = kept.blockSize;
      control.style.overflowY = kept.overflowY;
      container.style.minBlockSize = kept.container;
    }
  };

  let frame: number | undefined;
  const fitSoon = () => {
    if (frame === undefined) frame = view.requestAnimationFrame(() => ((frame = undefined), fit()));
  };
  // Only a change of width wraps the text differently; the height is the fit's own.
  let width = -1;
  const resizes = new ResizeObserver(() => {
    if (container.clientWidth === width) return;
    width = container.clientWidth;
    fitSoon();
  });
  let watching = false;
  /** Follows the input, the width, and the fonts while the field grows, and nothing otherwise */
  const watch = (on: boolean) => {
    if (on === watching) return;
    watching = on;
    if (on) {
      width = container.clientWidth;
      container.addEventListener('input', fit);
      resizes.observe(container);
      container.ownerDocument.fonts?.addEventListener('loadingdone', fitSoon);
    } else {
      container.removeEventListener('input', fit);
      resizes.disconnect();
      container.ownerDocument.fonts?.removeEventListener('loadingdone', fitSoon);
    }
  };
  fit();

  return {
    update: fit,
    detach() {
      container.removeEventListener('pointerdown', onPointerDown);
      if (frame !== undefined) view.cancelAnimationFrame(frame);
      watch(false);
      report(undefined);
    },
  };
}
