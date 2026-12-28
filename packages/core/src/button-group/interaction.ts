// The button group's DOM behavior.
//
// - Arrow keys move the focus between the group's buttons. Tab still reaches every button, so
//   the arrows only add a shortcut.
// - In a standard group, a pressed button grows by 15% of its width and its neighbors shrink to
//   make room, so the group keeps its width. The widths move on the `fast-spatial` spring and
//   return when the press ends. Connected groups skip this, and so does reduced motion.
// - The widths are the buttons' own, before a row too narrow for them shrinks them, as an app's
//   `min-width: 0` lets it: written, they add up as before, so the row shrinks them as it did, and
//   the group keeps its width. The row shrinks them all but their padding, so a shrunk button with
//   padding, as a label's, grows by less than 15% of the width it shows; an icon button, by 15%.
// - A change of size (a button's `data-size`, an icon button's `data-width`, or the density on the
//   button or around it) resets the widths at once, even mid-press. No attribute here tells of a
//   density around the group, so the height of each button's press target does
//   (`touch-target.css`): at the default target size, every step changes it, where the button's own
//   stops at 24px. A label that changes while a button is pressed isn't noticed until the next
//   press: with an inline width on the button, nothing reports its own width changing.
// - A button without a box (`display: none`) takes no room, so it isn't in the row: the buttons
//   beside it that show are each other's neighbors. One that loses its box, or leaves the group,
//   loses the width written on it, and starts afresh if it shows again. The buttons left share the
//   row again from the next frame, on the spring: a press may take its own button away, and then no
//   release comes to end it.

import { isRtl } from '../primitives/direction/direction';
import { hasBox } from '../primitives/focus/focus';
import { moveFocus } from '../primitives/roving-focus/roving-focus';
import { prefersReducedMotion } from '../primitives/reduced-motion/reduced-motion';
import { createSpring, readSpringParams, type Spring } from '../primitives/spring/spring';
import { hasModifier } from '../utils/keyboard';

export interface ButtonGroupDomHandle {
  detach(): void;
}

/**
 * How much wider a pressed button gets, as a share of its width, the spec's 15%. Each neighbor
 * gives up at most the same share of its own width.
 */
const PRESSED_WIDTH_RATIO = 0.15;

/**
 * `root` is the group's root. Every element child of it with a box counts as an item, in DOM order,
 * or the element inside a tooltip's wrapper, which has no box. A press comes from the ripple's
 * `data-pressed` on each button. While a press moves the widths, it writes the buttons'
 * `inline-size`, and once each is back at its own width, takes it off, or puts back the one the app
 * gave it inline.
 */
