// The card: a container for content and actions about one subject. Props, parts, and the parts of
// the blocks an app can build a card's content from.
//
// - Elevated, filled (the default), or outlined (`variant`): the same in what they do, apart in
//   how they stand out from the page.
// - A card is either a container, which holds buttons, links, and other controls of its own, or
//   directly actionable, without any inside it: a link with `href`, an `<a>`, or a button for a
//   press, as the adapter has a click listener. A button card is an element with
//   `role="button"`, which can hold a card's headings, images, and blocks, as a `<button>` can't;
//   `attachCard` gives it a button's keys. An actionable card has the state layer and the focus
//   ring; a container card has neither, as it doesn't act.
// - A card can have actions behind it, at its start, its end, or both, which a swipe reveals, or
//   what a swipe that takes it away does (`swipe`, `attachSwipe`). The card then sits in an
//   element around it, the swipe's root, with the actions beside it.
// - The blocks (`createCardMedia`, `createCardHeader`, `createCardContent`, `createCardActions`)
//   lay out the common content: media to the card's edges, a header with the headline and the
//   subhead, supporting text, and a row of actions. The app may put anything else in the card.

import type { HeadingLevel } from '../app-bar/app-bar';
import type { CancelableEvent, PartAttrs, PartNode } from '../parts';
import type { SwipeMode, SwipeSide, SwipeWidths } from '../primitives/swipe/swipe';
import { isBlocked } from '../utils/disabled';
import { actionAttrs, actionClick, actionKind } from '../actionable/actionable';
import { resolveProps } from '../utils/object';
import { partStyle } from '../utils/style';
import { swipeActionsAttrs, swipeRest } from '../utils/swipe';

/** How the card stands out from the page: a shadow, a fill, or an outline */
export const CARD_VARIANTS = ['elevated', 'filled', 'outlined'] as const;
export type CardVariant = (typeof CARD_VARIANTS)[number];

export interface CardProps {
  /** Defaults to `'filled'`. */
  variant?: CardVariant;
  /** Makes the card a link to this address. */
  href?: string;
  /** An actionable card that can't be used now: nothing it does happens, and it doesn't swipe. */
  disabled?: boolean;
  /**
   * What swiping the card does, with actions behind it: `'reveal'` opens them, and they stay open;
   * `'dismiss'` swipes the card away, past halfway; `'reveal-dismiss'` opens them, and swiped on
   * past them, swipes it away. Defaults to `'reveal'`.
   */
  swipe?: SwipeMode;
  /** The side whose actions are open: `'start'` or `'end'`. */
  revealed?: SwipeSide;
  /**
   * Whether a mouse's press and drag swipes it too, a trackpad's included, as in a desktop app; on
   * a page, it selects text. Touch, a pen, and a trackpad's sideways scroll always swipe. Defaults
   * to false.
   */
  mouseSwipe?: boolean;
}

export const cardDefaults = {
  variant: 'filled',
  disabled: false,
  swipe: 'reveal',
  mouseSwipe: false,
} satisfies Omit<Required<CardProps>, 'href' | 'revealed'>;

/** The actions the adapter has behind the card, which only it can see */
export interface CardSwipeContent {
  /** Behind its start, shown as it swipes toward the end */
  swipeStart: boolean;
  /** Behind its end, shown as it swipes toward the start */
  swipeEnd: boolean;
}

/** The listeners the adapter has, which only it can see */
export interface CardListeners {
  /** A click listener, which makes a card without `href` a button */
  action: boolean;
}

/** What a card is: a container, a link, or a button */
export type CardKind = 'container' | 'link' | 'button';

export interface CardOptions<E extends CancelableEvent = MouseEvent> {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => CardProps;
  /** Without it, the card has no click listener. */
  listeners?: () => CardListeners;
  /** Without it, the card has no actions behind it. */
  content?: () => CardSwipeContent;
  /**
   * The width of the actions behind each side, as `attachSwipe` reports them, for where the card
   * rests with them open
   */
  swipeWidths?: () => SwipeWidths | undefined;
  /** Called for each click on an actionable card that isn't disabled. */
  onClick?: (event: E) => void;
}

export interface CardParts {
  /** The card: a `<div>`, or an `<a>` for a link */
  root: () => PartAttrs;
  /**
   * With actions behind it, the element around the card that the layout places, the swipe's root
   * (`attachSwipe`): a `<div>`
   */
  swipe: () => PartAttrs;
  /** The actions behind its start: a `<div>` */
  swipeStart: () => PartAttrs;
  /** The actions behind its end: a `<div>` */
  swipeEnd: () => PartAttrs;
}

