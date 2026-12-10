// M3 Expressive navigation rails: the app's destinations in a column along the leading edge of the
// window, collapsed (96px wide, each icon over its label) or expanded (220px to 360px, each icon
// beside its label), with an optional menu button that switches between them and an optional FAB
// above the destinations. Props, parts, the active destination, and where the content shows.
//
// - The active destination is the item whose `value` is the rail's `active`. A press on another
//   item asks for its value (`onChange`).
// - An expanded rail is standard, beside the content, or modal (`modal`), over the content above a
//   scrim. A modal rail's `<dialog>`, a sheet at the window's leading edge, holds the content
//   again, laid out expanded, from expanding until the closing motion ends (`showsModalContent`),
//   while the rail stays collapsed in its place. Nothing moves from one to the other, so the rail
//   can sit anywhere in the layout, under a top app bar, in a pane, or in a box in a page, and
//   each place renders its content where it is, on a server too. A press on a destination
//   collapses a modal rail.
// - With `hideWhenCollapsed`, a collapsed rail takes no room and shows nothing: something else, as
//   a top app bar's menu button, expands it.
// - Sections hold destinations only an expanded rail shows, under an optional header.

import { accentVars, type AccentColor } from '../accent/accent';
import type { NavigationRailMessages } from '../locale/messages';
import type { CancelableEvent, InnerButton, PartAttrs, PartNode } from '../parts';
import {
  createDestinationItem,
  type DestinationItemApi,
  type DestinationItemContent,
  type DestinationItemParts,
  type DestinationItemProps,
} from '../destination/destination';
import { resolveProps } from '../utils/object';
import { partStyle } from '../utils/style';

/** Identifies a destination: the active one's is the rail's `active`. */
export type NavigationRailValue = string | number;

/**
 * Where the destinations sit: at the top, under the menu and the FAB, or centered in the rail's
 * height, below them.
 */
export const NAVIGATION_RAIL_ALIGNS = ['top', 'center'] as const;
export type NavigationRailAlign = (typeof NAVIGATION_RAIL_ALIGNS)[number];

/** The icons the menu button draws: one to expand the rail, one to collapse it */
export type NavigationRailMenuIcon = 'expand-rail' | 'collapse-rail';

export interface NavigationRailProps {
  /** The value of the active destination's item */
  active?: NavigationRailValue;
  /** Whether the rail is expanded. Defaults to `false`. */
  expanded?: boolean;
  /**
   * Shows the expanded rail over the content, above a scrim, rather than beside it: a sheet slides
   * in from the window's leading edge, while the rail stays collapsed.
   */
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
   * which the adapter keeps: its content stays while it closes.
   */
  modalShown: () => boolean;
  messages: () => NavigationRailMessages;
  /** Called with the value of the destination a press asks for. */
  onChange: (active: NavigationRailValue) => void;
  /** The menu button, or a press on a destination in a modal rail, asks to expand or collapse. */
  onExpandedChange: (expanded: boolean) => void;
}

/**
 * The classes the rail's DOM behaviors select on (`interaction.ts`, `motion.ts`), as its parts
 * write them: one place for both.
 */
export const NAVIGATION_RAIL_CLASS = {
  modal: 'rio-navigation-rail__modal',
  panel: 'rio-navigation-rail__panel',
  menu: 'rio-navigation-rail__menu',
  action: 'rio-navigation-rail__action',
  state: 'rio-navigation-rail__state',
  indicator: 'rio-navigation-rail__indicator',
  icon: 'rio-navigation-rail__icon',
  label: 'rio-navigation-rail__label',
  underLabel: 'rio-navigation-rail__under-label',
  section: 'rio-navigation-rail__section',
} as const;

