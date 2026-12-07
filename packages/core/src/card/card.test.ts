import { describe, expect, test, vi } from 'vitest';
import {
  CARD_VARIANTS,
  cardLinkSkeleton,
  cardSkeleton,
  cardSwipeSkeleton,
  createCard,
  createCardHeader,
  type CardProps,
} from './card';

const click = () => {
  let prevented = false;
  return {
    preventDefault: () => (prevented = true),
    get defaultPrevented() {
      return prevented;
    },
  } as unknown as MouseEvent;
};

const setup = (props: CardProps = {}, action = false) => {
  const onClick = vi.fn();
  const card = createCard({ props: () => props, listeners: () => ({ action }), onClick });
  return { card, onClick };
};

describe('createCard', () => {
  test('the spec’s three variants, filled by default, a container without a listener', () => {
    expect(CARD_VARIANTS).toEqual(['elevated', 'filled', 'outlined']);
    const { card } = setup();
    expect(card.kind()).toBe('container');
    expect(card.skeleton()).toBe(cardSkeleton);
    expect(card.parts.root()).toEqual({ class: 'rio-card', 'data-variant': 'filled' });
  });

  test('a button with a click listener: role="button", in the tab order, with a state layer', () => {
    const { card, onClick } = setup({ variant: 'elevated' }, true);
    expect(card.kind()).toBe('button');
    expect(card.parts.root()).toMatchObject({
      class: 'rio-card rio-state-layer rio-focus-ring',
      'data-variant': 'elevated',
      'data-actionable': '',
      role: 'button',
      tabindex: '0',
      'aria-disabled': undefined,
    });
    const event = click();
    card.handleClick(event);
    expect(onClick).toHaveBeenCalledWith(event);
  });

  test('a link with href, whatever the listener', () => {
    const { card } = setup({ href: '/trips' }, true);
    expect(card.kind()).toBe('link');
    expect(card.tag()).toBe('a');
    expect(card.skeleton()).toBe(cardLinkSkeleton);
    expect(card.parts.root()).toMatchObject({ href: '/trips', 'data-actionable': '' });
  });

  test('disabled: out of the tab order, its clicks canceled; a link without its address', () => {
    const button = setup({ disabled: true }, true);
    expect(button.card.parts.root()).toMatchObject({
      tabindex: undefined,
      'aria-disabled': 'true',
      'data-disabled': '',
    });
    const event = click();
    button.card.handleClick(event);
    expect(event.defaultPrevented).toBe(true);
    expect(button.onClick).not.toHaveBeenCalled();
    expect(setup({ href: '/trips', disabled: true }).card.parts.root()).toMatchObject({
      href: undefined,
      role: 'link',
      'aria-disabled': 'true',
    });
  });

  test('a container card’s clicks are the app’s own, and its disabled has nothing to stop', () => {
    const { card, onClick } = setup({ disabled: true });
    const event = click();
    card.handleClick(event);
    expect(event.defaultPrevented).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
    expect(card.parts.root()['data-disabled']).toBeUndefined();
  });
});

describe('createCard, with actions behind it', () => {
  const swiping = (props: CardProps = {}) =>
    createCard({ props: () => props, content: () => ({ swipeStart: true, swipeEnd: false }) });

  test('sits in the swipe’s root, with the actions beside it', () => {
    expect(setup().card.swipes()).toBe(false);
    const card = swiping();
    expect([card.swipes(), card.swipe()]).toEqual([true, 'reveal']);
    expect([card.showsSwipeStart(), card.showsSwipeEnd()]).toEqual([true, false]);
    expect(card.skeleton()).toEqual(cardSwipeSkeleton('div'));
    expect(swiping({ href: '#trip' }).skeleton()).toEqual(cardSwipeSkeleton('a'));
    expect(card.parts.swipe()).toEqual({
      class: 'rio-card-swipe',
      'data-swipe': 'reveal',
      'data-variant': 'filled',
    });
    expect(card.parts.root()['data-swipe-surface']).toBe('');
    expect(setup().card.parts.root()['data-swipe-surface']).toBeUndefined();
  });

  test('rests where its open side’s actions end, as measured', () => {
    const resting = (props: CardProps) =>
      createCard({
        props: () => props,
        content: () => ({ swipeStart: true, swipeEnd: true }),
        swipeWidths: () => ({ start: 56, end: 64 }),
      }).parts.swipe().style;
    expect(resting({ revealed: 'start' })).toBe('--rio-swipe-rest: 56px');
    expect(resting({ revealed: 'end' })).toBe('--rio-swipe-rest: -64px');
    expect(resting({})).toBeUndefined();
  });

  test('the actions are out of reach until open, and always when a swipe only dismisses', () => {
    expect(swiping().parts.swipeStart()).toEqual({
      class: 'rio-card-swipe__actions',
      'data-swipe-actions': 'start',
      inert: '',
    });
    expect(swiping({ revealed: 'start' }).parts.swipeStart().inert).toBeUndefined();
    expect(swiping({ revealed: 'end' }).parts.swipeStart().inert).toBe('');
    // What shows behind a card a swipe takes away only says what the swipe does.
    const dismiss = swiping({ swipe: 'dismiss', revealed: 'start' });
    expect(dismiss.parts.swipeStart().inert).toBe('');
    expect(dismiss.parts.swipe()['data-swipe']).toBe('dismiss');
  });
});

describe('createCardHeader', () => {
  test('the headline a heading of its level, or a <div>; its parts as the content has them', () => {
    const header = createCardHeader({
      props: () => ({ headingLevel: 3 }),
      content: () => ({ leading: true, subhead: false, trailing: true }),
    });
    expect(header.headlineTag()).toBe('h3');
    expect([header.showsLeading(), header.showsSubhead(), header.showsTrailing()]).toEqual([
      true,
      false,
      true,
    ]);
    expect(createCardHeader().headlineTag()).toBe('div');
  });
});
