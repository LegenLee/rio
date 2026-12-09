// The progress indicators' waves in the DOM.
//
// - While wavy, each frame turns the indicators the stylesheet lays out flat into waves: it reads
//   where each indicator lies, and draws a wave over the same stretch into its path (`d`). Once a
//   path has been drawn, the stylesheet shows it in place of the flat indicator.
// - The wave is fixed to the track and moves toward the end by one wavelength a second; under
//   reduced motion it holds still. Its amplitude and wavelength come from the stylesheet
//   (`--rio-progress-amplitude`, `--rio-progress-wavelength`), which flattens it near the ends of
//   the progress and shortens it while indeterminate.
// - While a circular indicator is indeterminate, the stylesheet turns the circle on by a step each
//   time the indicator restarts. The wave goes back as far along the circle, so it stays where it
//   was on screen.
// - Right to left, a linear wave runs from the right, as the track does.
// - While the indicator isn't rendered, as under `display: none`, frames draw nothing, and the wave
//   keeps the last path drawn until it shows again.

import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import { parsePx } from '../utils/css';
import { circularWavePath, linearWavePath } from './progress';
import { isRtl } from '../primitives/direction/direction';
import { attachFrameLoop } from '../primitives/frame-loop/frame-loop';

export interface ProgressDomHandle {
  /** Starts drawing when the indicator turns wavy. Call it after each render. */
  sync(): void;
  detach(): void;
}

/** Draws on every frame while `wavy()` and `root` is rendered, and stops when it isn't wavy. */
function frameLoop(
  root: HTMLElement,
  draw: (time: number) => void,
  wavy: () => boolean,
): ProgressDomHandle {
  const loop = attachFrameLoop(root, wavy, draw);
  loop.sync();
  return loop;
}

/** How far the wave has moved along the track at `time`, in px */
const travelAt = (time: number, wavelength: number) =>
  prefersReducedMotion() ? 0 : (time / 1000) * wavelength;

/** The same, within a wavelength */
const shiftAt = (time: number, wavelength: number) => travelAt(time, wavelength) % wavelength;

export interface LinearProgressDomOptions {
  wavy: () => boolean;
  /**
   * The flat indicators: the progress (or, while indeterminate, the leading one), and the other.
   */
  indicators: () => readonly (Element | null | undefined)[];
  /** Their waves' paths, in the same order, while wavy. */
  waves: () => readonly (Element | null | undefined)[];
}

/**
 * `root` is the linear indicator's root, as `createLinearProgress` renders it. While wavy, it draws
 * each wave into its path's `d`, over where the stylesheet lays out its flat indicator, with the
 * root's `--rio-progress-thickness`, `--rio-progress-amplitude`, and `--rio-progress-wavelength`.
 * Call `sync()` after each render.
 */
export function attachLinearProgress(
  root: HTMLElement,
  options: LinearProgressDomOptions,
): ProgressDomHandle {
  return frameLoop(
    root,
    (time) => {
      const style = getComputedStyle(root);
      const thickness = parsePx(style.getPropertyValue('--rio-progress-thickness'), 4);
      const amplitude = parsePx(style.getPropertyValue('--rio-progress-amplitude'));
      const wavelength = parsePx(style.getPropertyValue('--rio-progress-wavelength'), 40);
      const track = root.getBoundingClientRect();
      // The boxes are in the page's px, scaled by a CSS zoom or a transform around the root; the
      // wave is drawn in the root's own px.
      const width = parseFloat(style.width);
      const scale = track.width > 0 && width > 0 ? track.width / width : 1;
      const rtl = isRtl(root);
      const shift = shiftAt(time, wavelength);
      const waves = options.waves();
      options.indicators().forEach((indicator, i) => {
        const path = waves[i];
        if (!indicator || !path) return;
        const box = indicator.getBoundingClientRect();
        // From the track's start; the line's ends sit half the thickness in, where its caps start.
        const from = (rtl ? track.right - box.right : box.left - track.left) / scale;
        const length = box.width / scale;
        const d =
          box.width > 0
            ? linearWavePath({
                from: from + thickness / 2,
                to: from + length - thickness / 2,
                y: parseFloat(style.height) / 2,
                amplitude,
                wavelength,
                shift,
              })
            : '';
        path.setAttribute('d', d);
      });
    },
    options.wavy,
  );
}

export interface CircularProgressDomOptions {
  wavy: () => boolean;
  /** The flat indicator: a circle, of which the stylesheet's dash is the progress. */
  indicator: () => SVGCircleElement | null | undefined;
  /** Its wave's path, while wavy. */
  wave: () => Element | null | undefined;
}

const firstLength = (value: string) => parsePx(value.split(/[\s,]+/)[0] ?? '');

/**
 * `root` is the circular indicator's root, as `createCircularProgress` renders it. While wavy, it
 * draws the wave into its path's `d`, over the circle's dash, with the root's
 * `--rio-progress-amplitude`, `--rio-progress-wavelength`, and `--rio-circular-progress-advance`.
 * Call `sync()` after each render.
 */
export function attachCircularProgress(
  root: HTMLElement,
  options: CircularProgressDomOptions,
): ProgressDomHandle {
  return frameLoop(
    root,
    (time) => {
      const indicator = options.indicator();
      const path = options.wave();
      if (!indicator || !path) return;
      const style = getComputedStyle(root);
      const circle = getComputedStyle(indicator);
      const wavelength = parsePx(style.getPropertyValue('--rio-progress-wavelength'), 15);
      // The dash is the line between the caps: it starts `-dashoffset` along the circle.
      const from = -firstLength(circle.strokeDashoffset);
      const length = circle.strokeDasharray === 'none' ? 0 : firstLength(circle.strokeDasharray);
      // The stylesheet thins the line to nothing where there is no progress to show.
      const visible = parseFloat(circle.strokeWidth) > 0;
      const radius = indicator.r.baseVal.value;
      // The turns the circle has stepped on by while indeterminate, which aren't whole waves: the
      // wave goes back as far, so it stays put on screen as the indicator restarts.
      const advance = parsePx(style.getPropertyValue('--rio-circular-progress-advance'));
      path.setAttribute(
        'd',
        visible
          ? circularWavePath({
              cx: indicator.cx.baseVal.value,
              cy: indicator.cy.baseVal.value,
              radius,
              from,
              to: from + length,
              amplitude: parsePx(style.getPropertyValue('--rio-progress-amplitude')),
              wavelength,
              // Not within this wavelength: the path fits its own round the circle, and a shift
              // cut at another would jump each time it is cut.
              shift: travelAt(time, wavelength) - advance * 2 * Math.PI * radius,
            })
          : '',
      );
    },
    options.wavy,
  );
}
