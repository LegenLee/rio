import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import { partStyle } from '../utils/style';
import type { ButtonGroupContext, ButtonGroupValue } from '../button-group/button-group';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { disabledAttrs, isBlocked } from '../utils/disabled';
import { linkAttrs } from '../utils/link';
import { resolveProps } from '../utils/object';

export const BUTTON_VARIANTS = ['filled', 'tonal', 'outlined', 'elevated', 'text'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

/** M3E button sizes. `small` is the default. */
export const BUTTON_SIZES = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;
export type ButtonSize = (typeof BUTTON_SIZES)[number];

export const BUTTON_SHAPES = ['round', 'square'] as const;
export type ButtonShape = (typeof BUTTON_SHAPES)[number];

export interface ButtonProps {
  /** Defaults to `'filled'`. */
  variant?: ButtonVariant;
  /** Defaults to `'small'`. */
  size?: ButtonSize;
  /** Defaults to `'round'`. */
  shape?: ButtonShape;
  /**
   * The theme color its accent takes, in place of the spec's: `'error'`, `'tertiary'`, or a static
   * color of the theme. Without it, the button keeps the spec's colors, or the color of a button
   * group around it.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -3: each step takes 4px off its height, down to 24px, and off its 48px target.
   * Without it, the density of a button group around it, or the one around that (`--rio-density`).
   */
  density?: Density;
  /**
   * Makes it a toggle button, which reports `selected` changes. The spec has no toggle for text
   * buttons, so `toggle` is ignored on them.
   */
  toggle?: boolean;
  /** Whether a toggle button is on. */
  selected?: boolean;
  /** Native disabled: not focusable and not pressable. This is the spec's behavior. */
  disabled?: boolean;
  /**
   * Disabled but still focusable, so it stays discoverable, for example in a toolbar. Clicks are
   * blocked in JavaScript instead. This deviates from the spec, which says disabled components
   * can't be focused.
   */
  softDisabled?: boolean;
  /** Defaults to `'button'`, so a button inside a form doesn't submit it by accident. */
  type?: 'button' | 'submit' | 'reset';
  /**
   * Makes it a link to this address, an `<a>` that looks the same. A link can't toggle, and `type`
   * doesn't apply. Disabled, it keeps no `href`, so nothing can follow it.
   */
  href?: string;
  /**
   * Identifies the button inside a button group that keeps a selection. Such a group makes the
   * button a toggle and decides whether it is selected.
   */
  value?: ButtonGroupValue;
}

export const buttonDefaults = {
  variant: 'filled',
  size: 'small',
  shape: 'round',
  toggle: false,
  selected: false,
  disabled: false,
  softDisabled: false,
  type: 'button',
} satisfies Omit<Required<ButtonProps>, 'color' | 'density' | 'value' | 'href'>;

/** What the adapter has to put in the button, which only the adapter can see. */
export interface ButtonContent {
  /** Whether there is a leading icon. */
  icon: boolean;
}

export interface ButtonOptions<E extends CancelableEvent = MouseEvent> {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => ButtonProps;
  /** Returns what content the adapter has. Without it, the button has no icon. */
  content?: () => ButtonContent;
  /** Called for a click that isn't blocked, with the event `handleClick` got. */
  onClick: (event: E) => void;
  /**
   * Called after an unblocked click on a toggle button, with the requested value. In a group that
   * keeps the state (`group`), the group gets it instead.
   */
  onChange: (selected: boolean) => void;
  /**
   * The button group around it, as the adapter finds it, or none. In one, its own size and shape go
   * over the group's, the group's `disabled` over its own, and a group with a selection makes it a
   * toggle, selected as the group says, when it has a `value`.
   */
  group?: () => ButtonGroupContext | undefined;
}

/** What a button group fills in or decides of a button's props */
interface GroupedProps {
  size?: ButtonSize;
  shape?: ButtonShape;
  disabled?: boolean;
  toggle?: boolean;
  selected?: boolean;
  value?: ButtonGroupValue;
}

/** Whether the group keeps the button's state: one with a selection, and a button with a value */
const groupKeeps = (own: GroupedProps, group: ButtonGroupContext | undefined) =>
  !!group && group.selection() !== 'none' && own.value !== undefined;

/**
 * A button's props in a group: the group's size and shape under its own, the group's `disabled`
 * over its own, and, where the group keeps its state, a toggle the group says is selected or not.
 * Outside a group, its own. For `createButton` and `createIconButton`.
 */
export function inButtonGroup<P extends GroupedProps>(
  own: P,
  group: ButtonGroupContext | undefined,
): P {
  if (!group) return own;
  return {
    ...own,
    size: own.size ?? group.size(),
    shape: own.shape ?? group.shape(),
    disabled: own.disabled || group.disabled() || undefined,
    ...(groupKeeps(own, group) ? { toggle: true, selected: group.isSelected(own.value!) } : {}),
  };
}

/**
 * The button's markup, part by part. `buttonSkeleton` says how the adapter nests them.
 */
export interface ButtonParts {
  root: () => PartAttrs;
  /** Extends small buttons to the target, 48px, less with density. */
  touch: () => PartAttrs;
  icon: () => PartAttrs;
  label: () => PartAttrs;
}

/** How the adapter renders the button's parts. The icon holds the leading icon. */
export const buttonSkeleton: PartNode<keyof ButtonParts, 'showsIcon'> = {
  part: 'root',
  tag: 'button',
  children: [
    { part: 'touch', tag: 'span' },
    { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
    { part: 'label', tag: 'span', content: true },
  ],
};

/** The same parts in an `<a>`, while `isLink()` */
export const buttonLinkSkeleton: PartNode<keyof ButtonParts, 'showsIcon'> = {
  ...buttonSkeleton,
  tag: 'a',
};

export interface ButtonApi<E extends CancelableEvent = MouseEvent> {
  parts: ButtonParts;
  /** Whether to render the icon part. */
  showsIcon: () => boolean;
  /** Whether the root is an `<a>` (`buttonLinkSkeleton`) rather than a `<button>`. */
  isLink: () => boolean;
  /** `buttonSkeleton`, or `buttonLinkSkeleton` while `isLink()` */
  skeleton: () => PartNode<keyof ButtonParts, 'showsIcon'>;
  /**
   * Whether it is selected, if it toggles now: `undefined` for a button that doesn't, as one
   * without `toggle`, a text button, or a link. As an overflow menu's item takes it.
   */
  toggleState: () => boolean | undefined;
  /** Whether it can't be used now: disabled or soft-disabled. */
  blocked: () => boolean;
  /** Attach to the root element's `click`. */
  handleClick: (event: E) => void;
}

const isLink = (p: ButtonProps) => p.href !== undefined;
const isToggle = (p: ButtonProps) => !!p.toggle && p.variant !== 'text' && !isLink(p);

/** A button: its parts, its toggle's state, and its click */
export function createButton<E extends CancelableEvent = MouseEvent>(
  options: ButtonOptions<E>,
): ButtonApi<E> {
  const props = () => inButtonGroup(options.props(), options.group?.());
  /** A toggle's requested state: to the group that keeps it, or else to the adapter */
  const onChange = (selected: boolean) => {
    const own = options.props();
    const group = options.group?.();
    if (groupKeeps(own, group)) group!.select(own.value!, selected);
    else options.onChange(selected);
  };
  const style = (p: ButtonProps) =>
    partStyle({ ...accentVars(p.color, { button: true }), ...densityVars(p.density) });
  return {
    parts: {
      root() {
        /** Defaults under the given props, skipping props that are explicitly `undefined`. */
        const p = resolveProps(buttonDefaults, props());
        if (isLink(p)) {
          return {
            class: 'rio-button rio-state-layer rio-focus-ring',
            ...linkAttrs(p),
            'data-variant': p.variant,
            'data-size': p.size,
            'data-shape': p.shape,
            style: style(p),
          };
        }
        const toggle = isToggle(p);
        return {
          class: 'rio-button rio-state-layer rio-focus-ring',
          type: p.type,
          ...disabledAttrs(p),
          'aria-pressed': toggle ? String(p.selected) : undefined,
          'data-variant': p.variant,
          'data-size': p.size,
          'data-shape': p.shape,
          'data-selected': toggle ? String(p.selected) : undefined,
          style: style(p),
        };
      },
      touch: () => ({ class: 'rio-button__touch rio-touch-target', 'aria-hidden': 'true' }),
      // The icon only decorates; the label names the button.
      icon: () => ({ class: 'rio-button__icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-button__label' }),
    },
    showsIcon: () => !!options.content?.().icon,
    isLink: () => isLink(props()),
    skeleton: () => (isLink(props()) ? buttonLinkSkeleton : buttonSkeleton),
    toggleState() {
      const p = resolveProps(buttonDefaults, props());
      return isToggle(p) ? !!p.selected : undefined;
    },
    blocked: () => isBlocked(props()),
    handleClick(event) {
      const p = props();
      if (isBlocked(p)) {
        // Keyboard and pointer clicks still reach a soft-disabled button. Stop form submission too.
        event.preventDefault();
        return;
      }
      options.onClick(event);
      if (isToggle(p)) onChange(!p.selected);
    },
  };
}
