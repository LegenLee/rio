// M3 Expressive lists: a vertical index of items, each with an optional leading element, a label
// with an optional overline above it and supporting text under it, and an optional trailing
// element. Props, parts, roles, and the selection.
//
// - Without `selection`, a list holds static items and action items. An action item is a link
//   (`href`) or a button (`action`): its primary action covers the item, and what takes the focus
//   in its trailing element is its secondary actions. The app can mark one as `active`, whose
//   content is open, as in a list beside its details: it looks as a selected one, and is the
//   current one (`aria-current`).
// - With `selection`, a list is a list box: its items are options, chosen by a press, Space, or
//   Enter. Their leading and trailing elements take no presses and no focus (`list.css` and
//   `attachList`), so a checkbox, a radio button, or a switch there shows the item's state, the
//   item takes the presses, and their text stays part of the option's name. Each option draws the
//   list's selection control (`control`) in its position (`controlPosition`), unless the app has
//   content there: a radio button with one, a checkbox with several.
// - An item has one, two, or three lines: as many as its text takes, the overline, the label, and
//   the supporting text together (`attachListItem` reports them), up to three, and a line for each
//   at least. Three lines align to the top.
// - A list can be `reorderable`: an item moves to another place by a drag, picked up by its
//   handle (`handle`) or a long press, or by Alt and an arrow (`attachListReorder`). The app keeps
//   the order, as it is told of each move.
// - An item that isn't an option can have actions behind it, at its start, its end, or both,
//   which a swipe reveals; swiped on past them, it can swipe away, for its outermost one (`swipe`,
//   `attachSwipe`). An option can't, as it holds no controls.

import { accentVars, type AccentColor } from '../accent/accent';
import { densityVars, type Density } from '../density/density';
import { formatMessage, type ListMessages } from '../locale/messages';
import type { SwipeMode, SwipeSide, SwipeWidths } from '../primitives/swipe/swipe';
import { numberFormat } from '../utils/intl';
import { partStyle, px } from '../utils/style';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import { rovingTabindex } from '../utils/focus';
import { linkAttrs } from '../utils/link';
import { resolveProps } from '../utils/object';
import { isSelected as isInSelection, nextSelection } from '../utils/selection';
import { swipeActionsAttrs, swipeRest } from '../utils/swipe';
import type { IconAlias } from '../icon/icon';

/** M3 Expressive list styles: standard, or segmented, its items apart with rounded ends. */
export const LIST_VARIANTS = ['standard', 'segmented'] as const;
export type ListVariant = (typeof LIST_VARIANTS)[number];

/** Whether a list's items can be selected: none, one at a time, or any number. */
export const LIST_SELECTIONS = ['none', 'single', 'multiple'] as const;
export type ListSelection = (typeof LIST_SELECTIONS)[number];

/**
 * The selection control a list box's options draw: a radio button with `single`, a checkbox or a
 * switch with `multiple`, or none, for an icon or another style the app shows the state with.
 */
export const LIST_CONTROLS = ['checkbox', 'radio', 'switch', 'none'] as const;
export type ListControl = (typeof LIST_CONTROLS)[number];

/** Where an option draws the selection control: before its text, or after it. */
export const LIST_CONTROL_POSITIONS = ['leading', 'trailing'] as const;
export type ListControlPosition = (typeof LIST_CONTROL_POSITIONS)[number];

/** The controls each selection takes, its own first */
const SELECTION_CONTROLS: Record<ListSelection, readonly ListControl[]> = {
  none: ['none'],
  single: ['radio', 'none'],
  multiple: ['checkbox', 'switch', 'none'],
};

/** A move of an item in a reorderable list: from its place to another, from 0 in their order */
export interface ListReorder {
  from: number;
  to: number;
}

/** Identifies an item in a list with a selection, through its `value` prop. */
export type ListValue = string | number;
/** The selected value (`single`) or values (`multiple`). */
export type ListSelected = ListValue | ListValue[] | undefined;

