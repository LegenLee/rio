import { mdiAirplane, mdiBagSuitcaseOutline, mdiCompassOutline } from '@mdi/js';
import type { TabsProps, TabValue } from '@rio-m3e/core';
import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { createApp, createSSRApp, defineComponent, h, nextTick, reactive, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import RioIcon from '../icon/Icon.vue';
import Tab from './Tab.vue';
import TabGroup from './TabGroup.vue';
import TabPanel from './TabPanel.vue';
import TabPanels from './TabPanels.vue';
import Tabs from './Tabs.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

const svg = (path: string) => () => h(RioIcon, { icon: { type: 'svg', path } });
const TRAVEL = [
  ['flights', 'Flights', mdiAirplane],
  ['trips', 'Trips', mdiBagSuitcaseOutline],
  ['explore', 'Explore', mdiCompassOutline],
] as const;

interface Setup {
  props?: TabsProps & Record<string, unknown>;
  /** Each tab's own props, by value */
  tabs?: Record<string, Record<string, unknown>>;
  icons?: boolean;
  selected?: TabValue;
  dir?: string;
  style?: Record<string, string>;
  /** In a group, with a panel for each tab */
  panels?: boolean;
  /** In a group, with the panels in a `RioTabPanels` of these props, 40, 120, and 80px tall */
  box?: Record<string, unknown>;
  width?: string;
}

const setup = async (options: Setup = {}) => {
  const selected = ref<TabValue | undefined>(options.selected ?? 'flights');
  const tabs = () =>
    TRAVEL.map(([value, label, path]) =>
      h(
        Tab,
        { value, label, ...options.tabs?.[value] },
        options.icons ? { default: svg(path) } : undefined,
      ),
    );
  const bind = {
    modelValue: selected.value,
    'onUpdate:modelValue': (next: TabValue | undefined) => (selected.value = next),
  };
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            dir: options.dir ?? 'ltr',
            style: { width: options.width ?? '412px', ...theme, ...options.style },
          },
          [
            h('button', null, 'Before'),
            options.panels
              ? h(
                  TabGroup,
                  {
                    modelValue: selected.value,
                    'onUpdate:modelValue': (next: TabValue | undefined) => (selected.value = next),
                  },
                  () => [
                    h(Tabs, { label: 'Travel', ...options.props }, tabs),
                    ...TRAVEL.map(([value, label]) =>
                      h(TabPanel, { value }, () => h('p', null, `${label} content`)),
                    ),
                  ],
                )
              : options.box
                ? h(
                    TabGroup,
                    {
                      modelValue: selected.value,
                      'onUpdate:modelValue': (next: TabValue | undefined) =>
                        (selected.value = next),
                    },
                    () => [
                      h(Tabs, { label: 'Travel', ...options.props }, tabs),
                      h(TabPanels, options.box, () =>
                        TRAVEL.map(([value, label], i) =>
                          h(TabPanel, { value }, () =>
                            h('div', { style: { blockSize: `${[40, 120, 80][i]}px` } }, [
                              `${label} content`,
                              h('button', null, `${label} action`),
                            ]),
                          ),
                        ),
                      ),
                    ],
                  )
                : h(
                    Tabs,
                    {
                      label: 'Travel',
                      ...options.props,
                      modelValue: selected.value,
                      'onUpdate:modelValue': bind['onUpdate:modelValue'],
                    },
                    tabs,
                  ),
            h('button', null, 'After'),
          ],
        ),
    ),
  );
  const tab = (name: string) =>
    screen.getByRole('tab', { name, exact: false }).element() as HTMLElement;
  const list = screen.getByRole('tablist').element() as HTMLElement;
  const row = list.parentElement!;
  const rect = (element: Element) => element.getBoundingClientRect();
  const indicator = (element: Element) =>
    element.querySelector<HTMLElement>('.rio-tab__indicator')!;
  return { screen, selected, tab, list, row, rect, indicator };
};

const focusedLabel = () => document.activeElement?.textContent?.trim();

