// M3 Expressive navigation rails: the app's destinations in a column along the leading edge of the
// window, collapsed (96px wide, each icon over its label) or expanded (220px to 360px, each icon
// beside its label), with an optional menu button that switches between them and an optional FAB
// above the destinations. Props, parts, the active destination, and where the content goes.
//
// - The active destination is the item whose `value` is the rail's `active`. A press on another
//   item asks for its value (`onChange`).
// - An expanded rail is standard, beside the content, or modal (`modal`), over the content above a
//   scrim. A modal rail's content moves into its `<dialog>` from expanding until the closing motion
//   ends (`inModal`), while the rail keeps its collapsed room. A press on a destination collapses
//   a modal rail.
// - With `hideWhenCollapsed`, a collapsed rail takes no room and shows nothing: something else, as
//   a top app bar's menu button, expands it.
// - Sections hold destinations only an expanded rail shows, under an optional header.

import { accentVars, type AccentColor } from '../accent/accent';
import { createBadge } from '../badge/badge';
import type { NavigationRailMessages } from '../locale/messages';
import type { PartAttrs, PartNode } from '../parts';
import { linkAttrs } from '../utils/link';
import { resolveProps } from '../utils/object';
import { partStyle } from '../utils/style';

/** Identifies a destination: the active one's is the rail's `active`. */
export type NavigationRailValue = string | number;

/** Where the destinations sit: at the top, under the menu and the FAB, or centered below them. */
export const NAVIGATION_RAIL_ALIGNS = ['top', 'center'] as const;
export type NavigationRailAlign = (typeof NAVIGATION_RAIL_ALIGNS)[number];

/** The icons the menu button draws: one to expand the rail, one to collapse it */
export type NavigationRailMenuIcon = 'expand-rail' | 'collapse-rail';

export interface NavigationRailProps {
  /** The value of the active destination's item */
  active?: NavigationRailValue;
  /** Whether the rail is expanded. Defaults to `false`. */
  expanded?: boolean;
  /** Shows the expanded rail over the content, above a scrim, rather than beside it. */
  modal?: boolean;
  /** Makes the collapsed rail take no room and show nothing. */
  hideWhenCollapsed?: boolean;
  /** Where the destinations sit. Defaults to `'top'`. */
  align?: NavigationRailAlign;
  /** Shows the menu button, which expands and collapses the rail. */
  menu?: boolean;
  /** Names the navigation for assistive technology. */
  label?: string;
  /**
   * The theme color the active destination takes in place of secondary and secondary container:
   * `'primary'`, `'tertiary'`, `'error'`, or a static color of the theme. An item's own `color`
   * comes before it.
   */
  color?: AccentColor;
}

export const navigationRailDefaults = {
  expanded: false,
  modal: false,
  hideWhenCollapsed: false,
  align: 'top',
  menu: false,
} satisfies Required<
  Pick<NavigationRailProps, 'expanded' | 'modal' | 'hideWhenCollapsed' | 'align' | 'menu'>
>;

/** What the adapter has to put in the rail, which only the adapter can see */
export interface NavigationRailContent {
  /** A FAB above the destinations */
  fab: boolean;
}

export interface NavigationRailOptions {
  props: () => NavigationRailProps;
  /** Without it, the rail has no FAB. */
  content?: () => NavigationRailContent;
  /**
   * Whether the modal still shows, from expanding until `attachNavigationRail`'s `onModalClosed`,
   * which the adapter keeps: the content stays in it while it closes.
   */
  modalShown: () => boolean;
  messages: () => NavigationRailMessages;
  /** Called with the value of the destination a press asks for. */
  onChange: (active: NavigationRailValue) => void;
  /** The menu button, or a press on a destination in a modal rail, asks to expand or collapse. */
  onExpandedChange: (expanded: boolean) => void;
}

