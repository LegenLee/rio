import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref, type VNode } from 'vue';
import Button from '../button/Button.vue';
import Card from './Card.vue';
import CardActions from './CardActions.vue';
import CardContent from './CardContent.vue';
import CardHeader from './CardHeader.vue';
import CardMedia from './CardMedia.vue';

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
