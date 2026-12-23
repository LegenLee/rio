// M3 tabs: a row of tabs that switches the content under it between related views. Props, parts,
// and the selected tab, of the tab list, its tabs, their panels, and the group that ties them.
//
// - Primary tabs sit under an app bar; secondary tabs within the content, under primary ones.
//   Each tab is a label, an icon over its label (primary) or beside it (secondary), or an icon
//   alone. Fixed tabs share the row's width; scrollable ones are as wide as their labels.
// - The tabs are the WAI-ARIA tabs pattern: a `tablist` of `tab`s, each controlling a `tabpanel`.
//   The Tab key stops at the selected tab alone; the arrow keys move the focus between the tabs,
//   and Space or Enter selects the focused one (`attachTabs`).
// - A tab group (`createTabGroup`) holds the selection for a tab list and its panels wherever they
//   sit, and ties each tab to its panel by id. A tab list on its own holds its own.
// - The panels' box (`createTabPanels`) lays its panels side by side, so they slide to the
//   selected one, and a swipe across them moves between them (`attachTabPanels`). While a swipe
//   moves them, the tab of the panel most in view shows as selected (`inView`), and the selection
//   follows once they rest.

import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import type { TabsMessages } from '../locale/messages';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { createBadgedName, type ItemBadge, type ItemBadgeProps } from '../badge/item-badge';
import { disabledAttrs, isBlocked } from '../utils/disabled';
import { resolveProps } from '../utils/object';
import { partStyle, px } from '../utils/style';

/** Identifies a tab, and its panel: the selected one's is the selection. */
export type TabValue = string | number;

/** Primary tabs, under an app bar, or secondary tabs, within the content */
export const TABS_VARIANTS = ['primary', 'secondary'] as const;
export type TabsVariant = (typeof TABS_VARIANTS)[number];

/**
 * How fixed tabs share the row: each an equal part of its whole width (`'fill'`), or each as wide
 * as the widest, together in the middle (`'center'`) or at the start (`'start'`).
 */
export const TABS_ALIGNS = ['fill', 'center', 'start'] as const;
export type TabsAlign = (typeof TABS_ALIGNS)[number];

/** The ids of a tab and of its panel */
export interface TabIds {
  tab: string;
  /** The tab's label, which names the panel without the badge's text */
  label: string;
  panel: string;
}

/**
 * The ids of a group's tab and panel for a value: the group's id, then the value, written so that
 * no two values share one and none holds a space.
 */
function tabIds(group: string, value: TabValue): TabIds {
  const key =
    typeof value === 'number'
      ? `n${value}`
      : `s${[...value].map((c) => (/[A-Za-z0-9-]/.test(c) ? c : `_${c.codePointAt(0)!.toString(16)}_`)).join('')}`;
  return {
    tab: `${group}-tab-${key}`,
    label: `${group}-label-${key}`,
    panel: `${group}-panel-${key}`,
  };
}

// The group

export interface TabGroupProps {
  /** The selected tab's value */
  selected?: TabValue;
  /**
   * While a swipe moves the panels, the value of the one most in view, as `attachTabPanels`
   * reports it: its tab shows as selected until they rest.
   */
  inView?: TabValue;
}

export interface TabGroupOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => TabGroupProps;
  /** A tab was chosen: the adapter selects its value. */
  onChange: (selected: TabValue) => void;
  /** The group's id, unique in the page, which the ids of its tabs and panels start with */
  id: string;
}

export interface TabGroupApi {
  /** The selected tab's value */
  selected: () => TabValue | undefined;
  /** Whether the tab and the panel with this value are the selected ones */
  isSelected: (value: TabValue) => boolean;
  /**
   * Whether the tab with this value shows as selected: the panel most in view's, or the selected
   */
  shows: (value: TabValue) => boolean;
  /** Asks to select a tab, unless it is selected already. */
  choose: (value: TabValue) => void;
  /** The ids of the tab and the panel with this value */
  ids: (value: TabValue) => TabIds;
}

/** A tab group: the selection its tabs and panels share, and their ids */
export function createTabGroup(options: TabGroupOptions): TabGroupApi {
  const selected = () => options.props().selected;
  const isSelected = (value: TabValue) => value === selected();
  return {
    selected,
    isSelected,
    shows: (value) => value === (options.props().inView ?? selected()),
    choose(value) {
      if (!isSelected(value)) options.onChange(value);
    },
    ids: (value) => tabIds(options.id, value),
  };
}

