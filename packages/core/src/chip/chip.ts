// Chips (assist, filter, input, and suggestion) and the chip set: props, parts, and what a press
// or a key asks for.

import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import { partStyle } from '../utils/style';
import type { ChipMessages } from '../locale/messages';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { disabledAttrs, isBlocked } from '../utils/disabled';
import { rovingTabindex } from '../utils/focus';
import { hasModifier } from '../utils/keyboard';
import { linkAttrs } from '../utils/link';
import { resolveProps } from '../utils/object';
import { isSelected as isInSelection, nextSelection } from '../utils/selection';
import type { IconAlias } from '../icon/icon';

/**
 * Identifies a filter or an input chip inside a chip set that keeps a selection, through its
 * `value` prop.
 */
export type ChipValue = string | number;

/**
 * Whether the set's filter and input chips can be selected: on their own, one at a time, or any
 * number.
 */
export const CHIP_SET_SELECTIONS = ['none', 'single', 'multiple'] as const;
export type ChipSetSelection = (typeof CHIP_SET_SELECTIONS)[number];

/** The selected value for `single` (or `undefined`), or the selected values for `multiple`. */
export type ChipSetSelected = ChipValue | ChipValue[] | undefined;

interface ChipCommonProps {
  /**
   * The theme color it takes in place of primary and secondary container: `'secondary'`,
   * `'tertiary'`, `'error'`, or a static color of the theme. Without it, the spec's, or the color
   * of a chip set around it.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -2: each step takes 4px off the chip's height, down to 24px, and off its 48px
   * target. Without it, its set's, or the density around it (`--rio-density`).
   */
  density?: Density;
  /** Native disabled: not focusable and not pressable. This is the spec's behavior. */
  disabled?: boolean;
  /**
   * Disabled but still focusable, so it stays discoverable. Presses are blocked in JavaScript
   * instead. This deviates from the spec, which says disabled components can't be focused.
   */
  softDisabled?: boolean;
}

export interface AssistChipProps extends ChipCommonProps {
  /** Lifts the chip off a busy background, such as an image, instead of outlining it. */
  elevated?: boolean;
  /**
   * Makes it a link to this address, an `<a>` that looks the same. Disabled, it keeps no `href`,
   * so nothing can follow it.
   */
  href?: string;
}

export type SuggestionChipProps = AssistChipProps;

export interface FilterChipProps extends ChipCommonProps {
  /** Whether the filter is on. */
  selected?: boolean;
  /** Lifts the chip off a busy background, such as an image, instead of outlining it. */
  elevated?: boolean;
  /**
   * Identifies the chip inside a chip set that keeps a selection. Such a set decides whether the
   * chip is selected.
   */
  value?: ChipValue;
  /**
   * Makes the chip open a menu, which the app anchors to it: a press asks to open or close it
   * (`open`) rather than to select the chip, whose `selected` the app sets, as a filter applies.
   */
  menu?: boolean;
  /** Whether the menu a `menu` chip opens is open. */
  open?: boolean;
  /**
   * A remove button at the end, beside the chip's own toggle. Not on a `menu` chip, whose trailing
   * icon is its dropdown arrow.
   */
  removable?: boolean;
}

export interface InputChipProps extends ChipCommonProps {
  /**
   * The chip only removes: it has no action of its own, so the remove button is its one focusable
   * element, named after the chip, and a press anywhere on the chip removes it. Otherwise a press
   * on the chip is its own action, such as editing what it holds.
   */
  removeOnly?: boolean;
  /**
   * Makes the chip's action a toggle, which reports `selected` changes. Not needed on a chip whose
   * set keeps its selection (`value`). Ignored on a `removeOnly` chip, which has no action.
   */
  toggle?: boolean;
  /** Whether a `toggle` chip is selected. Ignored without `toggle`, and on a `removeOnly` chip. */
  selected?: boolean;
  /**
   * Identifies the chip inside a chip set that keeps a selection. Such a set decides whether the
   * chip is selected, and makes its action a toggle without `toggle`. Ignored on a `removeOnly`
   * chip.
   */
  value?: ChipValue;
}

export const chipDefaults = {
  elevated: false,
  selected: false,
  menu: false,
  open: false,
  removable: false,
  removeOnly: false,
  toggle: false,
  disabled: false,
  softDisabled: false,
} satisfies Omit<
  Required<AssistChipProps & FilterChipProps & InputChipProps>,
  'color' | 'density' | 'href' | 'value'
>;

/**
 * `data-chip-focus` marks each element a chip set moves the focus through with the arrow keys,
 * with the chip's key, while the chip is in a set and the element can take the focus.
 */
