import type { AccentColor } from '../accent/accent';
import type { FabSize, FabVariant } from '../fab/fab';
import type { PartAttrs, PartNode } from '../parts';
import type { OverflowProps, OverflowSettings } from '../overflow/overflow';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';

/**
 * M3E toolbar types. A docked toolbar spans the width of the window, at its bottom; a floating
 * toolbar is only as large as its items, and floats above the content.
 */
export const TOOLBAR_TYPES = ['docked', 'floating'] as const;
export type ToolbarType = (typeof TOOLBAR_TYPES)[number];

/**
 * The toolbar's color variants, as the menu's: standard, low emphasis, or vibrant, to draw
 * attention to its controls.
 */
export const TOOLBAR_VARIANTS = ['standard', 'vibrant'] as const;
export type ToolbarVariant = (typeof TOOLBAR_VARIANTS)[number];

/** How a floating toolbar lays out its items. A docked toolbar is always horizontal. */
export const TOOLBAR_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export type ToolbarOrientation = (typeof TOOLBAR_ORIENTATIONS)[number];

export interface ToolbarProps extends OverflowProps {
  /** Defaults to `'docked'`. */
  type?: ToolbarType;
  /** Defaults to `'standard'`. */
  variant?: ToolbarVariant;
  /** A floating toolbar's layout. Defaults to `'horizontal'`; a docked toolbar ignores it. */
  orientation?: ToolbarOrientation;
  /** Takes a floating toolbar's shadow off, as on a background distinct from it. */
  flat?: boolean;
  // `attachToolbar` does it, as it does `collapseOnScroll`.
  /**
   * Moves the toolbar off the window as the content scrolls down, and back as it scrolls up: a
   * docked or a horizontal floating toolbar down, a vertical floating toolbar toward the end edge.
   * Defaults to false.
   */
  hideOnScroll?: boolean;
  /**
   * A floating toolbar with a FAB beside it shows its items; turned off, it collapses into the
   * FAB, which grows to the medium size. Defaults to true; a toolbar without a FAB ignores it.
   */
  expanded?: boolean;
  /**
   * A floating toolbar with a FAB collapses into it as the content scrolls down, and expands as it
   * scrolls up. It takes the place of `hideOnScroll`: the toolbar doesn't also move off the window.
   * Defaults to false.
   */
  collapseOnScroll?: boolean;
}

/** What the app puts beside the toolbar */
export interface ToolbarContent {
  /** A FAB, which a floating toolbar shows beside it, at its end, or under a vertical one */
  fab: boolean;
}

/** What a floating toolbar's FAB takes from it, unless the FAB sets its own */
export interface ToolbarFab {
  /** Small beside the expanded toolbar, medium once it collapses into the FAB */
  size: FabSize;
  variant: FabVariant;
  /** Secondary beside a standard toolbar, tertiary beside a vibrant one, on their containers */
  color: AccentColor;
}

/**
 * The lengths a floating toolbar with a FAB holds along its row, or its column, in px, while it
 * collapses into the FAB or expands, as `attachToolbar` reports them
 */
export interface ToolbarLengths {
  /** The toolbar's: what it moves to, nothing once collapsed */
  toolbar: number;
  /** The group's, kept so the FAB stays where it is */
  group: number;
}

export const toolbarDefaults = {
  type: 'docked',
  variant: 'standard',
  orientation: 'horizontal',
  flat: false,
  hideOnScroll: false,
  overflow: false,
  expanded: true,
  collapseOnScroll: false,
} satisfies Required<Omit<ToolbarProps, 'maxItems'>>;

export interface ToolbarOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => ToolbarProps;
  /** What the app puts beside it. Defaults to nothing. */
  content?: () => ToolbarContent;
  /** Whether the content has scrolled it into its FAB, as `attachToolbar` reports it */
  collapsedByScroll?: () => boolean;
  /**
   * Whether any items have gone into the overflow menu, as `attachOverflow` reports them and the
   * adapter keeps it: the container shows the menu's button then.
   */
  overflowing?: () => boolean;
  /**
   * The lengths it holds as it collapses into its FAB or expands, as `attachToolbar` reports them
   */
  lengths?: () => ToolbarLengths | undefined;
}

/**
 * The class the toolbar's DOM behavior selects on (`interaction.ts`), as its parts write it: one
 * place for both.
 */
export const TOOLBAR_CLASS = {
  fab: 'rio-toolbar__fab',
} as const;

/** The toolbar's markup. `toolbarSkeleton` says how the adapter renders it. */
export interface ToolbarParts {
  /** The toolbar, with its items as its children */
  root: () => PartAttrs;
  /** A floating toolbar with a FAB: the two side by side, the outermost element */
  group: () => PartAttrs;
  /** The FAB's place, after the toolbar */
  fab: () => PartAttrs;
}

