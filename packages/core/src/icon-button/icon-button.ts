import type { AccentColor } from '../accent/accent';
import type { ButtonGroupContext, ButtonGroupValue } from '../button-group/button-group';
import {
  createButton,
  inButtonGroup,
  indicatorProps,
  type ButtonIndicatorKind,
  type ButtonIndicatorProps,
  type ButtonShape,
  type ButtonSize,
  type ButtonVariant,
} from '../button/button';
import type { Density } from '../density/density';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';

export const ICON_BUTTON_VARIANTS = ['filled', 'tonal', 'outlined', 'standard'] as const;
export type IconButtonVariant = (typeof ICON_BUTTON_VARIANTS)[number];

/** M3E icon button widths. `default` makes a square (or circle) as wide as it is tall. */
export const ICON_BUTTON_WIDTHS = ['narrow', 'default', 'wide'] as const;
export type IconButtonWidth = (typeof ICON_BUTTON_WIDTHS)[number];

export interface IconButtonProps {
  /**
   * The accessible name. It should describe the action, such as "Add to favorites", not the icon,
   * such as "Heart".
   */
  label: string;
  /** Defaults to `'filled'`, the spec's default. */
  variant?: IconButtonVariant;
  /** Defaults to `'small'`. */
  size?: ButtonSize;
  /** Defaults to `'default'`. */
  width?: IconButtonWidth;
  /** Defaults to `'round'`. */
  shape?: ButtonShape;
  /** The theme color its accent takes, in place of the spec's, as on the button. */
  color?: AccentColor;
  /**
   * Density, 0 to -3: each step takes 4px off its height and its width, down to 24px, and off its
   * 48px target. Without it, the density around it, as on the button.
   */
  density?: Density;
  /** Makes it a toggle button, which reports `selected` changes. All four variants can toggle. */
  toggle?: boolean;
  /** Whether a toggle button is on. */
  selected?: boolean;
  /** Native disabled: not focusable and not pressable. This is the spec's behavior. */
  disabled?: boolean;
  /** Disabled but still focusable, as on the button. Deviates from the spec. */
  softDisabled?: boolean;
  /**
   * Shows that the button's action is under way, with an indicator in the icon's place. The button
   * takes no clicks meanwhile, and keeps its focus and its colors, as on the button.
   */
  loading?: boolean;
  /** Defaults to `'button'`, so it doesn't submit a form by accident. */
  type?: 'button' | 'submit' | 'reset';
  /** Makes it a link to this address, as on the button. */
  href?: string;
  /** Identifies the button inside a button group that keeps a selection, as on the button. */
  value?: ButtonGroupValue;
}

export const iconButtonDefaults = {
  variant: 'filled',
  size: 'small',
  width: 'default',
  shape: 'round',
  toggle: false,
  selected: false,
  disabled: false,
  softDisabled: false,
  loading: false,
  type: 'button',
} satisfies Omit<Required<IconButtonProps>, 'label' | 'color' | 'value' | 'href' | 'density'>;

/** The icon's size in each icon button, in px, which the stylesheet gives it (`--_icon-size`) */
const ICON_SIZES: Record<ButtonSize, number> = {
  xsmall: 20,
  small: 24,
  medium: 24,
  large: 32,
  xlarge: 40,
};

/** What the adapter has to put in the icon button, which only the adapter can see. */
export interface IconButtonContent {
  /** Whether there is an icon for the selected state. */
  selectedIcon: boolean;
}