export interface ListProps {
  /** Defaults to `'standard'`. */
  variant?: ListVariant;
  /**
   * Makes the list a list box whose items, with their `value`, are chosen. Defaults to `'none'`.
   */
  selection?: ListSelection;
  /** With a selection, keeps one item selected: the last one can't be turned off. */
  required?: boolean;
  /** The selected value (`single`) or values (`multiple`). */
  selected?: ListSelected;
  /**
   * The selection control each option draws: by default a radio button with `single` and a
   * checkbox with `multiple`. A control the selection doesn't take, such as a checkbox with
   * `single`, gives way to its own.
   */
  control?: ListControl;
  /** Where the options draw the control. Defaults to `'trailing'`. */
  controlPosition?: ListControlPosition;
  /** Names the list for assistive technology. A list box's name says what is chosen. */
  label?: string;
  /**
   * The theme color its selected and active items, and their controls, take in place of secondary
   * container and primary: `'secondary'`, `'tertiary'`, `'error'`, or a static color of the theme.
   * An item's own `color` comes before it.
   */
  color?: AccentColor;
  /**
   * Density, 0 to -3, for the items and what they hold, as a control or a button, unless that sets
   * its own: each step takes 2px off the space above and below an item's content, and 4px off its
   * least height. Without it, the density around it (`--rio-density`).
   */
  density?: Density;
  /**
   * Lets the person move an item to another place: by a drag, from its handle at once or from
   * anywhere on it after a long press, or by Alt and an arrow. Defaults to false.
   */
  reorderable?: boolean;
  /**
   * Whether a mouse's press and drag swipes its items too, a trackpad's included, as in a desktop
   * app. An item's own `mouseSwipe` comes before it. Defaults to false.
   */
  mouseSwipe?: boolean;
  // The adapter resolves it.
  /** The language a move's announcement writes its numbers in */
  locale?: string;
}

export const listDefaults = {
  variant: 'standard',
  selection: 'none',
  required: false,
  controlPosition: 'trailing',
  reorderable: false,
  mouseSwipe: false,
} satisfies Required<
  Pick<
    ListProps,
    'variant' | 'selection' | 'required' | 'controlPosition' | 'reorderable' | 'mouseSwipe'
  >
>;

export interface ListOptions {
  props: () => ListProps;
  /** The key of the item the list's tab stop is on, as the adapter keeps it (`attachList`). */
  tabStop: () => string | undefined;
  /** Called with the requested selection. */
  onChange: (selected: ListSelected) => void;
  /** What it tells assistive technology. Without them, a move by the keys says nothing. */
  messages?: () => ListMessages;
}

export interface ListParts {
  /** A `<ul>`: a list, or with a selection, a list box */
  root: () => PartAttrs;
}

/** The list's markup: a `<ul>` whose children are the items (`listItemSkeleton`). */
export const listSkeleton: PartNode<'root'> = { part: 'root', tag: 'ul', content: true };

export interface ListApi {
  parts: ListParts;
  variant: () => ListVariant;
  selection: () => ListSelection;
  /**
   * The selection control the options draw, one the selection takes: `none` without a selection.
   */
  control: () => ListControl;
  controlPosition: () => ListControlPosition;
  isSelected: (value: ListValue) => boolean;
  /** Turns the item with this value on or off, as the selection's rules allow. */
  toggle: (value: ListValue) => void;
  /**
   * Whether the item with this key is the list's tab stop, or `undefined` until `attachList` has
   * picked one, while every item keeps its own focus.
   */
  isTabStop: (key: string) => boolean | undefined;
  /** Whether its items can be moved (`reorderable`) */
  reorderable: () => boolean;
  /** Whether a mouse swipes its items, those without their own `mouseSwipe` */
  mouseSwipe: () => boolean;
  /** What assistive technology hears after a move by the keys: the item's place, of all */
  movedText: (position: number, count: number) => string | undefined;
}

/** A list: its parts, its selection, and its tab stop, which it gives its items */
export function createList(options: ListOptions): ListApi {
  const props = () => resolveProps(listDefaults, options.props());
  const isSelected = (value: ListValue) => isInSelection(props(), value);
  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-list',
          role: p.selection === 'none' ? undefined : 'listbox',
          'aria-multiselectable': p.selection === 'multiple' ? 'true' : undefined,
          'aria-label': p.label,
          'data-variant': p.variant,
          'data-reorderable': p.reorderable ? '' : undefined,
          style: partStyle({ ...accentVars(p.color), ...densityVars(p.density) }),
        };
      },
    },
    variant: () => props().variant,
    selection: () => props().selection,
    control() {
      const p = props();
      const takes = SELECTION_CONTROLS[p.selection];
      return p.control !== undefined && takes.includes(p.control) ? p.control : takes[0]!;
    },
    controlPosition: () => props().controlPosition,
    isSelected,
    toggle(value) {
      const next = nextSelection(props(), value, !isSelected(value));
      if (next) options.onChange(next.selected);
    },
    isTabStop: (key) => {
      const stop = options.tabStop();
      return stop === undefined ? undefined : stop === key;
    },
    reorderable: () => props().reorderable,
    mouseSwipe: () => props().mouseSwipe,
    movedText(position, count) {
      const messages = options.messages?.();
      if (!messages) return undefined;
      const format = numberFormat(props().locale);
      return formatMessage(messages.moved, {
        position: format.format(position),
        count: format.format(count),
      });
    },
  };
}