type CardWhen = 'showsSwipeStart' | 'showsSwipeEnd';

export interface CardApi<E extends CancelableEvent = MouseEvent> extends Record<
  CardWhen,
  () => boolean
> {
  parts: CardParts;
  kind: () => CardKind;
  /** Whether it acts as a link or a button, and so ripples */
  acts: () => boolean;
  /** Whether it has actions behind it, and so sits in the swipe's root (`parts.swipe`) */
  swipes: () => boolean;
  /** What swiping it does */
  swipe: () => SwipeMode;
  /** Whether a mouse swipes it too (`mouseSwipe`) */
  mouseSwipe: () => boolean;
  /** The root's tag: `a` for a link, `div` otherwise */
  tag: () => 'a' | 'div';
  /** `cardSwipeSkeleton`, `cardLinkSkeleton`, or `cardSkeleton`, as it is */
  skeleton: () => PartNode<keyof CardParts, CardWhen>;
  /** Attach to the root's `click`: a disabled card's click does nothing, and is canceled. */
  handleClick: (event: E) => void;
}

/** A card that isn't a link: a `<div>`, with its content */
export const cardSkeleton: PartNode<keyof CardParts> = { part: 'root', tag: 'div', content: true };

/** A link card: an `<a>`, with its content */
export const cardLinkSkeleton: PartNode<keyof CardParts> = {
  part: 'root',
  tag: 'a',
  content: true,
};

/** A card with actions behind it, a link or not: the swipe's root around it and the actions */
export const cardSwipeSkeleton = (tag: 'a' | 'div'): PartNode<keyof CardParts, CardWhen> => ({
  part: 'swipe',
  tag: 'div',
  children: [
    { part: 'swipeStart', tag: 'div', when: 'showsSwipeStart', content: true },
    { part: 'root', tag, content: true },
    { part: 'swipeEnd', tag: 'div', when: 'showsSwipeEnd', content: true },
  ],
});

/** A card: its parts, what it is (a container, a link, or a button), and its click */
export function createCard<E extends CancelableEvent = MouseEvent>(
  options: CardOptions<E>,
): CardApi<E> {
  const props = () => resolveProps(cardDefaults, options.props());
  const kind = (): CardKind =>
    actionKind(options.props().href, options.listeners?.().action) ?? 'container';
  const tag = () => (kind() === 'link' ? 'a' : 'div');
  const content = () => options.content?.() ?? { swipeStart: false, swipeEnd: false };
  const swipes = () => content().swipeStart || content().swipeEnd;
  const swipeActions = (side: SwipeSide) => {
    const p = props();
    return swipeActionsAttrs('rio-card-swipe__actions', side, p.swipe, p.revealed);
  };

  return {
    parts: {
      root() {
        const p = props();
        const k = kind();
        const base = {
          'data-variant': p.variant,
          'data-swipe-surface': swipes() ? '' : undefined,
        };
        if (k === 'container') return { class: 'rio-card', ...base };
        return {
          class: 'rio-card rio-state-layer rio-focus-ring',
          ...base,
          'data-actionable': '',
          'data-disabled': p.disabled ? '' : undefined,
          ...actionAttrs(k, options.props().href, !!p.disabled),
        };
      },
      swipe() {
        const p = props();
        return {
          class: 'rio-card-swipe',
          'data-swipe': p.swipe,
          'data-variant': p.variant,
          style: partStyle({ '--rio-swipe-rest': swipeRest(p.revealed, options.swipeWidths?.()) }),
        };
      },
      swipeStart: () => swipeActions('start'),
      swipeEnd: () => swipeActions('end'),
    },
    kind,
    acts: () => kind() !== 'container',
    swipes,
    swipe: () => props().swipe,
    mouseSwipe: () => props().mouseSwipe,
    showsSwipeStart: () => content().swipeStart,
    showsSwipeEnd: () => content().swipeEnd,
    tag,
    skeleton() {
      if (swipes()) return cardSwipeSkeleton(tag());
      return tag() === 'a' ? cardLinkSkeleton : cardSkeleton;
    },
    handleClick: (event) =>
      actionClick(event, {
        acts: kind() !== 'container',
        disabled: isBlocked(props()),
        onClick: options.onClick,
      }),
  };
}