export function attachButtonGroup(root: HTMLElement): ButtonGroupDomHandle {
  // A tooltip's wrapper (`.rio-tooltip-trigger`) has no box: the item is the element inside it.
  // Buttons moved into an overflow menu (`primitives/overflow`) aren't in the row, nor is the menu,
  // nor a button without a box, which has no width to measure.
  const items = () =>
    [...root.children]
      .map((el) => (el.classList.contains('rio-tooltip-trigger') ? el.firstElementChild : el))
      .filter(
        (el): el is HTMLElement =>
          el instanceof HTMLElement &&
          !el.hasAttribute('data-overflowed') &&
          !el.classList.contains('rio-overflow') &&
          hasBox(el),
      );
  /** The buttons the arrow keys go through: the row's, then the overflow menu's button */
  const keyed = () => {
    const more = root.querySelector<HTMLElement>(':scope > .rio-overflow .rio-button');
    return more && hasBox(more) ? [...items(), more] : items();
  };

  // Keyboard

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.defaultPrevented || hasModifier(event) || event.shiftKey) return;
    const focusable = keyed().filter((el) => !el.matches(':disabled') && el.tabIndex >= 0);
    const index = focusable.findIndex((el) => el.contains(event.target as Node));
    if (index === -1) return;
    // The arrows stop at the ends, and Home and End are left alone.
    moveFocus(event, focusable, index, {
      axis: 'horizontal',
      rtl: isRtl(root),
      wrap: false,
      ends: false,
    });
  };
  root.addEventListener('keydown', onKeydown);

  // Press widths

  const springs = new Map<HTMLElement, Spring>();
  const natural = new Map<HTMLElement, number>();
  /** The height of each button's press target when its width was last measured */
  const heights = new Map<HTMLElement, string>();

  const touchOf = (el: HTMLElement) => el.querySelector('.rio-touch-target');
  const heightOf = (el: HTMLElement) => {
    const touch = touchOf(el);
    return touch ? getComputedStyle(touch).blockSize : '';
  };
  /** Whether a width was measured at a density its button no longer has */
  const outdated = () => [...springs.keys()].some((el) => heightOf(el) !== heights.get(el));

  let frame: number | undefined;
  // The next frame: widths written in the callback would change the sizes it reports.
  const resizes = new ResizeObserver(() => {
    if (frame !== undefined || !outdated()) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      if (outdated()) layout();
    });
  });

  /** The width written on each button while it moves, and the app's inline one in its place */
  const written = new Map<HTMLElement, { width: string; app: string }>();
  /** The app's inline width: the button's, unless that is the one written on it */
  const appWidth = (el: HTMLElement) => {
    const { inlineSize } = el.style;
    const own = written.get(el);
    return own?.width === inlineSize ? own.app : inlineSize;
  };
  /** Writes a width on a button, or with `undefined`, puts the app's back. */
  const setWidth = (el: HTMLElement, value: number | undefined) => {
    const app = appWidth(el);
    el.style.inlineSize = value === undefined ? app : `${value}px`;
    // Read back, as the browser rounds it
    if (value === undefined) written.delete(el);
    else written.set(el, { width: el.style.inlineSize, app });
  };
  /** Stops a button's spring, and puts the app's width back in place of the one it wrote. */
  const release = (el: HTMLElement, spring: Spring) => {
    spring.stop();
    setWidth(el, undefined);
  };

  const springOf = (el: HTMLElement) => {
    let spring = springs.get(el);
    if (!spring) {
      spring = createSpring({
        value: natural.get(el)!,
        onUpdate: (value) => setWidth(el, value),
        // Back at its own width, the button sizes itself again.
        onRest: () => {
          if (springs.get(el)?.target === natural.get(el)) setWidth(el, undefined);
        },
      });
      springs.set(el, spring);
      const touch = touchOf(el);
      if (touch) resizes.observe(touch);
    }
    return spring;
  };

  // The width written comes off and goes back within the same task, so it never shows.
  /**
   * A button's own width, without the width a spring wrote on it, before a row shrinks it. The
   * computed width is in the button's px, as the width written is, whatever CSS zoom is around it.
   */
  const measure = (el: HTMLElement) => {
    const { inlineSize, flexShrink } = el.style;
    el.style.inlineSize = appWidth(el);
    el.style.flexShrink = '0';
    const width = parseFloat(getComputedStyle(el).inlineSize);
    el.style.inlineSize = inlineSize;
    el.style.flexShrink = flexShrink;
    return width;
  };

  /**
   * Sets every button's target width. `instant` skips the springs, for changes of size; a change of
   * density skips them too.
   */
  const layout = (instant = false) => {
    const all = items();
    // A button out of the row, hidden or gone, drops its spring and the width written on it.
    for (const [el, spring] of springs) {
      if (all.includes(el)) continue;
      release(el, spring);
      springs.delete(el);
      natural.delete(el);
      heights.delete(el);
      const touch = touchOf(el);
      if (touch) resizes.unobserve(touch);
    }
    instant ||= outdated();
    // Measure every time: the group's size or a button's may have changed since the last press.
    for (const el of all) {
      natural.set(el, measure(el));
      heights.set(el, heightOf(el));
    }
    const targets = new Map(all.map((el) => [el, natural.get(el)!]));

    const pressed = all.findIndex((el) => el.hasAttribute('data-pressed'));
    const standard = root.getAttribute('data-variant') !== 'connected';
    if (pressed !== -1 && standard && !prefersReducedMotion()) {
      const growth = natural.get(all[pressed]!)! * PRESSED_WIDTH_RATIO;
      const neighbors = [all[pressed - 1], all[pressed + 1]].filter((el) => el !== undefined);
      let gained = 0;
      for (const el of neighbors) {
        const width = natural.get(el)!;
        const given = Math.min(growth / neighbors.length, width * PRESSED_WIDTH_RATIO);
        targets.set(el, width - given);
        gained += given;
      }
      targets.set(all[pressed]!, natural.get(all[pressed]!)! + gained);
    }

    const params = readSpringParams(root, 'fast-spatial');
    for (const [el, target] of targets) {
      const spring = springOf(el);
      // A resting button may have changed size since its spring last moved. Start from its width
      // now, not from where the spring stopped.
      if (!written.has(el) && spring.value !== natural.get(el)) spring.jump(natural.get(el)!);
      if (spring.target === target) continue;
      if (params && !instant && !prefersReducedMotion()) spring.to(target, params);
      else spring.jump(target);
    }
  };

  // A press animates. A change of size, the group's or a single button's, applies at once: the
  // button's height and padding change in one step, so its width shouldn't trail behind.
  const observer = new MutationObserver((mutations) => {
    const current = items();
    const own = mutations.filter((m) => current.includes(m.target as HTMLElement));
    if (own.length > 0) layout(own.some((m) => m.attributeName !== 'data-pressed'));
  });
  observer.observe(root, {
    subtree: true,
    attributes: true,
    attributeFilter: ['data-pressed', 'data-size', 'data-width'],
  });

  return {
    detach() {
      root.removeEventListener('keydown', onKeydown);
      observer.disconnect();
      resizes.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      for (const [el, spring] of springs) release(el, spring);
    },
  };
}