// The items

/** What an item is, from its list and its props */
export type ListItemKind = 'static' | 'link' | 'button' | 'option';

/**
 * A divider under a list item: `'inset'` 16px in from the start and 24px from the end, as the
 * list's measurements give it; `'text'` from the text's start, after a leading element, to the
 * item's end; `'text-inset'` from the text's start to 24px from the end; or `'full'` across it
 */
export const LIST_ITEM_DIVIDERS = ['inset', 'text', 'text-inset', 'full'] as const;
// `Extract` names the values' type, string, for the adapters: a prop that takes a boolean too gets
// its runtime type from it in Vue's build.
export type ListItemDivider = Extract<(typeof LIST_ITEM_DIVIDERS)[number], string>;

export interface ListItemProps {
  /** Identifies the item in a list with a selection. */
  value?: ListValue;
  /** Makes the item a link to this address, its primary action. */
  href?: string;
  // The adapter sets it when the app listens for clicks.
  /** Makes the item a button, its primary action */
  action?: boolean;
  /**
   * Marks a link or a button as the one whose content is open, as in a list beside its details: it
   * looks selected, assistive technology hears that it is the current one, and Tab enters the list
   * at it. Set it only while the list and the details are both in view. In a list with a selection,
   * and on an item that is neither, it does nothing.
   */
  active?: boolean;
  /** Disabled items stay focusable among the list's items, and nothing they do happens. */
  disabled?: boolean;
  /**
   * The theme color it takes while selected or active, and its control, in place of secondary
   * container and primary: `'secondary'`, `'tertiary'`, `'error'`, or a static color of the theme.
   * Without it, the spec's, or the list's color.
   */
  color?: AccentColor;
  /**
   * A divider under the item, decorative: `'inset'`, or `true`, 16px in from the start and 24px
   * from the end; `'text'` from the text's start, which lines it up with the text after a leading
   * icon or avatar, to the end; `'text-inset'` from the text's start to 24px from the end; or
   * `'full'` across the item. None by default.
   */
  divider?: boolean | ListItemDivider;
  /**
   * What swiping the item does, with actions behind it: `'reveal'` opens them, and they stay open;
   * `'dismiss'` swipes the item away, past halfway; `'reveal-dismiss'` opens them, and swiped on
   * past them, swipes it away, for the outermost one. Defaults to `'reveal'`.
   */
  swipe?: SwipeMode;
  /** The side whose actions are open: `'start'` or `'end'`. */
  revealed?: SwipeSide;
  /**
   * Whether a mouse's press and drag swipes it too, a trackpad's included, as in a desktop app; on
   * a page, it selects text. Touch, a pen, and a trackpad's sideways scroll always swipe. Without
   * it, the list's `mouseSwipe`.
   */
  mouseSwipe?: boolean;
  /**
   * In a `reorderable` list, a handle at the item's end that picks it up at once: the content given
   * for it, or the app's registered icon. Without it, a long press or a mouse's drag picks it up.
   */
  handle?: boolean;
}

/** Which of the item's content the adapter has */
export interface ListItemContent {
  leading: boolean;
  overline: boolean;
  supporting: boolean;
  trailing: boolean;
  /** Actions behind its start, shown as it swipes toward the end */
  swipeStart: boolean;
  /** Actions behind its end, shown as it swipes toward the start */
  swipeEnd: boolean;
  /** Content for the handle a reorderable list's item is dragged by */
  handle: boolean;
}

/** What a list gives the items in it, as the adapter finds the list around an item */
export type ListContext = Pick<
  ListApi,
  | 'selection'
  | 'control'
  | 'controlPosition'
  | 'isSelected'
  | 'toggle'
  | 'isTabStop'
  | 'reorderable'
  | 'mouseSwipe'
>;

/** An item outside a list acts on its own: no selection, and its own tab stop. */
const LONE: ListContext = {
  selection: () => 'none',
  control: () => 'none',
  controlPosition: () => 'trailing',
  isSelected: () => false,
  toggle: () => {},
  isTabStop: () => true,
  reorderable: () => false,
  mouseSwipe: () => false,
};