// The blocks of a card's content

/** Media to the card's edges, as an image or a video */
export function createCardMedia(): { parts: { root: () => PartAttrs } } {
  return { parts: { root: () => ({ class: 'rio-card__media' }) } };
}

/** A card's media: a `<div>`, with the image or the video */
export const cardMediaSkeleton: PartNode<'root'> = { part: 'root', tag: 'div', content: true };

/** What the adapter puts in a card's header */
export interface CardHeaderContent {
  /** A thumbnail before the text, as an avatar or a logo */
  leading: boolean;
  subhead: boolean;
  /** An element after the text, as an icon button that opens an overflow menu */
  trailing: boolean;
}

export interface CardHeaderProps {
  /** Makes the headline a heading of this level, as `3` for an `<h3>`. Without it, a `<div>`. */
  headingLevel?: HeadingLevel;
}

export interface CardHeaderParts {
  root: () => PartAttrs;
  leading: () => PartAttrs;
  /** The headline and the subhead */
  text: () => PartAttrs;
  headline: () => PartAttrs;
  subhead: () => PartAttrs;
  trailing: () => PartAttrs;
}

type CardHeaderWhen = 'showsLeading' | 'showsSubhead' | 'showsTrailing';

/** The headline's tag: a heading of `level`, or a `<div>` */
const headlineTagOf = (level: HeadingLevel | undefined) =>
  level ? (`h${level}` as const) : ('div' as const);

/**
 * A card's header: a thumbnail, the headline over the subhead, and an element at the end. The
 * headline is a heading of `level`, or a `<div>`.
 */
export const cardHeaderSkeleton = (
  level?: HeadingLevel,
): PartNode<keyof CardHeaderParts, CardHeaderWhen> => ({
  part: 'root',
  tag: 'div',
  children: [
    { part: 'leading', tag: 'div', when: 'showsLeading', content: true },
    {
      part: 'text',
      tag: 'div',
      children: [
        { part: 'headline', tag: headlineTagOf(level), content: true },
        { part: 'subhead', tag: 'div', when: 'showsSubhead', content: true },
      ],
    },
    { part: 'trailing', tag: 'div', when: 'showsTrailing', content: true },
  ],
});

const NO_HEADER_CONTENT: CardHeaderContent = { leading: false, subhead: false, trailing: false };

/** A card's header: its parts, and which of them render */
export function createCardHeader(
  options: { props?: () => CardHeaderProps; content?: () => CardHeaderContent } = {},
): Record<CardHeaderWhen, () => boolean> & {
  parts: CardHeaderParts;
  /** The headline's tag: a heading of `headingLevel`, or a `<div>` */
  headlineTag: () => `h${HeadingLevel}` | 'div';
  /** `cardHeaderSkeleton`'s, with the headline at `headingLevel` */
  skeleton: () => PartNode<keyof CardHeaderParts, CardHeaderWhen>;
} {
  const content = () => options.content?.() ?? NO_HEADER_CONTENT;
  return {
    headlineTag: () => headlineTagOf(options.props?.().headingLevel),
    skeleton: () => cardHeaderSkeleton(options.props?.().headingLevel),
    parts: {
      root: () => ({ class: 'rio-card__header' }),
      leading: () => ({ class: 'rio-card__leading' }),
      text: () => ({ class: 'rio-card__text' }),
      headline: () => ({ class: 'rio-card__headline' }),
      subhead: () => ({ class: 'rio-card__subhead' }),
      trailing: () => ({ class: 'rio-card__trailing' }),
    },
    showsLeading: () => content().leading,
    showsSubhead: () => content().subhead,
    showsTrailing: () => content().trailing,
  };
}

/** A card's supporting text, or other content, 16px in from its sides */
export function createCardContent(): { parts: { root: () => PartAttrs } } {
  return { parts: { root: () => ({ class: 'rio-card__content' }) } };
}

/** A card's content: a `<div>`, with what it holds */
export const cardContentSkeleton: PartNode<'root'> = { part: 'root', tag: 'div', content: true };

/** A card's row of actions, at its end */
export function createCardActions(): { parts: { root: () => PartAttrs } } {
  return { parts: { root: () => ({ class: 'rio-card__actions' }) } };
}

/** A card's row of actions: a `<div>`, with the actions */
export const cardActionsSkeleton: PartNode<'root'> = { part: 'root', tag: 'div', content: true };
