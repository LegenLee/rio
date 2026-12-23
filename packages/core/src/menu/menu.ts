import type {
  AnchoredAlign,
  AnchoredSide,
} from '../primitives/anchored-position/anchored-position';
import { createItemBadge, type ItemBadge, type ItemBadgeApi } from '../badge/item-badge';
import { densityVars, type Density } from '../density/density';
import type { MenuMessages } from '../locale/messages';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';
import { isSelected as isInSelection, nextSelection } from '../utils/selection';
import { partStyle } from '../utils/style';
import type { IconAlias } from '../icon/icon';

/** M3E vertical menu color styles: surface-based, or tertiary-based for more emphasis. */
export const MENU_VARIANTS = ['standard', 'vibrant'] as const;
export type MenuVariant = (typeof MENU_VARIANTS)[number];

/**
 * How the items sit in the menu: on one surface, or in groups, each a surface of its own, a small
 * gap apart.
 */
export const MENU_LAYOUTS = ['standard', 'grouped'] as const;
export type MenuLayout = (typeof MENU_LAYOUTS)[number];

/** Whether the menu's items can be selected: none, one at a time, or any number. */
export const MENU_SELECTIONS = ['none', 'single', 'multiple'] as const;
export type MenuSelection = (typeof MENU_SELECTIONS)[number];

/** Identifies an item in a selecting menu, through its `value` prop. */
export type MenuValue = string | number;

/** The selected value for `single` (or `undefined`), or the selected values for `multiple`. */
export type MenuSelected = MenuValue | MenuValue[] | undefined;

export interface MenuProps {
  /** Whether the menu is shown. */
  open?: boolean;
  /** Defaults to `'standard'`. */
  variant?: MenuVariant;
  /**
   * Makes items with a `value` selectable, and keeps the selection. Defaults to `'none'`, where
   * choosing an item only runs its action.
   */
  selection?: MenuSelection;
  /** The selected value (`single`) or values (`multiple`). */
  selected?: MenuSelected;
  /** Names the menu for assistive technology, such as the label of the button that opens it. */
  label?: string;
  /** The side of the anchor it opens on, when there is room. Defaults to `'bottom'`. */
  side?: AnchoredSide;
  /** Which edges line up with the anchor's. Defaults to `'start'`. */
  align?: AnchoredAlign;
  // A split button's menu uses 4.
  /** Space between the anchor and the menu, in px. Defaults to 0. */
  offset?: number;
  /** Opens and closes without the expanding motion, as dense desktop products may. */
  instant?: boolean;
  /**
   * `'grouped'` draws each group (`createMenuGroup`) directly in the menu as a surface of its own,
   * a small gap apart, in place of one surface around them all. Defaults to `'standard'`.
   */
  layout?: MenuLayout;
  /**
   * Density, 0 to -3: each step takes 2px off the space above and below an item's content, 4px off
   * the item. Without it, 0: the density around stays outside the menu.
   */
  density?: Density;
}

export const menuDefaults = {
  open: false,
  variant: 'standard',
  selection: 'none',
  side: 'bottom',
  align: 'start',
  offset: 0,
  instant: false,
  layout: 'standard',
} satisfies Omit<Required<MenuProps>, 'selected' | 'label' | 'density'>;

export interface MenuOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => MenuProps;
  /** Called with the requested selection. */
  onChange: (selected: MenuSelected) => void;
  /** Called with the requested `open`, such as `false` once an item is chosen. */
  onOpenChange: (open: boolean) => void;
  /**
   * An id unique in the document, from which the menu's is made, which its trigger points at, or a
   * submenu's item
   */
  id?: string;
  /**
   * Whether the menu has the inactive shape, with another open menu of its tree active, from
   * `attachMenu`'s `onInactiveChange`, which the adapter keeps
   */
  inactive?: () => boolean;
}

/**
 * The classes the menu's DOM behavior selects on (`interaction.ts`), as its parts write them: one
 * place for both.
 */
export const MENU_CLASS = {
  root: 'rio-menu',
  itemLabel: 'rio-menu-item__label',
} as const;

export interface MenuParts {
  /** The surface, shown in the top layer. Its children are items, dividers, and groups. */
  root: () => PartAttrs;
}

