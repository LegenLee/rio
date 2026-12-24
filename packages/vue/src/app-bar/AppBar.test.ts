import { mdiAccount, mdiArrowLeft, mdiCalendar, mdiDotsVertical, mdiMicrophone } from '@mdi/js';
import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, ref, type VNode } from 'vue';
import Checkbox from '../checkbox/Checkbox.vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import OverflowItem from '../overflow/OverflowItem.vue';
import Radio from '../radio/Radio.vue';
import Search from '../search/Search.vue';
import Switch from '../switch/Switch.vue';
import BaselineTextField from '../text-field/BaselineTextField.vue';
import Tooltip from '../tooltip/Tooltip.vue';
import { scrollOn } from '../test/scroll';
import { keyboardFocus } from '../test/vrt';
import AppBar from './AppBar.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

const icon = (path: string) => h(RioIcon, { icon: { type: 'svg', path } });
const back = () => h(IconButton, { label: 'Back', variant: 'standard' }, () => icon(mdiArrowLeft));
const actions = () => [
  h(IconButton, { label: 'Today', variant: 'standard' }, () => icon(mdiCalendar)),
  h(IconButton, { label: 'More', variant: 'standard' }, () => icon(mdiDotsVertical)),
];

const show = async (
  props: Record<string, unknown>,
  slots: Record<string, () => VNode | VNode[]> = {},
) => {
  const screen = await render(
    defineComponent(
      () => () => h('div', { style: { inlineSize: '600px', ...theme } }, [h(AppBar, props, slots)]),
    ),
  );
  const bar = (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-app-bar')!;
  const part = (name: string) => bar.querySelector<HTMLElement>(`.rio-app-bar__${name}`);
  return { screen, bar, part };
};

const box = (el: Element) => el.getBoundingClientRect();

describe('RioAppBar', () => {
  test('a header with the headline as an h1, the subtitle under it', async () => {
    const { screen, bar, part } = await show({ headline: 'Inbox', subtitle: '12 unread' });
    expect(bar.localName).toBe('header');
    await expect.element(screen.getByRole('heading', { level: 1, name: 'Inbox' })).toBeVisible();
    expect(part('subtitle')!.localName).toBe('p');
    expect(part('subtitle')!.textContent).toBe('12 unread');
  });

  test('another heading level; a slot in place of the headline, as a logo', async () => {
    const { screen } = await show(
      { headline: 'Inbox', headingLevel: 2 },
      { headline: () => h('img', { alt: 'Rio Mail', src: 'data:,' }) },
    );
    const heading = screen.getByRole('heading', { level: 2 }).element();
    expect(heading.querySelector('img')).not.toBeNull();
    expect(heading.textContent).toBe('');
  });

  test('a collapsing bar renders the headline slot again as its copy, which `copy` tells apart', async () => {
    const { part } = await show(
      { variant: 'medium-flexible', scrollBehavior: 'collapse' },
      {
        headline: (({ copy }: { copy: boolean }) =>
          h('span', { id: copy ? undefined : 'logo' }, 'Rio Mail')) as unknown as () => VNode,
      },
    );
    expect(part('headline')!.querySelector('#logo')).not.toBeNull();
    expect(part('collapsed-headline')!.textContent).toBe('Rio Mail');
    expect(document.querySelectorAll('#logo')).toHaveLength(1);
  });

  test('renders only the parts it is given', async () => {
    const { part } = await show({});
    expect([part('leading'), part('text'), part('trailing')]).toEqual([null, null, null]);
    const subtitleOnly = await show({ subtitle: 'Drafts' });
    expect(subtitleOnly.part('headline')).toBeNull();
    expect(subtitleOnly.part('subtitle')).not.toBeNull();
  });

  describe('measurements', () => {
    test('small: 64px high, 4px at the ends, the headline 16px in without a leading button', async () => {
      const { bar, part } = await show({ headline: 'Inbox' });
      expect(box(bar).height).toBe(64);
      expect(getComputedStyle(bar).paddingInlineStart).toBe('4px');
      expect(box(part('headline')!).left - box(bar).left).toBe(16);
      expect(getComputedStyle(part('headline')!).fontSize).toBe('22px');
    });

    test('small: buttons in 48px places 4px from the ends, the headline 4px from them', async () => {
      const { bar, part } = await show({ headline: 'Inbox' }, { leading: back, trailing: actions });
      const edge = box(bar);
      const centers = [...bar.querySelectorAll('.rio-icon-button')].map((el) => {
        const r = box(el);
        return r.left + r.width / 2 - edge.left;
      });
      // The spec's drawing: 4 | 48 | 4 | headline | 4 | 48 | 48 | 4
      expect(centers).toEqual([28, edge.width - 76, edge.width - 28]);
      expect(box(part('headline')!).left - edge.left).toBe(56);
      expect(box(part('trailing')!).left - box(part('headline')!).right).toBe(4);
      expect(edge.height).toBe(64);
    });

    test('an icon button in a tooltip takes its 48px place too', async () => {
      const { bar } = await show(
        { headline: 'Inbox' },
        { leading: () => h(Tooltip, { text: 'Back' }, back) },
      );
      const button = box(bar.querySelector('.rio-icon-button')!);
      expect(button.left + button.width / 2 - box(bar).left).toBe(28);
    });

    test('a trailing icon button in a RioOverflowItem takes its 48px place, in a tooltip too', async () => {
      const { screen, bar } = await show(
        { headline: 'Inbox', overflow: true },
        {
          trailing: () => {
            const [today, more] = actions();
            return [
              h(OverflowItem, null, () => today),
              h(OverflowItem, null, () => h(Tooltip, { text: 'More' }, () => more)),
            ];
          },
        },
      );
      const [today, more] = ['Today', 'More'].map((name) =>
        box(screen.getByRole('button', { name }).element()),
      );
      expect(more!.left - today!.right).toBe(8);
      expect(box(bar).right - more!.right).toBe(8);
    });

    test('a plain tooltip in the bar shows below its element, 4px away, with room above', async () => {
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: { inlineSize: '600px', paddingBlockStart: '200px', ...theme } }, [
              h(
                AppBar,
                { headline: 'Inbox' },
                { leading: () => h(Tooltip, { text: 'Go back' }, back) },
              ),
            ]),
        ),
      );
      const bar = (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-app-bar')!;
      const button = bar.querySelector<HTMLElement>('.rio-icon-button')!;
      const tooltip = button
        .closest('.rio-tooltip-trigger')!
        .querySelector<HTMLElement>('.rio-tooltip')!;
      await userEvent.hover(button);
      await vi.waitFor(() => expect(tooltip.matches(':popover-open')).toBe(true));
      await vi.waitFor(() => expect(box(tooltip).top - box(button).bottom).toBe(4));
    });

    test.each([
      ['medium-flexible', 112, 136, '28px'],
      ['large-flexible', 120, 152, '36px'],
    ])(
      '%s: %ipx high, %ipx with a subtitle, the headline 12px above the bottom',
      async (variant, height, withSubtitle, size) => {
        const one = await show({ variant, headline: 'Inbox' }, { leading: back });
        expect(box(one.bar).height).toBe(height);
        expect(box(one.bar).bottom - box(one.part('text')!).bottom).toBe(12);
        expect(box(one.part('headline')!).left - box(one.bar).left).toBe(16);
        expect(getComputedStyle(one.part('headline')!).fontSize).toBe(size);
        one.screen.unmount();
        const two = await show({ variant, headline: 'Inbox', subtitle: '12 unread' });
        expect(box(two.bar).height).toBe(withSubtitle);
      },
    );

    test('a flexible headline wraps, and the bar grows with it', async () => {
      const { bar, part } = await show({
        variant: 'medium-flexible',
        headline: 'A headline long enough to need a second line in six hundred pixels',
      });
      expect(box(part('headline')!).height).toBe(72);
      expect(box(bar).height).toBe(112 + 36);
    });

    test('centered: the headline in the middle of the whole bar', async () => {
      const { bar, part } = await show(
        { headline: 'Inbox', align: 'center' },
        { leading: back, trailing: actions },
      );
      const headline = box(part('headline')!);
      const middle = (r: DOMRect) => r.left + r.width / 2;
      expect(middle(headline)).toBeCloseTo(middle(box(bar)), 0);
      expect(getComputedStyle(part('text')!).textAlign).toBe('center');
    });
  });

  describe('colors', () => {
    test('surface, the headline on surface, the subtitle and trailing buttons on surface variant', async () => {
      const { bar, part } = await show(
        { headline: 'Inbox', subtitle: '12 unread' },
        { leading: back, trailing: actions },
      );
      expect(getComputedStyle(bar).backgroundColor).toBe(rgb(scheme.surface));
      expect(getComputedStyle(part('headline')!).color).toBe(rgb(scheme.onSurface));
      expect(getComputedStyle(part('subtitle')!).color).toBe(rgb(scheme.onSurfaceVariant));
      const button = (scope: string) =>
        getComputedStyle(part(scope)!.querySelector('.rio-button')!).color;
      expect(button('leading')).toBe(rgb(scheme.onSurface));
      expect(button('trailing')).toBe(rgb(scheme.onSurfaceVariant));
    });

    test('scrolled, it fills with surface container', async () => {
      const { bar } = await show({ headline: 'Inbox', scrolled: true });
      expect(bar.hasAttribute('data-scrolled')).toBe(true);
      await vi.waitFor(() =>
        expect(getComputedStyle(bar).backgroundColor).toBe(rgb(scheme.surfaceContainer)),
      );
    });
  });

  describe('scroll behavior', () => {
    const style = (bar: HTMLElement, name: string) => bar.style.getPropertyValue(name);
    /** A bar stuck at the top of a 300px box whose content scrolls, as an app shell's */
    const page = async (props: Record<string, unknown>) => {
      const target = ref<HTMLElement | null>(null);
      const behavior = ref(props);
      const screen = await render(
        defineComponent(
          () => () =>
            h(
              'div',
              {
                ref: target,
                'data-testid': 'target',
                style: { ...theme, blockSize: '300px', overflow: 'auto' },
              },
              [
                h(
                  AppBar,
                  {
                    headline: 'Inbox',
                    scrollTarget: target.value,
                    style: 'position: sticky; top: 0; z-index: 1',
                    ...behavior.value,
                  },
                  { leading: back, trailing: actions },
                ),
                h('div', { style: { blockSize: '2000px' } }),
              ],
            ),
        ),
      );
      const box = screen.getByTestId('target').element() as HTMLElement;
      const bar = box.querySelector<HTMLElement>('.rio-app-bar')!;
      /** How far the bar sits above the top of the box */
      const above = () => box.getBoundingClientRect().top - bar.getBoundingClientRect().top;
      /**
       * Scrolls the box, and returns how far the bar went up and its offset as the scroll arrived:
       * when the scrolling stops part way, the bar goes on to the nearer end.
       */
      const scroll = (top: number) =>
        new Promise<{ above: number; offset: string }>((resolve) => {
          box.addEventListener(
            'scroll',
            () => resolve({ above: above(), offset: style(bar, '--rio-app-bar-offset') }),
            { once: true },
          );
          box.scrollTo({ top, behavior: 'instant' });
        });
      return { box, bar, above, scroll, behavior };
    };
    /**
     * A bar in the first row of a 300px column, above a box whose content scrolls, as an app's
     * layout with its pages in the box
     */
    const column = async (props: Record<string, unknown>, header?: Record<string, string>) => {
      const target = ref<HTMLElement | null>(null);
      const appBar = () =>
        h(
          AppBar,
          { headline: 'Inbox', scrollTarget: target.value, ...props },
          { leading: back, trailing: actions },
        );
      const screen = await render(
        defineComponent(
          () => () =>
            h(
              'div',
              {
                'data-testid': 'column',
                style: { ...theme, display: 'flex', flexDirection: 'column', blockSize: '300px' },
              },
              [
                header ? h('header', { style: header }, [appBar()]) : appBar(),
                h(
                  'div',
                  { ref: target, style: { flex: '1', minBlockSize: '0', overflow: 'auto' } },
                  [h('div', { style: { blockSize: '2000px' } })],
                ),
              ],
            ),
        ),
      );
      const column = screen.getByTestId('column').element() as HTMLElement;
      const bar = column.querySelector<HTMLElement>('.rio-app-bar')!;
      const box = column.lastElementChild as HTMLElement;
      const top = column.getBoundingClientRect().top;
      /** Where the box starts, and where the bar shows to, from the column's top */
      const edges = () => ({
        box: box.getBoundingClientRect().top - top,
        bar: bar.getBoundingClientRect().bottom - top,
      });
      /** Scrolls the box, and resolves as the bar has followed the scroll. */
      const scroll = (to: number) => scrollOn(box, to);
      return { bar, box, edges, scroll };
    };

    test('hiding: up with the content as it scrolls down, back as it scrolls up', async () => {
      const { bar, scroll } = await page({ scrollBehavior: 'hide' });
      expect(bar.getAttribute('data-scroll-behavior')).toBe('hide');
      expect((await scroll(20)).above).toBe(20);
      expect((await scroll(400)).above).toBe(64);
      expect((await scroll(380)).above).toBe(44);
      // Sticky in what scrolls, it keeps its room.
      expect(style(bar, '--rio-app-bar-room')).toBe('');
    });

    test('hiding above what scrolls: its room goes to the content, which follows its edge', async () => {
      const { bar, edges, scroll } = await column({ scrollBehavior: 'hide' });
      expect(edges()).toEqual({ box: 64, bar: 64 });
      await scroll(20);
      expect(style(bar, '--rio-app-bar-room')).toBe('20px');
      expect(edges()).toEqual({ box: 44, bar: 44 });
      await scroll(400);
      expect(edges()).toEqual({ box: 0, bar: 0 });
      await scroll(380);
      expect(edges()).toEqual({ box: 20, bar: 20 });
    });

    test('collapsing above what scrolls: its room goes to the content, filled from the start', async () => {
      const { bar, edges, scroll } = await column({
        variant: 'medium-flexible',
        scrollBehavior: 'collapse',
      });
      expect(edges()).toEqual({ box: 112, bar: 112 });
      await scroll(12);
      expect(style(bar, '--rio-app-bar-room')).toBe('12px');
      // The bar's box keeps its height, cut at its bottom edge, where the content starts.
      expect(bar.offsetHeight).toBe(112);
      expect(edges().box).toBe(100);
      // The content goes under its edge at once.
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(true));
      await scroll(400);
      await vi.waitFor(() => expect(edges().box).toBe(64));
      expect(style(bar, '--rio-app-bar-room')).toBe('48px');
      await scroll(0);
      await vi.waitFor(() => expect(edges().box).toBe(112));
      expect(style(bar, '--rio-app-bar-room')).toBe('');
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(false));
    });

    test("in a header of the app's, in the flow, it gives its room", async () => {
      const { bar, edges, scroll } = await column({ scrollBehavior: 'hide' }, { display: 'block' });
      await scroll(20);
      expect(style(bar, '--rio-app-bar-room')).toBe('20px');
      expect(edges()).toEqual({ box: 44, bar: 44 });
    });

    test("in a fixed header of the app's, it keeps its room, which would go to the header", async () => {
      const { bar, scroll } = await column(
        { variant: 'medium-flexible', scrollBehavior: 'collapse' },
        { position: 'fixed', insetBlockStart: '0', insetInline: '0' },
      );
      await scroll(12);
      expect(style(bar, '--rio-app-bar-offset')).toBe('12px');
      expect(style(bar, '--rio-app-bar-room')).toBe('');
      // Content is under it only once it has collapsed, as under a sticky bar.
      await nextTick();
      expect(bar.hasAttribute('data-scrolled')).toBe(false);
    });

    test('collapsing under a CSS zoom: scrolled once it has collapsed, in its own px', async () => {
      const { bar, scroll } = await page({
        variant: 'medium-flexible',
        scrollBehavior: 'collapse',
        style: 'position: sticky; top: 0; z-index: 1; zoom: 2',
      });
      // 60 of the box's px are 30 of the bar's, short of the 48 it collapses by.
      expect((await scroll(60)).offset).toBe('30px');
      await nextTick();
      expect(bar.hasAttribute('data-scrolled')).toBe(false);
      expect((await scroll(100)).offset).toBe('48px');
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(true));
    });

    test('hiding: part way when the scrolling stops, it goes to the nearer end', async () => {
      const { above, scroll } = await page({ scrollBehavior: 'hide' });
      await scroll(400);
      await scroll(390);
      // 10px of 64 back: hidden again
      await vi.waitFor(() => expect(above()).toBe(64), { timeout: 3000 });
      await scroll(350);
      // 50px back: in place
      await vi.waitFor(() => expect(above()).toBe(0), { timeout: 3000 });
    });

    test("hiding: in place at the top, and while the keyboard's focus is in it", async () => {
      const { bar, above, scroll } = await page({ scrollBehavior: 'hide' });
      await scroll(400);
      await vi.waitFor(() => expect(above()).toBe(64));
      await keyboardFocus(bar.querySelector('button')!);
      await vi.waitFor(() => expect(above()).toBe(0), { timeout: 3000 });
      await scroll(800);
      expect(above()).toBe(0);
      (document.activeElement as HTMLElement).blur();
      await scroll(900);
      await vi.waitFor(() => expect(above()).toBe(64));
      await scroll(0);
      await vi.waitFor(() => expect(above()).toBe(0));
    });

    test("hiding: a click's focus doesn't keep it in place", async () => {
      const { bar, scroll } = await page({ scrollBehavior: 'hide' });
      await userEvent.click(bar.querySelector('button')!);
      expect(bar.contains(document.activeElement)).toBe(true);
      expect((await scroll(400)).above).toBe(64);
    });

    test('collapsing: the text row goes under the buttons, a small headline fades in', async () => {
      const { bar, scroll } = await page({
        variant: 'medium-flexible',
        scrollBehavior: 'collapse',
      });
      const copy = bar.querySelector<HTMLElement>('.rio-app-bar__collapsed-headline')!;
      expect(copy.textContent).toBe('Inbox');
      expect(copy.getAttribute('aria-hidden')).toBe('true');
      expect(copy.hasAttribute('inert')).toBe(true);
      // 112px high: 48px to collapse, down to the buttons' row
      const range = bar.offsetHeight - 64;
      expect(range).toBe(48);
      expect((await scroll(12)).offset).toBe('12px');
      expect(style(bar, '--rio-app-bar-collapsed')).toBe('0.25');
      // Nothing is under it until it has collapsed: it fills only then.
      await nextTick();
      expect(bar.hasAttribute('data-scrolled')).toBe(false);
      expect(Number(getComputedStyle(copy).opacity)).toBeLessThan(0.05);
      await scroll(400);
      await vi.waitFor(() => expect(style(bar, '--rio-app-bar-offset')).toBe('48px'));
      expect(style(bar, '--rio-app-bar-collapsed')).toBe('1');
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(true));
      expect(getComputedStyle(copy).opacity).toBe('1');
      expect(getComputedStyle(bar.querySelector('.rio-app-bar__text')!).opacity).toBe('0');
      // It stays collapsed as the content scrolls back, until the top.
      await scroll(300);
      expect(style(bar, '--rio-app-bar-offset')).toBe('48px');
      await scroll(0);
      await vi.waitFor(() => expect(style(bar, '--rio-app-bar-offset')).toBe(''));
    });

    test('collapsing: stopped part way, the content goes to the nearer end', async () => {
      const { box, scroll } = await page({ variant: 'large-flexible', scrollBehavior: 'collapse' });
      await scroll(40);
      await vi.waitFor(() => expect(box.scrollTop).toBe(56), { timeout: 3000 });
      // Once that scrolling has ended
      await new Promise((resolve) => setTimeout(resolve, 300));
      await scroll(20);
      await vi.waitFor(() => expect(box.scrollTop).toBe(0), { timeout: 3000 });
    });

    test('a small bar takes collapsing as pinned; pinned again, it is back in place', async () => {
      const { bar, above, scroll, behavior } = await page({ scrollBehavior: 'collapse' });
      expect(bar.hasAttribute('data-scroll-behavior')).toBe(false);
      expect(bar.querySelector('.rio-app-bar__collapsed-headline')).toBeNull();
      behavior.value = { scrollBehavior: 'hide' };
      await nextTick();
      await scroll(400);
      await vi.waitFor(() => expect(above()).toBe(64));
      behavior.value = { scrollBehavior: 'pinned' };
      await nextTick();
      await vi.waitFor(() => expect(above()).toBe(0));
      expect(style(bar, '--rio-app-bar-offset')).toBe('');
    });
  });

  describe('scrolling', () => {
    const Page = defineComponent(
      (props: { scrolled?: boolean }) => {
        const target = ref<HTMLElement | null>(null);
        return () =>
          h('div', { style: theme }, [
            h(AppBar, { headline: 'Inbox', scrollTarget: target.value, scrolled: props.scrolled }),
            h(
              'div',
              {
                ref: target,
                'data-testid': 'target',
                style: { blockSize: '100px', overflow: 'auto' },
              },
              [h('div', { style: { blockSize: '400px' } })],
            ),
          ]);
      },
      { props: ['scrolled'] },
    );

    const scrollTo = async (target: HTMLElement, top: number) => {
      target.scrollTop = top;
      target.dispatchEvent(new Event('scroll'));
      await nextTick();
    };

    test('follows its scroll target, scrolled from the top or back at it', async () => {
      const screen = await render(Page);
      const bar = (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-app-bar')!;
      const target = screen.getByTestId('target').element() as HTMLElement;
      expect(bar.hasAttribute('data-scrolled')).toBe(false);
      await scrollTo(target, 40);
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(true));
      await scrollTo(target, 0);
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(false));
    });

    test('follows another scroll target, once the app gives it', async () => {
      const second = ref(false);
      const screen = await render(
        defineComponent(() => {
          const first = ref<HTMLElement | null>(null);
          const other = ref<HTMLElement | null>(null);
          const box = (name: string, target: typeof first) =>
            h(
              'div',
              { ref: target, 'data-testid': name, style: { blockSize: '100px', overflow: 'auto' } },
              [h('div', { style: { blockSize: '400px' } })],
            );
          return () =>
            h('div', { style: theme }, [
              h(AppBar, {
                headline: 'Inbox',
                scrollTarget: second.value ? other.value : first.value,
              }),
              box('first', first),
              box('other', other),
            ]);
        }),
      );
      const bar = (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-app-bar')!;
      second.value = true;
      await nextTick();
      await scrollTo(screen.getByTestId('other').element() as HTMLElement, 40);
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(true));
    });

    test('scrolled wins over the scroll target', async () => {
      const screen = await render(Page, { props: { scrolled: false } });
      const bar = (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-app-bar')!;
      await scrollTo(screen.getByTestId('target').element() as HTMLElement, 40);
      await nextTick();
      expect(bar.hasAttribute('data-scrolled')).toBe(false);
    });

    test('without a scroll target, the window', async () => {
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h(AppBar, { headline: 'Inbox' }),
              h('div', { style: { blockSize: '3000px' } }),
            ]),
        ),
      );
      const bar = (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-app-bar')!;
      window.scrollTo(0, 200);
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(true));
      window.scrollTo(0, 0);
      await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(false));
    });

    test("Rio's controls scrolled under a sticky bar stay under it, their inner layers too", async () => {
      // The app's sticky bar, with a z-index, as the docs say; the controls' parts stack at 1 too.
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { class: 'page', style: { ...theme, blockSize: '300px', overflow: 'auto' } }, [
              h(AppBar, {
                headline: 'Inbox',
                scrolled: true,
                style: 'position: sticky; top: 0; z-index: 1',
              }),
              h('div', { style: 'display: flex; align-items: center; gap: 16px; padding: 8px' }, [
                h(BaselineTextField, { label: 'Name', variant: 'outlined', modelValue: '' }),
                h(Checkbox, { 'aria-label': 'Agree' }),
                h(Radio, { 'aria-label': 'One', value: 'one' }),
                h(Switch, { 'aria-label': 'Wi-Fi' }),
              ]),
              h('div', { style: { blockSize: '1000px' } }),
            ]),
        ),
      );
      const root = screen.container as HTMLElement;
      const bar = root.querySelector<HTMLElement>('.rio-app-bar')!;
      // The label and the outline take no presses; let them, to find where they stack.
      const probe = document.head.appendChild(document.createElement('style'));
      probe.textContent =
        '.rio-text-field__label, .rio-text-field__outline { pointer-events: auto }';
      onTestFinished(() => probe.remove());
      root.querySelector<HTMLElement>('.page')!.scrollTop = 40;
      await nextTick();
      const top = bar.getBoundingClientRect().top;
      for (const part of [
        '.rio-text-field__label',
        '.rio-text-field__outline',
        '.rio-checkbox__input',
        '.rio-radio__input',
        '.rio-switch__input',
      ]) {
        const box = root.querySelector(part)!.getBoundingClientRect();
        // A spot of the part's, under the bar
        const x = box.left + box.width / 2;
        const y = Math.max(box.top, top) + 2;
        expect(y, part).toBeLessThan(bar.getBoundingClientRect().bottom);
        expect(bar.contains(document.elementFromPoint(x, y)), part).toBe(true);
      }
    });
  });
});