export interface NavigationRailParts {
  /** The rail in the layout: its room, collapsed or expanded, and its container */
  root: () => PartAttrs;
  /** A modal rail's `<dialog>`, which holds its own content while it shows */
  modal: () => PartAttrs;
  /** The content in the rail's place, a `<nav>`: the header, then the destinations */
  panel: () => PartAttrs;
  /** The content again, in the modal while it shows, a `<nav>` laid out expanded */
  modalPanel: () => PartAttrs;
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
type NavigationRailWhen =
  | 'showsModal'
  | 'showsModalContent'
  | 'showsHeader'
  | 'showsMenu'
  | 'showsFab';

/** The content, in the rail's place or in the modal: the same parts inside */
const contentSkeleton = (
  panel: 'panel' | 'modalPanel',
): Omit<PartNode<NavigationRailPart, NavigationRailWhen>, 'when'> => ({
  part: panel,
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
});

/**
 * The rail: a modal rail's `<dialog>`, with the content again while it shows, then the content in
 * the rail's place. The modal's comes first, so an id the app gives in both is the modal's then.
 */
export const navigationRailSkeleton: PartNode<NavigationRailPart, NavigationRailWhen> = {
  part: 'root',
  tag: 'div',
  children: [
    {
      part: 'modal',
      tag: 'dialog',
      when: 'showsModal',
      children: [{ ...contentSkeleton('modalPanel'), when: 'showsModalContent' }],
    },
    contentSkeleton('panel'),
  ],
};

export interface NavigationRailApi extends Record<NavigationRailWhen, () => boolean> {
  parts: NavigationRailParts;
  expanded: () => boolean;
  /**
   * Whether the modal is open: an expanded modal rail. Pass it to `attachNavigationRail`'s `sync`.
   */
  modalOpen: () => boolean;
  /** Whether the modal holds its content: from expanding until the closing motion ends */
  showsModalContent: () => boolean;
  /**
   * Whether the content in the rail's place, or in the modal (`inModal`), counts as expanded, for
   * its menu button's icon and `aria-expanded` and its FAB's `expanded`: the modal's always does,
   * a modal rail's own never does, and a standard rail's does while the rail is expanded.
   */
  expandedIn: (inModal?: boolean) => boolean;
  /** Whether the item with this value is the active destination */
  isActive: (value: NavigationRailValue | undefined) => boolean;
  /**
   * A press on a destination: asks for its value, unless it is active already, and collapses a
   * modal rail.
   */
  choose: (value: NavigationRailValue | undefined) => void;
  /** The menu button's press: expands the rail, or collapses it. */
  toggle: () => void;
  /**
   * The menu button the adapter renders in `menu`, in the rail's place or in the modal
   * (`inModal`): its label, its icon (`menuIcon`), `aria-expanded`
   */
  menuButton: (inModal?: boolean) => InnerButton<'standard'>;
  /** The icon the menu button draws: to expand the rail, or to collapse it */
  menuIcon: (inModal?: boolean) => NavigationRailMenuIcon;
}

const NO_CONTENT: NavigationRailContent = { fab: false };

/** A navigation rail: its parts, its decisions, and its menu button */
export function createNavigationRail(options: NavigationRailOptions): NavigationRailApi {
  const props = () => resolveProps(navigationRailDefaults, options.props());
  const content = () => options.content?.() ?? NO_CONTENT;
  const expanded = () => props().expanded;
  const showsModal = () => props().modal;
  const modalOpen = () => showsModal() && expanded();
  const showsModalContent = () => showsModal() && (modalOpen() || options.modalShown());
  const expandedIn = (inModal = false) => inModal || (expanded() && !props().modal);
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
        class: NAVIGATION_RAIL_CLASS.modal,
        'aria-label': props().label ?? options.messages().navigation,
        // Dialogs start from the theme's colors (`base/accent.css`); the rail's goes on.
        style: partStyle(accentVars(props().color)),
      }),
      panel: () => {
        const p = props();
        return {
          class: NAVIGATION_RAIL_CLASS.panel,
          'aria-label': p.label,
          // A modal rail stays collapsed in its place. One beside the content that hides never
          // shows its content collapsed, so it keeps it expanded as it closes.
          'data-expanded': !p.modal && (p.expanded || p.hideWhenCollapsed) ? '' : undefined,
        };
      },
      modalPanel: () => ({
        class: NAVIGATION_RAIL_CLASS.panel,
        'aria-label': props().label,
        'data-expanded': '',
      }),
      header: () => ({ class: 'rio-navigation-rail__header' }),
      menu: () => ({ class: NAVIGATION_RAIL_CLASS.menu }),
      fab: () => ({ class: 'rio-navigation-rail__fab' }),
      items: () => ({ class: 'rio-navigation-rail__items', role: 'list' }),
    },
    showsModal,
    showsModalContent,
    showsHeader: () => showsMenu() || showsFab(),
    showsMenu,
    showsFab,
    expanded,
    modalOpen,
    expandedIn,
    isActive,
    choose(value) {
      if (value !== undefined && !isActive(value)) options.onChange(value);
      if (modalOpen()) options.onExpandedChange(false);
    },
    toggle: () => options.onExpandedChange(!expanded()),
    menuButton: (inModal = false) => ({
      label: options.messages().menu,
      variant: 'standard',
      icon: expandedIn(inModal) ? 'collapse-rail' : 'expand-rail',
      attrs: { 'aria-expanded': String(expandedIn(inModal)) },
    }),
    menuIcon: (inModal = false) => (expandedIn(inModal) ? 'collapse-rail' : 'expand-rail'),
  };
}

