// M3 Expressive navigation bars, the flexible navigation bar: the app's three to five main
// destinations in a row along the bottom of the window, 64px high. Props, parts, and the active
// destination.
//
// - Each destination is an icon and its label, under the icon (vertical items) or beside it
//   (horizontal items). `layout` picks them, or the window's width does: vertical in a compact
//   window, horizontal from a medium one, 600px wide and up.
// - The active destination is the item whose `value` is the bar's `active`. A press on another
//   item asks for its value (`onChange`).

import { accentVars, type AccentColor } from '../accent/accent';
import type { NavigationBarMessages } from '../locale/messages';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { createDestination } from '../utils/destination';
import { resolveProps } from '../utils/object';
import { partStyle } from '../utils/style';

/** Identifies a destination: the active one's is the bar's `active`. */
export type NavigationBarValue = string | number;

/**
 * How the destinations are laid out: by the window's width (`'auto'`), vertical in a compact window
 * and horizontal from a medium one; or always one of the two.
 */
export const NAVIGATION_BAR_LAYOUTS = ['auto', 'vertical', 'horizontal'] as const;
export type NavigationBarLayout = (typeof NAVIGATION_BAR_LAYOUTS)[number];

export interface NavigationBarProps {
  /** The value of the active destination's item */
  active?: NavigationBarValue;
  /** Defaults to `'auto'`. */
  layout?: NavigationBarLayout;
  /** Names the navigation for assistive technology. */
  label?: string;
  /**
   * The theme color the active destination takes in place of secondary and secondary container:
   * `'primary'`, `'tertiary'`, `'error'`, or a static color of the theme. An item's own `color`
   * comes before it.
   */
  color?: AccentColor;
  /**
   * Hides the bar as the content scrolls down, and brings it back as the content scrolls up
   * (`attachNavigationBar`). Defaults to false.
   */
  hideOnScroll?: boolean;
}

export const navigationBarDefaults = {
  layout: 'auto',
  hideOnScroll: false,
} satisfies Required<Pick<NavigationBarProps, 'layout' | 'hideOnScroll'>>;

export interface NavigationBarOptions {
  props: () => NavigationBarProps;
  /** Called with the value of the destination a press asks for. */
  onChange: (active: NavigationBarValue) => void;
}

export interface NavigationBarParts {
  /** The bar, a `<nav>`, as wide as the window */
  root: () => PartAttrs;
  /** A list of the items */
  items: () => PartAttrs;
}

/** The bar: a navigation landmark around a list of the items */
export const navigationBarSkeleton: PartNode<keyof NavigationBarParts> = {
  part: 'root',
  tag: 'nav',
  children: [{ part: 'items', tag: 'ul', content: true }],
};

export interface NavigationBarApi {
  parts: NavigationBarParts;
  /** Whether the item with this value is the active destination */
  isActive: (value: NavigationBarValue | undefined) => boolean;
  /** A press on a destination: asks for its value, unless it is active already. */
  choose: (value: NavigationBarValue | undefined) => void;
  /** Whether it hides as the content scrolls down (`hideOnScroll`) */
  hidesOnScroll: () => boolean;
}

export function createNavigationBar(options: NavigationBarOptions): NavigationBarApi {
  const props = () => resolveProps(navigationBarDefaults, options.props());
  const isActive = (value: NavigationBarValue | undefined) =>
    value !== undefined && value === props().active;

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-navigation-bar',
          'aria-label': p.label,
          'data-layout': p.layout,
          style: partStyle(accentVars(p.color)),
        };
      },
      items: () => ({ class: 'rio-navigation-bar__items', role: 'list' }),
    },
    isActive,
    choose(value) {
      if (value !== undefined && !isActive(value)) options.onChange(value);
    },
    hidesOnScroll: () => props().hideOnScroll,
  };
}

// The items

export interface NavigationBarItemProps {
  /** Identifies the destination: the active one's is the bar's `active`. */
  value?: NavigationBarValue;
  /** The destination's name, under the icon or beside it */
  label: string;
  /** Makes the item a link to this address. */
  href?: string;
  /**
   * A badge on the icon: `true` for a small one, a dot, or a count or a short label for a large
   * one. Its text is read after the destination's name.
   */
  badge?: boolean | number | string;
  /** The language a badge's count is written in. The adapter resolves it. */
  locale?: string;
  /**
   * The theme color it takes while active, in place of secondary and secondary container:
   * `'primary'`, `'tertiary'`, `'error'`, or a static color of the theme. Without it, the spec's,
   * or the bar's color.
   */
  color?: AccentColor;
}