describe('RioTabs', () => {
  test('a tab list, named by the app, of tabs, the selected one marked', async () => {
    const { list, tab } = await setup();
    expect(list.getAttribute('aria-label')).toBe('Travel');
    expect(tab('Flights').getAttribute('aria-selected')).toBe('true');
    expect(tab('Trips').getAttribute('aria-selected')).toBe('false');
  });

  test('a press selects a tab', async () => {
    const { tab, selected } = await setup();
    await userEvent.click(tab('Explore'));
    expect(selected.value).toBe('explore');
    await vi.waitFor(() => expect(tab('Explore').getAttribute('aria-selected')).toBe('true'));
  });

  test('the Tab key stops at the selected tab alone, and goes on to the panel', async () => {
    const { tab, screen } = await setup({ panels: true, selected: 'trips' });
    (screen.getByRole('button', { name: 'Before' }).element() as HTMLElement).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(tab('Trips'));
    await userEvent.tab();
    expect(document.activeElement?.getAttribute('role')).toBe('tabpanel');
    expect(document.activeElement?.textContent).toBe('Trips content');
  });

  test('with none selected, the Tab key stops at the first tab', async () => {
    const { tab } = await setup({ selected: 'none' });
    expect(['Flights', 'Trips', 'Explore'].map((name) => tab(name).tabIndex)).toEqual([0, -1, -1]);
  });

  test('with none selected, the stop is the first tab in the row, a tab shown before the rest too', async () => {
    const zero = ref(false);
    const screen = await render(
      defineComponent(
        () => () =>
          h(Tabs, { label: 'Count' }, () => [
            zero.value ? h(Tab, { value: 'zero', label: 'Zero' }) : null,
            h(Tab, { value: 'one', label: 'One' }),
            h(Tab, { value: 'two', label: 'Two' }),
          ]),
      ),
    );
    const stops = (names: string[]) =>
      names.map((name) => (screen.getByRole('tab', { name }).element() as HTMLElement).tabIndex);
    expect(stops(['One', 'Two'])).toEqual([0, -1]);
    zero.value = true;
    await vi.waitFor(() => expect(stops(['Zero', 'One', 'Two'])).toEqual([0, -1, -1]));
  });

  test('the arrow keys move the focus, wrapping around, and Space or Enter selects', async () => {
    const { tab, selected } = await setup();
    tab('Flights').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focusedLabel()).toBe('Trips');
    // The focus moves; the selection stays.
    expect(selected.value).toBe('flights');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(focusedLabel()).toBe('Flights');
    await userEvent.keyboard('{ArrowLeft}');
    expect(focusedLabel()).toBe('Explore');
    await userEvent.keyboard('{Home}');
    expect(focusedLabel()).toBe('Flights');
    await userEvent.keyboard('{End}');
    expect(focusedLabel()).toBe('Explore');
    await userEvent.keyboard('{Enter}');
    expect(selected.value).toBe('explore');
    await userEvent.keyboard('{ArrowLeft}{ }');
    expect(selected.value).toBe('trips');
  });

  test('right to left, the left arrow goes to the next tab', async () => {
    const { tab } = await setup({ dir: 'rtl' });
    tab('Flights').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focusedLabel()).toBe('Trips');
  });

  test('in a group, each tab controls its panel, which only shows while its tab is selected', async () => {
    const { tab, screen, selected } = await setup({ panels: true });
    const panels = screen
      .getByRole('tabpanel', { includeHidden: true })
      .elements() as HTMLElement[];
    expect(panels).toHaveLength(3);
    for (const [i, [, label]] of TRAVEL.entries()) {
      const panel = panels[i]!;
      expect(tab(label).getAttribute('aria-controls')).toBe(panel.id);
      expect(document.getElementById(panel.getAttribute('aria-labelledby')!)!.textContent).toBe(
        label,
      );
      expect(panel.hidden).toBe(i !== 0);
    }
    await userEvent.click(tab('Trips'));
    expect(selected.value).toBe('trips');
    await vi.waitFor(() => expect(panels[1]!.hidden).toBe(false));
    expect(panels[0]!.hidden).toBe(true);
  });

  test('on its own, a tab list keeps its own selection without v-model', async () => {
    const screen = await render(Tabs, {
      props: { label: 'Travel' },
      slots: { default: () => TRAVEL.map(([value, label]) => h(Tab, { value, label })) },
    });
    const trips = screen.getByRole('tab', { name: 'Trips' });
    await userEvent.click(trips);
    await expect.element(trips).toHaveAttribute('aria-selected', 'true');
  });

  test('fixed tabs share the row: 48px high, the primary indicator 3px under the content', async () => {
    const { tab, rect, indicator, row } = await setup();
    const widths = ['Flights', 'Trips', 'Explore'].map((name) => rect(tab(name)).width);
    expect(widths.every((width) => Math.abs(width - widths[0]!) < 1)).toBe(true);
    expect(Math.round(widths.reduce((a, b) => a + b))).toBe(Math.round(rect(row).width));
    expect(rect(tab('Flights')).height).toBe(48);
    const label = tab('Flights').querySelector('.rio-tab__label')!;
    const line = indicator(tab('Flights'));
    expect(rect(line).height).toBe(3);
    expect(rect(line).bottom).toBe(rect(tab('Flights')).bottom);
    expect(rect(line).left - rect(label).left).toBeCloseTo(2, 0);
    expect(rect(label).right - rect(line).right).toBeCloseTo(2, 0);
    expect(getComputedStyle(line).borderTopLeftRadius).toBe('3px');
    expect(getComputedStyle(line).borderBottomLeftRadius).toBe('0px');
    // Only the selected tab's shows.
    expect(getComputedStyle(indicator(tab('Trips'))).opacity).toBe('0');
    expect(getComputedStyle(label).color).toBe(rgb(scheme.primary));
    const other = tab('Trips').querySelector('.rio-tab__label')!;
    expect(getComputedStyle(other).color).toBe(rgb(scheme.onSurfaceVariant));
  });

  test('a word too long for the room breaks inside the padding, and two lines end the label', async () => {
    const { tab, rect, screen } = await setup({
      width: '300px',
      tabs: { flights: { label: 'Vegetables', badge: 3 } },
    });
    const within = (label: Element, owner: Element) => {
      expect(rect(label).left).toBeGreaterThanOrEqual(rect(owner).left + 16 - 0.5);
      expect(rect(label).right).toBeLessThanOrEqual(rect(owner).right - 16 + 0.5);
    };
    const vegetables = tab('Vegetables');
    const label = vegetables.querySelector<HTMLElement>('.rio-tab__label')!;
    // Beside its badge, the word takes a second line.
    expect(rect(label).height).toBe(40);
    within(label, vegetables);
    within(vegetables.querySelector('.rio-tab__badge')!, vegetables);
    screen.unmount();

    // A word for more than two lines: two, cut short
    const narrow = await setup({
      width: '240px',
      tabs: { flights: { label: 'Benachrichtigungen' } },
    });
    const long = narrow.tab('Benachrichtigungen');
    const word = long.querySelector<HTMLElement>('.rio-tab__label')!;
    expect(narrow.rect(word).height).toBe(40);
    expect(word.scrollHeight).toBeGreaterThan(word.clientHeight);
    within(word, long);
  });

  test('primary tabs with icons: the icon over the label, 64px high', async () => {
    const { tab, rect } = await setup({ icons: true });
    const icon = tab('Flights').querySelector('.rio-tab__icon')!;
    const label = tab('Flights').querySelector('.rio-tab__label')!;
    expect(rect(tab('Flights')).height).toBe(64);
    expect(rect(icon).bottom).toBeLessThanOrEqual(rect(label).top + 1);
    expect(rect(icon).width).toBe(24);
  });

  test('secondary tabs: the icon beside the label, the indicator 2px across the tab', async () => {
    const { tab, rect, indicator } = await setup({
      icons: true,
      props: { variant: 'secondary' },
      width: '600px',
    });
    const icon = tab('Flights').querySelector('.rio-tab__icon')!;
    const label = tab('Flights').querySelector('.rio-tab__label')!;
    expect(rect(tab('Flights')).height).toBe(48);
    expect(rect(label).left - rect(icon).right).toBeCloseTo(8, 0);
    const line = indicator(tab('Flights'));
    expect([rect(line).width, rect(line).height]).toEqual([rect(tab('Flights')).width, 2]);
    expect(getComputedStyle(label).color).toBe(rgb(scheme.onSurface));
  });

  test('icons alone: the labels name the tabs, the indicator at least 24px', async () => {
    const { screen, rect, indicator } = await setup({ icons: true, props: { iconOnly: true } });
    const flights = screen.getByRole('tab', { name: 'Flights' }).element();
    // The label is there, hidden, to name the panel.
    expect(flights.querySelector('.rio-tab__label')!.checkVisibility()).toBe(false);
    expect(rect(flights).height).toBe(48);
    expect(rect(indicator(flights)).width).toBe(24);
  });

  test('a badge given as the badge’s own props: its max read, its color painted', async () => {
    const { screen, tab } = await setup({
      tabs: { flights: { badge: { value: 120, max: 99, color: 'primary' } } },
    });
    await expect.element(screen.getByRole('tab', { name: 'Flights, 99+' })).toBeVisible();
    const badge = tab('Flights, 99+').querySelector<HTMLElement>('.rio-badge')!;
    expect(badge.textContent).toBe('99+');
    expect(getComputedStyle(badge).backgroundColor).toBe(rgb(scheme.primary));
    expect(getComputedStyle(badge).color).toBe(rgb(scheme.onPrimary));
  });

  test('a panel is named by its tab’s label, without the badge, an icon alone or not', async () => {
    const { screen } = await setup({ panels: true, tabs: { flights: { badge: 3 } } });
    await expect.element(screen.getByRole('tabpanel', { name: 'Flights' })).toBeInTheDocument();
    screen.unmount();
    const alone = await setup({
      panels: true,
      icons: true,
      props: { iconOnly: true },
      tabs: { flights: { badge: 3 } },
    });
    expect(alone.tab('Flights, 3').querySelector('.rio-tab__label')!.hasAttribute('hidden')).toBe(
      true,
    );
    await expect
      .element(alone.screen.getByRole('tabpanel', { name: 'Flights' }))
      .toBeInTheDocument();
  });

  test('a badge after the label, or on an icon over it, read after the tab’s name', async () => {
    const inline = await setup({ tabs: { flights: { badge: 3 }, trips: { badge: true } } });
    const flights = inline.tab('Flights');
    expect(flights.getAttribute('aria-label')).toBe('Flights, 3');
    expect(inline.tab('Trips').getAttribute('aria-label')).toBe('Trips, New notification');
    const label = flights.querySelector('.rio-tab__label')!;
    const badge = flights.querySelector('.rio-tab__badge')!;
    expect(inline.rect(badge).left - inline.rect(label).right).toBeCloseTo(4, 0);
    // The indicator takes the badge in.
    expect(inline.rect(inline.indicator(flights)).right).toBeCloseTo(
      inline.rect(badge).right - 2,
      0,
    );
    inline.screen.unmount();

    const stacked = await setup({ icons: true, tabs: { flights: { badge: 3 } } });
    const icon = stacked.tab('Flights').querySelector('.rio-tab__icon')!;
    const onIcon = icon.querySelector('.rio-badge')!;
    expect(stacked.rect(icon).right - stacked.rect(onIcon).left).toBeCloseTo(6, 0);
  });

  test('center and start: each tab as wide as the widest, together', async () => {
    const tabs = { explore: { label: 'Explore the world' } };
    const centered = await setup({ props: { align: 'center' }, tabs, width: '800px' });
    const widths = ['Flights', 'Trips', 'Explore'].map(
      (name) => centered.rect(centered.tab(name)).width,
    );
    expect(widths.every((width) => Math.abs(width - widths[0]!) < 1)).toBe(true);
    const list = centered.rect(centered.list);
    const row = centered.rect(centered.row);
    expect(list.width).toBeLessThan(row.width - 100);
    expect(list.left - row.left).toBeCloseTo(row.right - list.right, 0);
    centered.screen.unmount();

    const start = await setup({ props: { align: 'start' }, tabs, width: '800px' });
    expect(start.rect(start.list).left).toBe(start.rect(start.row).left);
  });

  test('scrollable tabs: as wide as their labels, the first 52px in, the selected one brought in', async () => {
    const { tab, rect, row, list } = await setup({
      props: { scrollable: true },
      width: '240px',
      selected: 'flights',
      tabs: { trips: { label: 'All the trips taken so far' } },
    });
    expect(rect(tab('Flights')).left - rect(list).left).toBe(52);
    expect(rect(tab('Flights')).width).toBeGreaterThanOrEqual(90);
    expect(rect(tab('All the trips')).width).toBeGreaterThan(190);
    expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    await userEvent.click(tab('Explore'));
    // Toward its middle, as far as the row scrolls
    await vi.waitFor(() => expect(row.scrollLeft).toBe(row.scrollWidth - row.clientWidth));
  });

  const HOURS = ['Dawn', 'Morning', 'Noon', 'Afternoon', 'Dusk', 'Evening', 'Night', 'Midnight'];
  const hours = () => HOURS.map((hour) => h(Tab, { value: hour, label: hour }));

  test('a scrollable row shows its selected tab in its middle from the start', async () => {
    // Mounted where it stays: the test renderer moves its container after mounting, which a
    // page doesn't, and a move puts an element's scroll back at its start.
    const host = document.body.appendChild(document.createElement('div'));
    host.style.width = '412px';
    const app = createApp(() => h(Tabs, { scrollable: true, modelValue: 'Dusk' }, hours));
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    app.mount(host);
    const row = host.querySelector<HTMLElement>('.rio-tabs')!;
    const dusk = page.getByRole('tab', { selected: true }).element();
    const middle = (element: Element) => {
      const box = element.getBoundingClientRect();
      return box.left + box.width / 2;
    };
    expect(row.scrollLeft).toBeGreaterThan(0);
    expect(middle(dusk)).toBeCloseTo(middle(row), 0);
  });

  test('under a CSS zoom, a scrollable row shows its selected tab in its middle', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    Object.assign(host.style, { width: '412px', zoom: '2' });
    const app = createApp(() => h(Tabs, { scrollable: true, modelValue: 'Dusk' }, hours));
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    app.mount(host);
    const row = host.querySelector<HTMLElement>('.rio-tabs')!;
    const dusk = page.getByRole('tab', { selected: true }).element();
    const middle = (element: Element) => {
      const box = element.getBoundingClientRect();
      return box.left + box.width / 2;
    };
    expect(row.scrollLeft).toBeGreaterThan(0);
    expect(middle(dusk)).toBeCloseTo(middle(row), 0);
  });

  test('a scrollable row hidden at first brings the selected tab in as it shows', async () => {
    const shown = ref(false);
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { width: '412px', display: shown.value ? 'block' : 'none' } }, [
            h(Tabs, { scrollable: true, modelValue: 'Dusk' }, hours),
          ]),
      ),
    );
    const row = screen.container.querySelector<HTMLElement>('.rio-tabs')!;
    expect(row.scrollLeft).toBe(0);
    shown.value = true;
    await vi.waitFor(() => expect(row.scrollLeft).toBeGreaterThan(0));
  });

  test('the indicator moves to the selected tab, its leading end first, and lands there', async () => {
    const slow = {
      '--rio-motion-default-spatial-damping': '1',
      '--rio-motion-default-spatial-stiffness': '60',
      '--rio-motion-slow-spatial-damping': '1',
      '--rio-motion-slow-spatial-stiffness': '20',
    };
    const { tab, rect, indicator, selected } = await setup({ style: slow });
    const from = rect(indicator(tab('Flights')));
    selected.value = 'explore';
    await nextTick();
    const moving = indicator(tab('Explore'));
    const to = await vi.waitFor(() => {
      expect(moving.style.width).not.toBe('');
      return moving;
    });
    await new Promise((resolve) => setTimeout(resolve, 150));
    const now = rect(to);
    const end = (() => {
      const width = to.style.width;
      const translate = to.style.translate;
      to.style.removeProperty('width');
      to.style.removeProperty('translate');
      const box = rect(to);
      to.style.width = width;
      to.style.translate = translate;
      return box;
    })();
    // Part way: the right end, leading, has gone further than the left one, so it stretches.
    const leading = (now.right - from.right) / (end.right - from.right);
    const trailing = (now.left - from.left) / (end.left - from.left);
    expect(leading).toBeGreaterThan(trailing + 0.05);
    expect(leading).toBeLessThan(1);
    expect(now.width).toBeGreaterThan(Math.max(from.width, end.width));
    // Turned back, it goes on from where it is.
    selected.value = 'trips';
    await nextTick();
    const back = indicator(tab('Trips'));
    await vi.waitFor(() => expect(back.style.width).not.toBe(''));
    expect(Math.abs(rect(back).left - now.left)).toBeLessThan(40);
    // It lands: its own place again
    await vi.waitFor(() => expect(back.style.width).toBe(''), { timeout: 5000 });
    expect(moving.style.width).toBe('');
  });

  test('under a CSS zoom, the indicator moves from where it was', async () => {
    const slow = {
      '--rio-motion-default-spatial-damping': '1',
      '--rio-motion-default-spatial-stiffness': '60',
      '--rio-motion-slow-spatial-damping': '1',
      '--rio-motion-slow-spatial-stiffness': '20',
    };
    const { tab, rect, indicator, selected } = await setup({ style: { ...slow, zoom: '2' } });
    const from = rect(indicator(tab('Flights')));
    selected.value = 'explore';
    await nextTick();
    const moving = indicator(tab('Explore'));
    await vi.waitFor(() => expect(moving.style.width).not.toBe(''));
    // Its first frame, where the other was
    expect(rect(moving).left).toBeCloseTo(from.left, -1);
    expect(rect(moving).width).toBeCloseTo(from.width, -1);
    const end = (() => {
      const { width, translate } = moving.style;
      moving.style.removeProperty('width');
      moving.style.removeProperty('translate');
      const box = rect(moving);
      Object.assign(moving.style, { width, translate });
      return box;
    })();
    await new Promise((resolve) => setTimeout(resolve, 150));
    // Part way, between the two
    expect(rect(moving).left).toBeGreaterThanOrEqual(from.left - 0.5);
    expect(rect(moving).right).toBeLessThanOrEqual(end.right + 0.5);
    await vi.waitFor(() => expect(moving.style.width).toBe(''), { timeout: 5000 });
  });

  test('under reduced motion, it moves at once', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const { tab, indicator, selected } = await setup();
    selected.value = 'explore';
    await nextTick();
    await nextTick();
    expect(indicator(tab('Explore')).style.width).toBe('');
  });
});