export interface ListItemOptions<E extends CancelableEvent = MouseEvent> {
  props: () => ListItemProps;
  /** The list around the item, or none: on its own, it has no selection, and its own tab stop. */
  list?: () => ListContext | undefined;
  /** The item's key among the list's items, unique in the list */
  key: string;
  content: () => ListItemContent;
  /**
   * The lines the text takes, the overline, the label, and the supporting text together, as
   * `attachListItem` reports them; until then, a line for each
   */
  textLines?: () => number | undefined;
  /**
   * Where the text starts, in px from the item's start edge, as `attachListItem` reports it, for a
   * `'text-inset'` divider's end
   */
  textStart?: () => number | undefined;
  /**
   * The width of the actions behind each side, as `attachSwipe` reports them, for where the item
   * rests with them open
   */
  swipeWidths?: () => SwipeWidths | undefined;
  /** The app's own click on an action item, a link or a button, that isn't disabled */
  onClick?: (event: E) => void;
}

/**
 * The classes the item's DOM behaviors select on (`interaction.ts`, `reorder.ts`), as its parts
 * write them: one place for both.
 */
export const LIST_ITEM_CLASS = {
  root: 'rio-list-item',
  action: 'rio-list-item__action',
  leading: 'rio-list-item__leading',
  text: 'rio-list-item__text',
  overline: 'rio-list-item__overline',
  label: 'rio-list-item__label',
  supporting: 'rio-list-item__supporting',
  trailing: 'rio-list-item__trailing',
} as const;

export interface ListItemParts {
  /** An `<li>`: with a selection, the option itself */
  root: () => PartAttrs;
  /** A link item's `<a>` or a button item's `<button>`, holding the leading element and the text */
  action: () => PartAttrs;
  leading: () => PartAttrs;
  /** The overline, the label, and the supporting text */
  text: () => PartAttrs;
  overline: () => PartAttrs;
  label: () => PartAttrs;
  supporting: () => PartAttrs;
  /** Beside the action, so it can hold secondary actions */
  trailing: () => PartAttrs;
  /**
   * In a reorderable list, the handle it is dragged by, at its end: a `<span>`, which takes no
   * focus, and is hidden from assistive technology, as the keys move the item
   */
  handle: () => PartAttrs;
  /** With actions behind it, what draws its container, which moves with it: a `<span>` */
  surface: () => PartAttrs;
  /** The actions behind its start: a `<div>` */
  swipeStart: () => PartAttrs;
  /** The actions behind its end: a `<div>` */
  swipeEnd: () => PartAttrs;
}

type ListItemWhen =
  | 'acts'
  | 'showsLeading'
  | 'showsOverline'
  | 'showsSupporting'
  | 'showsTrailing'
  | 'swipes'
  | 'showsSwipeStart'
  | 'showsSwipeEnd'
  | 'showsHandle';
type ListItemPart =
  | 'root'
  | 'action'
  | 'leading'
  | 'text'
  | 'overline'
  | 'label'
  | 'supporting'
  | 'trailing'
  | 'handle'
  | 'surface'
  | 'swipeStart'
  | 'swipeEnd';

const textSkeleton: PartNode<ListItemPart, ListItemWhen> = {
  part: 'text',
  tag: 'span',
  children: [
    { part: 'overline', tag: 'span', when: 'showsOverline', content: true },
    { part: 'label', tag: 'span', content: true },
    { part: 'supporting', tag: 'span', when: 'showsSupporting', content: true },
  ],
};

/**
 * The actions behind the item's start, first, and after the rest, its handle, its surface, and its
 * end's
 */
const swipeStartSkeleton: PartNode<ListItemPart, ListItemWhen> = {
  part: 'swipeStart',
  tag: 'div',
  when: 'showsSwipeStart',
  content: true,
};
const swipeEndSkeletons: PartNode<ListItemPart, ListItemWhen>[] = [
  { part: 'handle', tag: 'span', when: 'showsHandle', content: true },
  { part: 'surface', tag: 'span', when: 'swipes' },
  { part: 'swipeEnd', tag: 'div', when: 'showsSwipeEnd', content: true },
];

/** The icons an item's slots show by default, by slot, named without `-icon` */
export const LIST_ITEM_ICON = { handle: 'reorder' } as const satisfies Record<string, IconAlias>;

