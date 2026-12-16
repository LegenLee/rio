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
  // The adapter keeps it.
  /** The selected radio button's value */
  selected?: RadioValue;
  /** The `name` the radio buttons submit their value under. Defaults to a unique one. */
  name?: string;
}

export const radioGroupDefaults = {
  disabled: false,
} satisfies Omit<Required<RadioGroupProps>, 'label' | 'color' | 'density' | 'selected' | 'name'>;

export interface RadioGroupOptions {
  props: () => RadioGroupProps;
  /** An id unique in the document, from which the group's default `name` is made */
  id: string;
  /** The person selected the radio button with this value. */
  onChange: (value: RadioValue) => void;
}

export interface RadioGroupParts {
  /** Holds the radio buttons, stacked, each in its label. */
  root: () => PartAttrs;
}

/** A `<div>` holding the radio buttons */
export const radioGroupSkeleton: PartNode<keyof RadioGroupParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface RadioGroupApi {
  parts: RadioGroupParts;
  /** Whether the group disables every radio button in it */
  disabled: () => boolean;
  /** The `name` every radio button in the group shares: the prop's, or else a unique one */
  name: () => string;
  /** The selected radio button's value, for `attachRadioGroup` */
  selected: () => RadioValue | undefined;
  isSelected: (value: RadioValue) => boolean;
  /** Asks to select the radio button with this value, for a radio button the person selected. */
  choose: (value: RadioValue) => void;
}

/** What a radio group gives the radio buttons in it (`createRadio`'s `group`) */
export type RadioGroupContext = Pick<RadioGroupApi, 'name' | 'disabled' | 'isSelected' | 'choose'>;

/** A radio group: its part, its `name`, and its selection */
export function createRadioGroup(options: RadioGroupOptions): RadioGroupApi {
  const isSelected = (value: RadioValue) => options.props().selected === value;
  return {
    disabled: () => resolveProps(radioGroupDefaults, options.props()).disabled,
    name: () => options.props().name ?? `${options.id}-radio`,
    selected: () => options.props().selected,
    isSelected,
    choose(value) {
      if (!isSelected(value)) options.onChange(value);
    },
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
  /**
   * The value the group's selection takes as it is selected, and a form submits. In a group, it
   * needs one.
   */
  value?: RadioValue;
  /**
   * Whether it shows selected, outside a group, which only shows it, as in a list item: the person
   * can't change it there. In a group, the group decides.
   */
  selected?: boolean;
  /**
   * The theme color it takes in place of primary: `'secondary'`, `'tertiary'`, `'error'`, or a
   * static color of the theme. Without it, primary, or the group's color.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -3: each step takes 4px off its 48px target, the room it lays out in, and off
   * its state circle. Without it, its group's, or the density around it (`--rio-density`).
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
} satisfies Omit<Required<RadioProps>, 'color' | 'density' | 'value'>;

export interface RadioOptions {
  props: () => RadioProps;
  /**
   * The radio group around it, as the adapter finds it, or none. In one, the group decides whether
   * it is selected, disables it with its own `disabled`, and gives it the group's `name`, within
   * which the browser moves the arrow keys and the tab stop. Outside one, the part sets no `name`,
   * so the app's own, if any, stays.
   */
  group?: () => RadioGroupContext | undefined;
}

/** The radio button's markup, part by part. `radioSkeleton` says how the adapter nests them. */
export interface RadioParts {
  /** Lays out at the target, 48px, less with density, with the radio button in the middle. */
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

/** The native input, the state layer's circle, and the ring, in a `<span>` */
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
  /** Whether it shows selected: as its group says, or else its own. For `attachCheckable`. */
  selected: () => boolean;
  /** Whether it can't be selected now: disabled or soft-disabled. For `attachCheckable`. */
  blocked: () => boolean;
  /**
   * For `attachCheckable`'s `onChange`: in a group, the person selected it. Outside one, its state
   * doesn't change, so the adapter puts the input back (`sync`).
   */
  handleChange: (checked: boolean) => void;
}

/** A radio button: its parts, its state, and its change */
export function createRadio(options: RadioOptions): RadioApi {
  if (options.group?.() && options.props().value === undefined) {
    throw new Error('[rio] A radio button in a group needs a value.');
  }
  const props = () => {
    const own = options.props();
    const group = options.group?.();
    return resolveProps(
      radioDefaults,
      group
        ? {
            ...own,
            selected: group.isSelected(own.value!),
            disabled: own.disabled || group.disabled() || undefined,
          }
        : own,
    );
  };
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
          name: options.group?.()?.name(),
          value: String(p.value ?? ''),
          ...disabledAttrs(p),
        };
      },
      state: () => ({ class: 'rio-radio__state rio-focus-ring-target', 'aria-hidden': 'true' }),
      icon: () => ({ class: 'rio-radio__icon', 'aria-hidden': 'true' }),
    },
    selected: () => props().selected,
    blocked: unavailable,
    handleChange(checked) {
      const group = options.group?.();
      if (group && checked) group.choose(props().value!);
    },
  };
}
