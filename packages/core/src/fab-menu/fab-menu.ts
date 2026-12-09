// The FAB menu (M3 Expressive): a FAB that opens two to six related actions above it, as Share
// opens the ways to share. Props, parts, and the toggle, of the menu and of its items.
//
// - The FAB turns into the menu's close button, 56px and round, in the corner the two share at
//   the top and the end; the items stack above it, at its end, closest first.
// - The FAB is a button that shows and hides the items (a disclosure: `aria-expanded`), and each
//   item is a plain button. The Tab key goes from the close
//   button to the top item, and down.
// - Choosing an item closes the menu. Escape, a press outside, and the
//   focus leaving close it too (`attachFabMenu`).

import { accentVars, type AccentColor } from '../accent/accent';
import type { FabSize, FabVariant } from '../fab/fab';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';
import type { IconAlias } from '../icon/icon';

export interface FabMenuProps {
  /**
   * The menu, such as "Share": the FAB's accessible name, and the items'. It names what the menu
   * holds, not the icon.
   */
  label: string;
  /** Whether the items show, above the close button the FAB turned into. Defaults to false. */
  open?: boolean;
  /** The FAB's size: `'small'` (56px, the default), `'medium'` (80px), or `'large'` (96px). */
  size?: FabSize;
  /**
   * How the FAB takes its color: `'tonal'` (the default), on the color's container, or
   * `'filled'`, on the color itself. The close button is on the color itself either way.
   */
  variant?: FabVariant;
  /**
   * The color set: `'secondary'`, `'tertiary'`, or another theme color. Without it, primary. The
   * close button takes the color, the items its container.
   */
  color?: AccentColor;
}

export const fabMenuDefaults = {
  open: false,
  size: 'small',
  variant: 'tonal',
} satisfies Omit<Required<FabMenuProps>, 'label' | 'color'>;

export interface FabMenuOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => FabMenuProps;
  /** The FAB was pressed: the adapter opens or closes the menu. */
  onOpenChange: (open: boolean) => void;
  /** An id unique in the document, from which the items' is made, for the FAB's `aria-controls` */
  id: string;
  /** The items' room, in px, as `attachFabMenu` reports it */
  room?: () => number | undefined;
}

/** The FAB menu's markup, part by part. `fabMenuSkeleton` says how the adapter nests them. */
export interface FabMenuParts {
  /** Holds the FAB's place: the app places it, as it would the FAB. */
  root: () => PartAttrs;
  /** The FAB, and the close button it turns into */
  button: () => PartAttrs;
  /** The FAB's icon, the app's */
  icon: () => PartAttrs;
  /** The close button's icon, `close` */
  closeIcon: () => PartAttrs;
  /** Holds the items, above the button. */
  list: () => PartAttrs;
}

/** The icons the FAB menu's slots show by default, by slot, named without `-icon` */
export const FAB_MENU_ICON = { close: 'close' } as const satisfies Record<string, IconAlias>;

/**
 * How the adapter renders the FAB menu's parts. The icon holds the app's icon; the close icon,
 * the icon registered for `close`; the list, the items (`fabMenuItemSkeleton`).
 */
export const fabMenuSkeleton: PartNode<keyof FabMenuParts> = {
  part: 'root',
  tag: 'div',
  children: [
    {
      part: 'button',
      tag: 'button',
      children: [
        { part: 'icon', tag: 'span', content: true },
        { part: 'closeIcon', tag: 'span', content: true },
      ],
    },
    { part: 'list', tag: 'div', content: true },
  ],
};

export interface FabMenuApi {
  parts: FabMenuParts;
  /** Whether the items show */
  open: () => boolean;
  /** Closes the menu, as choosing an item does. */
  close: () => void;
  /** Attach to the button's `click`: opens the menu, or closes it. */
  handleButtonClick: () => void;
}

