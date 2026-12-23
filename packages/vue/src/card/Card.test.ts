import type { SwipeSide } from '@rio-m3e/core';
import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive, ref, type VNode } from 'vue';
import Button from '../button/Button.vue';
import Card from './Card.vue';
import CardActions from './CardActions.vue';
import CardContent from './CardContent.vue';
import CardHeader from './CardHeader.vue';
import CardMedia from './CardMedia.vue';
import List from '../list/List.vue';
import ListItem from '../list/ListItem.vue';
import { NO_SPRINGS, scrollSideways, swipe } from '../test/swipe';
import Tooltip from '../tooltip/Tooltip.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
/** No motion, so a state shows at once */
const INSTANT = { '--rio-motion-fast-effects': '0ms' };

/** Cards in a themed page, as an app would place them, 280px wide */
const show = async (cards: () => VNode[]) => {
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          { style: { ...theme, ...INSTANT, display: 'grid', gap: '8px', inlineSize: '280px' } },
          cards(),
        ),
    ),
  );
  const cardsIn = () => [...document.querySelectorAll<HTMLElement>('.rio-card')];
  return { screen, cards: cardsIn };
};

/** The shadow an elevation level draws, as the themed page computes it */
const elevation = (level: number) => {
  const page = document.querySelector('.rio-card')!.parentElement!;
  const probe = page.appendChild(document.createElement('div'));
  probe.style.boxShadow = `var(--rio-elevation-level${level})`;
  const shadow = getComputedStyle(probe).boxShadow;
  probe.remove();
  return shadow;
};

const style = (element: Element) => getComputedStyle(element);
const rect = (element: Element) => element.getBoundingClientRect();