// The tab list

export interface TabsProps {
  /** The selected tab's value. In a tab group, the group's selection takes its place. */
  selected?: TabValue;
  /** Defaults to `'primary'`. */
  variant?: TabsVariant;
  /**
   * Each tab as wide as its label, the row scrolling when they don't fit, its first tab 52px in.
   * Defaults to false: fixed tabs, which share the row.
   */
  scrollable?: boolean;
  /** How fixed tabs share the row. Defaults to `'fill'`. */
  align?: TabsAlign;
  /** Shows the tabs' icons alone; their labels name them. Defaults to false. */
  iconOnly?: boolean;
  /**
   * With `iconOnly`, each tab shows its label in a plain tooltip, as it is hovered or focused.
   * Defaults to true.
   */
  tooltips?: boolean;
  /** Names the tab list, as "Media" */
  label?: string;
  /**
   * The theme color its tabs take in place of primary, in the selected tab's content and state
   * layer, a pressed tab's state layer, and the active indicator: `'secondary'`, `'tertiary'`,
   * `'error'`, or a static color of the theme.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -3: each step takes 4px off the tabs' height, a tab with its icon over its label
   * down to 56px. Without it, the density around it (`--rio-density`).
   */
  density?: Density;
}

export const tabsDefaults = {
  variant: 'primary',
  scrollable: false,
  align: 'fill',
  iconOnly: false,
  tooltips: true,
} satisfies Omit<Required<TabsProps>, 'selected' | 'label' | 'color' | 'density'>;

export interface TabsOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => TabsProps;
  /** A tab was chosen, in a tab list on its own: the adapter selects its value. */
  onChange: (selected: TabValue) => void;
  /** The tab group the list is in, which holds the selection, and ties the tabs to their panels */
  group?: () => TabGroupApi | undefined;
  /**
   * The values of the tabs the adapter has, in their order, so that a list with none selected still
   * takes the Tab key's stop, at its first that isn't `disabled`
   */
  values?: () => readonly TabValue[];
  /** Whether the tab with this value is `disabled`, which the Tab key's stop passes over */
  disabled?: (value: TabValue) => boolean;
  /**
   * Whether `values` may still miss tabs to come, as while each tab registers as it renders, before
   * the adapter's first render ends, and on a server: a selection none has yet then takes the stop
   * as its tab comes, rather than the first tab. Defaults to `false`: a selection no tab has counts
   * as none.
   */
  registering?: () => boolean;
}

/** The tab list's markup, part by part. `tabsSkeleton` says how the adapter nests them. */
export interface TabsParts {
  /** The row: the container, with its divider, which scrolls scrollable tabs */
  root: () => PartAttrs;
  /** The `tablist`, which holds the tabs (`tabSkeleton`) */
  list: () => PartAttrs;
}

/** The row, holding the `tablist` with the tabs */
export const tabsSkeleton: PartNode<keyof TabsParts> = {
  part: 'root',
  tag: 'div',
  children: [{ part: 'list', tag: 'div', content: true }],
};

export interface TabsApi {
  parts: TabsParts;
  /** The selected tab's value: the group's, or the list's own */
  selected: () => TabValue | undefined;
  /** Whether the tab with this value is the selected one */
  isSelected: (value: TabValue) => boolean;
  /**
   * Whether the tab with this value shows as selected: in a tab group, the tab of the panel most
   * in view while a swipe moves them; otherwise the selected one
   */
  shows: (value: TabValue) => boolean;
  /** Asks to select a tab, unless it is selected already. */
  choose: (value: TabValue) => void;
  /**
   * Whether the tab with this value takes the Tab key's stop: the selected one, or with none
   * selected, or the selected one `disabled`, the first that isn't
   */
  tabStop: (value: TabValue) => boolean;
  /** The ids of the tab with this value and of its panel, in a tab group */
  ids: (value: TabValue) => TabIds | undefined;
  variant: () => TabsVariant;
  iconOnly: () => boolean;
  /** Whether a tab with its icon alone shows its label in a tooltip */
  tooltips: () => boolean;
  /** Whether the row scrolls (`scrollable`) */
  scrollable: () => boolean;
}