const focusMark = (key: string | undefined, focusable: boolean) =>
  key !== undefined && focusable ? key : undefined;

interface ChipSetMembership {
  /**
   * The chip set around the chip, as the adapter finds it, or none: on its own, the chip has no
   * place in a set's tab order.
   */
  set?: () => ChipSetContext | undefined;
  /** The chip's key among the set's chips, unique in the set */
  key: string;
}

/**
 * Where a chip stands in its set: its key there, or none outside a set; and whether it is the
 * set's one tab stop (`true`), another chip (`false`), or neither, outside a set or before the set
 * has picked one (`undefined`)
 */
const membership = (options: ChipSetMembership) => ({
  key: () => (options.set?.() ? options.key : undefined),
  tabStop: () => options.set?.()?.isTabStop(options.key),
});
type Membership = ReturnType<typeof membership>;

/** The set that keeps the selection of a chip with this `value`, if any */
const keeperOf = ({ set }: ChipSetMembership, value: ChipValue | undefined) => {
  const around = set?.();
  return around && around.selection() !== 'none' && value !== undefined ? around : undefined;
};

// Assist and suggestion chips

/** What the adapter has to put in the chip, which only the adapter can see. */
export interface ActionChipContent {
  /** Whether there is a leading icon. */
  icon: boolean;
}

export interface ActionChipOptions<
  E extends CancelableEvent = MouseEvent,
> extends ChipSetMembership {
  /** Returns the current prop values. */
  props: () => AssistChipProps;
  /** Returns what content the adapter has. Without it, the chip has no icon. */
  content?: () => ActionChipContent;
  /** Called for a click that isn't blocked, with the event `handleClick` got. */
  onClick: (event: E) => void;
}

/** An assist or suggestion chip's markup, part by part. `actionChipSkeleton` nests them. */
export interface ActionChipParts {
  root: () => PartAttrs;
  /** Extends the 32px chip to the 48px target, both less with density. */
  touch: () => PartAttrs;
  /** Where the state layer and the ripple draw. */
  state: () => PartAttrs;
  icon: () => PartAttrs;
  label: () => PartAttrs;
}

/** The icons a chip's slots show by default, by slot, named without `-icon` */
export const CHIP_ICON = {
  selected: 'check',
  remove: 'remove',
  dropdown: 'dropdown',
} as const satisfies Record<string, IconAlias>;