export interface NavigationRailParts {
  /** The rail in the layout: its room, collapsed or expanded, and its container */
  root: () => PartAttrs;
  /** A modal rail's `<dialog>`, which holds the content while it shows */
  modal: () => PartAttrs;
  /** The content, a `<nav>`: the header, then the destinations */
  panel: () => PartAttrs;
  /** Holds the menu button and the FAB, above the destinations */
  header: () => PartAttrs;
  /** Holds the menu button the adapter renders (`menuButton()`, `menuIcon()`, `toggle()`) */
  menu: () => PartAttrs;
  /** Holds the app's FAB */
  fab: () => PartAttrs;
  /** A list of the items, and of the sections */
  items: () => PartAttrs;
}

type NavigationRailPart = keyof NavigationRailParts;
type NavigationRailWhen = 'showsModal' | 'showsHeader' | 'showsMenu' | 'showsFab';

const panelSkeleton: PartNode<NavigationRailPart, NavigationRailWhen> = {
  part: 'panel',
  tag: 'nav',
  children: [
    {
      part: 'header',
      tag: 'div',
      when: 'showsHeader',
      children: [
        { part: 'menu', tag: 'div', when: 'showsMenu', content: true },
        { part: 'fab', tag: 'div', when: 'showsFab', content: true },
      ],
    },
    { part: 'items', tag: 'ul', content: true },
  ],
};

/** The rail with its content in place: a modal rail's `<dialog>` is empty. */
export const navigationRailSkeleton: PartNode<NavigationRailPart, NavigationRailWhen> = {
  part: 'root',
  tag: 'div',
  children: [{ part: 'modal', tag: 'dialog', when: 'showsModal' }, panelSkeleton],
};

/** A modal rail while the modal shows: the content is in its `<dialog>`. */
export const modalNavigationRailSkeleton: PartNode<NavigationRailPart, NavigationRailWhen> = {
  part: 'root',
  tag: 'div',
  children: [{ part: 'modal', tag: 'dialog', children: [panelSkeleton] }],
};

export interface NavigationRailApi extends Record<NavigationRailWhen, () => boolean> {
  parts: NavigationRailParts;
  expanded: () => boolean;
  /** Whether the modal is open: an expanded modal rail. Pass it to `attachNavigationRail`'s `sync`. */
  modalOpen: () => boolean;
  /** Whether the content is in the modal, from expanding until the closing motion ends */
  inModal: () => boolean;
  /** `modalNavigationRailSkeleton` or `navigationRailSkeleton`, as the content is placed */
  skeleton: () => PartNode<NavigationRailPart, NavigationRailWhen>;
  /** Whether the item with this value is the active destination */
  isActive: (value: NavigationRailValue | undefined) => boolean;
  /**
   * A press on a destination: asks for its value, unless it is active already, and collapses a
   * modal rail.
   */
  choose: (value: NavigationRailValue | undefined) => void;
  /** The menu button's press: expands the rail, or collapses it. */
  toggle: () => void;
  /** Attributes for the menu button the adapter renders in `menu` */
  menuButton: () => PartAttrs;
  /** The icon the menu button draws: to expand the rail, or to collapse it */
  menuIcon: () => NavigationRailMenuIcon;
}

const NO_CONTENT: NavigationRailContent = { fab: false };

