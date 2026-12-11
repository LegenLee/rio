import type { NavigationBarValue } from '@rio-m3e/core';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive, type VNode } from 'vue';
import { accentTheme, rgb, scheme } from '../test/accent';
import { scrollAndRead, scrollBox } from '../test/scroll';
import { keyboardFocus } from '../test/vrt';
import NavigationBar from './NavigationBar.vue';
import NavigationBarItem from './NavigationBarItem.vue';

/** A 24px icon */
const icon = (name = 'icon') =>
  h('span', { class: name, style: 'display: block; width: 24px; height: 24px' });

const items = () => [
  h(
    NavigationBarItem,
    { value: 'home', label: 'Home' },
    { default: () => icon(), 'active-icon': () => icon('filled') },
  ),
  h(NavigationBarItem, { value: 'browse', label: 'Browse' }, () => icon()),
  h(NavigationBarItem, { value: 'library', label: 'Library', href: '#library' }, () => icon()),
];

interface Setup {
  props?: Record<string, unknown>;
  content?: () => VNode[];
  dir?: string;
}

/** A bar along the bottom of the page, as wide as it, as an app lays it out */
const setup = async ({ props = {}, content = items, dir = 'ltr' }: Setup = {}) => {
  const state = reactive({
    active: (props.modelValue ?? 'home') as NavigationBarValue | undefined,
  });
  const onActive = vi.fn((next: NavigationBarValue) => (state.active = next));
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            dir,
            style: {
              ...accentTheme,
              display: 'flex',
              flexDirection: 'column',
              blockSize: '400px',
              margin: 0,
            },
          },
          [
            h('main', { style: { flex: 'auto' } }),
            h(
              NavigationBar,
              {
                ...props,
                modelValue: state.active,
                'onUpdate:modelValue': onActive,
              },
              content,
            ),
          ],
        ),
    ),
  );
  const container = screen.container as HTMLElement;
  const bar = container.querySelector<HTMLElement>('.rio-navigation-bar')!;
  const action = (label: string) =>
    [...bar.querySelectorAll<HTMLElement>('.rio-navigation-bar__action')].find((element) =>
      element.textContent?.includes(label),
    )!;
  const part = (label: string, name: string) =>
    action(label).querySelector<HTMLElement>(`.rio-navigation-bar__${name}`)!;
  return { screen, state, onActive, container, bar, action, part };
};

const box = (element: Element) => element.getBoundingClientRect();
/** A box's position from the bar's top left corner */
const from = (bar: Element, element: Element) => {
  const outer = box(bar);
  const inner = box(element);
  return {
    left: inner.left - outer.left,
    top: inner.top - outer.top,
    width: inner.width,
    height: inner.height,
  };
};
const centerX = (element: Element) => box(element).left + box(element).width / 2;
/** A label's text: its box, less the room it leaves for its last letter's edge */
const text = (label: HTMLElement) => {
  const { left, right } = box(label);
  const style = getComputedStyle(label);
  return {
    left: left + parseFloat(style.paddingLeft),
    right: right - parseFloat(style.paddingRight),
  };
};