describe('RioTabs, rendered on a server', () => {
  test('one Tab stop, at the selected tab, though the tabs before it render first', async () => {
    const app = createSSRApp(() =>
      h(Tabs, { modelValue: 'b', label: 'Trips' }, () =>
        ['a', 'b', 'c'].map((value) => h(Tab, { value, label: value.toUpperCase() })),
      ),
    );
    const doc = new DOMParser().parseFromString(await renderToString(app), 'text/html');
    const tabs = [...doc.querySelectorAll('[role="tab"]')];
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
  });

  test('in the browser, once mounted, a selection no tab has leaves the stop at the first', async () => {
    const screen = await render(() =>
      h(Tabs, { modelValue: 'z', label: 'Trips' }, () =>
        ['a', 'b', 'c'].map((value) => h(Tab, { value, label: value.toUpperCase() })),
      ),
    );
    const tabs = [...(screen.container as HTMLElement).querySelectorAll('[role="tab"]')];
    await vi.waitFor(() =>
      expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']),
    );
  });
});

describe('RioTabs, disabled tabs, color, and tooltips', () => {
  const contentColor = (element: HTMLElement) =>
    getComputedStyle(element.querySelector('.rio-tab__label')!).color;
  /** On-surface at the disabled opacity, as the page computes it */
  const disabledColor = (inside: HTMLElement) => {
    const probe = inside.appendChild(document.createElement('span'));
    probe.style.color =
      'color-mix(in srgb, var(--rio-color-on-surface) calc(var(--rio-state-disabled-state-layer-opacity) * 100%), transparent)';
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  };

  test('disabled: natively, out of the keys’ reach and the Tab key’s stop, and not chosen', async () => {
    // A selection no tab has: the stop goes to the first tab that takes the focus.
    const { tab, selected } = await setup({
      selected: 'none',
      tabs: { flights: { disabled: true } },
    });
    expect((tab('Flights') as HTMLButtonElement).disabled).toBe(true);
    // The Tab key's stop goes to the first tab that takes the focus.
    expect(tab('Trips').tabIndex).toBe(0);
    tab('Trips').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Explore'));
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Trips'));
    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(tab('Explore'));
    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(tab('Trips'));
    await userEvent.click(tab('Flights'), { force: true });
    expect(selected.value).toBe('none');
  });

  test('the selected tab disabled: still selected, its panel showing, its indicator dimmed, the stop on the next', async () => {
    const { screen, tab } = await setup({ panels: true, tabs: { flights: { disabled: true } } });
    expect(tab('Flights').getAttribute('aria-selected')).toBe('true');
    expect(tab('Flights').tabIndex).toBe(-1);
    expect(tab('Trips').tabIndex).toBe(0);
    expect(screen.getByText('Flights content').element()).toBeVisible();
    const indicator = tab('Flights').querySelector('.rio-tab__indicator')!;
    expect(getComputedStyle(indicator).backgroundColor).toBe(disabledColor(tab('Flights')));
  });

  test('a tab disabled or enabled again moves the stop', async () => {
    const own = reactive({ flights: { disabled: true } });
    const { tab } = await setup({ selected: 'none', tabs: own });
    expect(tab('Trips').tabIndex).toBe(0);
    own.flights.disabled = false;
    await vi.waitFor(() => expect(tab('Flights').tabIndex).toBe(0));
    expect(tab('Trips').tabIndex).toBe(-1);
  });

  test('soft-disabled: the keys reach it, but it isn’t chosen; its content at the disabled opacity', async () => {
    const { tab, selected } = await setup({ tabs: { trips: { softDisabled: true } } });
    expect(tab('Trips').getAttribute('aria-disabled')).toBe('true');
    tab('Flights').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(tab('Trips'));
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await userEvent.click(tab('Trips'), { force: true });
    expect(selected.value).toBe('flights');
    expect(contentColor(tab('Trips'))).toBe(disabledColor(tab('Trips')));
  });

  test('a selected secondary tab soft-disabled takes the disabled color too', async () => {
    const { tab } = await setup({
      props: { variant: 'secondary' },
      tabs: { flights: { softDisabled: true } },
    });
    expect(tab('Flights').getAttribute('aria-selected')).toBe('true');
    await vi.waitFor(() =>
      expect(contentColor(tab('Flights'))).toBe(disabledColor(tab('Flights'))),
    );
  });

  test('the app’s attributes and listeners go to the tab, and a blocked tab reports no click', async () => {
    const clicks: string[] = [];
    const { tab } = await setup({
      tabs: {
        flights: { class: 'app', 'data-testid': 'mine', onClick: () => clicks.push('flights') },
        trips: { softDisabled: true, onClick: () => clicks.push('trips') },
      },
    });
    expect(tab('Flights').classList.contains('app')).toBe(true);
    expect(tab('Flights').classList.contains('rio-tab')).toBe(true);
    expect(tab('Flights').dataset.testid).toBe('mine');
    await userEvent.click(tab('Flights'));
    await userEvent.click(tab('Trips'), { force: true });
    expect(clicks).toEqual(['flights']);
  });

  test('color takes the selected tab’s content and the indicator', async () => {
    const { tab } = await setup({ props: { color: 'tertiary' } });
    const flights = tab('Flights');
    expect(contentColor(flights)).toBe(rgb(scheme.tertiary));
    expect(getComputedStyle(flights.querySelector('.rio-tab__indicator')!).backgroundColor).toBe(
      rgb(scheme.tertiary),
    );
  });

  test('icon-only tabs show their labels in tooltips, which a name with a badge holds too', async () => {
    const { tab } = await setup({
      icons: true,
      props: { iconOnly: true },
      tabs: { trips: { badge: 3 } },
    });
    const tooltip = tab('Trips')
      .closest('.rio-tooltip-trigger')!
      .querySelector<HTMLElement>('.rio-tooltip')!;
    expect(tooltip.textContent?.trim()).toBe('Trips');
    await userEvent.hover(tab('Trips'));
    await vi.waitFor(() => expect(tooltip.matches(':popover-open')).toBe(true));
    // The tooltip says what the name says, so it doesn't describe the tab again, and is hidden from
    // assistive technology.
    expect(tab('Trips').getAttribute('aria-label')).toMatch(/^Trips, /);
    expect(tab('Trips').hasAttribute('aria-describedby')).toBe(false);
    expect(tooltip.getAttribute('aria-hidden')).toBe('true');
  });

  test('tooltips off, no tooltips', async () => {
    const off = await setup({ icons: true, props: { iconOnly: true, tooltips: false } });
    expect(off.tab('Trips').closest('.rio-tooltip-trigger')).toBeNull();
  });

  test('with labels showing, no tooltips', async () => {
    const labeled = await setup({ icons: true });
    expect(labeled.tab('Trips').closest('.rio-tooltip-trigger')).toBeNull();
  });
});

