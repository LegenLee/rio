// What a component with an overflow menu has: its props, and its API's settings for the menu, which
// the adapter reads (`primitives/overflow` measures what goes into the menu).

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