/** What an item needs from its bar */
export type NavigationBarContext = Pick<NavigationBarApi, 'isActive' | 'choose'>;

/** What the adapter has to put in the item */
export interface NavigationBarItemContent {
  /** An icon for the active destination, as a filled one, in place of the default one */
  activeIcon: boolean;
}

export interface NavigationBarItemOptions<E extends CancelableEvent = MouseEvent> {
  props: () => NavigationBarItemProps;
  /** The bar around the item, or none: on its own, it is never active, and chooses nothing. */
  bar?: () => NavigationBarContext | undefined;
  /** Without it, the item has only its icon. */
  content?: () => NavigationBarItemContent;
  messages: () => NavigationBarMessages;
  /** The app's own click on the destination, once the bar has chosen it */
  onClick?: (event: E) => void;
}

export interface NavigationBarItemParts {
  /** An `<li>` in the bar's list */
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

type NavigationBarItemPart = keyof NavigationBarItemParts;

/** An item: the action holds the active indicator, the icon, and the label. */
export const navigationBarItemSkeleton = (
  tag: 'a' | 'button',
): PartNode<NavigationBarItemPart> => ({
  part: 'root',
  tag: 'li',
  children: [
    {
      part: 'action',
      tag,
      children: [
        {
          part: 'content',
          tag: 'span',
          children: [
            { part: 'indicator', tag: 'span' },
            { part: 'state', tag: 'span' },
            { part: 'icon', tag: 'span', content: true },
            { part: 'label', tag: 'span', content: true },
          ],
        },
      ],
    },
  ],
});

/** Each item's skeleton, made once, so `skeleton()` gives the same one each time */
const itemLinkSkeleton = navigationBarItemSkeleton('a');
const itemButtonSkeleton = navigationBarItemSkeleton('button');

export interface NavigationBarItemApi<E extends CancelableEvent = MouseEvent> {
  parts: NavigationBarItemParts;
  /** Whether it is the active destination */
  active: () => boolean;
  /** Whether the action is a link, an `<a>` (`navigationBarItemSkeleton('a')`) */
  isLink: () => boolean;
  /** `navigationBarItemSkeleton`'s, with an `<a>` or a `<button>` as `isLink()` says */
  skeleton: () => PartNode<NavigationBarItemPart>;
  /** Whether the icon is the one for the active destination */
  showsActiveIcon: () => boolean;
  /** Whether the icon has a badge, which the adapter draws with `badgeValue()` */
  showsBadge: () => boolean;
  /** What a large badge shows, or `undefined` for a small one */
  badgeValue: () => number | string | undefined;
  /** Attach to the action's `click`: it chooses the destination and reports it (`onClick`). */
  handleClick: (event: E) => void;
}

const NO_ITEM_CONTENT: NavigationBarItemContent = { activeIcon: false };

export function createNavigationBarItem<E extends CancelableEvent = MouseEvent>(
  options: NavigationBarItemOptions<E>,
): NavigationBarItemApi<E> {
  const destination = createDestination({
    props: options.props,
    isActive: (value) => options.bar?.()?.isActive(value) ?? false,
    newNotification: () => options.messages().newNotification,
    activeIcon: () => (options.content?.() ?? NO_ITEM_CONTENT).activeIcon,
  });

  return {
    parts: {
      root: () => ({
        class: 'rio-navigation-bar__item',
        style: partStyle(accentVars(options.props().color)),
      }),
      action: () => destination.action('rio-navigation-bar__action'),
      content: () => ({ class: 'rio-navigation-bar__content' }),
      indicator: () => ({ class: 'rio-navigation-bar__indicator' }),
      state: () => ({
        class: 'rio-navigation-bar__state rio-focus-ring-target',
        'data-focus-ring': 'inner',
      }),
      icon: () => ({ class: 'rio-navigation-bar__icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-navigation-bar__label' }),
    },
    active: destination.active,
    isLink: destination.isLink,
    skeleton: () => (destination.isLink() ? itemLinkSkeleton : itemButtonSkeleton),
    showsActiveIcon: destination.showsActiveIcon,
    showsBadge: destination.showsBadge,
    badgeValue: destination.badgeValue,
    handleClick(event) {
      options.bar?.()?.choose(options.props().value);
      options.onClick?.(event);
    },
  };
}