describe('RioNavigationBar, vertical items', () => {
  test('64px high, as wide as its place, on surface container, without a shadow', async () => {
    const { bar } = await setup({ props: { layout: 'vertical' } });
    expect([box(bar).height, box(bar).width]).toEqual([64, document.documentElement.clientWidth]);
    const style = getComputedStyle(bar);
    expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainer));
    expect(style.boxShadow).toBe('none');
  });

  test('the items share the width equally', async () => {
    const { bar, action } = await setup({ props: { layout: 'vertical' } });
    const width = box(bar).width / 3;
    for (const [i, label] of ['Home', 'Browse', 'Library'].entries()) {
      expect(from(bar, action(label)).left).toBeCloseTo(i * width, 0);
      expect(box(action(label)).width).toBeCloseTo(width, 0);
    }
  });

  test('a 56×32px indicator 6px down, the icon in it, the label-medium label 4px under it', async () => {
    const { bar, part } = await setup({ props: { layout: 'vertical' } });
    const indicator = from(bar, part('Home', 'indicator'));
    expect(indicator).toMatchObject({ top: 6, width: 56, height: 32 });
    expect(centerX(part('Home', 'indicator'))).toBeCloseTo(centerX(part('Home', 'icon')), 1);
    expect(from(bar, part('Home', 'icon')).top).toBe(6 + 4);
    const label = part('Home', 'label');
    expect(from(bar, label).top).toBe(6 + 32 + 4);
    expect(from(bar, label).top + box(label).height + 6).toBe(64);
    expect(getComputedStyle(label).fontSize).toBe('12px');
    // The state layer, the ripple, and the focus ring go in the indicator's place.
    expect(from(bar, part('Browse', 'state'))).toMatchObject({ top: 6, width: 56, height: 32 });
  });

  test('a long label wraps between words, and the bar grows', async () => {
    const { bar, part } = await setup({
      props: { layout: 'vertical' },
      content: () => [
        h(NavigationBarItem, { value: 'a', label: 'A' }, () => icon()),
        h(NavigationBarItem, { value: 'b', label: 'A destination with a name far too long' }, () =>
          icon(),
        ),
        h(NavigationBarItem, { value: 'c', label: 'C' }, () => icon()),
      ],
    });
    await page.viewport(360, 720);
    try {
      expect(box(part('A destination', 'label')).height).toBeGreaterThan(16);
      expect(box(bar).height).toBeGreaterThan(64);
    } finally {
      await page.viewport(1280, 720);
    }
  });
});

describe('RioNavigationBar, horizontal items', () => {
  test('a 40px indicator around the icon and the label, 12px down, 16px each side, 4px between', async () => {
    const { bar, part } = await setup({ props: { layout: 'horizontal' } });
    expect(box(bar).height).toBe(64);
    const indicator = from(bar, part('Home', 'indicator'));
    const icon24 = from(bar, part('Home', 'icon'));
    const label = text(part('Home', 'label'));
    const origin = box(bar).left;
    expect(indicator).toMatchObject({ top: 12, height: 40 });
    expect(icon24.left - indicator.left).toBe(16);
    expect(icon24.top).toBe(12 + 8);
    expect(label.left - origin - (icon24.left + 24)).toBeCloseTo(4, 1);
    expect(indicator.left + indicator.width - (label.right - origin)).toBeCloseTo(16, 0);
    expect(getComputedStyle(part('Home', 'label')).fontSize).toBe('12px');
  });

  test('every item as wide as the widest, 24px each side of its indicator, together in the middle', async () => {
    const { bar, action, part } = await setup({ props: { layout: 'horizontal' } });
    const widths = ['Home', 'Browse', 'Library'].map((label) => box(action(label)).width);
    expect(new Set(widths).size).toBe(1);
    // The indicator's box: an inactive indicator is scaled to nothing.
    const widest = Math.max(
      ...['Home', 'Browse', 'Library'].map((label) => box(part(label, 'content')).width),
    );
    expect(widths[0]).toBeCloseTo(widest + 2 * 24, 0);
    const first = box(action('Home'));
    const last = box(action('Library'));
    expect(first.left - box(bar).left).toBeCloseTo(box(bar).right - last.right, 0);
  });

  test('when they don’t fit, they share the bar, their labels cut short inside the indicator', async () => {
    const names = ['Notifications', 'Recent searches', 'Saved places', 'Settings'];
    const { bar, part, screen } = await setup({
      props: { layout: 'horizontal' },
      content: () =>
        names.map((label) => h(NavigationBarItem, { value: label, label }, () => icon())),
    });
    bar.parentElement!.style.inlineSize = '480px';
    for (const name of names) {
      const label = text(part(name, 'label'));
      const content = box(part(name, 'content'));
      expect(label.right, name).toBeLessThanOrEqual(content.right - 16 + 0.5);
      expect(label.left, name).toBeGreaterThanOrEqual(box(part(name, 'icon')).right + 4 - 0.5);
    }
    // Its text is longer than its box, and what doesn't fit is cut, with an ellipsis.
    const cut = part('Recent searches', 'label');
    expect(cut.scrollWidth).toBeGreaterThan(cut.clientWidth);
    const style = getComputedStyle(cut);
    expect([style.overflowX, style.textOverflow]).toEqual(['hidden', 'ellipsis']);
    // The whole name is still the destination's.
    await expect.element(screen.getByRole('button', { name: 'Recent searches' })).toBeVisible();
    expect(box(bar).width).toBe(480);
  });
});

