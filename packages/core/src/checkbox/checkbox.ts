import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import { partStyle } from '../utils/style';
import type { PartAttrs, PartNode } from '../parts';
import { disabledAttrs, isBlocked } from '../utils/disabled';
import { resolveProps } from '../utils/object';

export interface CheckboxProps {
  /** Whether the checkbox is checked. */
  selected?: boolean;
  /**
   * Shows the checkbox as neither checked nor unchecked, as a parent checkbox does when only some
   * of its children are checked. Checking it, from either state, makes it checked.
   */
  indeterminate?: boolean;
  /** Shows the checkbox in the error color, and marks it invalid for assistive technology. */
  error?: boolean;
  /**
   * The theme color it takes in place of primary: `'secondary'`, `'tertiary'`, `'error'`, or a
   * static color of the theme. Without it, primary. `error` comes before it.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -3: each step takes 4px off its 48px target, the room it lays out in, and off
   * its state circle. Without it, the density around it (`--rio-density`).
   */
  density?: Density;
  /** Native disabled: not focusable and not pressable. This is the spec's behavior. */
  disabled?: boolean;
  /**
   * Disabled but still focusable, so it stays discoverable. Presses are blocked in JavaScript
   * instead. This deviates from the spec, which says disabled components can't be focused.
   */
  softDisabled?: boolean;
}

export const checkboxDefaults = {
  selected: false,
  indeterminate: false,
  error: false,
  disabled: false,
  softDisabled: false,
} satisfies Omit<Required<CheckboxProps>, 'color' | 'density'>;

export interface CheckboxOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => CheckboxProps;
  /**
   * A change by the person asks for this value: checked, when it was indeterminate, whatever the
   * input says; otherwise what the input shows. The adapter sets `selected`.
   */
  onChange: (selected: boolean) => void;
}

/** The checkbox's markup, part by part. `checkboxSkeleton` says how the adapter nests them. */
export interface CheckboxParts {
  /** Lays out at the target, 48px, less with density, with the checkbox drawn in the middle. */
  root: () => PartAttrs;
  /**
   * The native `<input type="checkbox">`, invisible over the whole target. It takes the focus,
   * the presses, and the label's clicks, and submits the value with a form. `attachCheckable`
   * keeps its `checked` and `indeterminate` in line with the props.
   */
  input: () => PartAttrs;
  /** The circle where the state layer and the ripple draw. */
  state: () => PartAttrs;
  /** The 18px box: its outline, and the fill when checked. */
  container: () => PartAttrs;
  /** The checkmark, or the indeterminate dash. */
  icon: () => PartAttrs;
}

/** How the adapter renders the checkbox's parts: the input, the state layer, and the box */
export const checkboxSkeleton: PartNode<keyof CheckboxParts> = {
  part: 'root',
  tag: 'span',
  children: [
    { part: 'input', tag: 'input' },
    { part: 'state', tag: 'span' },
    { part: 'container', tag: 'span', children: [{ part: 'icon', tag: 'span' }] },
  ],
};

export interface CheckboxApi {
  parts: CheckboxParts;
  /** Whether a press can't change it now: disabled or soft-disabled. For `attachCheckable`. */
  blocked: () => boolean;
  /** Attach to the input's change, with what it shows after it (`attachCheckable`'s `onChange`). */
  handleChange: (checked: boolean) => void;
}

/** A checkbox: its parts, and what its input's change asks for */
export function createCheckbox(options: CheckboxOptions): CheckboxApi {
  const props = () => resolveProps(checkboxDefaults, options.props());
  const unavailable = () => isBlocked(props());

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-checkbox',
          'data-selected': p.selected && !p.indeterminate ? '' : undefined,
          'data-indeterminate': p.indeterminate ? '' : undefined,
          'data-error': p.error ? '' : undefined,
          'data-disabled': unavailable() ? '' : undefined,
          style: partStyle({ ...accentVars(p.color), ...densityVars(p.density) }),
        };
      },
      input() {
        const p = props();
        return {
          class: 'rio-checkbox__input',
          type: 'checkbox',
          ...disabledAttrs(p),
          'aria-invalid': p.error ? 'true' : undefined,
        };
      },
      state: () => ({ class: 'rio-checkbox__state rio-focus-ring-target', 'aria-hidden': 'true' }),
      container: () => ({ class: 'rio-checkbox__container', 'aria-hidden': 'true' }),
      icon: () => ({ class: 'rio-checkbox__icon' }),
    },
    blocked: unavailable,
    handleChange: (checked) => options.onChange(props().indeterminate ? true : checked),
  };
}
