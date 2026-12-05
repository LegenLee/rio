import { describe, expect, test, vi } from 'vitest';
import {
  CARD_VARIANTS,
  cardLinkSkeleton,
  cardSkeleton,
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