/** A FAB menu: its parts, and the FAB's press, which opens or closes it */
export function createFabMenu(options: FabMenuOptions): FabMenuApi {
  const props = () => resolveProps(fabMenuDefaults, options.props());
  const open = () => props().open;

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-fab-menu',
          'data-size': p.size,
          'data-variant': p.variant,
          'data-open': p.open ? '' : undefined,
          style: partStyle(accentVars(p.color)),
        };
      },
      button() {
        const p = props();
        return {
          class: 'rio-fab-menu__button rio-state-layer rio-focus-ring',
          type: 'button',
          // The label names it open or closed; `aria-expanded` tells which.
          'aria-label': p.label,
          'aria-expanded': String(p.open),
          'aria-controls': `${options.id}-items`,
        };
      },
      // The icons only decorate; the label names the button.
      icon: () => ({ class: 'rio-fab-menu__icon', 'aria-hidden': 'true' }),
      closeIcon: () => ({ class: 'rio-fab-menu__close-icon', 'aria-hidden': 'true' }),
      list() {
        const p = props();
        return {
          class: 'rio-fab-menu__list',
          id: `${options.id}-items`,
          role: 'group',
          'aria-label': p.label,
          // Closed, the items fade out of reach, the keyboard's and assistive technology's.
          inert: p.open ? undefined : '',
          style: partStyle({ '--rio-fab-menu-room': px(options.room?.()) }),
        };
      },
    },
    open,
    close() {
      if (open()) options.onOpenChange(false);
    },
    handleButtonClick() {
      options.onOpenChange(!open());
    },
  };
}

// Items

export interface FabMenuItemProps {
  /** The action, such as "Email": the item's text and its accessible name. */
  label: string;
}

/** What the adapter has to put in the item, which only the adapter can see. */
export interface FabMenuItemContent {
  /** Whether there is an icon. */
  icon: boolean;
}

/** What a FAB menu gives the items inside it */
export type FabMenuContext = Pick<FabMenuApi, 'close'>;

export interface FabMenuItemOptions<E extends CancelableEvent = MouseEvent> {
  props: () => FabMenuItemProps;
  /** Returns what content the adapter has. Without it, the item has no icon. */
  content?: () => FabMenuItemContent;
  /** The menu the item is in, which choosing it closes */
  menu?: () => FabMenuContext | undefined;
  /** Called for each click, with the event `handleClick` got, before the menu closes. */
  onClick: (event: E) => void;
}

export interface FabMenuItemParts {
  /** The item's pill, which grows from its end as the menu opens */
  root: () => PartAttrs;
  /** The icon and the label, at the pill's end while it grows */
  content: () => PartAttrs;
  icon: () => PartAttrs;
  /** The label's text, `label` */
  label: () => PartAttrs;
}

/** How the adapter renders an item's parts. The icon holds the app's icon; the label, `label`. */
export const fabMenuItemSkeleton: PartNode<keyof FabMenuItemParts, 'showsIcon'> = {
  part: 'root',
  tag: 'button',
  children: [
    {
      part: 'content',
      tag: 'span',
      children: [
        { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
        { part: 'label', tag: 'span', content: true },
      ],
    },
  ],
};

export interface FabMenuItemApi<E extends CancelableEvent = MouseEvent> {
  parts: FabMenuItemParts;
  /** Whether to render the icon part. */
  showsIcon: () => boolean;
  /** Attach to the root element's `click`. */
  handleClick: (event: E) => void;
}

/** A FAB menu's item: its parts, and its click, which closes the menu */
export function createFabMenuItem<E extends CancelableEvent = MouseEvent>(
  options: FabMenuItemOptions<E>,
): FabMenuItemApi<E> {
  const showsIcon = () => !!options.content?.().icon;
  return {
    parts: {
      root: () => ({
        class: 'rio-fab-menu__item rio-state-layer rio-focus-ring',
        type: 'button',
      }),
      content: () => ({ class: 'rio-fab-menu__content' }),
      // The icon only decorates; the label names the item.
      icon: () => ({ class: 'rio-fab-menu__item-icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-fab-menu__label' }),
    },
    showsIcon,
    handleClick(event) {
      options.onClick(event);
      options.menu?.()?.close();
    },
  };
}