/** The surface, holding the items, dividers, and groups */
export const menuSkeleton: PartNode<keyof MenuParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface MenuApi {
  parts: MenuParts;
  /** The selection mode, with the default filled in. */
  selection: () => MenuSelection;
  /** Whether the item with this value is selected. */
  isSelected: (value: MenuValue) => boolean;
  /**
   * An item was chosen. With a `value` in a selecting menu, the selection rules apply: `single`
   * selects it, `multiple` toggles it. Then the menu asks to close, except for `multiple`, which
   * stays open until dismissed.
   */
  choose: (value?: MenuValue) => void;
  /** Asks the menu to close. In a submenu, the whole menu closes, as after a choice. */
  close: () => void;
  /** The color style, with the default filled in, which submenus take on. */
  variant: () => MenuVariant;
  /** Whether the menu opens without its motion, which submenus take on. */
  instant: () => boolean;
  /** The menu's own density, which submenus take on */
  density: () => Density | undefined;
}

/** A menu: its parts, its selection, and what it asks the adapter to change */
export function createMenu(options: MenuOptions): MenuApi {
  const props = () => resolveProps(menuDefaults, options.props());
  const isSelected = (value: MenuValue) => isInSelection(props(), value);

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: MENU_CLASS.root,
          role: 'menu',
          id: options.id && `${options.id}-menu`,
          'aria-label': p.label,
          'data-variant': p.variant,
          'data-layout': p.layout,
          'data-instant': p.instant ? '' : undefined,
          'data-inactive': options.inactive?.() ? '' : undefined,
          style: partStyle(densityVars(p.density)),
        };
      },
    },
    selection: () => props().selection,
    isSelected,
    choose(value) {
      const p = props();
      if (p.selection !== 'none' && value !== undefined) {
        // One at a time, a choice selects; any number at a time, it toggles.
        const next = nextSelection(p, value, p.selection === 'single' || !isSelected(value));
        if (next) options.onChange(next.selected);
        if (p.selection === 'multiple') return;
      }
      options.onOpenChange(false);
    },
    close: () => options.onOpenChange(false),
    variant: () => props().variant,
    instant: () => props().instant,
    density: () => props().density,
  };
}

// Items

export interface MenuItemProps {
  /** Makes the item selectable in a menu that keeps a selection. */
  value?: MenuValue;
  /** Still focusable, but can't be chosen. */
  disabled?: boolean;
  /**
   * A badge after the item's text: `true` for a small one, a dot, a count or a short label for a
   * large one, or the badge's own props, for its `max`, its `color`, or its `variant`. Its text is
   * read after the item's text.
   */
  badge?: ItemBadge;
  // The adapter resolves it.
  /** The language a badge's count is written in */
  locale?: string;
}

export const menuItemDefaults = {
  disabled: false,
} satisfies Omit<Required<MenuItemProps>, 'value' | 'badge' | 'locale'>;

/** What the adapter has to put in the item, which only the adapter can see. */
export interface MenuItemContent {
  /** A leading icon */
  icon: boolean;
  /** Supporting text under the label */
  supportingText: boolean;
  /** Trailing text, such as a keyboard shortcut */
  trailingText: boolean;
  /** A trailing icon */
  trailingIcon: boolean;
}

/** What a menu gives the items and submenus in it, as the adapter finds the menu around them */
export type MenuContext = Pick<
  MenuApi,
  'selection' | 'isSelected' | 'choose' | 'close' | 'variant' | 'instant' | 'density'
>;

export interface MenuItemOptions<E extends CancelableEvent = MouseEvent> {
  props: () => MenuItemProps;
  /** Without it, the item has only a label. */
  content?: () => MenuItemContent;
  /** The menu around the item. Without one, the item acts as in a menu without a selection. */
  menu?: () => Pick<MenuApi, 'selection' | 'isSelected' | 'choose'> | undefined;
  /**
   * Called for a click on the item that isn't blocked, before the menu is told, with the event
   * `handleClick` got.
   */
  onClick: (event: E) => void;
  /** What a small badge says, in the item's language. Without them, it says nothing. */
  messages?: () => MenuMessages;
  /**
   * An id unique in the document, from which the ids of the item's text, its trailing text, and
   * its badge's text are made, which name the item while it has a badge. Without one, the badge's
   * text isn't read.
   */
  id?: string;
  /**
   * Makes it the item that opens a submenu (see `createSubMenu`): a click opens the submenu rather
   * than choosing the item.
   */
  submenu?: {
    /** Whether the submenu is open */
    open: () => boolean;
    /** Asks for the submenu to open. */
    onOpen: () => void;
    /** The submenu's id, which the item invokes as a popover */
    menuId: string;
  };
}