describe('RioCard', () => {
  test('a container: no role, out of the tab order, with what the app puts in it', async () => {
    const { cards } = await show(() => [h(Card, null, () => h('button', null, 'Book'))]);
    const [card] = cards();
    expect(card!.localName).toBe('div');
    expect(card!.hasAttribute('role')).toBe(false);
    expect(card!.tabIndex).toBe(-1);
    expect(card!.querySelector('button')!.textContent).toBe('Book');
  });

  test('the variants: filled, elevated, and outlined, with 12px corners', async () => {
    const { cards } = await show(() => [
      h(Card),
      h(Card, { variant: 'elevated' }),
      h(Card, { variant: 'outlined' }),
    ]);
    const [filled, elevated, outlined] = cards();
    expect(style(filled!).backgroundColor).toBe(rgb(scheme.surfaceContainerHighest));
    expect(style(filled!).boxShadow).toBe(elevation(0));
    expect(style(elevated!).backgroundColor).toBe(rgb(scheme.surfaceContainerLow));
    expect(style(elevated!).boxShadow).toBe(elevation(1));
    expect(style(outlined!).backgroundColor).toBe(rgb(scheme.surface));
    expect(style(outlined!).borderTopColor).toBe(rgb(scheme.outlineVariant));
    expect(style(outlined!).borderTopWidth).toBe('1px');
    for (const card of cards()) {
      expect(style(card).borderTopLeftRadius).toBe('12px');
      expect(style(card).color).toBe(rgb(scheme.onSurface));
    }
  });

  test('a button with a click listener: Tab reaches it, and Enter and Space press it', async () => {
    const onClick = vi.fn();
    const { cards } = await show(() => [h(Card, { onClick }, () => h('h3', null, 'Paris'))]);
    const [card] = cards();
    expect(card!.getAttribute('role')).toBe('button');
    await userEvent.tab();
    expect(document.activeElement).toBe(card);
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
    await userEvent.click(card!);
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  test('a link with href, an <a>, which Space follows too', async () => {
    const { screen } = await show(() => [h(Card, { href: '#trip' }, () => 'Paris')]);
    const link = screen.getByRole('link', { name: 'Paris' }).element() as HTMLAnchorElement;
    expect(link.classList.contains('rio-card')).toBe(true);
    expect(link.getAttribute('href')).toBe('#trip');
    try {
      link.focus();
      await userEvent.keyboard(' ');
      await vi.waitFor(() => expect(location.hash).toBe('#trip'));
    } finally {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });

  test('pressed, an actionable card is back at its resting level', async () => {
    const { cards } = await show(() => [
      h(Card, { variant: 'elevated', onClick: () => {} }, () => 'Elevated'),
    ]);
    const [card] = cards();
    await userEvent.hover(card!);
    expect(style(card!).boxShadow).toBe(elevation(2));
    card!.setAttribute('data-pressed', '');
    expect(style(card!).boxShadow).toBe(elevation(1));
    card!.removeAttribute('data-pressed');
  });

  test('actionable, it rises a level while hovered and rings for the keyboard', async () => {
    const { cards } = await show(() => [
      h(Card, { onClick: () => {} }, () => 'Filled'),
      h(Card, { variant: 'elevated', onClick: () => {} }, () => 'Elevated'),
      h(Card, { variant: 'outlined', onClick: () => {} }, () => 'Outlined'),
      h(Card, null, () => 'Container'),
    ]);
    const [filled, elevated, outlined, container] = cards();
    await userEvent.hover(filled!);
    expect(style(filled!).boxShadow).toBe(elevation(1));
    await userEvent.hover(elevated!);
    expect(style(elevated!).boxShadow).toBe(elevation(2));
    await userEvent.hover(outlined!);
    expect(style(outlined!).boxShadow).toBe(elevation(1));
    // A container doesn't act, so it shows no hover.
    await userEvent.hover(container!);
    expect(style(container!).boxShadow).toBe(elevation(0));
    await userEvent.unhover(container!);
    // Keyboard focus: the ring, and an outlined card's outline on on-surface
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(outlined);
    expect(style(outlined!).outlineStyle).toBe('solid');
    expect(style(outlined!).outlineColor).toBe(rgb(scheme.secondary));
    expect(style(outlined!).borderTopColor).toBe(rgb(scheme.onSurface));
  });

  test('disabled: no press, out of the tab order, its content at 38%', async () => {
    const onClick = vi.fn();
    const { cards } = await show(() => [
      h('button', null, 'Before'),
      h(Card, { onClick, disabled: true }, () => 'Paris'),
      h(Card, { href: '#trip', disabled: true }, () => 'Rome'),
    ]);
    const [button, link] = cards();
    expect(button!.getAttribute('aria-disabled')).toBe('true');
    await userEvent.click(button!, { force: true });
    expect(onClick).not.toHaveBeenCalled();
    expect(link!.hasAttribute('href')).toBe(false);
    expect(style(button!).color).toBe(
      `color(srgb ${[1, 3, 5].map((i) => +(parseInt(scheme.onSurface.slice(i, i + 2), 16) / 255).toFixed(6)).join(' ')} / 0.38)`,
    );
    (document.querySelector('button') as HTMLElement).focus();
    await userEvent.tab();
    expect(cards().includes(document.activeElement as HTMLElement)).toBe(false);
  });

  test('media to a filled or elevated card’s very edges', async () => {
    const { cards } = await show(() => [
      h(Card, null, () => h(CardMedia, null, () => h('div', { style: { blockSize: '40px' } }))),
    ]);
    const media = cards()[0]!.querySelector('.rio-card__media')!;
    expect([rect(media).width, rect(media).top]).toEqual([280, rect(cards()[0]!).top]);
  });

  test('the blocks: media to the edges, a header, supporting text, and actions at the end', async () => {
    const { cards } = await show(() => [
      h(Card, { variant: 'outlined' }, () => [
        h(CardMedia, null, () =>
          h('img', { alt: '', src: 'data:,', style: { blockSize: '120px' } }),
        ),
        h(CardHeader, { headline: 'Paris', subhead: 'France', headingLevel: 3 }),
        h(CardContent, null, () => 'Three days by the Seine.'),
        h(CardActions, null, () => h(Button, { variant: 'text' }, () => 'Book')),
      ]),
    ]);
    const [card] = cards();
    const part = (name: string) => card!.querySelector<HTMLElement>(`.rio-card__${name}`)!;
    // Inside the 1px outline
    expect(rect(part('media')).width).toBe(280 - 2);
    const headline = part('headline');
    expect(headline.localName).toBe('h3');
    expect(rect(headline).left - rect(card!).left).toBe(1 + 16);
    expect(style(headline).fontSize).toBe('16px');
    expect(style(part('subhead')).color).toBe(rgb(scheme.onSurfaceVariant));
    // 16px between the blocks, not 32px
    expect(rect(part('content')).top - rect(part('header')).bottom).toBe(0);
    expect(style(part('content')).paddingTop).toBe('0px');
    expect(style(part('content')).fontSize).toBe('14px');
    const book = part('actions').querySelector('button')!;
    expect(rect(card!).right - rect(book).right).toBe(1 + 16);
    expect(rect(card!).bottom - rect(book).bottom).toBe(1 + 16);
  });

  test('a container card has no ripple; an actionable one has it', async () => {
    const { cards } = await show(() => [h(Card), h(Card, { onClick: () => {} })]);
    const [container, button] = cards();
    expect(container!.hasAttribute('data-ripple')).toBe(false);
    expect(button!.hasAttribute('data-ripple')).toBe(true);
  });

  test('the state layer and the ripple over the content, so media doesn’t hide them', async () => {
    const { cards } = await show(() => [
      h(Card, { href: '#' }, () => [
        h(CardMedia, null, () => h('div', { style: { blockSize: '40px', background: 'red' } })),
        h(CardHeader, { headline: 'Paris' }),
      ]),
    ]);
    const [card] = cards();
    const layer = (pseudo: string) => getComputedStyle(card!, pseudo).zIndex;
    expect([layer('::before'), layer('::after')]).toEqual(['1', '1']);
  });

  test('the keys: Space down scrolls nothing; modifiers, and keys from inside, are left alone', async () => {
    const onClick = vi.fn();
    const { cards } = await show(() => [
      h(Card, { onClick }, () => h('input', { 'aria-label': 'Note' })),
    ]);
    const [card] = cards();
    const key = (target: Element, type: string, init: KeyboardEventInit) => {
      const event = new KeyboardEvent(type, { bubbles: true, cancelable: true, ...init });
      target.dispatchEvent(event);
      return event;
    };
    expect(key(card!, 'keydown', { key: ' ' }).defaultPrevented).toBe(true);
    key(card!, 'keyup', { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(1);
    key(card!, 'keydown', { key: 'Enter', ctrlKey: true });
    key(card!, 'keydown', { key: 'Enter', metaKey: true });
    expect(onClick).toHaveBeenCalledTimes(1);
    // A key from the input inside is the input's.
    const input = card!.querySelector('input')!;
    expect(key(input, 'keydown', { key: ' ' }).defaultPrevented).toBe(false);
    key(input, 'keydown', { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(1);
    // Space down, then the focus leaving before it comes up, presses nothing.
    card!.focus();
    key(card!, 'keydown', { key: ' ' });
    card!.blur();
    key(card!, 'keyup', { key: ' ' });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('turned into a link, it takes the keys on its new element', async () => {
    const href = ref<string>();
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
    const { cards } = await show(() => [h(Card, { href: href.value, onClick }, () => 'Paris')]);
    href.value = '#trip';
    await vi.waitFor(() => expect(cards()[0]!.localName).toBe('a'));
    const link = cards()[0]!;
    link.focus();
    await userEvent.keyboard(' ');
    // A link card's click listener sees the click, and can keep the browser from following it,
    // as a router does.
    await vi.waitFor(() => expect(onClick).toHaveBeenCalled());
    expect(location.hash).toBe('');
  });

  test('disabled: a filled container at 38%, the page through it; an outlined card’s outline', async () => {
    const { cards } = await show(() => [
      h(Card, { disabled: true, onClick: () => {} }, () => 'Filled'),
      h(Card, { variant: 'outlined', disabled: true, onClick: () => {} }, () => 'Outlined'),
    ]);
    const [filled, outlined] = cards();
    expect(style(filled!).backgroundColor).toMatch(/\/ 0\.38\)$/);
    expect(style(outlined!).borderTopColor).not.toBe(rgb(scheme.outlineVariant));
    expect(style(outlined!).borderTopColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('right to left: the trailing button and the actions at the left', async () => {
    const { cards } = await show(() => [
      h('div', { dir: 'rtl' }, [
        h(Card, null, () => [
          h(
            CardHeader,
            { headline: 'Paris' },
            { trailing: () => h('button', { class: 'rio-icon-button' }, 'M') },
          ),
          h(CardActions, null, () => h('button', null, 'Book')),
        ]),
      ]),
    ]);
    const [card] = cards();
    const trailing = card!.querySelector('.rio-card__trailing')!;
    // Pulled 8px toward the edge it ends at
    expect(rect(trailing).left - rect(card!).left).toBe(16 - 8);
    const book = card!.querySelector('.rio-card__actions button')!;
    expect(rect(book).left - rect(card!).left).toBe(16);
  });

  test('the headline and subhead slots take the props’ place', async () => {
    const { cards } = await show(() => [
      h(Card, null, () =>
        h(
          CardHeader,
          { headline: 'Prop', subhead: 'Prop' },
          {
            headline: () => h('em', null, 'Slot headline'),
            subhead: () => h('em', null, 'Slot subhead'),
          },
        ),
      ),
    ]);
    const [card] = cards();
    expect(card!.querySelector('.rio-card__headline')!.textContent).toBe('Slot headline');
    expect(card!.querySelector('.rio-card__subhead')!.textContent).toBe('Slot subhead');
  });
});

describe('RioCard, swiped', () => {
  /**
   * A card with a 40px button behind its start, its `revealed` in the app's state, in a page
   * without springs, so a swipe goes to its stop at once
   */
  const swipeable = async (
    props: Record<string, unknown> = {},
    sides: ('start' | 'end')[] = ['start'],
    dir = 'ltr',
    tooltips = false,
  ) => {
    const state = reactive({ revealed: props.revealed as SwipeSide | undefined, presses: 0 });
    const onDismiss = vi.fn();
    const button = (label: string) =>
      h(
        'button',
        {
          type: 'button',
          style: { inlineSize: '40px', blockSize: '40px' },
          onClick: () => state.presses++,
        },
        label,
      );
    const action = (label: string) => () =>
      tooltips ? h(Tooltip, { text: label }, () => button(label)) : button(label);
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { dir, style: { ...theme, ...INSTANT, ...NO_SPRINGS, inlineSize: '280px' } }, [
            h(
              Card,
              {
                ...props,
                revealed: state.revealed,
                'onUpdate:revealed': (side: SwipeSide | undefined) => (state.revealed = side),
                onDismiss,
              },
              {
                default: () => h(CardContent, null, () => 'Paris, in the spring'),
                ...(sides.includes('start') ? { 'swipe-start': action('Save') } : {}),
                ...(sides.includes('end') ? { 'swipe-end': action('Share') } : {}),
              },
            ),
          ]),
      ),
    );
    const wrapper = () => document.querySelector<HTMLElement>('.rio-card-swipe')!;
    const card = () => document.querySelector<HTMLElement>('.rio-card')!;
    const actions = (side = 'start') =>
      document.querySelector<HTMLElement>(`[data-swipe-actions="${side}"]`)!;
    return { screen, state, onDismiss, wrapper, card, actions };
  };
  /** How far the card has moved from its place, toward the right */
  const moved = (card: HTMLElement) => rect(card).left - rect(card.parentElement!).left;

  test('a swipe toward the end reveals the action behind its start, which takes presses then', async () => {
    const { state, wrapper, card, actions } = await swipeable();
    // Resting, the card fills the element around it, and nothing behind it shows.
    expect(rect(wrapper())).toEqual(rect(card()));
    expect(rect(actions()).width).toBe(0);
    expect(actions().inert).toBe(true);

    await swipe(card(), 100);
    // The button and 8px on each side
    expect(state.revealed).toBe('start');
    await vi.waitFor(() => expect(moved(card())).toBe(56));
    expect(actions().inert).toBe(false);
    // Resting, it is where the card's parts have it: the swipe holds nothing of its own.
    expect(wrapper().style.getPropertyValue('--rio-swipe-rest')).toBe('56px');
    expect(wrapper().style.getPropertyValue('--rio-swipe-offset')).toBe('');
    // On surface container, under the card's corners too, rounded as the card at its edge
    expect(rect(actions()).width).toBe(56 + 12);
    expect(style(actions()).backgroundColor).toBe(rgb(scheme.surfaceContainer));
    expect(style(actions()).borderTopLeftRadius).toBe('12px');
    const save = actions().querySelector('button')!;
    expect(rect(save).top - rect(card()).top).toBe(8);
    // Pressed right away: only the swipe's own click is swallowed.
    await userEvent.click(save);
    expect(state.presses).toBe(1);
  });

  test.each([
    ['plain', false],
    ['in a tooltip', true],
  ])('its action sits 8px in, at its own width however far it goes: %s', async (_, tooltips) => {
    const { wrapper, card, actions } = await swipeable(
      { swipe: 'reveal-dismiss' },
      ['start', 'end'],
      'ltr',
      tooltips,
    );
    for (const side of ['start', 'end'] as const) {
      const { release } = await swipe(card(), side === 'start' ? 130 : -130, { release: false });
      const root = rect(wrapper());
      const button = rect(actions(side).querySelector('button')!);
      expect(button.width, side).toBe(40);
      expect(button.top - root.top, side).toBe(8);
      expect(side === 'start' ? button.left - root.left : root.right - button.right, side).toBe(8);
      release();
      await vi.waitFor(() => expect(wrapper().hasAttribute('data-swiping')).toBe(false));
    }
  });

  test('an item that swipes inside it keeps its own place, however the card moves', async () => {
    const state = reactive({
      card: undefined as SwipeSide | undefined,
      item: undefined as SwipeSide | undefined,
    });
    const action = () =>
      h('button', { type: 'button', style: { inlineSize: '40px', blockSize: '40px' } }, 'A');
    const item = () =>
      h(
        ListItem,
        {
          revealed: state.item,
          'onUpdate:revealed': (side: SwipeSide | undefined) => (state.item = side),
        },
        { default: () => 'Inbox', 'swipe-end': action },
      );
    const { container } = await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, ...INSTANT, ...NO_SPRINGS, inlineSize: '280px' } }, [
            h(
              Card,
              {
                swipe: 'reveal-dismiss',
                revealed: state.card,
                'onUpdate:revealed': (side: SwipeSide | undefined) => (state.card = side),
              },
              {
                default: () => h(CardContent, null, () => h(List, null, item)),
                'swipe-start': action,
              },
            ),
          ]),
      ),
    );
    const find = (selector: string) => container.querySelector<HTMLElement>(selector)!;
    const card = find('.rio-card');
    const places = () => ({
      card: rect(card).left - rect(find('.rio-card-swipe')).left,
      item: rect(find('.rio-list-item')).left - rect(find('.rio-list')).left,
      opacity: style(find('.rio-list-item__text')).opacity,
    });
    for (const [revealed, place] of [
      [undefined, 0],
      ['end', -42],
    ] as const) {
      state.item = revealed;
      await vi.waitFor(() => expect(places()).toEqual({ card: 0, item: place, opacity: '1' }));
      // The card under a finger, as far as it fades, and then open
      const { release } = await swipe(card, 250, { release: false });
      expect(places()).toEqual({ card: 250, item: place, opacity: '1' });
      expect(Number(style(card).opacity)).toBeLessThan(1);
      release();
      state.card = undefined;
      await vi.waitFor(() => expect(places().card).toBe(0));
      state.card = 'start';
      await vi.waitFor(() => expect(places()).toEqual({ card: 56, item: place, opacity: '1' }));
      state.card = undefined;
      await vi.waitFor(() => expect(places().card).toBe(0));
    }
  });

  test('swiped back, or closed by the app, the card is back in its place', async () => {
    const { state, card, actions } = await swipeable({ revealed: 'start' });
    await vi.waitFor(() => expect(moved(card())).toBe(56));
    await swipe(card(), -60);
    expect(state.revealed).toBeUndefined();
    await vi.waitFor(() => expect(moved(card())).toBe(0));
    expect(actions().inert).toBe(true);

    state.revealed = 'start';
    await vi.waitFor(() => expect(moved(card())).toBe(56));
    state.revealed = undefined;
    await vi.waitFor(() => expect(moved(card())).toBe(0));
    expect(rect(actions()).width).toBe(0);
  });

  test('`swipe="dismiss"`: past halfway it is swiped away, and back if the app keeps it', async () => {
    const { onDismiss, card, actions } = await swipeable({ swipe: 'dismiss' }, ['end']);
    // What shows there only says what the swipe does.
    expect(actions('end').inert).toBe(true);
    await swipe(card(), -100);
    expect(onDismiss).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(moved(card())).toBe(0));

    await swipe(card(), -180);
    expect(onDismiss).toHaveBeenCalledWith('end');
    await vi.waitFor(() => expect(moved(card())).toBe(0));
    expect(style(card()).opacity).toBe('1');
  });

  test('mid-swipe away, the card fades over the second half of the way', async () => {
    const { card } = await swipeable({ swipe: 'dismiss' });
    const { release } = await swipe(card(), 210, { release: false });
    // 210px of 280: 70px into the 140px from halfway
    expect(Number(style(card()).opacity)).toBeCloseTo(0.5, 2);
    release();
  });

  test('a swipe is no press; a press is no swipe', async () => {
    const onClick = vi.fn();
    const { card } = await swipeable({ onClick });
    await swipe(card(), 100);
    card().click();
    expect(onClick).not.toHaveBeenCalled();
    card().click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a mouse doesn’t swipe it, unless `mouse-swipe`; then its click after is swallowed', async () => {
    const off = await swipeable();
    await swipe(off.card(), 100, { pointerType: 'mouse' });
    expect(off.state.revealed).toBeUndefined();
    off.screen.unmount();

    const onClick = vi.fn();
    const { state, card } = await swipeable({ mouseSwipe: true, onClick });
    await swipe(card(), 100, { pointerType: 'mouse' });
    expect(state.revealed).toBe('start');
    card().click();
    expect(onClick).not.toHaveBeenCalled();
  });

  test('a trackpad’s sideways scroll swipes it', async () => {
    const { state, card } = await swipeable();
    await scrollSideways(card(), -100);
    expect(state.revealed).toBe('start');
    await vi.waitFor(() => expect(moved(card())).toBe(56));
  });

  test('disabled, it doesn’t swipe', async () => {
    const { state, card } = await swipeable({ onClick: vi.fn(), disabled: true });
    await swipe(card(), 100);
    expect(state.revealed).toBeUndefined();
    expect(moved(card())).toBe(0);
  });

  test('`class` and `style` go to the element around the card, the rest to the card', async () => {
    const { wrapper, card } = await swipeable({
      class: 'trip',
      style: { marginBlockStart: '4px' },
      'aria-label': 'Trip',
      onClick: vi.fn(),
    });
    expect(wrapper().classList.contains('trip')).toBe(true);
    expect(wrapper().style.marginBlockStart).toBe('4px');
    expect(card().classList.contains('trip')).toBe(false);
    expect(card().getAttribute('aria-label')).toBe('Trip');
    expect(card().getAttribute('role')).toBe('button');
  });

  test('right to left, a swipe to the left reveals the action behind its start', async () => {
    const { state, card } = await swipeable({}, ['start'], 'rtl');
    await swipe(card(), -100);
    expect(state.revealed).toBe('start');
    await vi.waitFor(() => expect(moved(card())).toBe(-56));
  });
});