describe('RioTabPanels', () => {
  /** The panels' box, and its panels */
  const boxOf = () => document.querySelector<HTMLElement>('.rio-tab-panels')!;
  const panelsOf = () => [...boxOf().querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  /** No springs: the indicator lands at once. */
  const NO_SPRINGS = {
    '--rio-motion-default-spatial-stiffness': 'none',
    '--rio-motion-slow-spatial-stiffness': 'none',
  };
  /** Puts a finger on the panels: what scrolls them now is the person's. */
  const touch = (box: HTMLElement) => {
    box.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, isPrimary: true, pointerType: 'touch' }),
    );
    box.dispatchEvent(new Event('touchstart'));
  };
  /** Scrolls the panels to `panels` from the first, as a finger would, and waits for the frame */
  const drag = async (box: HTMLElement, panels: number) => {
    box.scrollLeft = panels * box.clientWidth;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  };

  test('side by side, the others out of reach, the box as tall as the selected one', async () => {
    const { tab } = await setup({ box: {} });
    const box = boxOf();
    const [flights, trips, explore] = panelsOf();
    const rect = (element: Element) => element.getBoundingClientRect();
    expect(rect(trips!).left).toBe(rect(flights!).right);
    expect(rect(flights!).width).toBe(rect(box).width);
    // Shown as they slide, so not hidden: inert
    expect([flights!.inert, trips!.inert, explore!.inert]).toEqual([false, true, true]);
    expect(trips!.hidden).toBe(false);
    await vi.waitFor(() => expect(rect(box).height).toBe(40));
    expect(getComputedStyle(box).scrollSnapType).toBe('x mandatory');

    await userEvent.click(tab('Trips'));
    await vi.waitFor(() => expect(box.scrollLeft).toBe(box.clientWidth));
    expect([flights!.inert, trips!.inert]).toEqual([true, false]);
    await vi.waitFor(() => expect(rect(box).height).toBe(120));
    // A panel's height follows its content.
    const more = trips!.appendChild(document.createElement('div'));
    more.style.blockSize = '40px';
    await vi.waitFor(() => expect(rect(box).height).toBe(160));
  });

  test('a swipe: the indicator follows, the tab most in view shows as selected, and resting selects it', async () => {
    const { tab, indicator, selected } = await setup({ box: {}, style: NO_SPRINGS });
    const box = boxOf();
    const flights = tab('Flights');
    const trips = tab('Trips');
    const rest = (element: HTMLElement) => element.getBoundingClientRect();
    const from = rest(indicator(flights));
    const to = rest(indicator(trips));
    // Snapping would take the panels straight to one: off, while the finger holds them
    box.style.scrollSnapType = 'none';
    touch(box);
    await drag(box, 0.3);
    // Drawn on the tab showing as selected, part way, the leading end ahead: stretched
    const drawn = rest(indicator(flights));
    const leading = (drawn.right - from.right) / (to.right - from.right);
    const trailing = (drawn.left - from.left) / (to.left - from.left);
    expect(leading).toBeCloseTo(Math.sin((0.3 * Math.PI) / 2), 1);
    expect(trailing).toBeCloseTo(1 - Math.cos((0.3 * Math.PI) / 2), 1);
    expect(flights.hasAttribute('data-selected')).toBe(true);

    await drag(box, 0.7);
    // Past halfway, the next tab shows as selected; the selection waits for the panels to rest.
    await vi.waitFor(() => expect(trips.hasAttribute('data-selected')).toBe(true));
    expect(flights.hasAttribute('data-selected')).toBe(false);
    expect(trips.getAttribute('aria-selected')).toBe('false');
    expect(selected.value).toBe('flights');
    expect(rest(indicator(trips)).left).toBeLessThan(to.left);

    // Let go: the panels snap to the nearest, and it is selected.
    box.dispatchEvent(new Event('touchend'));
    box.style.removeProperty('scroll-snap-type');
    box.scrollLeft = box.clientWidth;
    await vi.waitFor(() => expect(selected.value).toBe('trips'));
    expect(trips.getAttribute('aria-selected')).toBe('true');
    expect(box.scrollLeft).toBe(box.clientWidth);
    await vi.waitFor(() => expect(indicator(trips).style.width).toBe(''));
    expect(rest(indicator(trips))).toEqual(to);
  });

  test('a swipe back to where it started selects nothing new', async () => {
    const { tab, selected } = await setup({ box: {}, style: NO_SPRINGS });
    const box = boxOf();
    box.style.scrollSnapType = 'none';
    touch(box);
    await drag(box, 0.4);
    box.dispatchEvent(new Event('touchend'));
    box.style.removeProperty('scroll-snap-type');
    box.scrollLeft = 0;
    await vi.waitFor(() => expect(box.scrollLeft).toBe(0));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(selected.value).toBe('flights');
    expect(tab('Flights').hasAttribute('data-selected')).toBe(true);
  });

  test('not swipeable: no sideways scroll for the person, and still sliding to the selected one', async () => {
    const { tab } = await setup({ box: { swipeable: false } });
    const box = boxOf();
    expect(getComputedStyle(box).overflowX).toBe('hidden');
    await userEvent.click(tab('Explore'));
    await vi.waitFor(() => expect(box.scrollLeft).toBe(2 * box.clientWidth));
  });

  test('the arrow keys in a panel move the focus, not the panels', async () => {
    const { selected } = await setup({ box: {} });
    const box = boxOf();
    const [flights] = panelsOf();
    flights!.focus();
    await userEvent.keyboard('{ArrowRight}');
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(box.scrollLeft).toBe(0);
    expect(selected.value).toBe('flights');
  });

  test('the arrow keys in a field, or in what scrolls sideways in a panel, are theirs', async () => {
    await setup({ box: {} });
    const [flights] = panelsOf();
    const field = flights!.appendChild(document.createElement('input'));
    const scroller = flights!.appendChild(document.createElement('div'));
    scroller.style.cssText = 'overflow-x: auto; inline-size: 50px;';
    const wide = scroller.appendChild(document.createElement('div'));
    wide.style.cssText = 'inline-size: 200px; block-size: 10px;';
    /** Whether the panels took an arrow key on `target`, which would scroll them */
    const takes = (target: Element) => {
      const event = new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true,
      });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(takes(flights!)).toBe(true);
    expect(takes(field)).toBe(false);
    expect(takes(wide)).toBe(false);
  });

  test('a panel three or more away comes from the one beside it', async () => {
    const selected = ref<TabValue>('a');
    const values = ['a', 'b', 'c', 'd', 'e'];
    await render(
      defineComponent(
        () => () =>
          h('div', { style: { width: '300px', ...theme } }, [
            h(
              TabGroup,
              {
                modelValue: selected.value,
                'onUpdate:modelValue': (next: TabValue) => (selected.value = next),
              },
              () => [
                h(Tabs, { label: 'Letters', scrollable: true }, () =>
                  values.map((value) => h(Tab, { value, label: value.toUpperCase() })),
                ),
                h(TabPanels, null, () =>
                  values.map((value) => h(TabPanel, { value }, () => `Panel ${value}`)),
                ),
              ],
            ),
          ]),
      ),
    );
    const box = boxOf();
    const width = box.clientWidth;
    selected.value = 'e';
    await nextTick();
    // At once beside it, then sliding the last panel's width
    expect(box.scrollLeft).toBe(3 * width);
    await vi.waitFor(() => expect(box.scrollLeft).toBe(4 * width));
    // Two away, it slides past the one between.
    selected.value = 'c';
    await nextTick();
    expect(box.scrollLeft).toBeGreaterThan(3 * width);
    await vi.waitFor(() => expect(box.scrollLeft).toBe(2 * width));
  });

  test('right to left, the panels run to the left', async () => {
    const { tab } = await setup({ box: {}, dir: 'rtl' });
    const box = boxOf();
    const [flights, trips] = panelsOf();
    expect(trips!.getBoundingClientRect().right).toBe(flights!.getBoundingClientRect().left);
    await userEvent.click(tab('Trips'));
    await vi.waitFor(() => expect(box.scrollLeft).toBe(-box.clientWidth));
  });
});