/** How the adapter nests an assist or suggestion chip's parts. The icon holds the leading icon. */
export const actionChipSkeleton: PartNode<keyof ActionChipParts, 'showsIcon'> = {
  part: 'root',
  tag: 'button',
  children: [
    { part: 'touch', tag: 'span' },
    { part: 'state', tag: 'span' },
    { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
    { part: 'label', tag: 'span', content: true },
  ],
};

/** The same parts in an `<a>`, while `isLink()` */
export const actionChipLinkSkeleton: PartNode<keyof ActionChipParts, 'showsIcon'> = {
  ...actionChipSkeleton,
  tag: 'a',
};

export interface ActionChipApi<E extends CancelableEvent = MouseEvent> {
  parts: ActionChipParts;
  showsIcon: () => boolean;
  /** Whether the root is an `<a>` (`actionChipLinkSkeleton`) rather than a `<button>`. */
  isLink: () => boolean;
  /** `actionChipSkeleton`, or `actionChipLinkSkeleton` while `isLink()` */
  skeleton: () => PartNode<keyof ActionChipParts, 'showsIcon'>;
  /** Whether a press can't act now: disabled or soft-disabled. */
  blocked: () => boolean;
  /** Attach to the root element's `click`. */
  handleClick: (event: E) => void;
}

/** The state part, the same in every chip */
const statePart = () => ({ class: 'rio-chip__state', 'aria-hidden': 'true' });

function createActionChip<E extends CancelableEvent>(
  type: 'assist' | 'suggestion',
  options: ActionChipOptions<E>,
): ActionChipApi<E> {
  const props = () => resolveProps(chipDefaults, options.props());
  const isLink = () => options.props().href !== undefined;
  const showsIcon = () => !!options.content?.().icon;
  const member = membership(options);

  return {
    parts: {
      root() {
        const p = props();
        const key = member.key();
        const tabStop = member.tabStop();
        const common = {
          class: 'rio-chip rio-focus-ring',
          'data-type': type,
          // Assist and suggestion chips come in the baseline style only.
          'data-baseline': '',
          'data-elevated': p.elevated ? '' : undefined,
          'data-icon': showsIcon() ? '' : undefined,
          style: partStyle({ ...accentVars(p.color), ...densityVars(p.density) }),
        };
        if (isLink()) {
          const link = linkAttrs(p);
          return {
            ...common,
            ...link,
            // In a set, the set's tab stop; outside one, the link's own.
            tabindex: p.disabled ? undefined : (rovingTabindex(tabStop) ?? link.tabindex),
            'data-disabled': isBlocked(p) ? '' : undefined,
            'data-chip-focus': focusMark(key, !p.disabled),
          };
        }
        return {
          ...common,
          type: 'button',
          ...disabledAttrs(p),
          tabindex: p.disabled ? undefined : rovingTabindex(tabStop),
          'data-disabled': isBlocked(p) ? '' : undefined,
          'data-chip-focus': focusMark(key, !p.disabled),
        };
      },
      touch: () => ({ class: 'rio-chip__touch rio-touch-target', 'aria-hidden': 'true' }),
      state: statePart,
      // The icon only decorates; the label names the chip.
      icon: () => ({ class: 'rio-chip__icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-chip__label' }),
    },
    showsIcon,
    isLink,
    skeleton: () => (isLink() ? actionChipLinkSkeleton : actionChipSkeleton),
    blocked: () => isBlocked(props()),
    handleClick(event) {
      if (isBlocked(props())) {
        event.preventDefault();
        return;
      }
      options.onClick(event);
    },
  };
}

/** An assist chip: a smart or automated action, such as adding an event to a calendar. */
export function createAssistChip<E extends CancelableEvent = MouseEvent>(
  options: ActionChipOptions<E>,
): ActionChipApi<E> {
  return createActionChip('assist', options);
}

/** A suggestion chip: a suggestion the product makes, such as a reply in a chat. */
export function createSuggestionChip<E extends CancelableEvent = MouseEvent>(
  options: ActionChipOptions<E>,
): ActionChipApi<E> {
  return createActionChip('suggestion', options);
}

// Filter chips

/** What the adapter has to put in the filter chip, which only the adapter can see. */
export interface FilterChipContent {
  /** Whether there is a leading icon for the unselected chip. */
  icon: boolean;
  /** Whether there is an icon for the selected chip, such as a checkmark. */
  selectedIcon: boolean;
  /** Whether there is a trailing icon for a `menu` chip, such as a dropdown arrow. */
  dropdownIcon: boolean;
}

export interface FilterChipOptions<
  E extends CancelableEvent = MouseEvent,
> extends ChipSetMembership {
  /** Returns the current prop values. The adapter (or a chip set) owns the state. */
  props: () => FilterChipProps;
  /** Returns what content the adapter has. Without it, the chip has no icons. */
  content?: () => FilterChipContent;
  /** Called for a click that isn't blocked, with the event `handleClick` got. */
  onClick: (event: E) => void;
  /**
   * Called after an unblocked click on a chip without a menu, with the requested `selected`. In a
   * chip set that keeps the selection (`set`), the set gets it instead.
   */
  onChange: (selected: boolean) => void;
  /**
   * The chip set around it, as the adapter finds it, or none: its tab order, and, for a set that
   * keeps a selection, whether a chip with a `value`, not a `menu` one, is selected.
   */
  set?: () => ChipSetContext | undefined;
  /** Called after an unblocked click on a `menu` chip, with the requested `open`. */
  onOpenChange: (open: boolean) => void;
  /**
   * The baseline style, from before M3 Expressive, as the adapter's baseline chip has it: the root
   * carries `data-baseline`. Without it, the expressive style.
   */
  baseline?: boolean;
  /**
   * A `removable` chip's remove button's name, in the chip's language. A `removable` chip needs it,
   * and an `id`: without them, the remove button is named by nothing.
   */
  messages?: () => ChipMessages;
  /**
   * A `removable` chip's id, unique in the document, from which the ids of its label, which names
   * the remove button too, and of the remove button's own words are made
   */
  id?: string;
  /**
   * A `removable` chip: the person asks to remove it, by its remove button, Backspace, or Delete.
   */
  onRemove?: () => void;
}

export interface FilterChipParts {
  /**
   * The chip: a `<button>`, or a `removable` chip's `<span>`, holding its action and its remove
   * button
   */
  root: () => PartAttrs;
  /** A `removable` chip's toggle, a `<button>` */
  action: () => PartAttrs;
  touch: () => PartAttrs;
  state: () => PartAttrs;
  /** Holds the selected icon while selected and there is one, otherwise the leading icon. */
  icon: () => PartAttrs;
  label: () => PartAttrs;
  /** Holds a `menu` chip's dropdown icon, which turns over while the menu is open. */
  trailing: () => PartAttrs;
  /** A `removable` chip's remove button, named after the label (`removeBefore`, `removeAfter`) */
  remove: () => PartAttrs;
  removeTouch: () => PartAttrs;
  /** Holds the app's remove icon. */
  removeIcon: () => PartAttrs;
  /** Hidden; hold the remove button's words before and after the label (`removeText`). */
  removeBefore: () => PartAttrs;
  removeAfter: () => PartAttrs;
}

type FilterChipWhen = 'showsIcon' | 'showsTrailing' | 'showsRemoveBefore' | 'showsRemoveAfter';

/** How the adapter nests a filter chip's parts, unless it is `removable()` */
export const filterChipSkeleton: PartNode<keyof FilterChipParts, FilterChipWhen> = {
  part: 'root',
  tag: 'button',
  children: [
    { part: 'touch', tag: 'span' },
    { part: 'state', tag: 'span' },
    { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
    { part: 'label', tag: 'span', content: true },
    { part: 'trailing', tag: 'span', when: 'showsTrailing', content: true },
  ],
};

/**
 * The same chip, `removable`: its toggle and its remove button, as an input chip's, while
 * `removable()`
 */
export const filterChipRemovableSkeleton: PartNode<keyof FilterChipParts, FilterChipWhen> = {
  part: 'root',
  tag: 'span',
  children: [
    { part: 'state', tag: 'span' },
    {
      part: 'action',
      tag: 'button',
      children: [
        { part: 'touch', tag: 'span' },
        { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
        { part: 'label', tag: 'span', content: true },
      ],
    },
    {
      part: 'remove',
      tag: 'button',
      children: [
        { part: 'removeTouch', tag: 'span' },
        { part: 'removeIcon', tag: 'span', content: true },
      ],
    },
    { part: 'removeBefore', tag: 'span', when: 'showsRemoveBefore', content: true },
    { part: 'removeAfter', tag: 'span', when: 'showsRemoveAfter', content: true },
  ],
};

export interface FilterChipApi<E extends CancelableEvent = MouseEvent> {
  parts: FilterChipParts;
  /** Whether the icon part renders: the selected icon while selected, or the leading icon. */
  showsIcon: () => boolean;
  /** Whether the icon part holds the selected icon rather than the leading icon. */
  showsSelectedIcon: () => boolean;
  /** Whether the trailing part renders: a `menu` chip with a dropdown icon. */
  showsTrailing: () => boolean;
  /**
   * Whether it has a remove button, as `filterChipRemovableSkeleton` lays out: `removable`, and
   * not a `menu` chip
   */
  removable: () => boolean;
  /** `filterChipSkeleton`, or `filterChipRemovableSkeleton` while `removable()` */
  skeleton: () => PartNode<keyof FilterChipParts, FilterChipWhen>;
  showsRemoveBefore: () => boolean;
  showsRemoveAfter: () => boolean;
  /** The remove button's words around the label, as the parts that hold them show them. */
  removeText: () => { before: string; after: string };
  blocked: () => boolean;
  /** Attach to the toggle's `click`: the root, or a `removable` chip's action. */
  handleClick: (event: E) => void;
  /** Attach to the remove button's `click`. */
  handleRemoveClick: (event: E) => void;
  /**
   * Attach to the root's `keydown`: on a `removable` chip, Backspace and Delete remove it. With
   * Alt, Ctrl, or Meta, or once handled, they are left alone.
   */
  handleKeydown: (event: InputChipKeyEvent) => void;
}

/** A filter chip: a tag or a word that filters content, selected or not */
export function createFilterChip<E extends CancelableEvent = MouseEvent>(
  options: FilterChipOptions<E>,
): FilterChipApi<E> {
  /** The set that keeps the chip's selection, if any */
  const keeper = () => {
    const { value, menu } = options.props();
    return menu ? undefined : keeperOf(options, value);
  };
  const props = () => {
    const own = options.props();
    const set = keeper();
    return resolveProps(chipDefaults, set ? { ...own, selected: set.isSelected(own.value!) } : own);
  };
  const content = () =>
    options.content?.() ?? { icon: false, selectedIcon: false, dropdownIcon: false };
  const showsSelectedIcon = () => props().selected && content().selectedIcon;
  const showsIcon = () => showsSelectedIcon() || (!props().selected && content().icon);
  const showsTrailing = () => props().menu && content().dropdownIcon;
  const removable = () => props().removable && !props().menu;
  const ids = chipIds(options.id);
  const member = membership(options);
  const remove = removeButton(props, {
    messages: () => options.messages?.() ?? { remove: '' },
    ids,
    onRemove: () => options.onRemove?.(),
    member,
    only: () => false,
  });
  /** The toggle's own attributes: on the root, or on a `removable` chip's action */
  const toggle = (): PartAttrs => {
    const p = props();
    return {
      type: 'button',
      ...disabledAttrs(p),
      // A menu chip is a menu button; its selection shows, and its label says the filter.
      'aria-pressed': p.menu ? undefined : String(p.selected),
      'aria-haspopup': p.menu ? 'menu' : undefined,
      'aria-expanded': p.menu ? String(p.open) : undefined,
      tabindex: p.disabled ? undefined : rovingTabindex(member.tabStop()),
      'data-chip-focus': focusMark(member.key(), !p.disabled),
    };
  };
  const marks = (): PartAttrs => {
    const p = props();
    return {
      style: partStyle({ ...accentVars(p.color), ...densityVars(p.density) }),
      'data-type': 'filter',
      'data-baseline': options.baseline ? '' : undefined,
      'data-selected': p.selected ? '' : undefined,
      'data-elevated': p.elevated ? '' : undefined,
      'data-icon': showsIcon() ? '' : undefined,
      'data-trailing': showsTrailing() ? '' : undefined,
      'data-disabled': isBlocked(p) ? '' : undefined,
    };
  };

  return {
    parts: {
      root: () =>
        removable()
          ? { class: 'rio-chip rio-focus-ring-target', ...marks(), 'data-removable': '' }
          : { class: 'rio-chip rio-focus-ring', ...toggle(), ...marks() },
      action: () => ({ class: 'rio-chip__action', ...toggle() }),
      touch: () => ({ class: 'rio-chip__touch rio-touch-target', 'aria-hidden': 'true' }),
      state: statePart,
      icon: () => ({ class: 'rio-chip__icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-chip__label', id: (removable() && ids.label) || undefined }),
      trailing: () => ({ class: 'rio-chip__trailing', 'aria-hidden': 'true' }),
      ...remove.parts,
    },
    showsIcon,
    showsSelectedIcon,
    showsTrailing,
    removable,
    skeleton: () => (removable() ? filterChipRemovableSkeleton : filterChipSkeleton),
    showsRemoveBefore: remove.showsRemoveBefore,
    showsRemoveAfter: remove.showsRemoveAfter,
    removeText: remove.removeText,
    handleRemoveClick: remove.handleRemoveClick,
    handleKeydown(event) {
      if (removable()) remove.handleKeydown(event);
    },
    blocked: () => isBlocked(props()),
    handleClick(event) {
      const p = props();
      if (isBlocked(p)) {
        event.preventDefault();
        return;
      }
      options.onClick(event);
      if (p.menu) options.onOpenChange(!p.open);
      else if (keeper()) keeper()!.select(p.value!, !p.selected);
      else options.onChange(!p.selected);
    },
  };
}

// Input chips

/** What the adapter has to put in the input chip, which only the adapter can see. */
export interface InputChipContent {
  /** Whether there is a leading icon. */
  icon: boolean;
  /** Whether there is a leading image, such as a person's avatar. It wins over the icon. */
  avatar: boolean;
  /**
   * Whether there is an icon for the selected chip, such as a checkmark. Left out, there is none.
   */
  selectedIcon?: boolean;
}

export interface InputChipOptions<
  E extends CancelableEvent = MouseEvent,
> extends ChipSetMembership {
  props: () => InputChipProps;
  content?: () => InputChipContent;
  /** The remove button's name, in the chip's language. */
  messages: () => ChipMessages;
  /**
   * An id unique in the document, from which the ids of its label, which names the remove button
   * too, and of the remove button's own words are made
   */
  id: string;
  /** Called for a click on the chip's action that isn't blocked (not on a `removeOnly` chip). */
  onClick: (event: E) => void;
  /**
   * Called after an unblocked click on a `toggle` chip's action, with the requested `selected`. In
   * a chip set that keeps the selection (`set`), the set gets it instead.
   */
  onChange?: (selected: boolean) => void;
  /** Called when the person asks to remove the chip: its remove button, or Backspace or Delete. */
  onRemove: () => void;
  /**
   * The baseline style, from before M3 Expressive, as the adapter's baseline chip has it: the root
   * carries `data-baseline`. Without it, the expressive style.
   */
  baseline?: boolean;
}

export interface InputChipParts {
  /** Holds the chip's action and its remove button. */
  root: () => PartAttrs;
  /** The chip's action: a `<button>`, or a `<span>` on a `removeOnly` chip. */
  action: () => PartAttrs;
  touch: () => PartAttrs;
  state: () => PartAttrs;
  icon: () => PartAttrs;
  avatar: () => PartAttrs;
  /** A selected chip's circle in place of its avatar or icon; holds the selected icon. */
  selectedIcon: () => PartAttrs;
  label: () => PartAttrs;
  /** Named after the label, with the words around it (`removeBefore`, `removeAfter`). */
  remove: () => PartAttrs;
  removeTouch: () => PartAttrs;
  /** Holds the app's remove icon. */
  removeIcon: () => PartAttrs;
  /** Hidden; hold the remove button's words before and after the label (`removeText`). */
  removeBefore: () => PartAttrs;
  removeAfter: () => PartAttrs;
}

type InputChipWhen =
  | 'isAction'
  | 'showsIcon'
  | 'showsAvatar'
  | 'showsSelectedIcon'
  | 'showsRemoveBefore'
  | 'showsRemoveAfter';

const inputChipChildren = (
  tag: 'button' | 'span',
): PartNode<keyof InputChipParts, InputChipWhen> => ({
  part: 'action',
  tag,
  children: [
    { part: 'touch', tag: 'span' },
    { part: 'selectedIcon', tag: 'span', when: 'showsSelectedIcon', content: true },
    { part: 'avatar', tag: 'span', when: 'showsAvatar', content: true },
    { part: 'icon', tag: 'span', when: 'showsIcon', content: true },
    { part: 'label', tag: 'span', content: true },
  ],
});

const inputChipSkeletonWith = (
  tag: 'button' | 'span',
): PartNode<keyof InputChipParts, InputChipWhen> => ({
  part: 'root',
  tag: 'span',
  children: [
    { part: 'state', tag: 'span' },
    inputChipChildren(tag),
    {
      part: 'remove',
      tag: 'button',
      children: [
        { part: 'removeTouch', tag: 'span' },
        { part: 'removeIcon', tag: 'span', content: true },
      ],
    },
    { part: 'removeBefore', tag: 'span', when: 'showsRemoveBefore', content: true },
    { part: 'removeAfter', tag: 'span', when: 'showsRemoveAfter', content: true },
  ],
});

/** How the adapter nests an input chip's parts: its action, a `<button>`, and the remove button */
export const inputChipSkeleton = inputChipSkeletonWith('button');

/** The same parts on a `removeOnly` chip, whose action is a `<span>`, while `!isAction()` */
export const inputChipRemoveOnlySkeleton = inputChipSkeletonWith('span');

export interface InputChipApi<E extends CancelableEvent = MouseEvent> {
  parts: InputChipParts;
  /** Whether the action is a `<button>` (`inputChipSkeleton`), not a `removeOnly` chip's span. */
  isAction: () => boolean;
  /** `inputChipSkeleton`, or `inputChipRemoveOnlySkeleton` on a `removeOnly` chip */
  skeleton: () => PartNode<keyof InputChipParts, InputChipWhen>;
  showsIcon: () => boolean;
  showsAvatar: () => boolean;
  /**
   * Whether the selected icon shows, in place of the avatar, or of an expressive chip's icon: a
   * baseline chip keeps its icon.
   */
  showsSelectedIcon: () => boolean;
  showsRemoveBefore: () => boolean;
  showsRemoveAfter: () => boolean;
  /** The remove button's words around the label, as the parts that hold them show them. */
  removeText: () => { before: string; after: string };
  blocked: () => boolean;
  /** Attach to the action's `click`. On a `removeOnly` chip, a click removes the chip. */
  handleClick: (event: E) => void;
  /** Attach to the remove button's `click`. */
  handleRemoveClick: (event: E) => void;
  /**
   * Attach to the root's `keydown`: Backspace and Delete remove the chip. With Alt, Ctrl, or Meta,
   * or once handled, they are left alone.
   */
  handleKeydown: (event: InputChipKeyEvent) => void;
}

/** What `handleKeydown` reads from a key event: a DOM one, or a framework's own */
export interface InputChipKeyEvent extends CancelableEvent {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  defaultPrevented: boolean;
}

/** A message with `{label}`, split around it */
const splitAroundLabel = (message: string) => {
  const at = message.indexOf('{label}');
  if (at < 0) return { before: message.trim(), after: '' };
  return { before: message.slice(0, at).trim(), after: message.slice(at + 7).trim() };
};

/**
 * A chip's remove button, which input chips and removable filter chips share: its parts, its
 * name after the label, and what asks to remove the chip
 */
/** A removable chip's ids, from its own: its label's and its remove button's words' */
const chipIds = (id: string | undefined) =>
  id
    ? {
        label: `${id}-label`,
        removeBefore: `${id}-remove-before`,
        removeAfter: `${id}-remove-after`,
      }
    : { label: '', removeBefore: '', removeAfter: '' };

function removeButton(
  props: () => { disabled: boolean; softDisabled: boolean },
  options: {
    /** Where the chip stands in its set */
    member: Membership;
    messages: () => ChipMessages;
    ids: { label: string; removeBefore: string; removeAfter: string };
    onRemove: () => void;
    /** Whether the remove button is the chip's one focusable element */
    only: () => boolean;
  },
) {
  const removeText = () => splitAroundLabel(options.messages().remove);
  const blocked = () => isBlocked(props());
  return {
    parts: {
      remove() {
        const p = props();
        const { before, after } = removeText();
        const tabStop = options.member.tabStop();
        return {
          class: 'rio-chip__remove rio-focus-ring',
          type: 'button',
          ...disabledAttrs(p),
          'aria-labelledby':
            [
              before ? options.ids.removeBefore : '',
              options.ids.label,
              after ? options.ids.removeAfter : '',
            ]
              .filter(Boolean)
              .join(' ') || undefined,
          // In a set, the arrow keys reach the remove button of a chip with an action of its own.
          tabindex: p.disabled
            ? undefined
            : options.only()
              ? rovingTabindex(tabStop)
              : tabStop === undefined
                ? undefined
                : '-1',
          'data-chip-focus': focusMark(options.member.key(), !p.disabled),
        };
      },
      removeTouch: () => ({ class: 'rio-chip__touch rio-touch-target', 'aria-hidden': 'true' }),
      removeIcon: () => ({ class: 'rio-chip__remove-icon', 'aria-hidden': 'true' }),
      removeBefore: () => ({
        class: 'rio-chip__remove-before',
        id: options.ids.removeBefore || undefined,
        hidden: '',
      }),
      removeAfter: () => ({
        class: 'rio-chip__remove-after',
        id: options.ids.removeAfter || undefined,
        hidden: '',
      }),
    },
    removeText,
    showsRemoveBefore: () => removeText().before !== '',
    showsRemoveAfter: () => removeText().after !== '',
    handleRemoveClick(event: CancelableEvent) {
      if (blocked()) {
        event.preventDefault();
        return;
      }
      options.onRemove();
    },
    handleKeydown(event: InputChipKeyEvent) {
      if (event.defaultPrevented || (event.key !== 'Backspace' && event.key !== 'Delete')) return;
      if (hasModifier(event)) return;
      event.preventDefault();
      if (!blocked()) options.onRemove();
    },
  };
}

/** An input chip: a piece of information the person entered, such as an email's recipient */
export function createInputChip<E extends CancelableEvent = MouseEvent>(
  options: InputChipOptions<E>,
): InputChipApi<E> {
  /** The set that keeps the chip's selection, if any */
  const keeper = () => keeperOf(options, options.props().value);
  const props = () => {
    const own = options.props();
    const set = keeper();
    return resolveProps(
      chipDefaults,
      set ? { ...own, toggle: true, selected: set.isSelected(own.value!) } : own,
    );
  };
  const content = () => options.content?.() ?? { icon: false, avatar: false };
  const ids = chipIds(options.id);
  const member = membership(options);
  const remove = removeButton(props, {
    member,
    messages: options.messages,
    ids,
    onRemove: options.onRemove,
    only: () => props().removeOnly,
  });
  const toggles = () => props().toggle && !props().removeOnly;
  const isSelected = () => toggles() && props().selected;
  const showsSelectedIcon = () => {
    const { avatar, icon, selectedIcon } = content();
    return isSelected() && !!selectedIcon && (avatar || (icon && !options.baseline));
  };
  const showsAvatar = () => content().avatar && !showsSelectedIcon();
  const showsIcon = () => content().icon && !content().avatar && !showsSelectedIcon();
  const blocked = () => isBlocked(props());

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-chip rio-focus-ring-target',
          style: partStyle({ ...accentVars(p.color), ...densityVars(p.density) }),
          'data-type': 'input',
          'data-baseline': options.baseline ? '' : undefined,
          'data-selected': isSelected() ? '' : undefined,
          'data-icon': showsIcon() ? '' : undefined,
          // Kept while the selected icon takes the avatar's place, as an avatar limits the height
          // the chip has with density.
          'data-avatar': content().avatar ? '' : undefined,
          'data-selected-icon': showsSelectedIcon() ? '' : undefined,
          'data-remove-only': p.removeOnly ? '' : undefined,
          'data-disabled': blocked() ? '' : undefined,
        };
      },
      action() {
        const p = props();
        const label = { class: 'rio-chip__action' };
        if (p.removeOnly) return label;
        return {
          ...label,
          type: 'button',
          ...disabledAttrs(p),
          'aria-pressed': toggles() ? String(p.selected) : undefined,
          tabindex: p.disabled ? undefined : rovingTabindex(member.tabStop()),
          'data-chip-focus': focusMark(member.key(), !p.disabled),
        };
      },
      touch: () => ({ class: 'rio-chip__touch rio-touch-target', 'aria-hidden': 'true' }),
      state: statePart,
      icon: () => ({ class: 'rio-chip__icon', 'aria-hidden': 'true' }),
      avatar: () => ({ class: 'rio-chip__avatar', 'aria-hidden': 'true' }),
      selectedIcon: () => ({ class: 'rio-chip__selected-icon', 'aria-hidden': 'true' }),
      label: () => ({ class: 'rio-chip__label', id: ids.label }),
      ...remove.parts,
    },
    isAction: () => !props().removeOnly,
    skeleton: () => (props().removeOnly ? inputChipRemoveOnlySkeleton : inputChipSkeleton),
    showsIcon,
    showsAvatar,
    showsSelectedIcon,
    showsRemoveBefore: remove.showsRemoveBefore,
    showsRemoveAfter: remove.showsRemoveAfter,
    removeText: remove.removeText,
    blocked,
    handleClick(event) {
      const p = props();
      if (isBlocked(p)) {
        event.preventDefault();
        return;
      }
      if (p.removeOnly) {
        options.onRemove();
        return;
      }
      options.onClick(event);
      if (keeper()) keeper()!.select(p.value!, !p.selected);
      else if (p.toggle) options.onChange?.(!p.selected);
    },
    handleRemoveClick: remove.handleRemoveClick,
    handleKeydown: remove.handleKeydown,
  };
}