export function createNavigationRail(options: NavigationRailOptions): NavigationRailApi {
  const props = () => resolveProps(navigationRailDefaults, options.props());
  const content = () => options.content?.() ?? NO_CONTENT;
  const expanded = () => props().expanded;
  const showsModal = () => props().modal;
  const modalOpen = () => showsModal() && expanded();
  const inModal = () => showsModal() && (modalOpen() || options.modalShown());
  const showsMenu = () => props().menu;
  const showsFab = () => content().fab;
  /** Whether the rail takes its expanded room in the layout: a standard expanded rail */
  const wide = () => expanded() && !props().modal;
  const isActive = (value: NavigationRailValue | undefined) =>
    value !== undefined && value === props().active;

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-navigation-rail',
          'data-expanded': wide() ? '' : undefined,
          // No room, and nothing shown, unless it is expanded beside the content
          'data-hidden': p.hideWhenCollapsed && !wide() ? '' : undefined,
          'data-align': p.align,
          style: partStyle(accentVars(p.color)),
        };
      },
      modal: () => ({
        class: 'rio-navigation-rail__modal',
        'aria-label': props().label ?? options.messages().navigation,
        // Dialogs start from the theme's colors (`base/accent.css`); the rail's goes on.
        style: partStyle(accentVars(props().color)),
      }),
      panel: () => ({
        class: 'rio-navigation-rail__panel',
        'aria-label': props().label,
        // A rail that hides never shows its content collapsed, so it keeps it expanded, as the rail
        // or its modal closes.
        'data-expanded': expanded() || props().hideWhenCollapsed ? '' : undefined,
      }),
      header: () => ({ class: 'rio-navigation-rail__header' }),
      menu: () => ({ class: 'rio-navigation-rail__menu' }),
      fab: () => ({ class: 'rio-navigation-rail__fab' }),
      items: () => ({ class: 'rio-navigation-rail__items', role: 'list' }),
    },
    showsModal,
    showsHeader: () => showsMenu() || showsFab(),
    showsMenu,
    showsFab,
    expanded,
    modalOpen,
    inModal,
    skeleton: () => (inModal() ? modalNavigationRailSkeleton : navigationRailSkeleton),
    isActive,
    choose(value) {
      if (value !== undefined && !isActive(value)) options.onChange(value);
      if (modalOpen()) options.onExpandedChange(false);
    },
    toggle: () => options.onExpandedChange(!expanded()),
    menuButton: () => ({ 'aria-expanded': String(expanded()) }),
    menuIcon: () => (expanded() ? 'collapse-rail' : 'expand-rail'),
  };
}

// The items

export interface NavigationRailItemProps {
  /** Identifies the destination: the active one's is the rail's `active`. */
  value?: NavigationRailValue;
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
   * or the rail's color.
   */
  color?: AccentColor;
}

/** What an item needs from its rail */
export type NavigationRailContext = Pick<NavigationRailApi, 'isActive' | 'choose'>;

/** What the adapter has to put in the item */
export interface NavigationRailItemContent {
  /** An icon for the active destination, as a filled one, in place of the default one */
  activeIcon: boolean;
}

export interface NavigationRailItemOptions {
  props: () => NavigationRailItemProps;
  rail: () => NavigationRailContext;
  /** Without it, the item has only its icon. */
  content?: () => NavigationRailItemContent;
  messages: () => NavigationRailMessages;
}

export interface NavigationRailItemParts {
  /** An `<li>` in the rail's list */
  root: () => PartAttrs;
  /** The `<a>` or the `<button>`, as wide as the rail: what a press lands on */
  action: () => PartAttrs;
  /** The icon and the label, which the active indicator sits behind */
  content: () => PartAttrs;
  /** The active indicator, a pill */
  indicator: () => PartAttrs;
  /** Over it, the state layer, the press ripple, and the focus ring, in the indicator's shape */
  state: () => PartAttrs;
  /** Holds the icon, with the badge on it */
  icon: () => PartAttrs;
  /** The destination's name, beside the icon in the expanded rail: the one read out */
  label: () => PartAttrs;
  /** The name again, under the icon in the collapsed rail, hidden from assistive technology */
  underLabel: () => PartAttrs;
}

type NavigationRailItemPart = keyof NavigationRailItemParts;

/**
 * An item: the action holds the active indicator, the icon, and the label beside it, then the label
 * under it. The rail shows one or the other, and fades between them as it expands or collapses.
 */
export const navigationRailItemSkeleton = (
  tag: 'a' | 'button',
): PartNode<NavigationRailItemPart> => ({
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
        { part: 'underLabel', tag: 'span', content: true },
      ],
    },
  ],
});

export interface NavigationRailItemApi {
  parts: NavigationRailItemParts;
  /** Whether it is the active destination */
  active: () => boolean;
  /** Whether the action is a link, an `<a>` (`navigationRailItemSkeleton('a')`) */
  isLink: () => boolean;
  /** Whether the icon is the one for the active destination */
  showsActiveIcon: () => boolean;
  /** Whether the icon has a badge, which the adapter draws with `badgeValue()` */
  showsBadge: () => boolean;
  /** What a large badge shows, or `undefined` for a small one */
  badgeValue: () => number | string | undefined;
  /** Attach to the action's `click`. Returns whether the app's own click should run. */
  handleClick: (event: { preventDefault(): void }) => boolean;
}