// The items

/** An item: its destination's value, its name, a link, a badge, and its color */
export type NavigationRailItemProps = DestinationItemProps;

/** What an item needs from its rail */
export type NavigationRailContext = Pick<NavigationRailApi, 'isActive' | 'choose'>;

/** What the adapter has to put in the item */
export type NavigationRailItemContent = DestinationItemContent;

export interface NavigationRailItemOptions<E extends CancelableEvent = MouseEvent> {
  props: () => NavigationRailItemProps;
  /** The rail around the item, or none: on its own, it is never active, and chooses nothing. */
  rail?: () => NavigationRailContext | undefined;
  /** Without it, the item has only its icon. */
  content?: () => NavigationRailItemContent;
  messages: () => NavigationRailMessages;
  /** The app's own click on the destination, once the rail has chosen it */
  onClick?: (event: E) => void;
}

/**
 * An item's parts: its action is as wide as the rail, and its label, beside the icon in the
 * expanded rail, is the one read out; the label under the icon shows in the collapsed rail.
 */
export interface NavigationRailItemParts extends DestinationItemParts {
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

/** Each item's skeleton, made once, so `skeleton()` gives the same one each time */
const itemLinkSkeleton = navigationRailItemSkeleton('a');
const itemButtonSkeleton = navigationRailItemSkeleton('button');

export interface NavigationRailItemApi<
  E extends CancelableEvent = MouseEvent,
> extends DestinationItemApi<E> {
  parts: NavigationRailItemParts;
  /** `navigationRailItemSkeleton`'s, with an `<a>` or a `<button>` as `isLink()` says */
  skeleton: () => PartNode<NavigationRailItemPart>;
}

/** A navigation rail's item: its parts, its decisions, and its click */
export function createNavigationRailItem<E extends CancelableEvent = MouseEvent>(
  options: NavigationRailItemOptions<E>,
): NavigationRailItemApi<E> {
  const item = createDestinationItem<E>(
    {
      root: 'rio-navigation-rail__item',
      action: NAVIGATION_RAIL_CLASS.action,
      content: 'rio-navigation-rail__content',
      indicator: NAVIGATION_RAIL_CLASS.indicator,
      state: NAVIGATION_RAIL_CLASS.state,
      icon: NAVIGATION_RAIL_CLASS.icon,
      label: NAVIGATION_RAIL_CLASS.label,
    },
    {
      props: options.props,
      navigation: () => options.rail?.(),
      content: options.content,
      newNotification: () => options.messages().newNotification,
      onClick: options.onClick,
    },
  );
  return {
    ...item,
    parts: {
      ...item.parts,
      underLabel: () => ({ class: NAVIGATION_RAIL_CLASS.underLabel, 'aria-hidden': 'true' }),
    },
    skeleton: () => (item.isLink() ? itemLinkSkeleton : itemButtonSkeleton),
  };
}

// The sections

export interface NavigationRailSectionProps {
  /** The header over the section's destinations */
  label?: string;
}

export interface NavigationRailSectionOptions {
  props: () => NavigationRailSectionProps;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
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

/** A section of a navigation rail's destinations, under a header */
export function createNavigationRailSection(
  options: NavigationRailSectionOptions,
): NavigationRailSectionApi {
  const ids = { label: `${options.id}-label` };
  const showsLabel = () => !!options.props().label;
  return {
    parts: {
      root: () => ({ class: NAVIGATION_RAIL_CLASS.section }),
      label: () => ({ class: 'rio-navigation-rail__section-label', id: ids.label }),
      items: () => ({
        class: 'rio-navigation-rail__section-items',
        role: 'list',
        'aria-labelledby': showsLabel() ? ids.label : undefined,
      }),
    },
    showsLabel,
  };
}
