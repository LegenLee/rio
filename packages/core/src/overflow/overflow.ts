// An overflow menu, for the components whose trailing buttons can move into a menu: an app bar's
// actions, a toolbar, a button group. `primitives/overflow` measures which items don't fit; the
// menu holds them, behind a "More options" button at the end of the row (`base/overflow.css` shows
// it while any have gone). An item chosen there stands for its button, hidden in the row, which the
// adapter clicks, so the app's click, a toggle's change, or a link go as from the row. A toggle
// shows as selected, and stays in the open menu, as the items of a menu with a selection do. As
// every item fits the row again, the open menu closes, so it doesn't come back as the row narrows.

import type { OverflowMessages } from '../locale/messages';
import type { MenuValue } from '../menu/menu';
import type { InnerButton, PartAttrs, PartNode } from '../parts';
import { selectedValues } from '../utils/selection';

/** A component's props for its overflow menu: an app bar's actions, a toolbar, a button group */
export interface OverflowProps {
  /**
   * Moves the trailing buttons that don't fit into a menu, which a "More options" button opens at
   * the end. Other content stays. Defaults to false.
   */
  overflow?: boolean;
  /**
   * With `overflow`, the most buttons that show, as for a smaller window: past it, one fewer
   * shows, and the "More options" button takes the last place. None by default.
   */
  maxItems?: number;
}

/** How a component's overflow menu goes: whether it is on, the most items, and its button's look */
export interface OverflowSettings {
  enabled: boolean;
  maxItems: number | undefined;
  /** The "More options" icon button's variant */
  indicatorVariant: 'standard' | 'filled';
  /**
   * Whether the container's length is held for now, as a toolbar's while it collapses into its
   * FAB or expands: the items stay as they are until it is let go. Defaults to false.
   */
  held?: boolean;
}

/** What the menu reads of each item in it */
export interface OverflowMenuItem {
  /** Unique among the items, and a toggle's value in the menu */
  readonly id: number;
  /** For a toggle button: whether it is on, which the item shows as selected; else `undefined` */
  selected?: () => boolean | undefined;
}

export interface OverflowMenuOptions<I extends OverflowMenuItem> {
  /** The items in the menu now, in their order in the row */
  overflowed: () => readonly I[];
  /** The "More options" button's variant (`OverflowSettings`) */
  variant: () => OverflowSettings['indicatorVariant'];
  /** Whether the menu is open, as the adapter keeps it */
  open: () => boolean;
  messages: () => OverflowMessages;
  /** Called with the requested `open`. */
  onOpenChange: (open: boolean) => void;
  /** An item was chosen: the adapter clicks the button it stands for, hidden in the row. */
  onChoose: (item: I) => void;
}

/** The overflow menu's markup, part by part, nested as `overflowMenuSkeleton` says */
export interface OverflowMenuParts {
  /** Holds the button, in a tooltip, and the menu, at the end of the row */
  root: () => PartAttrs;
}

/** The overflow menu: the root, holding an icon button in a tooltip and a menu */
export const overflowMenuSkeleton: PartNode<keyof OverflowMenuParts> = {
  part: 'root',
  tag: 'span',
  content: true,
};

export interface OverflowMenuApi<I extends OverflowMenuItem> {
  parts: OverflowMenuParts;
  /**
   * The "More options" icon button, which says what it opens and whether it is open. Its tooltip
   * and the menu take its label too.
   */
  moreButton: () => InnerButton<OverflowSettings['indicatorVariant']>;
  /** An item's value in the menu: a toggle's id, or none for a plain item */
  valueOf: (item: I) => number | undefined;
  /** The toggles that are on, as the menu's selection (`selection: 'multiple'`) */
  selected: () => number[];
  /** For the menu's `onChange`: chooses each toggle whose state the new selection turns. */
  handleSelect: (next: MenuValue | MenuValue[] | undefined) => void;
  /** For a plain item's `click`: chooses it. A toggle goes through `handleSelect`. */
  choose: (item: I) => void;
  /** Attach to the button's `click`: opens the menu, or closes it. */
  handleButtonClick: () => void;
  /** Call it as the items in the menu (`overflowed`) change: closes the menu with none left. */
  handleOverflowedChange: () => void;
}

/** An overflow menu: its parts, its "More options" button, and the choices it passes on */
export function createOverflowMenu<I extends OverflowMenuItem>(
  options: OverflowMenuOptions<I>,
): OverflowMenuApi<I> {
  const toggles = () => options.overflowed().filter((item) => item.selected?.() !== undefined);
  return {
    parts: {
      root: () => ({ class: 'rio-overflow' }),
    },
    moreButton: () => ({
      label: options.messages().more,
      variant: options.variant(),
      icon: 'more',
      attrs: { 'aria-haspopup': 'menu', 'aria-expanded': String(options.open()) },
    }),
    valueOf: (item) => (item.selected?.() === undefined ? undefined : item.id),
    selected: () =>
      toggles()
        .filter((item) => item.selected!())
        .map((item) => item.id),
    handleSelect(next) {
      const on = new Set(selectedValues(next));
      for (const item of toggles()) {
        if (on.has(item.id) !== !!item.selected!()) options.onChoose(item);
      }
    },
    choose(item) {
      if (item.selected?.() === undefined) options.onChoose(item);
    },
    handleButtonClick: () => options.onOpenChange(!options.open()),
    handleOverflowedChange() {
      if (options.open() && !options.overflowed().length) options.onOpenChange(false);
    },
  };
}

/** An item of the app's own in the row, which the menu holds in its place as it doesn't fit */
export interface OverflowItemParts {
  root: () => PartAttrs;
}

/** A `<div>` holding the app's own item */
export const overflowItemSkeleton: PartNode<keyof OverflowItemParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

/** An item of the app's own in a row with an overflow menu */
export function createOverflowItem(): { parts: OverflowItemParts } {
  return { parts: { root: () => ({ class: 'rio-overflow-item' }) } };
}
