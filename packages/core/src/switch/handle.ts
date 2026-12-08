// The switch handle's motion: where it sits and how big it is, both driven by the fast-spatial
// spring, plus dragging it with touch or a pen.
//
// The drag is the input's, which takes the presses: it marks the input with `data-dragging`, and
// swallows the click that follows, so the checkbox doesn't toggle as well.
//
// The stylesheet (`@rio-m3e/styles/switch.css`) declares the targets for each state:
// `--rio-switch-handle-x-target` (the handle's center) and `--rio-switch-handle-size-target`. The
// springs write the animated values to `--_handle-x` and `--_handle-size` on the root, and remove
// them at rest. While dragging, the handle follows the finger, and on release it springs to the
// side the user chose, starting at the finger's speed.

import { attachDrag } from '../primitives/drag/drag';
import { attachSpringProperty, inlineVar } from '../primitives/spring-property/spring-property';
import { parsePx } from '../utils/css';
import { clamp } from '../utils/number';
import { isRtl } from '../primitives/direction/direction';

export interface SwitchHandleDomOptions {
  /** The switch's input, which takes the presses and so the drag */
  input: HTMLElement;
  /** Returns whether the switch is on. */
  selected: () => boolean;
  /** Called when a drag ends on the other side. */
  onChange: (selected: boolean) => void;
}

export interface SwitchHandleDomHandle {
  detach(): void;
}

/** A release faster than this (px/s) picks the side it's heading to, wherever the handle is. */
const FLING_VELOCITY = 300;

/**
 * `root` is the switch's root, and `input` its input, as `createSwitch` renders them. It writes the
 * handle's place and size on the root's style, as `--_handle-x` and `--_handle-size`, and marks the
 * input with `data-dragging` while it is dragged.
 */
export function attachSwitchHandle(
  root: HTMLElement,
  options: SwitchHandleDomOptions,
): SwitchHandleDomHandle {
  const x = attachSpringProperty(root, {
    target: '--rio-switch-handle-x-target',
    apply: inlineVar(root, '--_handle-x'),
  });
  const size = attachSpringProperty(root, {
    target: '--rio-switch-handle-size-target',
    apply: inlineVar(root, '--_handle-size'),
  });

  let from = 0;
  let off = 0;
  let on = 0;
  // In right-to-left layouts the "on" side is on the left, so screen motion flips.
  let direction = 1;

  const drag = attachDrag(options.input, {
    onStart() {
      const style = getComputedStyle(root);
      off = parsePx(style.getPropertyValue('--rio-switch-handle-x-off'));
      on = parsePx(style.getPropertyValue('--rio-switch-handle-x-on'));
      direction = isRtl(root) ? -1 : 1;
      from = x.value;
      x.hold(from);
    },
    onMove({ dx }) {
      x.hold(clamp(from + direction * dx, off, on));
    },
    onEnd({ velocityX }) {
      const velocity = direction * velocityX;
      const next = Math.abs(velocity) > FLING_VELOCITY ? velocity > 0 : x.value > (off + on) / 2;
      if (next !== options.selected()) options.onChange(next);
      // If the state changes, the target moves a moment later and the spring retargets smoothly.
      x.release(velocity);
    },
    onCancel() {
      x.release();
    },
  });

  return {
    detach() {
      drag.detach();
      x.detach();
      size.detach();
    },
  };
}