export interface MenuItemParts {
  /** A `<button>` with the item's role */
  root: () => PartAttrs;
  /** Extends the 44px item to its 48px row, both less with density, over the space between items. */
  touch: () => PartAttrs;
  icon: () => PartAttrs;
  /** Holds the label and the supporting text, one above the other */
  text: () => PartAttrs;
  label: () => PartAttrs;
  supportingText: () => PartAttrs;
  /** Holds the badge, after the text */
  badge: () => PartAttrs;
  /** The badge's text, hidden, which the item's name reads after the item's text */
  badgeText: () => PartAttrs;
  trailingText: () => PartAttrs;
  trailingIcon: () => PartAttrs;
}

export type MenuItemWhen =
  | 'showsIcon'
  | 'showsSupportingText'
  | 'showsBadge'
  | 'showsTrailingText'
  | 'showsTrailingIcon';

/** A `<button>` with its icon, its text, its badge, and its trailing text and icon, as it has */
export const menuItemSkeleton: PartNode<keyof MenuItemParts, MenuItemWhen> = {
  part: 'root',
  tag: 'button',
  children: [
    { part: 'touch', tag: 'span' },
    { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
    {
      part: 'text',
      tag: 'span',
      children: [
        { part: 'label', tag: 'span', content: true },
        { part: 'supportingText', tag: 'span', when: 'showsSupportingText', content: true },
      ],
    },
    { part: 'badge', tag: 'span', when: 'showsBadge', content: true },
    { part: 'badgeText', tag: 'span', when: 'showsBadge', content: true },
    { part: 'trailingText', tag: 'span', when: 'showsTrailingText', content: true },
    { part: 'trailingIcon', tag: 'span', when: 'showsTrailingIcon', content: true },
  ],
};

export interface MenuItemApi<E extends CancelableEvent = MouseEvent>
  extends Record<MenuItemWhen, () => boolean>, Pick<ItemBadgeApi, 'badgeProps' | 'badgeText'> {
  parts: MenuItemParts;
  /** Whether the item is selected, in a menu that keeps a selection. */
  selected: () => boolean;
  /** Attach to the item's `click`. */
  handleClick: (event: E) => void;
}

const NO_CONTENT: MenuItemContent = {
  icon: false,
  supportingText: false,
  trailingText: false,
  trailingIcon: false,
};

/** A menu item's ids, from its own: its text's, its trailing text's, and its badge's text's */
const menuItemIds = (id: string) => ({
  text: `${id}-text`,
  trailingText: `${id}-trailing-text`,
  badgeText: `${id}-badge-text`,
});

/**
 * A menu item's parts but its root, its content's decisions, and its name while it has a badge, as
 * a select's options, which have none, take them too
 */
export function menuItemBody(
  content?: () => MenuItemContent,
  badged?: { badge: ItemBadgeApi; id: string | undefined },
) {
  const has = () => content?.() ?? NO_CONTENT;
  const showsBadge = () => !!badged?.badge.showsBadge();
  /** The ids that name the item, while its badge's text is read after its own */
  const ids = () => (showsBadge() && badged?.id ? menuItemIds(badged.id) : undefined);
  return {
    parts: {
      touch: () => ({ class: 'rio-menu-item__touch', 'aria-hidden': 'true' }),
      icon: () => ({ class: 'rio-menu-item__icon', 'aria-hidden': 'true' }),
      text: () => ({ class: 'rio-menu-item__text', id: ids()?.text }),
      label: () => ({ class: MENU_CLASS.itemLabel }),
      supportingText: () => ({ class: 'rio-menu-item__supporting-text' }),
      badge: () => ({ class: 'rio-menu-item__badge' }),
      badgeText: () => ({ class: 'rio-menu-item__badge-text', id: ids()?.badgeText, hidden: '' }),
      trailingText: () => ({
        class: 'rio-menu-item__trailing-text',
        id: (has().trailingText && ids()?.trailingText) || undefined,
      }),
      trailingIcon: () => ({ class: 'rio-menu-item__trailing-icon', 'aria-hidden': 'true' }),
    } satisfies Omit<MenuItemParts, 'root'>,
    decisions: {
      showsIcon: () => has().icon,
      showsSupportingText: () => has().supportingText,
      showsBadge,
      showsTrailingText: () => has().trailingText,
      showsTrailingIcon: () => has().trailingIcon,
    } satisfies Record<MenuItemWhen, () => boolean>,
    /** The root's `aria-labelledby`: its text, its badge's text, and its trailing text, as shown */
    labelledBy() {
      const i = ids();
      if (!i) return undefined;
      return [i.text, i.badgeText, has().trailingText ? i.trailingText : '']
        .filter(Boolean)
        .join(' ');
    },
  };
}

/** A menu item: its parts, its decisions, and its click */
export function createMenuItem<E extends CancelableEvent = MouseEvent>(
  options: MenuItemOptions<E>,
): MenuItemApi<E> {
  const props = () => resolveProps(menuItemDefaults, options.props());
  const badge = createItemBadge(options.props, () => options.messages?.().newNotification ?? '');
  const body = menuItemBody(options.content, { badge, id: options.id });
  /**
   * `menuitemradio` or `menuitemcheckbox` when the menu keeps a selection and the item has a
   * value. An item that opens a submenu is never chosen, so it is neither.
   */
  const kind = () => {
    if (options.submenu) return undefined;
    const selection = options.menu?.()?.selection() ?? 'none';
    if (selection === 'none' || props().value === undefined) return undefined;
    return selection === 'single' ? 'radio' : 'checkbox';
  };
  const selected = () => {
    const value = props().value;
    return kind() !== undefined && !!options.menu?.()?.isSelected(value!);
  };

  return {
    parts: {
      root() {
        const p = props();
        const k = kind();
        return {
          class: 'rio-menu-item rio-state-layer rio-focus-ring',
          type: 'button',
          role: k ? `menuitem${k}` : 'menuitem',
          // Focus moves with the arrow keys, so the items are left out of the Tab order.
          tabindex: '-1',
          // With a badge, its text is read after the item's own.
          'aria-labelledby': body.labelledBy(),
          'aria-checked': k ? String(selected()) : undefined,
          'aria-haspopup': options.submenu ? 'menu' : undefined,
          'aria-expanded': options.submenu ? String(options.submenu.open()) : undefined,
          // The item invokes the submenu, so a press on it isn't a press outside, which would close
          // it. The browser only ever shows it: `attachSubMenu` opens it through the adapter.
          popovertarget: options.submenu?.menuId,
          popovertargetaction: options.submenu ? 'show' : undefined,
          // Not native `disabled`: disabled items stay focusable.
          'aria-disabled': p.disabled ? 'true' : undefined,
          'data-selected': k ? String(selected()) : undefined,
          'data-focus-ring': 'inner',
        };
      },
      ...body.parts,
    },
    ...body.decisions,
    badgeProps: badge.badgeProps,
    badgeText: badge.badgeText,
    selected,
    handleClick(event) {
      if (props().disabled) {
        event.preventDefault();
        return;
      }
      options.onClick(event);
      if (options.submenu) options.submenu.onOpen();
      else options.menu?.()?.choose(props().value);
    },
  };
}

// Submenus

/** The icons a submenu's item's slots show by default, by slot, named without `-icon` */
export const SUB_MENU_ICON = { trailing: 'submenu' } as const satisfies Record<string, IconAlias>;

export interface SubMenuProps {
  /** The label of the item that opens the submenu, which also names the submenu. */
  label?: string;
  /** The item stays focusable but doesn't open the submenu. */
  disabled?: boolean;
  /** As a menu item's: a badge after the item's text, read after it */
  badge?: ItemBadge;
  // The adapter resolves it.
  /** The language a badge's count is written in */
  locale?: string;
  /** As a menu's: a submenu keeps its own selection, such as a sort order. */
  selection?: MenuSelection;
  /** The selected value (`single`) or values (`multiple`). */
  selected?: MenuSelected;
  /** As a menu's: the submenu's own, as its groups are its own. Defaults to `'standard'`. */
  layout?: MenuLayout;
}

export interface SubMenuOptions {
  props: () => SubMenuProps;
  /** What the adapter put in the item that opens it. Without it, the item has only a label. */
  content?: () => MenuItemContent;
  /**
   * The menu the submenu is in. Its color style, motion, and density carry over, and choosing
   * closes it.
   */
  menu?: () => Pick<MenuApi, 'variant' | 'instant' | 'density' | 'close'> | undefined;
  /** Whether the submenu is open: the adapter owns it. */
  open: () => boolean;
  /** Called with the requested selection. */
  onChange: (selected: MenuSelected) => void;
  /** Called with the requested `open`: `true` for a click on its item. */
  onOpenChange: (open: boolean) => void;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
  /** As a menu's `inactive` */
  inactive?: () => boolean;
  /** What a small badge on its item says, in the item's language */
  messages?: () => MenuMessages;
}

export interface SubMenuApi {
  /**
   * The item that opens the submenu, with the parts of a menu item (`menuItemSkeleton`). A click on
   * it reports no event, so its `handleClick` takes any event it can cancel.
   */
  item: MenuItemApi<CancelableEvent>;
  /** The submenu, with the parts of a menu (`menuSkeleton`). Its items take it as their menu. */
  menu: MenuApi;
}

/**
 * A submenu and the item that opens it. The two render side by side in the menu, the item where it
 * sits and the submenu after it; the submenu shows in the top layer next to the item.
 */
export function createSubMenu(options: SubMenuOptions): SubMenuApi {
  const ids = { menu: `${options.id}-menu` };
  const menu = createMenu({
    props: () => {
      const p = options.props();
      const parent = options.menu?.();
      return {
        open: options.open(),
        variant: parent?.variant(),
        instant: parent?.instant(),
        density: parent?.density(),
        layout: p.layout,
        selection: p.selection,
        selected: p.selected,
        label: p.label,
      };
    },
    onChange: options.onChange,
    // The menu makes its own id from it (`ids.menu`).
    id: options.id,
    inactive: options.inactive,
    // A choice in a submenu closes the whole menu, not only the submenu.
    onOpenChange: (open) => {
      const parent = options.menu?.();
      if (open) options.onOpenChange(true);
      else if (parent) parent.close();
      else options.onOpenChange(false);
    },
  });
  const item = createMenuItem<CancelableEvent>({
    props: () => {
      const p = options.props();
      return { disabled: p.disabled, badge: p.badge, locale: p.locale };
    },
    content: options.content,
    messages: options.messages,
    id: options.id,
    onClick: () => {},
    submenu: {
      open: options.open,
      onOpen: () => options.onOpenChange(true),
      menuId: ids.menu,
    },
  });
  return { item, menu };
}

// Groups and dividers

export interface MenuGroupProps {
  /** A label shown above the group's items, which also names the group. */
  label?: string;
}

export interface MenuGroupParts {
  root: () => PartAttrs;
  /** The visible label. Assistive technology reads the name from the root instead. */
  label: () => PartAttrs;
  /** Holds the group's items. */
  items: () => PartAttrs;
}

/** The group's label, while it has one, over its items */
export const menuGroupSkeleton: PartNode<keyof MenuGroupParts, 'showsLabel'> = {
  part: 'root',
  tag: 'div',
  children: [
    { part: 'label', tag: 'div', when: 'showsLabel', content: true },
    { part: 'items', tag: 'div', content: true },
  ],
};

export interface MenuGroupApi {
  parts: MenuGroupParts;
  showsLabel: () => boolean;
}

/** A group of a menu's items, under a label */
export function createMenuGroup(options: { props: () => MenuGroupProps }): MenuGroupApi {
  return {
    parts: {
      root: () => ({ class: 'rio-menu-group', role: 'group', 'aria-label': options.props().label }),
      label: () => ({ class: 'rio-menu-group__label', 'aria-hidden': 'true' }),
      items: () => ({ class: 'rio-menu-group__items' }),
    },
    showsLabel: () => !!options.props().label,
  };
}

export interface MenuDividerParts {
  root: () => PartAttrs;
}

/** A line between a menu's items */
export const menuDividerSkeleton: PartNode<keyof MenuDividerParts> = { part: 'root', tag: 'div' };

/** A divider between a menu's items, drawn as a divider (`rio-divider`) is */
export function createMenuDivider(): { parts: MenuDividerParts } {
  return {
    parts: { root: () => ({ class: 'rio-divider rio-menu-divider', role: 'separator' }) },
  };
}
