import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import type { OverflowProps, OverflowSettings } from '../overflow/overflow';
import { partStyle } from '../utils/style';
import type { ButtonShape, ButtonSize } from '../button/button';
import type { PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';
import { isSelected as isInSelection, nextSelection } from '../utils/selection';

/**
 * M3E button group variants. A standard group spaces its buttons and lets a pressed button push
 * its neighbors; a connected group joins them with 2px gaps and shared corners, and fills the
 * width it is given.
 */
export const BUTTON_GROUP_VARIANTS = ['standard', 'connected'] as const;
export type ButtonGroupVariant = (typeof BUTTON_GROUP_VARIANTS)[number];

/** Whether the group's buttons can be selected: none, one at a time, or any number. */
export const BUTTON_GROUP_SELECTIONS = ['none', 'single', 'multiple'] as const;
export type ButtonGroupSelection = (typeof BUTTON_GROUP_SELECTIONS)[number];

/** Identifies a button inside a selecting group, through its `value` prop. */
export type ButtonGroupValue = string | number;

/** The selected value for `single` (or `undefined`), or the selected values for `multiple`. */
export type ButtonGroupSelected = ButtonGroupValue | ButtonGroupValue[] | undefined;

export interface ButtonGroupProps extends OverflowProps {
  /** Defaults to `'standard'`. */
  variant?: ButtonGroupVariant;
  /** The size of every button in the group that doesn't set its own. Defaults to `'small'`. */
  size?: ButtonSize;
  /** The shape of every button in the group that doesn't set its own. Defaults to `'round'`. */
  shape?: ButtonShape;
  /** The theme color of every button in the group that doesn't set its own, as on the button. */
  color?: AccentColor;
  /**
   * The density of every button in the group that doesn't set its own, 0 to -3, as on the button.
   * Without it, the density around the group (`--rio-density`).
   */
  density?: Density;
  /**
   * Turns buttons that have a `value` into toggle buttons whose selection the group keeps.
   * Defaults to `'none'`, where every button acts on its own.
   */
  selection?: ButtonGroupSelection;
  /** With a selection, keeps at least one button selected: the last one can't be turned off. */
  required?: boolean;
  /** The selected value (`single`) or values (`multiple`). */
  selected?: ButtonGroupSelected;
  /** Disables every button in the group, whatever its own `disabled`. Defaults to false. */
  disabled?: boolean;
}

export const buttonGroupDefaults = {
  variant: 'standard',
  size: 'small',
  shape: 'round',
  selection: 'none',
  required: false,
  overflow: false,
  disabled: false,
} satisfies Omit<Required<ButtonGroupProps>, 'color' | 'density' | 'selected' | 'maxItems'>;

export interface ButtonGroupOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => ButtonGroupProps;
  /**
   * Called with the requested selection. Adapters wire it to v-model, a callback prop, and so on.
   */
  onChange: (selected: ButtonGroupSelected) => void;
  /**
   * Whether any items have gone into the overflow menu, as `attachOverflow` reports them and the
   * adapter keeps it: the container shows the menu's button then.
   */
  overflowing?: () => boolean;
}

/**
 * The button group's markup. `buttonGroupSkeleton` says how the adapter renders it.
 */
export interface ButtonGroupParts {
  root: () => PartAttrs;
}

/** How the adapter renders the button group: one root, with the buttons as its direct children. */
export const buttonGroupSkeleton: PartNode<keyof ButtonGroupParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface ButtonGroupApi {
  parts: ButtonGroupParts;
  /** The size for buttons that don't set their own, with the default filled in. */
  size: () => ButtonSize;
  /** The shape for buttons that don't set their own, with the default filled in. */
  shape: () => ButtonShape;
  /** The selection mode, with the default filled in. */
  selection: () => ButtonGroupSelection;
  /** Whether the group disables every button in it */
  disabled: () => boolean;
  /** Whether trailing buttons that don't fit go into a menu, and the most that show */
  overflow: () => OverflowSettings;
  /** Whether the button with this value is selected. */
  isSelected: (value: ButtonGroupValue) => boolean;
  /**
   * Requests turning the button with this value on or off. The group applies its selection rules:
   * a single selection turns the previous button off, and `required` keeps the last one on.
   */
  select: (value: ButtonGroupValue, selected: boolean) => void;
}

/**
 * What a button group gives the buttons in it, as the adapter finds the group around a button
 * (`createButton`'s and `createIconButton`'s `group`)
 */
export type ButtonGroupContext = Pick<
  ButtonGroupApi,
  'size' | 'shape' | 'selection' | 'disabled' | 'isSelected' | 'select'
>;

/** A button group: its parts, its selection, and what it gives the buttons in it */
export function createButtonGroup(options: ButtonGroupOptions): ButtonGroupApi {
  const props = () => resolveProps(buttonGroupDefaults, options.props());

  const isSelected = (value: ButtonGroupValue) => isInSelection(props(), value);

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-button-group',
          role: 'group',
          'data-variant': p.variant,
          'data-size': p.size,
          'data-shape': p.shape,
          'data-overflow': p.overflow ? '' : undefined,
          'data-overflowing': options.overflowing?.() ? '' : undefined,
          // The buttons inherit both, unless they set their own.
          style: partStyle({
            ...accentVars(p.color, { button: true }),
            ...densityVars(p.density),
          }),
        };
      },
    },
    size: () => props().size,
    shape: () => props().shape,
    selection: () => props().selection,
    disabled: () => props().disabled,
    overflow: () => ({
      enabled: props().overflow,
      maxItems: props().maxItems,
      indicatorVariant: 'filled',
    }),
    isSelected,
    select(value, selected) {
      const next = nextSelection(props(), value, selected);
      if (next) options.onChange(next.selected);
    },
  };
}
