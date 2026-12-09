// The navigation rail's motion between its collapsed and expanded layouts, in the DOM.
//
// The layout switches at once, and what shows moves from where it was to where it is, as the spec's
// motion video has it (see docs/components/navigation-rail.md):
// - The icons and the active indicator move from the old layout to the new one, on the default
//   spatial spring as the rail expands; collapsing, the icons on the fast spatial one.
// - The labels don't move with the rows: each fades where it is, on the fast effects spring. The
//   label beside the icon shows 100ms in, sliding 24px along the line; collapsing, it fades where
//   it was. The label under the icon fades out where it was, or in where it is. A label fading out
//   shows past its box, which has no room in the new layout.
// - A section, which only the expanded rail shows, fades in with the labels beside the icons.
//
// `captureRail` reads where everything is before the layout switches; `playRail` animates from
// there once it has. A switch in the middle of the motion starts from where things are then.
// Places are read from the content's box, which moves into a modal rail's `<dialog>` as it opens:
// the modal, at the window's edge, starts from the collapsed layout there, wherever the rail is.

import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import { readSpringParams, solveSpring, type SpringParams } from '../primitives/spring/spring';
import { isRtl } from '../primitives/direction/direction';
import { zoomOf } from '../primitives/zoom/zoom';
import { NAVIGATION_RAIL_CLASS } from './navigation-rail';

/** How long the label beside the icon waits to show as the rail expands */
const LABEL_DELAY = 100;
/** How far it slides along the line as it shows */
const LABEL_SLIDE = 24;

const {
  icon: ICON,
  indicator: INDICATOR,
  state: STATE,
  label: LABEL,
  underLabel: UNDER_LABEL,
  section: SECTION,
} = NAVIGATION_RAIL_CLASS;
const MOVING = [ICON, INDICATOR, STATE, LABEL, UNDER_LABEL, SECTION]
  .map((name) => `.${name}`)
  .join(', ');

interface Seen {
  rect: DOMRect;
  opacity: number;
}

/** Where the rail's content was, and how it was laid out */
export interface RailSnapshot {
  expanded: boolean;
  /** The content's box, which places are read from */
  origin: DOMRect;
  /** Where the content was, in the rail or in its modal, and how far it was scrolled there */
  container: Element | null;
  scrollTop: number;
  seen: Map<HTMLElement, Seen>;
}

/** Reads where everything in the panel is, before its layout switches. */
export function captureRail(panel: HTMLElement): RailSnapshot {
  const seen = new Map<HTMLElement, Seen>();
  for (const element of panel.querySelectorAll<HTMLElement>(MOVING)) {
    seen.set(element, {
      rect: element.getBoundingClientRect(),
      opacity: parseFloat(getComputedStyle(element).opacity),
    });
  }
  return {
    expanded: panel.hasAttribute('data-expanded'),
    origin: panel.getBoundingClientRect(),
    container: panel.parentElement,
    scrollTop: panel.scrollTop,
    seen,
  };
}

interface Timing {
  duration: number;
  easing: string;
}

const timings = new Map<string, Timing>();

/**
 * A spring from rest, from 0 to 1, as a duration and a `linear()` easing that follows it: the
 * spring itself, not a curve that resembles it.
 */
function springTiming(params: SpringParams): Timing {
  const key = `${params.dampingRatio}/${params.stiffness}`;
  const cached = timings.get(key);
  if (cached) return cached;
  const step = 1 / 120;
  const values = [0];
  for (let t = step; t < 3; t += step) {
    const { value, velocity } = solveSpring(params, 0, 1, 0, t);
    values.push(value);
    if (Math.abs(1 - value) < 1e-3 && Math.abs(velocity) < 1e-2) break;
  }
  values[values.length - 1] = 1;
  const timing = {
    duration: (values.length - 1) * step * 1000,
    easing: `linear(${values.map((value) => Math.round(value * 1e4) / 1e4).join(', ')})`,
  };
  timings.set(key, timing);
  return timing;
}

const has = (element: Element, name: string) => element.classList.contains(name);
/** Whether a state layer shows: hovered, focused, or pressed, or fading after it */
const shows = (state: Element) =>
  ['::before', '::after'].some((pseudo) => parseFloat(getComputedStyle(state, pseudo).opacity) > 0);
const translate = (x: number, y: number) => `translate(${x}px, ${y}px)`;

/**
 * Animates the panel's content from where `before` saw it to where it is, if its layout switched.
 * Cancels the motion still running, `running`, first. Returns the new motion.
 */