/** A tab list: its parts, its selection, and its tab stop */
export function createTabs(options: TabsOptions): TabsApi {
  const props = () => resolveProps(tabsDefaults, options.props());
  const group = () => options.group?.();
  const selected = () => {
    const g = group();
    return g ? g.selected() : props().selected;
  };
  const isSelected = (value: TabValue) => value === selected();

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-tabs',
          'data-variant': p.variant,
          'data-scrollable': p.scrollable ? '' : undefined,
          'data-align': p.scrollable ? undefined : p.align,
          style: partStyle({ ...accentVars(p.color), ...densityVars(p.density) }),
        };
      },
      list: () => ({ class: 'rio-tabs__list', role: 'tablist', 'aria-label': props().label }),
    },
    selected,
    isSelected,
    shows: (value) => group()?.shows(value) ?? isSelected(value),
    choose(value) {
      if (isSelected(value)) return;
      const g = group();
      if (g) g.choose(value);
      else options.onChange(value);
    },
    tabStop(value) {
      const all = options.values?.() ?? [];
      const values = all.filter((each) => !options.disabled?.(each));
      const current = selected();
      if (current !== undefined && values.includes(current)) return value === current;
      // The selected tab is still to come: it takes the stop as it renders, not one before it.
      if (current !== undefined && !all.includes(current) && options.registering?.()) {
        return value === current;
      }
      return value === values[0];
    },
    ids: (value) => group()?.ids(value),
    variant: () => props().variant,
    iconOnly: () => props().iconOnly,
    tooltips: () => props().tooltips,
    scrollable: () => props().scrollable,
  };
}

// The tabs

export interface TabProps {
  /** Identifies the tab, and its panel in a tab group */
  value: TabValue;
  /** The tab's name: its label, or with an icon alone, what names it */
  label: string;
  /**
   * A badge: `true` for a small one, a dot, a count or a short label of up to four characters for
   * a large one, or the badge's own props, for its `max`, its `color`, or its `variant`. Its text
   * is read after the tab's name.
   */
  badge?: ItemBadge;
  // The adapter resolves it.
  /** The language a badge's count is written in */
  locale?: string;
  /** Native disabled: it can't take the focus or be selected, and the keys pass over it. */
  disabled?: boolean;
  /**
   * Disabled but still focusable, among the tabs the keys reach, so it stays discoverable: it
   * can't be selected.
   */
  softDisabled?: boolean;
}

export const tabDefaults = {
  disabled: false,
  softDisabled: false,
} satisfies Pick<Required<TabProps>, 'disabled' | 'softDisabled'>;

/** What the adapter has to put in the tab, which only the adapter can see. */
export interface TabContent {
  /** Whether there is an icon. */
  icon: boolean;
}

/** What a tab list gives the tabs inside it */
export type TabsContext = Pick<
  TabsApi,
  'isSelected' | 'shows' | 'choose' | 'tabStop' | 'ids' | 'variant' | 'iconOnly' | 'tooltips'
>;

/**
 * How a tab lays out its content: a label (`'text'`), an icon over its label (`'stacked'`,
 * primary), an icon beside it (`'inline'`, secondary), or an icon alone (`'icon'`)
 */
export type TabLayout = 'text' | 'stacked' | 'inline' | 'icon';

export interface TabOptions<E extends CancelableEvent = MouseEvent> {
  props: () => TabProps;
  /** The tab list the tab is in */
  tabs: () => TabsContext | undefined;
  /** Returns what content the adapter has. Without it, the tab has no icon. */
  content?: () => TabContent;
  messages: () => TabsMessages;
  /** Called for a click that isn't blocked, with the event `handleClick` got. */
  onClick?: (event: E) => void;
}

/**
 * The class the tabs' DOM behavior selects on (`interaction.ts`), as the tabs' parts write it: one
 * place for both.
 */
export const TAB_CLASS = {
  indicator: 'rio-tab__indicator',
} as const;