describe('RioNavigationBar, by the window', () => {
  test('vertical items in a compact window, horizontal ones from a medium one', async () => {
    const { bar, part } = await setup();
    const layout = () =>
      getComputedStyle(part('Home', 'content')).flexDirection === 'row' ? 'horizontal' : 'vertical';
    try {
      await page.viewport(599, 720);
      expect(layout()).toBe('vertical');
      await page.viewport(600, 720);
      expect(layout()).toBe('horizontal');
    } finally {
      await page.viewport(1280, 720);
    }
    expect(bar.dataset.layout).toBe('auto');
  });
});

describe('RioNavigationBar, colors', () => {
  const paint = (element: Element) => getComputedStyle(element).color;

  test('the active destination: its indicator, icon, and label', async () => {
    const { part } = await setup({ props: { layout: 'vertical' } });
    expect(getComputedStyle(part('Home', 'indicator')).backgroundColor).toBe(
      rgb(scheme.secondaryContainer),
    );
    expect(paint(part('Home', 'icon'))).toBe(rgb(scheme.onSecondaryContainer));
    expect(paint(part('Home', 'label'))).toBe(rgb(scheme.secondary));
    expect(getComputedStyle(part('Browse', 'indicator')).opacity).toBe('0');
    expect(paint(part('Browse', 'icon'))).toBe(rgb(scheme.onSurfaceVariant));
    expect(paint(part('Browse', 'label'))).toBe(rgb(scheme.onSurfaceVariant));
    expect(paint(part('Browse', 'state'))).toBe(rgb(scheme.onSecondaryContainer));
  });

  test('beside the icon, the active label secondary too', async () => {
    const { part } = await setup({ props: { layout: 'horizontal' } });
    expect(paint(part('Home', 'label'))).toBe(rgb(scheme.secondary));
  });

  test('with a color, beside the icon, the active label in the role made for the indicator', async () => {
    const colored = (color: string, label: string) =>
      setup({
        props: { layout: 'horizontal', modelValue: label.toLowerCase() },
        content: () => [
          h(NavigationBarItem, { value: label.toLowerCase(), label, color }, () => icon()),
        ],
      });
    const tertiary = await colored('tertiary', 'Home');
    expect(paint(tertiary.part('Home', 'label'))).toBe(rgb(scheme.onTertiaryContainer));
    tertiary.screen.unmount();
    // Under the icon, on the bar's container, the color itself
    const vertical = await setup({
      props: { layout: 'vertical', color: 'error' },
      content: () => [h(NavigationBarItem, { value: 'home', label: 'Home' }, () => icon())],
    });
    expect(paint(vertical.part('Home', 'label'))).toBe(rgb(scheme.error));
  });

  test('the state layer: 8% hovered, 10% focused', async () => {
    const { part, action } = await setup({ props: { layout: 'horizontal' } });
    const layer = () => getComputedStyle(part('Browse', 'state'), '::before').opacity;
    await userEvent.hover(action('Browse'));
    await vi.waitFor(() => expect(layer()).toBe('0.08'));
    await userEvent.unhover(action('Browse'));
    await keyboardFocus(action('Browse'));
    await vi.waitFor(() => expect(layer()).toBe('0.1'));
  });

  test.skipIf(server.browser !== 'chromium')(
    'in forced colors mode, the active indicator keeps an outline',
    async () => {
      await cdp().send('Emulation.setEmulatedMedia', {
        features: [{ name: 'forced-colors', value: 'active' }],
      });
      onTestFinished(async () => {
        await cdp().send('Emulation.setEmulatedMedia', { features: [] });
      });
      const { part } = await setup({ props: { layout: 'vertical' } });
      const border = getComputedStyle(part('Home', 'indicator')).borderTopColor;
      expect(border).not.toBe('rgba(0, 0, 0, 0)');
    },
  );

  test('its color, and an item’s own', async () => {
    const { part } = await setup({
      props: { layout: 'vertical', color: 'tertiary' },
      content: () => [
        h(NavigationBarItem, { value: 'home', label: 'Home' }, () => icon()),
        h(NavigationBarItem, { value: 'browse', label: 'Browse', color: 'error' }, () => icon()),
      ],
    });
    expect(getComputedStyle(part('Home', 'indicator')).backgroundColor).toBe(
      rgb(scheme.tertiaryContainer),
    );
    expect(paint(part('Home', 'label'))).toBe(rgb(scheme.tertiary));
    expect(paint(part('Browse', 'state'))).toBe(rgb(scheme.onErrorContainer));
  });

  test('the active indicator expands from its middle, along the line', async () => {
    const { part } = await setup({ props: { layout: 'horizontal' } });
    const indicator = part('Home', 'indicator');
    const [x, y] = getComputedStyle(indicator).transformOrigin.split(' ');
    expect(parseFloat(x!)).toBeCloseTo(box(indicator).width / 2, 2);
    expect(parseFloat(y!)).toBeCloseTo(box(indicator).height / 2, 2);
    expect(getComputedStyle(part('Browse', 'indicator')).scale).toBe('0 1');
  });
});