describe('a search app bar', () => {
  const account = () =>
    h(IconButton, { label: 'Account', variant: 'standard' }, () => icon(mdiAccount));
  const searchBar = async (
    width: number,
    props: Record<string, unknown> = {},
    search: Record<string, () => VNode> = {},
  ) => {
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { inlineSize: `${width}px`, ...theme } }, [
            h(
              AppBar,
              { variant: 'search', ...props },
              {
                leading: back,
                trailing: account,
                search: () => h(Search, { placeholder: 'Search mail' }, search),
              },
            ),
          ]),
      ),
    );
    const bar = (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-app-bar')!;
    const part = (name: string) => bar.querySelector<HTMLElement>(name)!;
    return { screen, bar, part };
  };

  test('a search in place of the text, 8px from the buttons, its text in the middle', async () => {
    const { screen, bar, part } = await searchBar(400);
    expect(box(bar).height).toBe(64);
    expect(bar.querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
    const search = part('.rio-search');
    expect(box(search).left - box(part('.rio-app-bar__leading')).right).toBe(8);
    expect(box(part('.rio-app-bar__trailing')).left - box(search).right).toBe(8);
    const field = part('.rio-search__bar');
    expect(box(field).height).toBe(56);
    expect(getComputedStyle(field).backgroundColor).toBe(rgb(scheme.surfaceContainer));
    // No search icon of its own; the hinted text in the middle
    expect(getComputedStyle(part('.rio-search__leading')).display).toBe('none');
    const text = box(part('.rio-search__text'));
    expect(text.left + text.width / 2).toBeCloseTo(box(field).left + box(field).width / 2, 0);
    await expect.element(screen.getByRole('button', { name: 'Search mail' })).toBeVisible();
  });

  test('all the room up to 312px, then 312px until that is half of it, then half', async () => {
    // The room: the width less 4px and a 48px button at each end, and 8px each side of the search
    for (const [width, expected] of [
      [400, 280],
      // 350px of room: 312px, not the search bar's 360px least width
      [470, 312],
      [700, 312],
      [1000, 880 / 2],
      [1600, 720],
    ]) {
      const { part, screen } = await searchBar(width!);
      expect(box(part('.rio-search')).width, `${width}`).toBeCloseTo(expected!, 0);
      screen.unmount();
    }
  });

  test('aligned to the start, its text 24px in', async () => {
    const { part } = await searchBar(600, { align: 'start' });
    const bar = box(part('.rio-search__bar'));
    expect(box(part('.rio-search__text')).left - bar.left).toBe(24);
  });

  test('scrolled, its search’s bar on surface container highest', async () => {
    const { part } = await searchBar(600, { scrolled: true });
    expect(getComputedStyle(part('.rio-search__bar')).backgroundColor).toBe(
      rgb(scheme.surfaceContainerHighest),
    );
  });

  test('elements of the app’s own inside the search stay', async () => {
    const { part } = await searchBar(
      600,
      {},
      {
        trailing: () =>
          h(IconButton, { label: 'Voice', variant: 'standard' }, () => icon(mdiMicrophone)),
      },
    );
    expect(part('.rio-search__bar .rio-search__trailing [aria-label="Voice"]')).not.toBeNull();
  });

  test('the search opens its view from the bar, over it', async () => {
    const { part } = await searchBar(900);
    const field = box(part('.rio-search__bar'));
    await userEvent.click(part('.rio-search__field'));
    const view = part('.rio-search__view') as HTMLDialogElement;
    await vi.waitFor(() => expect(view.open).toBe(true));
    const header = box(part('.rio-search__header'));
    expect([header.top, header.left, header.width]).toEqual([field.top, field.left, field.width]);
  });
});