export interface IconButtonOptions<E extends CancelableEvent = MouseEvent> {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => IconButtonProps;
  /** Returns what content the adapter has. Without it, there is no selected icon. */
  content?: () => IconButtonContent;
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

/**
 * The icon button's markup, part by part. `iconButtonSkeleton` says how the adapter nests them.
 */
export interface IconButtonParts {
  root: () => PartAttrs;
  /** Extends small icon buttons to the target, 48px, less with density. */
  touch: () => PartAttrs;
  /** Holds the indicator while the button is loading, in the icon's place. */
  loading: () => PartAttrs;
  icon: () => PartAttrs;
}

/** The decisions the icon button's skeleton uses */
type IconButtonDecision = 'showsLoading' | 'showsIcon';

/**
 * How the adapter renders the icon button's parts. The loading part holds the indicator, which the
 * adapter renders with `indicator()`'s props, and the icon the selected icon when
 * `showsSelectedIcon()`, otherwise the default one.
 */
export const iconButtonSkeleton: PartNode<keyof IconButtonParts, IconButtonDecision> = {
  part: 'root',
  tag: 'button',
  children: [
    { part: 'touch', tag: 'span' },
    { part: 'loading', tag: 'span', when: 'showsLoading', content: true },
    { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
  ],
};

/** The same parts in an `<a>`, while `isLink()` */
export const iconButtonLinkSkeleton: PartNode<keyof IconButtonParts, IconButtonDecision> = {
  ...iconButtonSkeleton,
  tag: 'a',
};

export interface IconButtonApi<E extends CancelableEvent = MouseEvent> {
  parts: IconButtonParts;
  /** Whether to render the loading part. */
  showsLoading: () => boolean;
  /** The props of the indicator in the loading part, by which one the adapter shows. */
  indicator: (kind: ButtonIndicatorKind) => ButtonIndicatorProps;
  /** Whether to render the icon part: unless the button is loading. */
  showsIcon: () => boolean;
  /** Whether the icon part shows the selected icon instead of the default one. */
  showsSelectedIcon: () => boolean;
  /** Whether the root is an `<a>` (`iconButtonLinkSkeleton`) rather than a `<button>`. */
  isLink: () => boolean;
  /** `iconButtonSkeleton`, or `iconButtonLinkSkeleton` while `isLink()` */
  skeleton: () => PartNode<keyof IconButtonParts, IconButtonDecision>;
  /** Whether it is selected, if it toggles now: `undefined` for one that doesn't, as a link. */
  toggleState: () => boolean | undefined;
  /** Whether it can't be used now: disabled, soft-disabled, or loading. */
  blocked: () => boolean;
  /** Attach to the root element's `click`. */
  handleClick: (event: E) => void;
}

/** An icon button: its parts, its toggle's state and selected icon, and its click */
export function createIconButton<E extends CancelableEvent = MouseEvent>(
  options: IconButtonOptions<E>,
): IconButtonApi<E> {
  // The defaults go under the group's size and shape, which go under its own (`inButtonGroup`).
  const props = () =>
    resolveProps(iconButtonDefaults, inButtonGroup(options.props(), options.group?.()));
  // An icon button behaves exactly like a button. The button only reads `variant` to write
  // `data-variant` and to keep text buttons from toggling, and no icon button variant is `text`.
  // It hands a toggle's state to the group that keeps it.
  const button = createButton<E>({
    props: () => {
      const p = props();
      // The indicator takes the icon's place, the only one there is.
      const loading = p.loading ? 'leading' : false;
      return { ...p, loading, variant: p.variant as ButtonVariant };
    },
    content: () => ({ icon: true }),
    onClick: options.onClick,
    onChange: options.onChange,
    group: options.group,
  });

  return {
    parts: {
      root() {
        const p = props();
        const root = button.parts.root();
        return {
          ...root,
          class: `${root.class} rio-icon-button`,
          'aria-label': p.label,
          'data-width': p.width,
          'data-variant': p.variant,
        };
      },
      touch: button.parts.touch,
      loading: button.parts.loading,
      icon: button.parts.icon,
    },
    showsLoading: button.showsLoading,
    indicator: (kind) => indicatorProps(kind, ICON_SIZES[props().size]),
    showsIcon: button.showsIcon,
    showsSelectedIcon() {
      const p = props();
      // A link can't toggle.
      return !!(p.toggle && p.selected && !button.isLink() && options.content?.().selectedIcon);
    },
    isLink: button.isLink,
    skeleton: () => (button.isLink() ? iconButtonLinkSkeleton : iconButtonSkeleton),
    toggleState: button.toggleState,
    blocked: button.blocked,
    handleClick: button.handleClick,
  };
}