/** A static item or an option: the leading element, the text, and the trailing element */
export const listItemSkeleton: PartNode<ListItemPart, ListItemWhen> = {
  part: 'root',
  tag: 'li',
  children: [
    swipeStartSkeleton,
    { part: 'leading', tag: 'span', when: 'showsLeading', content: true },
    textSkeleton,
    { part: 'trailing', tag: 'span', when: 'showsTrailing', content: true },
    ...swipeEndSkeletons,
  ],
};

/** A link or a button item: the action holds the leading element and the text. */
export const listItemActionSkeleton = (
  tag: 'a' | 'button',
): PartNode<ListItemPart, ListItemWhen> => ({
  part: 'root',
  tag: 'li',
  children: [
    swipeStartSkeleton,
    {
      part: 'action',
      tag,
      children: [
        { part: 'leading', tag: 'span', when: 'showsLeading', content: true },
        textSkeleton,
      ],
    },
    { part: 'trailing', tag: 'span', when: 'showsTrailing', content: true },
    ...swipeEndSkeletons,
  ],
});

/** Each action item's skeleton, made once, so `skeleton()` gives the same one each time */
const listItemActionSkeletons = {
  link: listItemActionSkeleton('a'),
  button: listItemActionSkeleton('button'),
};

export interface ListItemApi<E extends CancelableEvent = MouseEvent> extends Record<
  ListItemWhen,
  () => boolean
> {
  parts: ListItemParts;
  kind: () => ListItemKind;
  /** `listItemSkeleton`, or an action item's: `listItemActionSkeleton`'s, `<a>` or `<button>` */
  skeleton: () => PartNode<ListItemPart, ListItemWhen>;
  /** Whether it looks selected: a chosen option, or an active link or button */
  selected: () => boolean;
  /** The divider under the item, `true` read as `'inset'`, or none */
  divider: () => ListItemDivider | undefined;
  /**
   * Whether `attachListItem` measures where the text starts: for a `'text-inset'` divider, or a
   * `'text'` one on an item that swipes, which can't clip it at its end
   */
  measuresTextStart: () => boolean;
  /** What swiping it does, when it `swipes` */
  swipe: () => SwipeMode;
  /** Whether a mouse swipes it too: its own `mouseSwipe`, or the list's */
  mouseSwipe: () => boolean;
  /**
   * The selection control to draw in the leading or the trailing element: the list's, in its
   * position, when the adapter has no content there. Draw it with the item's `selected` and
   * `disabled`; like the app's content there, it takes neither presses nor the focus.
   */
  controlIn: (position: ListControlPosition) => Exclude<ListControl, 'none'> | undefined;
  /** One, two, or three lines */
  lines: () => 1 | 2 | 3;
  /**
   * Attach to the item's `click` (the option's, or the action's). It chooses an option; on a
   * disabled item it cancels the click; on an action item, it reports the click (`onClick`).
   */
  handleClick: (event: E) => void;
}

export const listItemDefaults = {
  swipe: 'reveal',
} satisfies Pick<Required<ListItemProps>, 'swipe'>;