describe('RioNavigationBar, destinations', () => {
  test('a press chooses a destination: the current page, with its active icon', async () => {
    const { screen, state, onActive, action } = await setup();
    const home = screen.getByRole('button', { name: 'Home' });
    await expect.element(home).toHaveAttribute('aria-current', 'page');
    expect(action('Home').querySelector('.filled')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Browse' }));
    expect(onActive).toHaveBeenCalledWith('browse');
    expect(state.active).toBe('browse');
    await expect
      .element(screen.getByRole('button', { name: 'Browse' }))
      .toHaveAttribute('aria-current', 'page');
    await expect.element(home).not.toHaveAttribute('aria-current');
    expect(action('Home').querySelector('.filled')).toBeNull();
  });

  test('without v-model, it keeps the active destination', async () => {
    const screen = await render(NavigationBar, { slots: { default: items } });
    const browse = screen.getByRole('button', { name: 'Browse' });
    await browse.click();
    await expect.element(browse).toHaveAttribute('aria-current', 'page');
    expect(screen.emitted('update:modelValue')).toEqual([['browse']]);
  });

  test('a link with `href`, in a navigation landmark, as a list', async () => {
    const { screen } = await setup({ props: { label: 'Main' } });
    await expect
      .element(screen.getByRole('link', { name: 'Library' }))
      .toHaveAttribute('href', '#library');
    await expect.element(screen.getByRole('navigation', { name: 'Main' })).toBeVisible();
    expect(screen.getByRole('listitem').all()).toHaveLength(3);
  });

  test('the app’s own click runs after the choice, the active one’s too', async () => {
    const onClick = vi.fn();
    const { screen, onActive } = await setup({
      props: { modelValue: 'a' },
      content: () => [h(NavigationBarItem, { value: 'a', label: 'A', onClick }, () => icon())],
    });
    await userEvent.click(screen.getByRole('button', { name: 'A' }));
    expect(onActive).not.toHaveBeenCalled();
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a badge on the icon, in either layout, its text read after the destination’s name', async () => {
    for (const layout of ['vertical', 'horizontal']) {
      const { screen, part } = await setup({
        props: { layout },
        content: () => [
          h(NavigationBarItem, { value: 'home', label: 'Home', badge: 3 }, () => icon()),
          h(NavigationBarItem, { value: 'chat', label: 'Chat', badge: true }, () => icon()),
        ],
      });
      await expect.element(screen.getByRole('button', { name: 'Home, 3' })).toBeVisible();
      await expect
        .element(screen.getByRole('button', { name: 'Chat, New notification' }))
        .toBeVisible();
      const badge = part('Home', 'icon').querySelector<HTMLElement>('.rio-badge')!;
      expect(badge.textContent).toBe('3');
      // The large badge 12px in from the icon's upper trailing corner, as the badge spec places it
      expect(box(part('Home', 'icon')).right - box(badge).left).toBe(12);
      screen.unmount();
    }
  });

  test('a badge given as the badge’s own props: its max read, its color and variant painted', async () => {
    const { screen, part } = await setup({
      content: () => [
        h(
          NavigationBarItem,
          {
            value: 'home',
            label: 'Home',
            badge: { value: 120, max: 99, color: 'primary', variant: 'tonal' },
          },
          () => icon(),
        ),
      ],
    });
    await expect.element(screen.getByRole('button', { name: 'Home, 99+' })).toBeVisible();
    const badge = part('Home', 'icon').querySelector<HTMLElement>('.rio-badge')!;
    expect(badge.textContent).toBe('99+');
    expect(getComputedStyle(badge).backgroundColor).toBe(rgb(scheme.primaryContainer));
    expect(getComputedStyle(badge).color).toBe(rgb(scheme.onPrimaryContainer));
  });

  test('the badge’s count and the small badge’s words, in the bar’s language', async () => {
    const { screen } = await setup({
      props: { locale: 'ko' },
      content: () => [
        h(NavigationBarItem, { value: 'home', label: 'Home', badge: 12 }, () => icon()),
        h(NavigationBarItem, { value: 'chat', label: 'Chat', badge: true }, () => icon()),
      ],
    });
    await expect.element(screen.getByRole('button', { name: 'Home, 12' })).toBeVisible();
    await expect.element(screen.getByRole('button', { name: 'Chat, 새 알림' })).toBeVisible();
  });
});

describe('RioNavigationBar, keys', () => {
  test('left and right move between the destinations, wrapping around; Home and End', async () => {
    const { screen } = await setup();
    (screen.getByRole('button', { name: 'Home' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement?.textContent).toContain('Browse');
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement?.textContent).toContain('Library');
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement?.textContent).toContain('Home');
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement?.textContent).toContain('Library');
    await userEvent.keyboard('{Home}');
    expect(document.activeElement?.textContent).toContain('Home');
    await userEvent.keyboard('{End}');
    expect(document.activeElement?.textContent).toContain('Library');
  });

  test('right to left, horizontal items run from the right, each icon before its label', async () => {
    const { part } = await setup({ props: { layout: 'horizontal' }, dir: 'rtl' });
    const box = (element: Element) => element.getBoundingClientRect();
    expect(box(part('Home', 'indicator')).left).toBeGreaterThan(
      box(part('Browse', 'indicator')).left,
    );
    expect(box(part('Home', 'icon')).left).toBeGreaterThan(box(part('Home', 'label')).left);
  });

  test.skipIf(server.browser !== 'chromium')(
    'under reduced motion, the indicator shows at once, its color fading',
    async () => {
      await cdp().send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      onTestFinished(async () => {
        await cdp().send('Emulation.setEmulatedMedia', { features: [] });
      });
      const { part } = await setup();
      const [scale, opacity] = getComputedStyle(part('Home', 'indicator'))
        .transitionDuration.split(',')
        .map((each) => each.trim());
      expect(scale).toBe('0s');
      expect(opacity).not.toBe('0s');
    },
  );

  test('right to left, the left arrow goes forward', async () => {
    const { screen } = await setup({ dir: 'rtl' });
    (screen.getByRole('button', { name: 'Home' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(document.activeElement?.textContent).toContain('Browse');
  });

  test('Space follows a link, as Enter does', async () => {
    const { screen } = await setup();
    const library = screen.getByRole('link', { name: 'Library' }).element() as HTMLElement;
    const onClick = vi.fn((event: Event) => event.preventDefault());
    library.addEventListener('click', onClick);
    library.focus();
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('hiding on scroll', () => {
  const fixed = 'position: fixed; inset-inline: 0; bottom: 0';

  test('down off the window as the content scrolls down, back as it scrolls up', async () => {
    const screen = await render(
      scrollBox((target) => [
        h(NavigationBar, { hideOnScroll: true, scrollTarget: target.value, style: fixed }, items),
      ]),
    );
    const box = screen.getByTestId('box').element() as HTMLElement;
    const bar = document.querySelector<HTMLElement>('.rio-navigation-bar')!;
    const below = () => window.innerHeight - bar.getBoundingClientRect().bottom;
    expect(below()).toBe(0);
    expect(await scrollAndRead(box, 20, below)).toBe(-20);
    expect(await scrollAndRead(box, 400, below)).toBe(-64);
    expect(await scrollAndRead(box, 380, below)).toBe(-44);
    // Part way when the scrolling stops, it goes to the nearer end: hidden.
    await vi.waitFor(() => expect(below()).toBe(-64), { timeout: 3000 });
    // The keyboard's focus in it brings it back.
    await keyboardFocus(bar.querySelector<HTMLElement>('button')!);
    await vi.waitFor(() => expect(below()).toBe(0), { timeout: 3000 });
  });

  test("a click's focus doesn't keep it", async () => {
    const screen = await render(
      scrollBox((target) => [
        h(NavigationBar, { hideOnScroll: true, scrollTarget: target.value, style: fixed }, items),
      ]),
    );
    const box = screen.getByTestId('box').element() as HTMLElement;
    const bar = document.querySelector<HTMLElement>('.rio-navigation-bar')!;
    await userEvent.click(bar.querySelector<HTMLElement>('button')!);
    expect(bar.contains(document.activeElement)).toBe(true);
    expect(await scrollAndRead(box, 400, () => bar.getBoundingClientRect().top)).toBe(
      window.innerHeight,
    );
  });

  test('in the last row of a column, it gives its room to the content above', async () => {
    const screen = await render(
      defineComponent(() => {
        const target = reactive<{ element: HTMLElement | null }>({ element: null });
        return () =>
          h(
            'div',
            {
              style: 'display: grid; grid-template-rows: 1fr auto; height: 400px; overflow: hidden',
            },
            [
              h(
                'div',
                {
                  ref: (element: unknown) => (target.element = element as HTMLElement | null),
                  'data-testid': 'box',
                  style: 'overflow: auto',
                },
                [h('div', { style: { blockSize: '2000px' } })],
              ),
              h(NavigationBar, { hideOnScroll: true, scrollTarget: target.element }, items),
            ],
          );
      }),
    );
    const box = screen.getByTestId('box').element() as HTMLElement;
    expect(box.clientHeight).toBe(400 - 64);
    await scrollAndRead(box, 400, () => box.clientHeight);
    await vi.waitFor(() => expect(box.clientHeight).toBe(400));
  });

  describe('at the end of the content, in place too, with nothing pulled back', () => {
    /** A column 400px high, its content `overflow` px longer than the room the bar leaves it */
    const column = async (overflow: number) => {
      const screen = await render(
        defineComponent(() => {
          const target = reactive<{ element: HTMLElement | null }>({ element: null });
          return () =>
            h('div', { style: 'display: grid; grid-template-rows: 1fr auto; height: 400px' }, [
              h(
                'div',
                {
                  ref: (element: unknown) => (target.element = element as HTMLElement | null),
                  'data-testid': 'box',
                  style: 'overflow: auto',
                },
                [h('div', { style: { blockSize: `${336 + overflow}px` } })],
              ),
              h(NavigationBar, { hideOnScroll: true, scrollTarget: target.element }, items),
            ]);
        }),
      );
      const box = screen.getByTestId('box').element() as HTMLElement;
      const bar = document.querySelector<HTMLElement>('.rio-navigation-bar')!;
      /** How many times the box scrolls in a moment, once the scrolling should have stopped */
      const scrollsIn = async (ms: number) => {
        let count = 0;
        const count1 = () => count++;
        box.addEventListener('scroll', count1);
        await new Promise((resolve) => setTimeout(resolve, ms));
        box.removeEventListener('scroll', count1);
        return count;
      };
      const offset = () => bar.style.getPropertyValue('--rio-navigation-bar-offset');
      return { box, scrollsIn, offset };
    };

    test('content 120px over: it comes back as the end nears, and settles', async () => {
      const { box, scrollsIn, offset } = await column(120);
      // 20px left below: it goes half that far, the content keeping room to scroll on.
      expect(await scrollAndRead(box, 100, offset)).toBe('10px');
      await new Promise((resolve) => setTimeout(resolve, 1000));
      expect(await scrollsIn(500)).toBe(0);
      expect(await scrollAndRead(box, 120, offset)).toBe('');
      expect(box.scrollTop).toBe(120);
      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(await scrollsIn(500)).toBe(0);
    });

    test('content 50px over: the end is still reached, the bar in place there', async () => {
      const { box, scrollsIn, offset } = await column(50);
      await scrollAndRead(box, 30, offset);
      await new Promise((resolve) => setTimeout(resolve, 800));
      expect(await scrollAndRead(box, 50, offset)).toBe('');
      expect(box.scrollTop).toBe(50);
      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(await scrollsIn(500)).toBe(0);
    });

    test('long content, straight down to its end: the bar is back there', async () => {
      const { box, scrollsIn, offset } = await column(1600);
      expect(await scrollAndRead(box, 800, offset)).toBe('64px');
      // Down as far as it goes each time, as a wheel would, until the end
      for (let i = 0; i < 20 && box.scrollTop < 1600; i++) {
        await scrollAndRead(box, box.scrollHeight - box.clientHeight, () => undefined);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      await vi.waitFor(() => expect([box.scrollTop, offset()]).toEqual([1600, '']), {
        timeout: 3000,
      });
      expect(await scrollsIn(500)).toBe(0);
    });

    test('long content: up a little at the end, and down again', async () => {
      const { box, scrollsIn } = await column(1600);
      await scrollAndRead(box, 1600, () => undefined);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await scrollAndRead(box, 1550, () => undefined);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await scrollAndRead(box, 1650, () => undefined);
      await new Promise((resolve) => setTimeout(resolve, 800));
      expect(await scrollsIn(500)).toBe(0);
      expect(box.scrollTop).toBe(box.scrollHeight - box.clientHeight);
    });
  });

  test('without hideOnScroll, it stays', async () => {
    const screen = await render(
      scrollBox((target) => [
        h(NavigationBar, { scrollTarget: target.value, style: fixed }, items),
      ]),
    );
    const box = screen.getByTestId('box').element() as HTMLElement;
    const bar = document.querySelector<HTMLElement>('.rio-navigation-bar')!;
    await scrollAndRead(box, 400, () => undefined);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(window.innerHeight - bar.getBoundingClientRect().bottom).toBe(0);
  });
});
