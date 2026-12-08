import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import { partStyle } from '../utils/style';
import type { PartAttrs, PartNode } from '../parts';
import { disabledAttrs, isBlocked } from '../utils/disabled';
import { resolveProps } from '../utils/object';

/** A radio button's value, and the group's selection. */
export type RadioValue = string | number;

export interface RadioGroupProps {
  /** Names the group for assistive technology, typically its title. */
  label?: string;
  /**
   * The theme color its radio buttons take in place of primary: `'secondary'`, `'tertiary'`,
   * `'error'`, or a static color of the theme. A radio button's own `color` comes before it.
   */
  color?: AccentColor;
  /** Density, 0 to -3, for the radio buttons inside, unless they set their own. */
  density?: Density;
  /** Disables every radio button in the group, whatever its own `disabled`. Defaults to false. */
  disabled?: boolean;
}

export const radioGroupDefaults = {
  disabled: false,
} satisfies Omit<Required<RadioGroupProps>, 'label' | 'color' | 'density'>;

export interface RadioGroupOptions {
  props: () => RadioGroupProps;
}

export interface RadioGroupParts {
  /** Holds the radio buttons, stacked, each in its label. */
  root: () => PartAttrs;
}

export const radioGroupSkeleton: PartNode<keyof RadioGroupParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface RadioGroupApi {
  parts: RadioGroupParts;
  /** Whether the group disables every radio button in it */
  disabled: () => boolean;
}

export function createRadioGroup(options: RadioGroupOptions): RadioGroupApi {
  return {
    disabled: () => resolveProps(radioGroupDefaults, options.props()).disabled,
    parts: {
      root: () => ({
        class: 'rio-radio-group',
        role: 'radiogroup',
        'aria-label': options.props().label,
        style: partStyle({
          ...accentVars(options.props().color),
          ...densityVars(options.props().density),
        }),
      }),
    },
  };
}

export interface RadioProps {
  /** Whether this radio button is the group's selection. The group's adapter works it out. */
  selected?: boolean;
  /**
   * The theme color it takes in place of primary: `'secondary'`, `'tertiary'`, `'error'`, or a
   * static color of the theme. Without it, primary, or the group's color.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -3: each step takes 4px off the room it lays out in and its state circle, while
   * the target stays 48px. Without it, its group's, or the density around it (`--rio-density`).
   */
  density?: Density;
  /** Native disabled: not focusable and not selectable. This is the spec's behavior. */
  disabled?: boolean;
  /**
   * Disabled but still focusable, so it stays discoverable. Selecting it is blocked in JavaScript
   * instead. This deviates from the spec, which says disabled components can't be focused.
   */
  softDisabled?: boolean;
}

export const radioDefaults = {
  selected: false,
  disabled: false,
  softDisabled: false,
} satisfies Omit<Required<RadioProps>, 'color' | 'density'>;

export interface RadioOptions {
  props: () => RadioProps;
  /**
   * The group's `name`, the same for every radio button in it, unique in the document. The
   * browser moves the arrow keys and the tab stop within it. Without a group, `undefined`: the
   * part sets none, so the app's own `name`, if any, stays.
   */
  name: () => string | undefined;
  /** The value a form submits. */
  value: () => string;
}

/** The radio button's markup, part by part. `radioSkeleton` says how the adapter nests them. */
export interface RadioParts {
  /** Lays out at the 48px target, with the radio button drawn in the middle. */
  root: () => PartAttrs;
  /**
   * The native `<input type="radio">`, invisible over the whole target. `attachCheckable` keeps
   * its `checked` in line with the group's selection.
   */
  input: () => PartAttrs;
  /** The circle where the state layer and the ripple draw. */
  state: () => PartAttrs;
  /** The 20px ring, and the dot inside when selected. */
  icon: () => PartAttrs;
}

export const radioSkeleton: PartNode<keyof RadioParts> = {
  part: 'root',
  tag: 'span',
  children: [
    { part: 'input', tag: 'input' },
    { part: 'state', tag: 'span' },
    { part: 'icon', tag: 'span' },
  ],
};

export interface RadioApi {
  parts: RadioParts;
  /** Whether it can't be selected now: disabled or soft-disabled. For `attachCheckable`. */
  blocked: () => boolean;
}

export function createRadio(options: RadioOptions): RadioApi {
  const props = () => resolveProps(radioDefaults, options.props());
  const unavailable = () => isBlocked(props());

  return {
    parts: {
      root: () => ({
        class: 'rio-radio',
        'data-selected': props().selected ? '' : undefined,
        'data-disabled': unavailable() ? '' : undefined,
        style: partStyle({ ...accentVars(props().color), ...densityVars(props().density) }),
      }),
      input() {
        const p = props();
        return {
          class: 'rio-radio__input',
          type: 'radio',
          name: options.name(),
          value: options.value(),
          ...disabledAttrs(p),
        };
      },
      state: () => ({ class: 'rio-radio__state rio-focus-ring-target', 'aria-hidden': 'true' }),
      icon: () => ({ class: 'rio-radio__icon', 'aria-hidden': 'true' }),
    },
    blocked: unavailable,
  };
}
