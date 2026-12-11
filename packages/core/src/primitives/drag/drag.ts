// Tracks a drag on an element, for gestures such as sliding a switch's handle. It starts only after
// the pointer moves past a small threshold, so a tap stays a tap; held to one axis, only once it
// moves further along that axis than across it, so a press that sets off the other way, as to
// scroll, is never a drag. The click that follows the end of a drag is swallowed, so dragging
// doesn't also count as a click; a new press's click, however soon, is its own. A mouse drags with
// its main button only: its drag lets go of the text its press began to select in the element,
// and while the element tracks its press, an image or a link in it doesn't start the browser's own
// drag.
//
// Drags inside one another settle which takes a press (`claim.ts`): one inside the element, as a
// switch's handle in an item that swipes, comes first. Past its threshold, a drag waits while one
// inside it, under the pointer, may still start, and gives the press up as another takes it, or
// as a behavior inside has taken it already, as a slider pressed with a mouse.
//
// The threshold is the pointer's own distance, in the page's px. What the drag reports is in the
// element's px, so a CSS zoom on it or around it doesn't scale the gesture (`primitives/zoom`).

import { trackPress, type PressClaim } from './claim';
import { swallowNextClick } from './swallow-click';
import { zoomOf } from '../zoom/zoom';
import { DISABLED_SELECTOR } from '../../utils/disabled';

export interface DragInfo {
  /**
   * Distance from where the press started, in the element's own px: the pointer's distance,
   * divided by the CSS zoom on the element and around it.
   */
  dx: number;
  dy: number;
  /** Over the last moments of the drag, in the element's own px per second. */
  velocityX: number;
  velocityY: number;
}

export interface DragOptions {
  /** Pointer types that can drag. Defaults to touch and pen, as M3 specifies for the switch. */
  pointerTypes?: readonly string[];
  /** Distance a pointer must move before a drag starts, in the page's px. Defaults to 8px. */
  threshold?: number;
  /**
   * Holds the drag to one axis: it starts once the pointer has moved the threshold along it, and
   * further than across it. A press that moves the threshold across it first isn't a drag.
   */
  axis?: 'x' | 'y';
  /** Whether the element takes no drags now, besides being disabled itself */
  disabled?: () => boolean;
  /** Whether it leaves a press of a pointer type it takes alone, as one in a text field */
  skips?: (event: PointerEvent) => boolean;
  /**
   * The drag starts, before the element has `data-dragging`: where things show is still where a
   * transition took them, which a stylesheet that stops it while dragging would end.
   */
  onStart?: () => void;
  onMove: (info: DragInfo) => void;
  onEnd: (info: DragInfo) => void;
  /**
   * A drag ended without its up: the browser took the pointer, as to scroll the page; or a new
   * press began, or a mouse came back without its button, either reported where the drag last
   * was, with no velocity. Defaults to `onEnd`.
   */
  onCancel?: (info: DragInfo) => void;
}

export interface DragHandle {
  detach(): void;
}

/** Velocity is measured over this window, so a pause before release reads as slow. */
const VELOCITY_WINDOW_MS = 100;

