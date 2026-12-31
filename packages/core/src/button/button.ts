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

/** Where a loading button's indicator goes: in its icon's place, or in its label's. */
export const BUTTON_LOADING_POSITIONS = ['leading', 'center'] as const;
// `Extract` names the values' type, string, for the adapters: a prop that takes a boolean too gets
// its runtime type from it in Vue's build.
export type ButtonLoadingPosition = Extract<(typeof BUTTON_LOADING_POSITIONS)[number], string>;

/** Whether a button is loading, and where its indicator goes. `true` is `'center'`. */
export type ButtonLoading = boolean | ButtonLoadingPosition;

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
  /**
   * Shows that the button's action is under way. An indicator covers its icon and its label, which
   * keep their room, so its width stays (`true` or `'center'`), or takes its icon's place beside the
   * label (`'leading'`). The button takes no clicks meanwhile, and keeps its focus, its name, and
   * its colors, unless it is disabled or soft-disabled too.
   */
  loading?: ButtonLoading;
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
  loading: false,
  type: 'button',
} satisfies Omit<Required<ButtonProps>, 'color' | 'density' | 'value' | 'href'>;

/** The icon's size in each button, in px, which the stylesheet gives it (`--_icon-size`) */
const ICON_SIZES: Record<ButtonSize, number> = {
  xsmall: 20,
  small: 20,
  medium: 24,
  large: 32,
  xlarge: 40,
};

/** What a loading button shows: a circular progress indicator, or a loading indicator */
export type ButtonIndicatorKind = 'circular' | 'morphing';

/** The props a loading button gives its indicator, in px */
export interface ButtonIndicatorProps {
  size: number;
  /** A circular one's only */
  thickness?: number;
}

/**
 * The indicator's props in a button whose icon is `iconSize` px. A circular one is as large as the
 * icon, 3px thick, and from 32px the spec's 4px. A loading indicator's shape is: it takes 38dp of
 * the indicator's 48dp, so the indicator is that much larger.
 */
export function indicatorProps(kind: ButtonIndicatorKind, iconSize: number): ButtonIndicatorProps {
  return kind === 'circular'
    ? { size: iconSize, thickness: iconSize < 32 ? 3 : 4 }
    : { size: Math.round((iconSize * 48) / 38) };
}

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
  /** Holds the indicator while the button is loading, over the icon and the label or beside it. */
  loading: () => PartAttrs;
  icon: () => PartAttrs;
  label: () => PartAttrs;
}

/** The decisions the button's skeleton uses */
type ButtonDecision = 'showsLoading' | 'showsIcon';

/**
 * How the adapter renders the button's parts. The loading part holds the indicator, which the
 * adapter renders with `indicator()`'s props, and the icon the leading icon.
 */
export const buttonSkeleton: PartNode<keyof ButtonParts, ButtonDecision> = {
  part: 'root',
  tag: 'button',
  children: [
    { part: 'touch', tag: 'span' },
    // Before the icon and the label, which the stylesheet hides after it
    { part: 'loading', tag: 'span', when: 'showsLoading', content: true },
    { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
    { part: 'label', tag: 'span', content: true },
  ],
};

/** The same parts in an `<a>`, while `isLink()` */
export const buttonLinkSkeleton: PartNode<keyof ButtonParts, ButtonDecision> = {
  ...buttonSkeleton,
  tag: 'a',
};

export interface ButtonApi<E extends CancelableEvent = MouseEvent> {
  parts: ButtonParts;
  /** Whether to render the loading part. */
  showsLoading: () => boolean;
  /** The props of the indicator in the loading part, by which one the adapter shows. */
  indicator: (kind: ButtonIndicatorKind) => ButtonIndicatorProps;
  /** Whether to render the icon part: with an icon, unless the indicator is in its place. */
  showsIcon: () => boolean;
  /** Whether the root is an `<a>` (`buttonLinkSkeleton`) rather than a `<button>`. */
  isLink: () => boolean;
  /** `buttonSkeleton`, or `buttonLinkSkeleton` while `isLink()` */
  skeleton: () => PartNode<keyof ButtonParts, ButtonDecision>;
  /**
   * Whether it is selected, if it toggles now: `undefined` for a button that doesn't, as one
   * without `toggle`, a text button, or a link. As an overflow menu's item takes it.
   */
  toggleState: () => boolean | undefined;
  /** Whether it can't be used now: disabled, soft-disabled, or loading. */
  blocked: () => boolean;
  /** Attach to the root element's `click`. */
  handleClick: (event: E) => void;
}

const isLink = (p: ButtonProps) => p.href !== undefined;
const isToggle = (p: ButtonProps) => !!p.toggle && p.variant !== 'text' && !isLink(p);

/** Where the indicator goes, or none while the button isn't loading */
const loadingPosition = ({ loading }: ButtonProps): ButtonLoadingPosition | undefined =>
  loading === true ? 'center' : loading || undefined;

/** The props with loading as soft-disabled, since it stops the button the same way */
const withLoading = <P extends ButtonProps>(p: P): P =>
  p.loading ? { ...p, softDisabled: true } : p;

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
        // The stylesheet's disabled colors are for a button that is disabled, not for one that is
        // only loading: `aria-disabled` is on both.
        const states = {
          'data-disabled': isBlocked(p) ? '' : undefined,
          'data-loading': p.loading ? '' : undefined,
        };
        if (isLink(p)) {
          return {
            class: 'rio-button rio-state-layer rio-focus-ring',
            ...linkAttrs(withLoading(p)),
            'data-variant': p.variant,
            'data-size': p.size,
            'data-shape': p.shape,
            ...states,
            style: style(p),
          };
        }
        const toggle = isToggle(p);
        return {
          class: 'rio-button rio-state-layer rio-focus-ring',
          type: p.type,
          ...disabledAttrs(withLoading(p)),
          'aria-pressed': toggle ? String(p.selected) : undefined,
          'data-variant': p.variant,
          'data-size': p.size,
          'data-shape': p.shape,
          'data-selected': toggle ? String(p.selected) : undefined,
          ...states,
          style: style(p),
        };
      },
      touch: () => ({ class: 'rio-button__touch rio-touch-target', 'aria-hidden': 'true' }),
      // The label names the button, loading or not: an indicator's own name would add to it.
      loading: () => ({
        class: 'rio-button__loading',
        'aria-hidden': 'true',
        'data-position': loadingPosition(props()),
      }),
      // The icon only decorates; the label names the button.
      icon: () => ({ class: 'rio-button__icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-button__label' }),
    },
    showsLoading: () => !!props().loading,
    indicator: (kind) =>
      indicatorProps(kind, ICON_SIZES[resolveProps(buttonDefaults, props()).size]),
    showsIcon: () => !!options.content?.().icon && loadingPosition(props()) !== 'leading',
    isLink: () => isLink(props()),
    skeleton: () => (isLink(props()) ? buttonLinkSkeleton : buttonSkeleton),
    toggleState() {
      const p = resolveProps(buttonDefaults, props());
      return isToggle(p) ? !!p.selected : undefined;
    },
    blocked: () => isBlocked(withLoading(props())),
    handleClick(event) {
      const p = props();
      if (isBlocked(withLoading(p))) {
        // Keyboard and pointer clicks still reach a soft-disabled or loading button. Stop form
        // submission too.
        event.preventDefault();
        return;
      }
      options.onClick(event);
      if (isToggle(p)) onChange(!p.selected);
    },
  };
}