// The chip set

export interface ChipSetProps {
  /**
   * Makes the filter and input chips that have a `value` keep their selection in the set. Defaults
   * to `'none'`, where every chip keeps its own.
   */
  selection?: ChipSetSelection;
  /** With a selection, keeps at least one chip selected: the last one can't be turned off. */
  required?: boolean;
  /** The selected value (`single`) or values (`multiple`). */
  selected?: ChipSetSelected;
  /** Keeps the chips on one row that scrolls sideways, instead of wrapping them to new rows. */
  scroll?: boolean;
  /**
   * The theme color its chips take, in place of primary and secondary container: `'secondary'`,
   * `'tertiary'`, `'error'`, or a static color of the theme. A chip's own `color` comes before it.
   */
  color?: AccentColor;
  /** Density, 0 to -2, for the chips inside, unless they set their own. */
  density?: Density;
}

export const chipSetDefaults = {
  selection: 'none',
  required: false,
  scroll: false,
} satisfies Omit<Required<ChipSetProps>, 'selected' | 'color' | 'density'>;

export interface ChipSetOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => ChipSetProps;
  /**
   * The key of the chip the set's one tab stop is on, as `attachChipSet` reports it
   * (`onTabStopChange`). The adapter keeps it.
   */
  tabStop: () => string | undefined;
  /**
   * Called with the requested selection. Adapters wire it to v-model, a callback prop, and so on.
   */
  onChange: (selected: ChipSetSelected) => void;
}

