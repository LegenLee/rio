// A navigation destination, as the navigation rail's and the navigation bar's items have it: the
// active one or not, a link or a button, and a badge whose text is read after its name; and the
// item that holds it, its parts under the bar's or the rail's classes.

import { accentVars, type AccentColor } from '../accent/accent';
import type { CancelableEvent, PartAttrs } from '../parts';
import { createBadgedName, type ItemBadge, type ItemBadgeProps } from '../badge/item-badge';
import { linkAttrs } from '../utils/link';
import { partStyle } from '../utils/style';

/** Identifies a destination: the active one's is its navigation's `active`. */
export type DestinationValue = string | number;

export interface DestinationProps {
  value?: DestinationValue;
  /** The destination's name */
  label: string;
  /** Makes it a link to this address. */
  href?: string;
  /**
   * `true` for a small badge, a count or a short label for a large one, or the badge's own props
   */
  badge?: ItemBadge;
  /** The language a badge's count is written in */
  locale?: string;
}

export interface DestinationOptions {
  props: () => DestinationProps;
  /** Whether the destination with this value is the active one */
  isActive: (value: DestinationValue | undefined) => boolean;
  /** What a small badge says, read after the destination's name */
  newNotification: () => string;
  /** Whether the adapter has an icon for the active destination */
  activeIcon: () => boolean;
}

export interface Destination {
  active: () => boolean;
  /** Whether the action is a link, an `<a>` */
  isLink: () => boolean;
  /** Whether the icon is the one for the active destination */
  showsActiveIcon: () => boolean;
  showsBadge: () => boolean;
  /** The props of the badge to draw, `{}` for a small one */
  badgeProps: () => ItemBadgeProps | undefined;
  /** The action's attributes, with its class: a link or a button, and the current page */
  action: (className: string) => PartAttrs;
}

/** A navigation destination: whether it is the active one, and its action, a link or a button */
export function createDestination(options: DestinationOptions): Destination {
  const active = () => options.isActive(options.props().value);
  const isLink = () => options.props().href !== undefined;
  // The destination's name, with the badge's text after it
  const { showsBadge, badgeProps, name } = createBadgedName(options.props, options.newNotification);

  return {
    active,
    isLink,
    showsActiveIcon: () => active() && options.activeIcon(),
    showsBadge,
    badgeProps,
    action: (className) => ({
      class: className,
      ...(isLink() ? linkAttrs({ href: options.props().href }) : { type: 'button' }),
      'aria-label': name(),
      'aria-current': active() ? 'page' : undefined,
      'data-active': active() ? '' : undefined,
    }),
  };
}

// A navigation bar's or rail's item: its destination, its parts, and its click

/** A navigation bar's or rail's item */
export interface DestinationItemProps {
  /** Identifies the destination: its bar's or rail's selection names the active one by it. */
  value?: DestinationValue;
  /** The destination's name, under the icon or beside it */
  label: string;
  /** Makes the item a link to this address. */
  href?: string;
  /**
   * A badge on the icon: `true` for a small one, a dot, a count or a short label for a large one,
   * or the badge's own props, for its `max`, its `color`, or its `variant`. Its text is read after
   * the destination's name.
   */
  badge?: ItemBadge;
  // The adapter resolves it.
  /** The language a badge's count is written in */
  locale?: string;
  /**
   * The theme color it takes while active, in place of secondary and secondary container:
   * `'primary'`, `'tertiary'`, `'error'`, or a static color of the theme. Without it, the spec's,
   * or its bar's or rail's color.
   */
  color?: AccentColor;
}

/** What the adapter has to put in the item */
export interface DestinationItemContent {
  /** An icon for the active destination, as a filled one, in place of the default one */
  activeIcon: boolean;
}

export interface DestinationItemParts {
  /** An `<li>` in the bar's or the rail's list */
  root: () => PartAttrs;
  /** The `<a>` or the `<button>`: what a press lands on */
  action: () => PartAttrs;
  /** The icon and the label, which the active indicator sits behind */
  content: () => PartAttrs;
  /** The active indicator, a pill */
  indicator: () => PartAttrs;
  /** Over it, the state layer, the press ripple, and the focus ring, in the indicator's shape */
  state: () => PartAttrs;
  /** Holds the icon, with the badge on it */
  icon: () => PartAttrs;
  /** The destination's name */
  label: () => PartAttrs;
}

export interface DestinationItemApi<E extends CancelableEvent = MouseEvent> {
  parts: DestinationItemParts;
  /** Whether it is the active destination */
  active: () => boolean;
  /** Whether the action is a link, an `<a>` */
  isLink: () => boolean;
  /** Whether the icon is the one for the active destination */
  showsActiveIcon: () => boolean;
  /** Whether the icon has a badge, which the adapter draws with `badgeProps()` */
  showsBadge: () => boolean;
  /** The props of the badge to draw, `{}` for a small one */
  badgeProps: () => ItemBadgeProps | undefined;
  /** Attach to the action's `click`: it chooses the destination and reports it (`onClick`). */
  handleClick: (event: E) => void;
}

const NO_ITEM_CONTENT: DestinationItemContent = { activeIcon: false };

/** A navigation bar's or rail's item, whose parts take the classes given */
export function createDestinationItem<E extends CancelableEvent = MouseEvent>(
  classes: Record<keyof DestinationItemParts, string>,
  options: {
    props: () => DestinationItemProps;
    /** The bar or the rail around the item, or none: on its own, it is never active. */
    navigation: () =>
      | {
          isActive: (value: DestinationValue | undefined) => boolean;
          choose: (value: DestinationValue | undefined) => void;
        }
      | undefined;
    content?: () => DestinationItemContent;
    /** What a small badge says, read after the destination's name */
    newNotification: () => string;
    onClick?: (event: E) => void;
  },
): DestinationItemApi<E> {
  const destination = createDestination({
    props: options.props,
    isActive: (value) => options.navigation()?.isActive(value) ?? false,
    newNotification: options.newNotification,
    activeIcon: () => (options.content?.() ?? NO_ITEM_CONTENT).activeIcon,
  });
  return {
    parts: {
      root: () => ({ class: classes.root, style: partStyle(accentVars(options.props().color)) }),
      action: () => destination.action(classes.action),
      content: () => ({ class: classes.content }),
      indicator: () => ({ class: classes.indicator }),
      state: () => ({
        class: `${classes.state} rio-focus-ring-target`,
        'data-focus-ring': 'inner',
      }),
      icon: () => ({ class: classes.icon, 'aria-hidden': 'true' }),
      label: () => ({ class: classes.label }),
    },
    active: destination.active,
    isLink: destination.isLink,
    showsActiveIcon: destination.showsActiveIcon,
    showsBadge: destination.showsBadge,
    badgeProps: destination.badgeProps,
    handleClick(event) {
      options.navigation()?.choose(options.props().value);
      options.onClick?.(event);
    },
  };
}
