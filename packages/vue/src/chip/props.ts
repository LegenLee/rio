import type { ChipMessages, FilterChipProps, InputChipProps } from '@rio-m3e/core';

/** What an app gives a filter or an input chip with a remove button, besides core's props */
interface ChipAppProps {
  /**
   * A language tag, for the remove button's name. Without it, the one provided, or the page's.
   */
  locale?: string;
  /** Replaces the remove button's name. */
  messages?: Partial<ChipMessages>;
}

/** A filter chip's props, in either style: `selected` and `open` are its models. */
export type FilterChipAppProps = Omit<FilterChipProps, 'selected' | 'open'> & ChipAppProps;

/** An input chip's props, in either style: `selected` is its model. */
export type InputChipAppProps = Omit<InputChipProps, 'selected'> & ChipAppProps;

/** A filter chip's events, in either style, besides its models' */
export interface FilterChipEmits {
  /**
   * A click the chip takes, by the pointer, the keyboard, or assistive technology, which toggles
   * it, or opens its menu: none while it is disabled or soft-disabled
   */
  click: [event: MouseEvent];
  /**
   * A `removable` chip's remove button, Backspace, or Delete asks to remove it. The app takes the
   * chip out, and its `value` out of its set's selection.
   */
  remove: [];
}

/** A filter chip's slots, in either style */
export interface FilterChipSlots {
  /** The label. */
  default?: () => unknown;
  /** A leading icon, shown while the chip isn't selected. Hidden from assistive technology. */
  icon?: () => unknown;
  /**
   * The icon while the chip is selected, such as a checkmark. Hidden from assistive technology.
   * Without one, the `check` icon registered with `createRio`.
   */
  'selected-icon'?: () => unknown;
  /**
   * A `menu` chip's trailing icon, such as a dropdown arrow, which turns over while open. Without
   * one, the `dropdown` icon registered with `createRio`.
   */
  'dropdown-icon'?: () => unknown;
  /**
   * A `removable` chip's remove icon, such as an X. Hidden from assistive technology. Without one,
   * the `remove` icon registered with `createRio`.
   */
  'remove-icon'?: () => unknown;
}

/** An input chip's events, in either style, besides its model's */
export interface InputChipEmits {
  /**
   * A click on the chip's action, by the pointer, the keyboard, or assistive technology, which
   * selects or deselects a `toggle` chip, or one whose chip set keeps its selection: none on a
   * `removeOnly` chip, and none while it is disabled or soft-disabled
   */
  click: [event: MouseEvent];
  /**
   * The person asked to remove the chip: its remove button, or Backspace or Delete. The app takes
   * the chip out, and its `value` out of its set's selection.
   */
  remove: [];
}

/** An input chip's slots, in either style */
export interface InputChipSlots {
  /** The label, which names the chip and its remove button. */
  default?: () => unknown;
  /** A leading icon. Hidden from assistive technology. */
  icon?: () => unknown;
  /** A leading image, such as a person's avatar, in a 24px circle. It wins over the icon. */
  avatar?: () => unknown;
  /**
   * The icon in a circle, such as a checkmark, in place of the avatar while the chip is
   * selected, and of the icon in the expressive style. Hidden from assistive technology. Without
   * one, the `check` icon registered with `createRio`, or else the avatar or the icon stays.
   */
  'selected-icon'?: () => unknown;
  /**
   * The remove button's icon, such as an X. Hidden from assistive technology. Without one, the
   * `remove` icon registered with `createRio`.
   */
  'remove-icon'?: () => unknown;
}