/** A tab's markup, part by part. `tabSkeleton` says how the adapter nests them. */
export interface TabParts {
  /** The `tab`, a button */
  root: () => PartAttrs;
  /** Extends a narrow tab to the target, 48px, less with density: a tab is as tall as it. */
  touch: () => PartAttrs;
  /** The icon, the label, and an inline badge, which the primary indicator is as wide as */
  content: () => PartAttrs;
  /** Holds the icon, with the badge on it while the icon is over its label or alone */
  icon: () => PartAttrs;
  /** The label, `label` */
  label: () => PartAttrs;
  /** Holds the badge after the label */
  badge: () => PartAttrs;
  /** The active indicator, shown while the tab shows as selected */
  indicator: () => PartAttrs;
}

type TabWhen = 'showsIcon' | 'showsInlineBadge';

/** A `<button>` with its icon, its label, its inline badge, and its indicator */
export const tabSkeleton: PartNode<keyof TabParts, TabWhen> = {
  part: 'root',
  tag: 'button',
  children: [
    { part: 'touch', tag: 'span' },
    {
      part: 'content',
      tag: 'span',
      children: [
        { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
        { part: 'label', tag: 'span', content: true },
        { part: 'badge', tag: 'span', when: 'showsInlineBadge', content: true },
        { part: 'indicator', tag: 'span' },
      ],
    },
  ],
};

export interface TabApi<E extends CancelableEvent = MouseEvent> extends Record<
  TabWhen,
  () => boolean
> {
  parts: TabParts;
  /** Whether it is the selected tab */
  selected: () => boolean;
  layout: () => TabLayout;
  /** Whether it has a badge, on the icon (`badgeOnIcon`) or after the label (`showsInlineBadge`) */
  showsBadge: () => boolean;
  /** Whether the badge sits on the icon: over its label, or alone */
  badgeOnIcon: () => boolean;
  /** The props of the badge to draw, `{}` for a small one */
  badgeProps: () => ItemBadgeProps | undefined;
  /**
   * Whether the adapter wraps the tab in a plain tooltip of its label: with its icon alone, in a
   * list with `tooltips`
   */
  showsTooltip: () => boolean;
  /** Whether it can't be selected now: disabled or soft-disabled */
  blocked: () => boolean;
  /** Attach to the root's `click`: selects the tab and reports the click, unless it is blocked. */
  handleClick: (event: E) => void;
}

/** A tab: its parts, its decisions, and its click */
export function createTab<E extends CancelableEvent = MouseEvent>(
  options: TabOptions<E>,
): TabApi<E> {
  const props = () => resolveProps(tabDefaults, options.props());
  const tabs = () => options.tabs();
  const selected = () => !!tabs()?.isSelected(props().value);
  const layout = (): TabLayout => {
    if (!options.content?.().icon) return 'text';
    if (tabs()?.iconOnly()) return 'icon';
    return tabs()?.variant() === 'secondary' ? 'inline' : 'stacked';
  };
  const badged = createBadgedName(props, () => options.messages().newNotification);
  const { showsBadge, badgeProps } = badged;
  const badgeOnIcon = () => showsBadge() && (layout() === 'stacked' || layout() === 'icon');
  /** The tab's name, where its text doesn't give it: with a badge, or its icon alone */
  const name = () => badged.name() ?? (layout() === 'icon' ? props().label : undefined);

  return {
    parts: {
      root() {
        const { value } = props();
        const ids = tabs()?.ids(value);
        const isSelected = selected();
        return {
          class: 'rio-tab rio-state-layer rio-focus-ring',
          type: 'button',
          role: 'tab',
          id: ids?.tab,
          'aria-selected': String(isSelected),
          'aria-controls': ids?.panel,
          'aria-label': name(),
          // One stop for the Tab key: the arrow keys move between the tabs (`attachTabs`).
          tabindex: tabs()?.tabStop(value) ? '0' : '-1',
          ...disabledAttrs(props()),
          'data-layout': layout(),
          // Selected, or the tab of the panel most in view while a swipe moves them
          'data-selected': tabs()?.shows(value) ? '' : undefined,
          'data-disabled': isBlocked(props()) ? '' : undefined,
          'data-focus-ring': 'inner',
        };
      },
      touch: () => ({ class: 'rio-tab__touch rio-touch-target', 'aria-hidden': 'true' }),
      content: () => ({ class: 'rio-tab__content' }),
      // The icon only decorates; the label names the tab.
      icon: () => ({ class: 'rio-tab__icon', 'aria-hidden': 'true' }),
      // Named by its label, without the badge's text, the panel points at it: hidden with the icon
      // alone, which names the tab itself.
      label: () => ({
        class: 'rio-tab__label',
        id: tabs()?.ids(props().value)?.label,
        hidden: layout() === 'icon' ? '' : undefined,
      }),
      badge: () => ({ class: 'rio-tab__badge' }),
      indicator: () => ({ class: TAB_CLASS.indicator }),
    },
    selected,
    layout,
    showsIcon: () => layout() !== 'text',
    showsBadge,
    badgeOnIcon,
    showsInlineBadge: () => showsBadge() && !badgeOnIcon(),
    badgeProps,
    showsTooltip: () => layout() === 'icon' && !!tabs()?.tooltips(),
    blocked: () => isBlocked(props()),
    handleClick(event) {
      if (isBlocked(props())) {
        event.preventDefault();
        return;
      }
      tabs()?.choose(props().value);
      options.onClick?.(event);
    },
  };
}

// The panels' box

export interface TabPanelsProps {
  /**
   * Whether a swipe across the panels, or a trackpad's sideways scroll, moves between them.
   * Defaults to true; turn it off for content that takes sideways moves itself, as a map.
   */
  swipeable?: boolean;
}

export const tabPanelsDefaults = {
  swipeable: true,
} satisfies Required<TabPanelsProps>;

export interface TabPanelsOptions {
  props: () => TabPanelsProps;
  /** The selected panel's height, in px, as `attachTabPanels` reports it */
  height?: () => number | undefined;
}

export interface TabPanelsParts {
  /** The box the panels slide in, side by side, as tall as the selected one */
  root: () => PartAttrs;
}

/** The panels' box: a `<div>`, holding the panels (`tabPanelSkeleton`) */
export const tabPanelsSkeleton: PartNode<keyof TabPanelsParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface TabPanelsApi {
  parts: TabPanelsParts;
  swipeable: () => boolean;
}

/** The panels' box: its part, as tall as the selected panel */
export function createTabPanels(options: TabPanelsOptions): TabPanelsApi {
  const props = () => resolveProps(tabPanelsDefaults, options.props());
  return {
    parts: {
      root() {
        const height = options.height?.();
        return {
          class: 'rio-tab-panels',
          'data-swipeable': props().swipeable ? '' : undefined,
          style: partStyle({
            '--rio-tab-panels-height': px(height),
          }),
        };
      },
    },
    swipeable: () => props().swipeable,
  };
}

// The panels

export interface TabPanelProps {
  /** The value of the tab that shows the panel */
  value: TabValue;
}

export interface TabPanelOptions {
  props: () => TabPanelProps;
  /** The tab group the panel is in */
  group: () => Pick<TabGroupApi, 'isSelected' | 'ids'> | undefined;
  /** Whether it is in the panels' box (`createTabPanels`), beside the others */
  inBox?: () => boolean;
}

export interface TabPanelParts {
  /**
   * The `tabpanel`, while its tab isn't selected hidden, or in the panels' box, out of reach
   * (`inert`), where it shows as the panels slide
   */
  root: () => PartAttrs;
}

/** A `<div>` holding the panel's content */
export const tabPanelSkeleton: PartNode<keyof TabPanelParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface TabPanelApi {
  parts: TabPanelParts;
  /** Whether its tab is the selected one */
  selected: () => boolean;
}

/** A tab panel: its part, and whether its tab is selected */
export function createTabPanel(options: TabPanelOptions): TabPanelApi {
  const selected = () => !!options.group()?.isSelected(options.props().value);
  return {
    parts: {
      root() {
        const ids = options.group()?.ids(options.props().value);
        return {
          class: 'rio-tab-panel rio-focus-ring',
          role: 'tabpanel',
          id: ids?.panel,
          'aria-labelledby': ids?.label,
          // The Tab key goes from the tab list to the panel, whatever it holds.
          tabindex: '0',
          hidden: selected() || options.inBox?.() ? undefined : '',
          inert: selected() || !options.inBox?.() ? undefined : '',
          'data-focus-ring': 'inner',
        };
      },
    },
    selected,
  };
}