export function playRail(
  panel: HTMLElement,
  before: RailSnapshot,
  running: Animation[],
): Animation[] {
  const expanding = panel.hasAttribute('data-expanded');
  if (expanding === before.expanded) return running;
  for (const animation of running) animation.cancel();

  const layout = readSpringParams(panel, expanding ? 'default-spatial' : 'fast-spatial');
  const indicator = readSpringParams(panel, 'default-spatial');
  const effects = readSpringParams(panel, 'fast-effects');
  // Without the theme's motion, the layout just switches, as other springs jump.
  if (!layout || !indicator || !effects) return [];
  const fade = springTiming(effects);
  // Reduced motion: nothing moves, but the labels still fade.
  const still = prefersReducedMotion();
  const rtl = isRtl(panel);
  const sign = rtl ? -1 : 1;
  // How far the content's box moved, by its inline-start edge: into the modal, as it opens. Moved,
  // it is scrolled back to the top, so places are compared in the content, wherever it was scrolled
  // to; in place, as it was scrolled, which is what shows.
  // The boxes are in the page's px, and the scroll in the content's own.
  const origin = panel.getBoundingClientRect();
  const moved = panel.parentElement !== before.container;
  const scrolled = moved ? (before.scrollTop - panel.scrollTop) * zoomOf(panel) : 0;
  const shiftX = rtl ? before.origin.right - origin.right : before.origin.left - origin.left;
  const shiftY = before.origin.top - origin.top - scrolled;

  const motion: Animation[] = [];
  const play = (element: HTMLElement, keyframes: Keyframe[], timing: Timing, delay = 0): void => {
    motion.push(element.animate(keyframes, { ...timing, delay, fill: 'backwards' }));
  };

  for (const [element, was] of before.seen) {
    if (!panel.contains(element)) continue;
    const now = element.getBoundingClientRect();
    const appeared = was.rect.width === 0 && was.rect.height === 0;
    /** The page's px to the element's own, which it is drawn in */
    const zoom = zoomOf(element);
    /** From its old place in the content's box, by its inline-start edge */
    const dx = ((rtl ? was.rect.right - now.right : was.rect.left - now.left) - shiftX) / zoom;
    const dy = (was.rect.top - now.top - shiftY) / zoom;
    const opacity = parseFloat(getComputedStyle(element).opacity);

    if (has(element, ICON)) {
      if (still || appeared) continue;
      play(
        element,
        [{ transform: translate(dx, dy) }, { transform: 'none' }],
        springTiming(layout),
      );
    } else if (has(element, INDICATOR) || has(element, STATE)) {
      // Only a box that shows moves: an inactive indicator is scaled to nothing, and a state layer
      // shows only while its destination is hovered, focused, or pressed, and as it fades after.
      if (still || appeared || was.rect.width === 0 || now.width === 0) continue;
      if (has(element, STATE) && !shows(element)) continue;
      // It sits at its box's inline-start edge and in the middle of it, as high as it is.
      const dyMiddle =
        (was.rect.top + was.rect.height / 2 - (now.top + now.height / 2) - shiftY) / zoom;
      play(
        element,
        [
          {
            transform: translate(dx, dyMiddle),
            width: `${was.rect.width / zoom}px`,
            height: `${was.rect.height / zoom}px`,
          },
          { transform: 'none', width: `${now.width / zoom}px`, height: `${now.height / zoom}px` },
        ],
        springTiming(indicator),
      );
    } else if (has(element, SECTION)) {
      if (expanding) play(element, [{ opacity: 0 }, { opacity: 1 }], fade, LABEL_DELAY);
    } else {
      // A label. The one that shows now fades in where it is; the other fades out where it was.
      const showing = has(element, LABEL) === expanding;
      if (showing) {
        play(element, [{ opacity: was.opacity }, { opacity }], fade, expanding ? LABEL_DELAY : 0);
        if (expanding && !still) {
          play(
            element,
            [{ transform: translate(-LABEL_SLIDE * sign, 0) }, { transform: 'none' }],
            springTiming(layout),
          );
        }
      } else if (!appeared) {
        // Past its box, which the stylesheet cuts it off by once it is hidden
        const stay = translate(dx, dy);
        play(
          element,
          [
            { opacity: was.opacity, transform: stay, overflow: 'visible' },
            { opacity, transform: stay, overflow: 'visible' },
          ],
          fade,
        );
      }
    }
  }
  return motion;
}