/** A list item: its parts, what it is (static, a link, a button, or an option), and its click */
export function createListItem<E extends CancelableEvent = MouseEvent>(
  options: ListItemOptions<E>,
): ListItemApi<E> {
  const props = () => resolveProps(listItemDefaults, options.props());
  const list = () => options.list?.() ?? LONE;
  const kind = (): ListItemKind => {
    if (list().selection() !== 'none') return 'option';
    if (props().href !== undefined) return 'link';
    return props().action ? 'button' : 'static';
  };
  const acts = () => kind() === 'link' || kind() === 'button';
  const selected = () => {
    const { value, active } = props();
    if (acts()) return !!active;
    return kind() === 'option' && value !== undefined && list().isSelected(value);
  };
  const controlIn = (position: ListControlPosition) => {
    if (kind() !== 'option' || options.content()[position]) return undefined;
    const control = list().control();
    return control !== 'none' && list().controlPosition() === position ? control : undefined;
  };
  const divider = (): ListItemDivider | undefined => {
    const { divider } = props();
    return divider === true ? 'inset' : divider || undefined;
  };
  const content = () => options.content();
  /** With actions behind it, and not an option */
  const swipes = () => kind() !== 'option' && (content().swipeStart || content().swipeEnd);
  const swipe = () => props().swipe;
  const swipeActions = (side: SwipeSide) =>
    swipeActionsAttrs('rio-list-item__swipe', side, swipe(), props().revealed);
  const measuresTextStart = () => divider() === 'text-inset' || (divider() === 'text' && swipes());
  /** Where the text starts, for a `'text-inset'` divider's end, once measured */
  const textStart = () => {
    return px(measuresTextStart() ? options.textStart?.() : undefined);
  };
  const lines = (): 1 | 2 | 3 => {
    const { overline, supporting } = options.content();
    const parts = 1 + Number(overline) + Number(supporting);
    return Math.min(3, Math.max(parts, options.textLines?.() ?? 0)) as 1 | 2 | 3;
  };
  /** The element the keys move the focus to: the option, or the action */
  const focusable = () => {
    return {
      tabindex: rovingTabindex(list().isTabStop(options.key)),
      'data-list-focus': options.key,
    };
  };

  return {
    divider,
    measuresTextStart,
    skeleton() {
      const k = kind();
      return k === 'link' || k === 'button' ? listItemActionSkeletons[k] : listItemSkeleton;
    },
    acts,
    showsLeading: () => options.content().leading || !!controlIn('leading'),
    showsOverline: () => options.content().overline,
    showsSupporting: () => options.content().supporting,
    showsTrailing: () => options.content().trailing || !!controlIn('trailing'),
    swipes,
    showsSwipeStart: () => swipes() && content().swipeStart,
    showsSwipeEnd: () => swipes() && content().swipeEnd,
    showsHandle: () => list().reorderable() && (!!props().handle || content().handle),
    swipe,
    mouseSwipe: () => props().mouseSwipe ?? list().mouseSwipe(),
    kind,
    selected,
    controlIn,
    lines,
    parts: {
      root() {
        const k = kind();
        const disabled = !!props().disabled;
        return {
          class: `${LIST_ITEM_CLASS.root} rio-focus-ring-target`,
          'data-focus-ring': 'inner',
          ...(k === 'option'
            ? {
                role: 'option',
                'aria-selected': String(selected()),
                'aria-disabled': disabled ? 'true' : undefined,
                ...focusable(),
              }
            : {}),
          'data-kind': k,
          'data-lines': String(lines()),
          'data-selected': selected() ? '' : undefined,
          'data-disabled': disabled ? '' : undefined,
          'data-divider': divider(),
          'data-swipe': swipes() ? swipe() : undefined,
          'data-swipe-surface': swipes() ? '' : undefined,
          // The side whose actions are open, which rounds its corners
          'data-revealed': swipes() && swipe() !== 'dismiss' ? props().revealed : undefined,
          style: partStyle({
            ...accentVars(props().color),
            '--rio-list-item-text-start': textStart(),
            '--rio-swipe-rest': swipes()
              ? swipeRest(props().revealed, options.swipeWidths?.())
              : undefined,
          }),
        };
      },
      action() {
        const p = props();
        // Disabled items stay focusable: a link keeps no `href`, and a button says it instead of
        // `disabled`, which would take it out of the keys' reach.
        const disabled = !!p.disabled;
        return {
          class: LIST_ITEM_CLASS.action,
          ...(kind() === 'link'
            ? linkAttrs({ href: p.href, disabled: false, softDisabled: disabled })
            : { type: 'button', 'aria-disabled': disabled ? 'true' : undefined }),
          'aria-current': selected() ? (kind() === 'link' ? 'page' : 'true') : undefined,
          ...focusable(),
        };
      },
      leading: () => ({ class: LIST_ITEM_CLASS.leading }),
      text: () => ({ class: LIST_ITEM_CLASS.text }),
      overline: () => ({ class: LIST_ITEM_CLASS.overline }),
      label: () => ({ class: LIST_ITEM_CLASS.label }),
      supporting: () => ({ class: LIST_ITEM_CLASS.supporting }),
      trailing: () => ({ class: LIST_ITEM_CLASS.trailing }),
      handle: () => ({
        class: 'rio-list-item__handle',
        'data-reorder-handle': '',
        'aria-hidden': 'true',
      }),
      surface: () => ({ class: 'rio-list-item__surface' }),
      swipeStart: () => swipeActions('start'),
      swipeEnd: () => swipeActions('end'),
    },
    handleClick(event) {
      if (props().disabled) {
        event.preventDefault();
        return;
      }
      const { value } = props();
      if (kind() === 'option') {
        if (value !== undefined) list().toggle(value);
        return;
      }
      options.onClick?.(event);
    },
  };
}
