// Press ripple, attachable to any element, like Flutter's InkWell. It draws on the element's
// `::after` (see `@rio-m3e/styles/base/ripple.css`), so it composes with the state layer on `::before`.
//
// Behavior follows Material Web's ripple, Google's web implementation: a touch delay so scrolling
// doesn't ripple, a minimum visible time, and a centered ripple for keyboard activation. A press
// ends as the pointer goes to another element's capture, as when a swipe around the element takes
// it over.

import { prefersReducedMotion } from '../reduced-motion/reduced-motion';
import { zoomOf } from '../zoom/zoom';
import { DISABLED_SELECTOR } from '../../utils/disabled';

/** Touch presses wait this long, so a scroll that starts on the element doesn't ripple. */
const TOUCH_DELAY_MS = 150;
/** A press stays visible at least this long, even for a quick tap. */
const MINIMUM_PRESS_MS = 225;
const GROW_MS = 450;
/** M3's legacy "standard" easing, which Material Web's ripple uses. */
const GROW_EASING = 'cubic-bezier(0.2, 0, 0, 1)';
/** The ripple starts at this fraction of the element's larger side. */
const INITIAL_SCALE = 0.2;
const PADDING = 10;
const SOFT_EDGE_RATIO = 0.35;
const SOFT_EDGE_MINIMUM = 75;

export interface RippleHandle {
  /** Removes the listeners and the `data-ripple` marker. */
  detach(): void;
}

export interface RippleOptions {
  /**
   * The element that draws the ripple and sets its size, when it isn't the element that receives
   * presses. A switch, for example, takes presses on its whole track but ripples in the circle
   * around its handle. Defaults to the element itself.
   */
  surface?: HTMLElement;
}

const setPressed = (els: HTMLElement[], pressed: boolean) => {
  for (const el of els) {
    if (pressed) el.dataset.pressed = '';
    else delete el.dataset.pressed;
  }
};

/**
 * Adds a press ripple to an element. While pressed, the element (and its surface) has
 * `data-pressed`. Load `@rio-m3e/styles/base/ripple.css` for the visuals; it styles elements
 * marked `data-ripple`.
 */
export function attachRipple(element: HTMLElement, options: RippleOptions = {}): RippleHandle {
  const surface = options.surface ?? element;
  const marked = surface === element ? [element] : [element, surface];
  let pointerId: number | undefined;
  let touchTimer: ReturnType<typeof setTimeout> | undefined;
  let releaseTimer: ReturnType<typeof setTimeout> | undefined;
  let animation: Animation | undefined;
  let pressedAt = 0;

  const start = (event?: PointerEvent) => {
    const box = surface.getBoundingClientRect();
    // The box and the pointer are in the page's px; the ripple is drawn in the surface's own.
    const zoom = zoomOf(surface);
    const [width, height] = [box.width / zoom, box.height / zoom];
    const larger = Math.max(width, height);
    const softEdge = Math.max(SOFT_EDGE_RATIO * larger, SOFT_EDGE_MINIMUM);
    const from = event
      ? { x: (event.clientX - box.left) / zoom, y: (event.clientY - box.top) / zoom }
      : { x: width / 2, y: height / 2 };
    const to = { x: width / 2, y: height / 2 };
    const radius = {
      from: (larger * INITIAL_SCALE) / 2,
      to: (Math.hypot(width, height) + PADDING + softEdge) / 2,
    };
    const frame = (point: { x: number; y: number }, r: number) => ({
      '--rio-ripple-x': `${point.x}px`,
      '--rio-ripple-y': `${point.y}px`,
      '--rio-ripple-radius': `${r}px`,
    });

    animation?.cancel();
    animation = surface.animate([frame(from, radius.from), frame(to, radius.to)], {
      pseudoElement: '::after',
      duration: prefersReducedMotion() ? 0 : GROW_MS,
      easing: GROW_EASING,
      fill: 'forwards',
    });
    pressedAt = performance.now();
    setPressed(marked, true);
  };

  const end = () => {
    pointerId = undefined;
    clearTimeout(touchTimer);
    touchTimer = undefined;
    if (!('pressed' in element.dataset)) return;
    const current = animation;
    const remaining = MINIMUM_PRESS_MS - (performance.now() - pressedAt);
    const release = () => {
      // A newer press replaced this one, so it owns `data-pressed` now.
      if (animation === current) setPressed(marked, false);
    };
    if (remaining > 0) {
      releaseTimer = setTimeout(release, remaining);
    } else {
      release();
    }
  };

  const isOwnPointer = (event: PointerEvent) =>
    event.isPrimary && (pointerId === undefined || pointerId === event.pointerId);

  const onPointerDown = (event: PointerEvent) => {
    if (element.matches(DISABLED_SELECTOR) || !event.isPrimary) return;
    const touch = event.pointerType === 'touch';
    if (!touch && event.buttons !== 1) return;
    pointerId = event.pointerId;
    if (!touch) {
      start(event);
      return;
    }
    touchTimer = setTimeout(() => {
      touchTimer = undefined;
      start(event);
    }, TOUCH_DELAY_MS);
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!isOwnPointer(event) || pointerId === undefined) return;
    // A tap shorter than the touch delay still gets a ripple.
    if (touchTimer !== undefined) start(event);
    end();
  };

  const onPointerLeave = (event: PointerEvent) => {
    // Touch pointers leave on release, which pointerup already handles.
    if (event.pointerType !== 'touch' && isOwnPointer(event)) end();
  };

  const onCancel = (event: Event) => {
    if (event instanceof PointerEvent && !isOwnPointer(event)) return;
    end();
  };

  const onClick = (event: MouseEvent) => {
    // detail is 0 for clicks without a pointer: Enter or Space, or element.click().
    if (event.detail !== 0 || element.matches(DISABLED_SELECTOR)) return;
    start();
    end();
  };

  // Only the surface draws, so only it gets the marker the stylesheet looks for.
  surface.dataset.ripple = '';
  element.addEventListener('pointerdown', onPointerDown);
  element.addEventListener('pointerup', onPointerUp);
  element.addEventListener('pointerleave', onPointerLeave);
  element.addEventListener('pointercancel', onCancel);
  element.addEventListener('lostpointercapture', onCancel);
  element.addEventListener('contextmenu', onCancel);
  element.addEventListener('click', onClick);

  return {
    detach() {
      clearTimeout(touchTimer);
      clearTimeout(releaseTimer);
      animation?.cancel();
      delete surface.dataset.ripple;
      setPressed(marked, false);
      element.removeEventListener('pointerdown', onPointerDown);
      element.removeEventListener('pointerup', onPointerUp);
      element.removeEventListener('pointerleave', onPointerLeave);
      element.removeEventListener('pointercancel', onCancel);
      element.removeEventListener('lostpointercapture', onCancel);
      element.removeEventListener('contextmenu', onCancel);
      element.removeEventListener('click', onClick);
    },
  };
}