const NO_ITEM_CONTENT: NavigationRailItemContent = { activeIcon: false };

export function createNavigationRailItem(
  options: NavigationRailItemOptions,
): NavigationRailItemApi {
  const props = () => options.props();
  const content = () => options.content?.() ?? NO_ITEM_CONTENT;
  const active = () => options.rail().isActive(props().value);
  const isLink = () => props().href !== undefined;
  const showsBadge = () => {
    const { badge } = props();
    return badge !== undefined && badge !== false && badge !== '';
  };
  const badgeValue = () => {
    const { badge } = props();
    return typeof badge === 'number' || typeof badge === 'string' ? badge : undefined;
  };
  // The badge's text as it shows, a count in the language's digits up to its max
  const badge = createBadge({ props: () => ({ value: badgeValue(), locale: props().locale }) });
  /** The destination's name, with the badge's text after it */
  const name = () => {
    if (!showsBadge()) return undefined;
    return `${props().label}, ${badge.label() ?? options.messages().newNotification}`;
  };

  return {
    parts: {
      root: () => ({
        class: 'rio-navigation-rail__item',
        style: partStyle(accentVars(props().color)),
      }),
      action() {
        const p = props();
        return {
          class: 'rio-navigation-rail__action',
          ...(isLink() ? linkAttrs({ href: p.href }) : { type: 'button' }),
          'aria-label': name(),
          'aria-current': active() ? 'page' : undefined,
          'data-active': active() ? '' : undefined,
        };
      },
      content: () => ({ class: 'rio-navigation-rail__content' }),
      state: () => ({
        class: 'rio-navigation-rail__state rio-focus-ring-target',
        'data-focus-ring': 'inner',
      }),
      indicator: () => ({ class: 'rio-navigation-rail__indicator' }),
      icon: () => ({ class: 'rio-navigation-rail__icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-navigation-rail__label' }),
      underLabel: () => ({ class: 'rio-navigation-rail__under-label', 'aria-hidden': 'true' }),
    },
    active,
    isLink,
    showsActiveIcon: () => active() && content().activeIcon,
    showsBadge,
    badgeValue,
    handleClick() {
      options.rail().choose(props().value);
      return true;
    },
  };
}

// The sections

export interface NavigationRailSectionProps {
  /** The header over the section's destinations */
  label?: string;
}

export interface NavigationRailSectionOptions {
  props: () => NavigationRailSectionProps;
  /** An id for the header, unique in the document, which names the section's list. The adapter makes it. */
  ids: { label: string };
}

export interface NavigationRailSectionParts {
  /** An `<li>` in the rail's list, which only an expanded rail shows */
  root: () => PartAttrs;
  /** The header */
  label: () => PartAttrs;
  /** A list of the section's items */
  items: () => PartAttrs;
}

type NavigationRailSectionPart = keyof NavigationRailSectionParts;

/** A section: its header, then a list of its items */
export const navigationRailSectionSkeleton: PartNode<NavigationRailSectionPart, 'showsLabel'> = {
  part: 'root',
  tag: 'li',
  children: [
    { part: 'label', tag: 'span', when: 'showsLabel', content: true },
    { part: 'items', tag: 'ul', content: true },
  ],
};

export interface NavigationRailSectionApi {
  parts: NavigationRailSectionParts;
  showsLabel: () => boolean;
}

export function createNavigationRailSection(
  options: NavigationRailSectionOptions,
): NavigationRailSectionApi {
  const showsLabel = () => !!options.props().label;
  return {
    parts: {
      root: () => ({ class: 'rio-navigation-rail__section' }),
      label: () => ({ class: 'rio-navigation-rail__section-label', id: options.ids.label }),
      items: () => ({
        class: 'rio-navigation-rail__section-items',
        role: 'list',
        'aria-labelledby': showsLabel() ? options.ids.label : undefined,
      }),
    },
    showsLabel,
  };
}