/** How the adapter renders the toolbar: one root, with its items as its children. */
export const toolbarSkeleton: PartNode<keyof ToolbarParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

/**
 * How the adapter renders a floating toolbar with a FAB: a group of the toolbar, with its items,
 * and the FAB's place after it. The FAB stays out of the toolbar's role.
 */
export const toolbarWithFabSkeleton: PartNode<keyof ToolbarParts> = {
  part: 'group',
  tag: 'div',
  children: [
    { part: 'root', tag: 'div', content: true },
    { part: 'fab', tag: 'div', content: true },
  ],
};

export interface ToolbarApi {
  parts: ToolbarParts;
  /** The layout, with the default filled in: always horizontal for a docked toolbar. */
  orientation: () => ToolbarOrientation;
  /**
   * Where the toolbar goes as it hides on scroll, `undefined` without `hideOnScroll`: off the
   * bottom of the window, or off its end edge, for a vertical floating toolbar.
   */
  hidesToward: () => 'bottom' | 'end' | undefined;
  /** Whether trailing buttons that don't fit go into a menu, and the most that show */
  overflow: () => OverflowSettings;
  /** Whether it shows a FAB beside it: a floating toolbar, with one */
  showsFab: () => boolean;
  /** `toolbarWithFabSkeleton` or `toolbarSkeleton`, as it shows */
  skeleton: () => PartNode<keyof ToolbarParts>;
  /** Whether it is collapsed into its FAB: not `expanded`, or scrolled into it */
  collapsed: () => boolean;
  /** Whether it collapses into its FAB as the content scrolls (`attachToolbar`) */
  collapsesOnScroll: () => boolean;
  /** What its FAB takes from it, unless the FAB sets its own */
  fab: () => ToolbarFab;
}

const NO_CONTENT: ToolbarContent = { fab: false };

/** A toolbar: its parts, its decisions, and what its FAB takes from it */
export function createToolbar(options: ToolbarOptions): ToolbarApi {
  const props = () => resolveProps(toolbarDefaults, options.props());
  const orientation = (): ToolbarOrientation => {
    const p = props();
    return p.type === 'floating' ? p.orientation : 'horizontal';
  };
  const showsFab = () => props().type === 'floating' && (options.content?.() ?? NO_CONTENT).fab;
  const collapsesOnScroll = () => showsFab() && props().collapseOnScroll;
  const collapsed = () =>
    showsFab() && (!props().expanded || (collapsesOnScroll() && !!options.collapsedByScroll?.()));

  return {
    parts: {
      root() {
        const p = props();
        const vertical = orientation() === 'vertical';
        return {
          class: 'rio-toolbar',
          role: 'toolbar',
          // A toolbar is horizontal unless it says otherwise.
          'aria-orientation': vertical ? 'vertical' : undefined,
          'data-type': p.type,
          'data-variant': p.variant,
          'data-orientation': orientation(),
          'data-flat': p.type === 'floating' && p.flat ? '' : undefined,
          'data-overflow': p.overflow ? '' : undefined,
          'data-overflowing': options.overflowing?.() ? '' : undefined,
          // Collapsed by the app, its items are out of reach; scrolled into the FAB, the keyboard
          // reaching them expands it again (`attachToolbar`).
          inert: showsFab() && !p.expanded ? '' : undefined,
          style: partStyle({ '--rio-toolbar-length': px(options.lengths?.()?.toolbar) }),
        };
      },
      group: () => ({
        class: 'rio-toolbar-group',
        'data-orientation': orientation(),
        'data-overflow': props().overflow ? '' : undefined,
        'data-collapsed': collapsed() ? '' : undefined,
        style: partStyle({ '--rio-toolbar-group-length': px(options.lengths?.()?.group) }),
      }),
      fab: () => ({ class: TOOLBAR_CLASS.fab }),
    },
    orientation,
    overflow: () => ({
      enabled: props().overflow,
      maxItems: props().maxItems,
      indicatorVariant: 'standard',
      held: !!options.lengths?.(),
    }),
    hidesToward: () =>
      props().hideOnScroll && !collapsesOnScroll()
        ? orientation() === 'vertical'
          ? 'end'
          : 'bottom'
        : undefined,
    showsFab,
    skeleton: () => (showsFab() ? toolbarWithFabSkeleton : toolbarSkeleton),
    collapsed,
    collapsesOnScroll,
    fab: () => ({
      size: collapsed() ? 'medium' : 'small',
      variant: 'tonal',
      color: props().variant === 'vibrant' ? 'tertiary' : 'secondary',
    }),
  };
}