export interface ChipSetParts {
  /** A toolbar, named the way the app names it. */
  root: () => PartAttrs;
}

/** One root, with the chips as its direct children. */
export const chipSetSkeleton: PartNode<keyof ChipSetParts> = {
  part: 'root',
  tag: 'div',
  content: true,
};

export interface ChipSetApi {
  parts: ChipSetParts;
  selection: () => ChipSetSelection;
  isSelected: (value: ChipValue) => boolean;
  /**
   * Requests turning the chip with this value on or off: a single selection turns the previous
   * chip off, and `required` keeps the last one on.
   */
  select: (value: ChipValue, selected: boolean) => void;
  /** Whether the chip with this key is the set's tab stop, as a chip in the set asks */
  isTabStop: (key: string) => boolean | undefined;
}

/** What a chip set gives the chips in it, as the adapter finds the set around a chip */
export type ChipSetContext = Pick<ChipSetApi, 'selection' | 'isSelected' | 'select' | 'isTabStop'>;

/** A chip set: its parts, its chips' selection, and the tab stop it gives them */
export function createChipSet(options: ChipSetOptions): ChipSetApi {
  const props = () => resolveProps(chipSetDefaults, options.props());
  const isSelected = (value: ChipValue) => isInSelection(props(), value);

  return {
    parts: {
      root: () => ({
        class: 'rio-chip-set',
        role: 'toolbar',
        'data-scroll': props().scroll ? '' : undefined,
        style: partStyle({ ...accentVars(props().color), ...densityVars(props().density) }),
      }),
    },
    selection: () => props().selection,
    isSelected,
    select(value, selected) {
      const next = nextSelection(props(), value, selected);
      if (next) options.onChange(next.selected);
    },
    isTabStop(key) {
      const stop = options.tabStop();
      return stop === undefined ? undefined : stop === key;
    },
  };
}