/** Tracks a drag on `element`, which has `data-dragging` while dragging. */
export function attachDrag(element: HTMLElement, options: DragOptions): DragHandle {
  const pointerTypes = options.pointerTypes ?? ['touch', 'pen'];
  const threshold = options.threshold ?? 8;
  let pointerId: number | undefined;
  let pointerType = '';
  let start = { x: 0, y: 0 };
  /** The element's zoom as the press started: the page's px to its own */
  let zoom = 1;
  let samples: { t: number; x: number; y: number }[] = [];
  let dragging = false;
  /** The press tracked, among the other behaviors that track it */
  let claim: PressClaim | undefined;
  /** Takes off the swallowing of the click that follows the last drag */
  let stopSwallowing: (() => void) | undefined;

  const info = (event: PointerEvent): DragInfo => {
    const first = samples[0];
    const last = samples.at(-1);
    const seconds = first && last ? (last.t - first.t) / 1000 : 0;
    return {
      dx: (event.clientX - start.x) / zoom,
      dy: (event.clientY - start.y) / zoom,
      velocityX: seconds > 0 ? (last!.x - first!.x) / seconds / zoom : 0,
      velocityY: seconds > 0 ? (last!.y - first!.y) / seconds / zoom : 0,
    };
  };

  const record = (event: PointerEvent) => {
    samples.push({ t: event.timeStamp, x: event.clientX, y: event.clientY });
    samples = samples.filter((s) => event.timeStamp - s.t <= VELOCITY_WINDOW_MS);
  };

  const reset = () => {
    pointerId = undefined;
    samples = [];
    dragging = false;
    delete element.dataset.dragging;
    claim?.leave();
    claim = undefined;
  };

  /**
   * The press is over without its up: reported as a cancel if it was dragging, where the drag last
   * was and standing still, since the event that tells is another press's, or a pointer back
   * without its button, and no fling.
   */
  const abandon = () => {
    if (dragging) {
      const last = samples.at(-1) ?? start;
      (options.onCancel ?? options.onEnd)({
        dx: (last.x - start.x) / zoom,
        dy: (last.y - start.y) / zoom,
        velocityX: 0,
        velocityY: 0,
      });
    }
    reset();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (
      !event.isPrimary ||
      !pointerTypes.includes(event.pointerType) ||
      element.matches(DISABLED_SELECTOR) ||
      options.disabled?.() ||
      options.skips?.(event)
    )
      return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    // A press whose up never reached the element is over.
    if (pointerId !== undefined) abandon();
    // Another behavior takes this press: it is over too.
    claim = trackPress(event, element, abandon);
    if (!claim) return;
    pointerId = event.pointerId;
    pointerType = event.pointerType;
    start = { x: event.clientX, y: event.clientY };
    zoom = zoomOf(element);
    samples = [];
    record(event);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    // A mouse let go before the drag captured it, outside the element, which its up never reached:
    // moving back over it without a button is no drag.
    if (event.pointerType === 'mouse' && event.buttons === 0) {
      abandon();
      return;
    }
    record(event);
    if (!dragging) {
      // In the page's px, as the threshold is
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (options.axis) {
        const along = Math.abs(options.axis === 'x' ? dx : dy);
        const across = Math.abs(options.axis === 'x' ? dy : dx);
        if (along < threshold || along <= across) {
          // It set off across the axis: not a drag, whatever it does next.
          if (across >= threshold) reset();
          return;
        }
      } else if (Math.hypot(dx, dy) < threshold) return;
      // A drag inside this one may still start: it comes first.
      if (claim?.waits(event)) return;
      claim?.take();
      dragging = true;
      try {
        // Keeps the pointer's events coming here even if it leaves the element.
        element.setPointerCapture(event.pointerId);
      } catch {
        // Not an active pointer any more (or a synthetic event). The drag works without capture.
      }
      if (pointerType === 'mouse') {
        // Text the press began to select is let go, as the drag takes its place.
        const selection = element.ownerDocument.getSelection();
        if (selection && !selection.isCollapsed && element.contains(selection.anchorNode)) {
          selection.removeAllRanges();
        }
      }
      options.onStart?.();
      element.dataset.dragging = '';
    }
    options.onMove(info(event));
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    if (dragging) {
      record(event);
      options.onEnd(info(event));
      stopSwallowing?.();
      stopSwallowing = swallowNextClick(element);
    }
    reset();
  };

  const onPointerCancel = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    if (dragging) (options.onCancel ?? options.onEnd)(info(event));
    reset();
  };

  // The browser's own drag would take the pointer, and end this one.
  const onDragStart = (event: DragEvent) => {
    if (pointerId !== undefined && pointerType === 'mouse') event.preventDefault();
  };

  element.addEventListener('pointerdown', onPointerDown);
  element.addEventListener('pointermove', onPointerMove);
  element.addEventListener('pointerup', onPointerUp);
  element.addEventListener('pointercancel', onPointerCancel);
  element.addEventListener('dragstart', onDragStart);

  return {
    detach() {
      reset();
      stopSwallowing?.();
      element.removeEventListener('pointerdown', onPointerDown);
      element.removeEventListener('pointermove', onPointerMove);
      element.removeEventListener('pointerup', onPointerUp);
      element.removeEventListener('pointercancel', onPointerCancel);
      element.removeEventListener('dragstart', onDragStart);
    },
  };
}
