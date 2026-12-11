import type { NavigationRailAlign, NavigationRailValue } from '@rio-m3e/core';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import {
  createApp,
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  reactive,
  shallowRef,
  type ShallowRef,
  type VNode,
} from 'vue';
import { renderToString } from 'vue/server-renderer';
import Fab from '../fab/Fab.vue';
import { accentTheme, rgb, scheme } from '../test/accent';
import NavigationRailApp from '../test/NavigationRailApp.vue';
import NavigationRail from './NavigationRail.vue';
import NavigationRailItem from './NavigationRailItem.vue';
import NavigationRailSection from './NavigationRailSection.vue';

/** A 24px icon */
const icon = (name = 'icon') =>
  h('span', { class: name, style: 'display: block; width: 24px; height: 24px' });

const items = () => [
  h(
    NavigationRailItem,
    { value: 'inbox', label: 'Inbox' },
    { default: () => icon(), 'active-icon': () => icon('filled') },
  ),
  h(NavigationRailItem, { value: 'sent', label: 'Sent' }, () => icon()),
  h(NavigationRailItem, { value: 'drafts', label: 'Drafts', href: '#drafts' }, () => icon()),
];

/** The fab slot: a FAB labeled Compose, extended while the rail is, with `props` */
const fabSlot = (props: Record<string, unknown> = {}) => ({
  fab: ({ expanded }: { expanded: boolean }) =>
    h(Fab, { label: 'Compose', extended: expanded, ...props }, () => icon()),
});

/** A rail of the three destinations, with `props`, and the FAB in its header if `fab` */
const plainRail = (props: Record<string, unknown>, fab: boolean) =>
  h(
    NavigationRail,
    { modelValue: 'inbox', ...props },
    { default: items, ...(fab ? fabSlot() : {}) },
  );

interface Setup {
  props?: Record<string, unknown>;
  content?: () => VNode[];
  /** A FAB in the header, or the props of one */
  fab?: boolean | Record<string, unknown>;
  dir?: string;
}

/** A rail beside the page's content, 800px high, as an app lays it out */
const setup = async ({ props = {}, content = items, fab = false, dir = 'ltr' }: Setup = {}) => {
  const state = reactive({
    active: (props.modelValue ?? 'inbox') as NavigationRailValue | undefined,
    expanded: !!props.expanded,
    /** The rail's other props, which a test may change */
    props: { ...props },
  });
  const onActive = vi.fn((next: NavigationRailValue) => (state.active = next));
  const onExpanded = vi.fn((next: boolean) => (state.expanded = next));
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          { dir, style: { ...accentTheme, display: 'flex', blockSize: '800px', margin: 0 } },
          [
            h(
              NavigationRail,
              {
                ...state.props,
                modelValue: state.active,
                'onUpdate:modelValue': onActive,
                expanded: state.expanded,
                'onUpdate:expanded': onExpanded,
              },
              { default: content, ...(fab ? fabSlot(fab === true ? {} : fab) : {}) },
            ),
            h('main', { style: { flex: 'auto' } }, [h('button', { type: 'button' }, 'Content')]),
          ],
        ),
    ),
  );
  const container = screen.container as HTMLElement;
  const rail = container.querySelector<HTMLElement>('.rio-navigation-rail')!;
  const action = (label: string) =>
    [...document.querySelectorAll<HTMLElement>('.rio-navigation-rail__action')].find((element) =>
      element.textContent?.includes(label),
    )!;
  const part = (label: string, name: string) =>
    action(label).querySelector<HTMLElement>(`.rio-navigation-rail__${name}`)!;
  return { screen, state, onActive, onExpanded, container, rail, action, part };
};

const box = (element: Element) => element.getBoundingClientRect();
/** A box's position from the rail's top left corner */
const from = (rail: Element, element: Element) => {
  const outer = box(rail);
  const inner = box(element);
  return {
    left: inner.left - outer.left,
    top: inner.top - outer.top,
    width: inner.width,
    height: inner.height,
  };
};
const centerX = (rail: Element, element: Element) => {
  const { left, width } = from(rail, element);
  return left + width / 2;
};
/** Where the middle of a content's destinations is, and where the content's own middle is */
const middles = (content: Element) => {
  const actions = [...content.querySelectorAll('.rio-navigation-rail__action')];
  const own = box(content);
  return {
    destinations: (box(actions[0]!).top + box(actions.at(-1)!).bottom) / 2,
    content: (own.top + own.bottom) / 2,
  };
};
/** `count` destinations */
const destinations = (count: number) => () =>
  Array.from({ length: count }, (_, index) =>
    h(NavigationRailItem, { value: index, label: `Item ${index}` }, () => icon()),
  );
/** Waits for the element's own motion, as the rail's width, to end. */
const settle = (element: Element) =>
  vi.waitFor(() => expect(element.getAnimations()).toHaveLength(0));

const modalOf = (rail: Element) =>
  rail.querySelector<HTMLDialogElement>('.rio-navigation-rail__modal')!;
/** The content in the rail's place */
const ownOf = (rail: Element) =>
  rail.querySelector<HTMLElement>(':scope > .rio-navigation-rail__panel')!;
/** The modal's content, while it shows */
const copyOf = (rail: Element) =>
  modalOf(rail).querySelector<HTMLElement>('.rio-navigation-rail__panel');
const actionIn = (content: Element, label: string) =>
  [...content.querySelectorAll<HTMLElement>('.rio-navigation-rail__action')].find((element) =>
    element.textContent?.includes(label),
  )!;
/** What moves in `element`, apart from state layers' and focus rings' fades, on pseudo-elements */
const motionIn = (element: Element) =>
  element
    .getAnimations({ subtree: true })
    .filter((animation) => !(animation.effect as KeyframeEffect | null)?.pseudoElement);
const menuIn = (content: Element) =>
  content.querySelector<HTMLElement>('.rio-navigation-rail__menu button')!;

/**
 * Changes the count `NavigationRailApp.vue` keeps under `v-memo`, the modal open, then closed, then
 * open again, each content showing the count as it changes
 */
const followsCount = async (rail: Element, setCount: (count: number) => Promise<unknown>) => {
  /** What the kept elements show in each content, the modal's first while it shows */
  const shown = () =>
    [copyOf(rail), ownOf(rail)].flatMap((content) => {
      if (!content) return [];
      const elements = [...content.querySelectorAll<HTMLElement>('.memo b')];
      return [elements.flatMap((element) => [element.textContent, element.dataset.n])];
    });
  /** What the kept elements, in a destination and in the list, show for `count` */
  const each = (count: number) => Array<string>(4).fill(`${count}`);
  await vi.waitFor(() => expect(modalOf(rail).open).toBe(true));
  expect(shown()).toEqual([each(0), each(0)]);
  await setCount(1);
  expect(shown()).toEqual([each(1), each(1)]);
  await userEvent.click(menuIn(copyOf(rail)!));
  await vi.waitFor(() => expect(copyOf(rail)).toBeNull(), { timeout: 3000 });
  await setCount(2);
  expect(shown()).toEqual([each(2)]);
  await userEvent.click(menuIn(ownOf(rail)));
  await vi.waitFor(() => expect(modalOf(rail).open).toBe(true));
  expect(shown()).toEqual([each(2), each(2)]);
  await setCount(3);
  expect(shown()).toEqual([each(3), each(3)]);
};

describe('RioNavigationRail, collapsed', () => {
  test('96px wide, as high as its place, on the surface', async () => {
    const { rail } = await setup();
    expect([box(rail).width, box(rail).height]).toEqual([96, 800]);
    expect(getComputedStyle(rail).backgroundColor).toBe(rgb(scheme.surface));
  });

  test('items 64px high and 4px apart, the first 44px down without a header', async () => {
    const { rail, action } = await setup();
    expect(from(rail, action('Inbox'))).toEqual({ left: 0, top: 44, width: 96, height: 64 });
    expect(from(rail, action('Sent')).top).toBe(44 + 64 + 4);
  });

  test('a 56×32px indicator around the icon, the label-medium label 4px under it', async () => {
    const { rail, part } = await setup();
    const indicator = from(rail, part('Inbox', 'indicator'));
    expect(indicator).toEqual({ left: 20, top: 44 + 6, width: 56, height: 32 });
    expect(from(rail, part('Inbox', 'icon'))).toMatchObject({ left: 36, top: 44 + 6 + 4 });
    const label = part('Inbox', 'under-label');
    expect(from(rail, label).top).toBe(44 + 6 + 32 + 4);
    expect(centerX(rail, label)).toBe(48);
    expect(getComputedStyle(label).fontSize).toBe('12px');
    // The label beside the icon, the one read out, is there, but doesn't show.
    expect(getComputedStyle(part('Inbox', 'label')).opacity).toBe('0');
    expect(label.ariaHidden).toBe('true');
    // The state layer, the ripple, and the focus ring go in the indicator's place.
    expect(from(rail, part('Sent', 'state'))).toEqual({
      left: 20,
      top: 44 + 64 + 4 + 6,
      width: 56,
      height: 32,
    });
  });

  test('the menu button 72px down, the FAB 4px under it, the items 40px under the header', async () => {
    const { rail, action, screen } = await setup({ props: { menu: true }, fab: true });
    const menu = screen.getByRole('button', { name: 'Navigation menu' }).element();
    expect(centerX(rail, menu)).toBe(48);
    expect(from(rail, menu).top + box(menu).height / 2).toBe(72);
    const fab = screen.getByRole('button', { name: 'Compose' }).element();
    expect(from(rail, fab)).toEqual({ left: 20, top: 104, width: 56, height: 56 });
    expect(getComputedStyle(fab).boxShadow).toBe('none');
    expect(from(rail, action('Inbox')).top).toBe(104 + 56 + 40);
  });

  test('the FAB alone at the top, 44px down', async () => {
    const { rail, action, screen } = await setup({ fab: true });
    const fab = screen.getByRole('button', { name: 'Compose' }).element();
    expect(from(rail, fab)).toMatchObject({ left: 20, top: 44 });
    expect(from(rail, action('Inbox')).top).toBe(44 + 56 + 40);
  });

  test.each([
    { header: 'with nothing above them', props: {}, fab: false, tops: [] },
    { header: 'under the menu', props: { menu: true }, fab: false, tops: [44] },
    { header: 'under the FAB', props: {}, fab: true, tops: [44] },
    { header: 'under the menu and the FAB', props: { menu: true }, fab: true, tops: [44, 104] },
    {
      header: 'under the menu and a medium FAB',
      props: { menu: true },
      fab: { size: 'medium' },
      tops: [44, 104],
    },
  ])(
    'centered: the items in the middle of the rail’s height, $header',
    async ({ props, fab, tops }) => {
      const { rail } = await setup({ props: { align: 'center', ...props }, fab });
      const own = ownOf(rail);
      expect(middles(own)).toEqual({ destinations: 400, content: 400 });
      // The menu button and the FAB where they are top-aligned
      const header = [...own.querySelectorAll('.rio-navigation-rail__header > *')];
      expect(header.map((element) => from(rail, element).top)).toEqual(tops);
    },
  );

  test.each([
    { header: 'under the menu and the FAB', props: { menu: true }, fab: true, count: 8 },
    { header: 'under the menu and the FAB', props: { menu: true }, fab: true, count: 12 },
    { header: 'with nothing above them', props: {}, fab: false, count: 12 },
  ])(
    'centered with too little room, $count items $header stay where top-aligned, and scroll only by as much as they overflow',
    async ({ props, fab, count }) => {
      const { rail } = await setup({
        props: { align: 'center', ...props },
        fab,
        content: destinations(count),
      });
      const own = ownOf(rail);
      const actions = [...own.querySelectorAll('.rio-navigation-rail__action')];
      // 40px under the FAB, or 44px down
      expect(from(rail, actions[0]!).top).toBe(fab ? 104 + 56 + 40 : 44);
      const end = box(actions.at(-1)!).bottom - box(own).top;
      expect(own.scrollHeight).toBe(Math.max(end, own.clientHeight));
    },
  );

  test.each([
    { header: 'under the menu and the FAB', props: { menu: true }, fab: true },
    { header: 'with nothing above them', props: {}, fab: false },
  ])(
    'centered in a rail as high as its content, the items $header take no more room than at the top',
    async ({ props, fab }) => {
      const rail = (align: NavigationRailAlign) => h('div', plainRail({ align, ...props }, fab));
      // Block parents of no height of their own
      const screen = await render(
        defineComponent(() => () => h('div', [rail('top'), rail('center')])),
      );
      const [top, center] = [
        ...(screen.container as HTMLElement).querySelectorAll('.rio-navigation-rail'),
      ].map((element) => box(element).height);
      expect(center).toBe(top);
    },
  );

  test.each([
    { header: 'under the menu and the FAB', props: { menu: true }, fab: true },
    { header: 'with nothing above them', props: {}, fab: false },
  ])(
    'centered in a rail with a minimum height but no height of its own, the items $header in the middle of it',
    async ({ props, fab }) => {
      // A block parent of no height of its own
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', plainRail({ align: 'center', style: 'min-block-size: 700px', ...props }, fab)),
        ),
      );
      const rail = (screen.container as HTMLElement).querySelector('.rio-navigation-rail')!;
      expect(box(rail).height).toBe(700);
      const { destinations, content } = middles(ownOf(rail));
      expect([destinations, content].map((y) => y - box(rail).top)).toEqual([350, 350]);
    },
  );

  test('right to left, on the right, mirrored', async () => {
    const { rail, part } = await setup({ props: { menu: true }, dir: 'rtl' });
    expect(box(rail).right).toBe(document.documentElement.clientWidth);
    expect(box(rail).right - box(part('Inbox', 'indicator')).right).toBe(20);
  });
});

describe('RioNavigationRail, expanded', () => {
  test('centered: the items in the middle of the rail’s height', async () => {
    const { rail } = await setup({
      props: { expanded: true, align: 'center', menu: true },
      fab: true,
    });
    await settle(rail);
    const own = ownOf(rail);
    expect(middles(own)).toEqual({ destinations: 400, content: 400 });
    const header = [...own.querySelectorAll('.rio-navigation-rail__header > *')];
    expect(header.map((element) => from(rail, element).top)).toEqual([44, 104]);
  });

  test('220px at least, each icon beside its label, the items 56px high and together', async () => {
    const { rail, action, part } = await setup({ props: { expanded: true } });
    await settle(rail);
    expect(box(rail).width).toBe(220);
    expect(from(rail, action('Inbox'))).toMatchObject({ left: 0, top: 44, width: 220, height: 56 });
    expect(from(rail, action('Sent')).top).toBe(44 + 56);
    const indicator = from(rail, part('Inbox', 'indicator'));
    const label = from(rail, part('Inbox', 'label'));
    expect(indicator).toMatchObject({ left: 20, height: 56 });
    expect(from(rail, part('Inbox', 'icon'))).toMatchObject({ left: 36, top: 44 + 16 });
    expect(label.left).toBe(36 + 24 + 8);
    expect(indicator.left + indicator.width).toBeCloseTo(label.left + label.width + 16, 0);
    // It expands from its middle as its destination becomes active.
    const [x, y] = getComputedStyle(part('Inbox', 'indicator')).transformOrigin.split(' ');
    expect(parseFloat(x!)).toBeCloseTo(indicator.width / 2, 2);
    expect(parseFloat(y!)).toBeCloseTo(indicator.height / 2, 2);
    expect(getComputedStyle(part('Inbox', 'label')).fontSize).toBe('14px');
  });

  test('a label the rail doesn’t show reaches past nothing', async () => {
    const content = () => [
      h(NavigationRailItem, { value: 'a', label: 'A label far longer than the rail' }, () =>
        icon(),
      ),
    ];
    const collapsed = await setup({ content });
    const panel = collapsed.rail.querySelector('.rio-navigation-rail__panel')!;
    expect(panel.scrollWidth).toBe(panel.clientWidth);
    collapsed.screen.unmount();
    const expanded = await setup({ props: { expanded: true } });
    await settle(expanded.rail);
    expect(box(expanded.part('Drafts', 'under-label')).height).toBe(0);
  });

  test('the menu button and the FAB stay where they were; the FAB extends', async () => {
    const { rail, screen } = await setup({ props: { menu: true, expanded: true }, fab: true });
    await settle(rail);
    const menu = screen.getByRole('button', { name: 'Navigation menu' }).element();
    expect(centerX(rail, menu)).toBe(48);
    const fab = screen.getByRole('button', { name: 'Compose' }).element();
    expect(from(rail, fab)).toMatchObject({ left: 20, top: 104 });
    expect(box(fab).width).toBeGreaterThan(56);
  });

  test('as wide as its content, up to 360px', async () => {
    const { rail } = await setup({
      props: { expanded: true },
      content: () => [
        h(
          NavigationRailItem,
          { value: 'a', label: 'A label far too long for any rail at all, really' },
          () => icon(),
        ),
      ],
    });
    await settle(rail);
    expect(box(rail).width).toBe(360);
  });

  test('sections: only the expanded rail shows them, under their header', async () => {
    const content = () => [
      ...items(),
      h(NavigationRailSection, { label: 'Labels' }, () => [
        h(NavigationRailItem, { value: 'work', label: 'Work' }, () => icon()),
      ]),
    ];
    const collapsed = await setup({ content });
    expect(collapsed.action('Work').checkVisibility()).toBe(false);
    collapsed.screen.unmount();
    const expanded = await setup({ props: { expanded: true }, content });
    await settle(expanded.rail);
    const header = expanded.container.querySelector<HTMLElement>(
      '.rio-navigation-rail__section-label',
    )!;
    // Right after the items: 12px above its text and 8px under it, in line with the icons
    expect(from(expanded.rail, header).top).toBe(44 + 3 * 56);
    const style = getComputedStyle(header);
    expect([style.paddingBlockStart, style.paddingBlockEnd, style.paddingInlineStart]).toEqual([
      '12px',
      '8px',
      '36px',
    ]);
    expect(style.fontSize).toBe('14px');
    expect(from(expanded.rail, expanded.action('Work')).top).toBe(
      from(expanded.rail, header).top + box(header).height,
    );
    await expect.element(expanded.screen.getByRole('list', { name: 'Labels' })).toBeVisible();
  });
});

describe('RioNavigationRail, colors', () => {
  const paint = (element: Element) => getComputedStyle(element).color;

  test('the active destination: its indicator, icon, and label', async () => {
    const { part } = await setup();
    expect(getComputedStyle(part('Inbox', 'indicator')).backgroundColor).toBe(
      rgb(scheme.secondaryContainer),
    );
    expect(paint(part('Inbox', 'icon'))).toBe(rgb(scheme.onSecondaryContainer));
    expect(paint(part('Inbox', 'under-label'))).toBe(rgb(scheme.secondary));
    expect(getComputedStyle(part('Sent', 'indicator')).opacity).toBe('0');
    expect(paint(part('Sent', 'icon'))).toBe(rgb(scheme.onSurfaceVariant));
    expect(paint(part('Sent', 'under-label'))).toBe(rgb(scheme.onSurfaceVariant));
    expect(paint(part('Sent', 'state'))).toBe(rgb(scheme.onSecondaryContainer));
  });

  test('beside the icon, the active label on secondary container', async () => {
    const { rail, part } = await setup({ props: { expanded: true } });
    await settle(rail);
    expect(paint(part('Inbox', 'label'))).toBe(rgb(scheme.onSecondaryContainer));
  });

  test('its color, and an item’s own', async () => {
    const { part } = await setup({
      props: { color: 'tertiary' },
      content: () => [
        h(NavigationRailItem, { value: 'inbox', label: 'Inbox' }, () => icon()),
        h(NavigationRailItem, { value: 'sent', label: 'Sent', color: 'error' }, () => icon()),
      ],
    });
    expect(getComputedStyle(part('Inbox', 'indicator')).backgroundColor).toBe(
      rgb(scheme.tertiaryContainer),
    );
    expect(paint(part('Inbox', 'under-label'))).toBe(rgb(scheme.tertiary));
    expect(paint(part('Sent', 'state'))).toBe(rgb(scheme.onErrorContainer));
  });
});

describe('RioNavigationRail, destinations', () => {
  test('a press chooses a destination: the current page, with its active icon', async () => {
    const { screen, state, onActive, action } = await setup();
    const inbox = screen.getByRole('button', { name: 'Inbox' });
    await expect.element(inbox).toHaveAttribute('aria-current', 'page');
    expect(action('Inbox').querySelector('.filled')).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Sent' }));
    expect(onActive).toHaveBeenCalledWith('sent');
    expect(state.active).toBe('sent');
    await expect
      .element(screen.getByRole('button', { name: 'Sent' }))
      .toHaveAttribute('aria-current', 'page');
    await expect.element(inbox).not.toHaveAttribute('aria-current');
    expect(action('Inbox').querySelector('.filled')).toBeNull();
  });

  test('without v-model, it keeps the active destination', async () => {
    const screen = await render(NavigationRail, { slots: { default: items } });
    const sent = screen.getByRole('button', { name: 'Sent' });
    await sent.click();
    await expect.element(sent).toHaveAttribute('aria-current', 'page');
    expect(screen.emitted('update:modelValue')).toEqual([['sent']]);
  });

  test('a link with `href`, in a navigation landmark, as a list', async () => {
    const { screen } = await setup({ props: { label: 'Main' } });
    await expect
      .element(screen.getByRole('link', { name: 'Drafts' }))
      .toHaveAttribute('href', '#drafts');
    await expect.element(screen.getByRole('navigation', { name: 'Main' })).toBeVisible();
    expect(screen.getByRole('listitem').all()).toHaveLength(3);
  });

  test('the app’s own click runs after the choice', async () => {
    const onClick = vi.fn();
    const { screen, onActive } = await setup({
      content: () => [h(NavigationRailItem, { value: 'a', label: 'A', onClick }, () => icon())],
    });
    await userEvent.click(screen.getByRole('button', { name: 'A' }));
    expect(onActive).toHaveBeenCalledWith('a');
    expect(onClick).toHaveBeenCalledOnce();
  });

  test('a badge on the icon, its text read after the destination’s name', async () => {
    const { screen, part } = await setup({
      content: () => [
        h(NavigationRailItem, { value: 'inbox', label: 'Inbox', badge: 3 }, () => icon()),
        h(NavigationRailItem, { value: 'chat', label: 'Chat', badge: true }, () => icon()),
      ],
    });
    await expect.element(screen.getByRole('button', { name: 'Inbox, 3' })).toBeVisible();
    await expect
      .element(screen.getByRole('button', { name: 'Chat, New notification' }))
      .toBeVisible();
    const badge = part('Inbox', 'icon').querySelector<HTMLElement>('.rio-badge')!;
    expect(badge.textContent).toBe('3');
    const icon24 = box(part('Inbox', 'icon'));
    // The large badge 12px in from the icon's upper trailing corner, as the badge spec places it
    expect(icon24.right - box(badge).left).toBe(12);
  });

  test('a badge given as the badge’s own props: its max read, its color and variant painted', async () => {
    const { screen, part } = await setup({
      content: () => [
        h(
          NavigationRailItem,
          {
            value: 'inbox',
            label: 'Inbox',
            badge: { value: 120, max: 99, color: 'tertiary', variant: 'tonal' },
          },
          () => icon(),
        ),
      ],
    });
    await expect.element(screen.getByRole('button', { name: 'Inbox, 99+' })).toBeVisible();
    const badge = part('Inbox', 'icon').querySelector<HTMLElement>('.rio-badge')!;
    expect(badge.textContent).toBe('99+');
    expect(getComputedStyle(badge).backgroundColor).toBe(rgb(scheme.tertiaryContainer));
    expect(getComputedStyle(badge).color).toBe(rgb(scheme.onTertiaryContainer));
  });

  test('the badge’s count and the small badge’s words, in the rail’s language', async () => {
    const { screen } = await setup({
      props: { locale: 'ar-EG' },
      content: () => [
        h(NavigationRailItem, { value: 'inbox', label: 'Inbox', badge: 12 }, () => icon()),
      ],
    });
    await expect.element(screen.getByRole('button', { name: 'Inbox, ١٢' })).toBeVisible();
  });
});

describe('RioNavigationRail, keys', () => {
  test('up and down move between the destinations, wrapping around; Home and End', async () => {
    const { screen } = await setup({ props: { menu: true } });
    (screen.getByRole('button', { name: 'Inbox' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toContain('Sent');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toContain('Drafts');
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toContain('Inbox');
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement?.textContent).toContain('Drafts');
    await userEvent.keyboard('{Home}');
    expect(document.activeElement?.textContent).toContain('Inbox');
    await userEvent.keyboard('{End}');
    expect(document.activeElement?.textContent).toContain('Drafts');
  });

  test('the arrows skip what a collapsed rail doesn’t show', async () => {
    const { screen } = await setup({
      content: () => [
        h(NavigationRailItem, { value: 'a', label: 'A' }, () => icon()),
        h(NavigationRailSection, { label: 'More' }, () => [
          h(NavigationRailItem, { value: 'b', label: 'B' }, () => icon()),
        ]),
        h(NavigationRailItem, { value: 'c', label: 'C' }, () => icon()),
      ],
    });
    (screen.getByRole('button', { name: 'A' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toContain('C');
  });

  test('Space follows a link, as Enter does', async () => {
    const { screen } = await setup();
    const drafts = screen.getByRole('link', { name: 'Drafts' }).element() as HTMLElement;
    const onClick = vi.fn((event: Event) => event.preventDefault());
    drafts.addEventListener('click', onClick);
    drafts.focus();
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('RioNavigationRail, menu button', () => {
  test('expands and collapses the rail, and says which it is', async () => {
    const { screen, onExpanded, rail } = await setup({ props: { menu: true } });
    const menu = screen.getByRole('button', { name: 'Navigation menu' });
    await expect.element(menu).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(menu);
    expect(onExpanded).toHaveBeenLastCalledWith(true);
    await expect.element(menu).toHaveAttribute('aria-expanded', 'true');
    await settle(rail);
    expect(box(rail).width).toBe(220);
    await userEvent.click(menu);
    expect(onExpanded).toHaveBeenLastCalledWith(false);
    await settle(rail);
    expect(box(rail).width).toBe(96);
  });

  test('named in the rail’s language', async () => {
    const { screen } = await setup({ props: { menu: true, locale: 'ko' } });
    await expect.element(screen.getByRole('button', { name: '내비게이션 메뉴' })).toBeVisible();
  });
});

describe('RioNavigationRail, hidden while collapsed', () => {
  test('no room and nothing shown; expanded, beside the content', async () => {
    const { rail, action, state } = await setup({ props: { hideWhenCollapsed: true } });
    await settle(rail);
    expect(box(rail).width).toBe(0);
    expect(action('Inbox').checkVisibility({ visibilityProperty: true })).toBe(false);
    state.expanded = true;
    await nextTick();
    await settle(rail);
    expect(box(rail).width).toBe(220);
    expect(action('Inbox').checkVisibility({ visibilityProperty: true })).toBe(true);
  });
});

describe('RioNavigationRail, modal', () => {
  /** Everything paused `t` ms into its motion */
  const at = (t: number) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = t;
    }
  };
  const play = () => {
    for (const animation of document.getAnimations()) animation.play();
  };
  /** How long the modal's slide takes */
  const slide = (modal: Element) =>
    Number(
      modal
        .getAnimations()
        .find((animation) => (animation as CSSTransition).transitionProperty === 'translate')!
        .effect!.getComputedTiming().endTime,
    );

  test('centered, the modal’s items are in the middle of its height, and the rail’s of its own', async () => {
    const { rail } = await setup({
      props: { modal: true, expanded: true, align: 'center', menu: true },
      fab: true,
    });
    await settle(modalOf(rail));
    for (const content of [copyOf(rail)!, ownOf(rail)]) {
      const { destinations, content: middle } = middles(content);
      expect(Math.abs(destinations - middle)).toBeLessThanOrEqual(0.5);
    }
  });

  test('expanded, its modal holds the content again over the page, laid out expanded, while the rail stays collapsed in its place', async () => {
    const { rail, screen } = await setup({ props: { modal: true, menu: true, expanded: true } });
    const modal = modalOf(rail);
    await settle(modal);
    expect(modal.matches(':modal')).toBe(true);
    expect([box(modal).left, box(modal).top, box(modal).width, box(modal).height]).toEqual([
      0,
      0,
      220,
      window.innerHeight,
    ]);
    const style = getComputedStyle(modal);
    expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainer));
    expect(style.borderRadius).toBe('16px');
    await expect.element(screen.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
    const copy = copyOf(rail)!;
    expect(box(actionIn(copy, 'Inbox'))).toMatchObject({ left: 0, width: 220, height: 56 });
    expect(menuIn(copy).ariaExpanded).toBe('true');
    // The rail, collapsed, shows under the scrim.
    const own = ownOf(rail);
    expect(box(rail).width).toBe(96);
    expect(box(actionIn(own, 'Inbox'))).toMatchObject({ width: 96, height: 64 });
    expect(actionIn(own, 'Inbox').checkVisibility({ visibilityProperty: true })).toBe(true);
    expect(menuIn(own).ariaExpanded).toBe('false');
    // The rest of the page is inert, the rail's own content too.
    const content = screen.getByRole('button', { name: 'Content' }).element() as HTMLElement;
    for (const element of [content, actionIn(own, 'Sent')]) {
      element.focus();
      expect(document.activeElement).not.toBe(element);
    }
  });

  test('wherever the rail is, the modal is at the window’s leading edge', async () => {
    const { rail, state } = await setup({ props: { modal: true } });
    rail.parentElement!.style.padding = '100px 0 0 200px';
    state.expanded = true;
    const modal = modalOf(rail);
    await vi.waitFor(() => expect(modal.open).toBe(true));
    await settle(modal);
    expect([box(rail).left, box(rail).top]).toEqual([200, 100]);
    expect([box(modal).left, box(modal).top, box(modal).height]).toEqual([
      0,
      0,
      window.innerHeight,
    ]);
  });

  test('expanding, the modal slides in from the leading edge, its content laid out expanded from the start; nothing else moves', async () => {
    const { rail, state } = await setup({ props: { modal: true, menu: true } });
    state.expanded = true;
    const modal = modalOf(rail);
    await vi.waitFor(() => expect(modal.getAnimations()).not.toHaveLength(0));
    at(0);
    expect(box(modal).right).toBeCloseTo(0, 0);
    at(slide(modal) / 10);
    expect(box(modal).left).toBeLessThan(0);
    expect(box(modal).right).toBeGreaterThan(0);
    const copy = copyOf(rail)!;
    expect(box(actionIn(copy, 'Inbox')).width).toBe(220);
    expect(motionIn(copy)).toHaveLength(0);
    expect(rail.getAnimations()).toHaveLength(0);
    expect(motionIn(ownOf(rail))).toHaveLength(0);
    play();
    await settle(modal);
    expect(box(modal).left).toBe(0);
  });

  test('right to left, it slides in from the right edge', async () => {
    const { rail, state } = await setup({ props: { modal: true }, dir: 'rtl' });
    state.expanded = true;
    const modal = modalOf(rail);
    await vi.waitFor(() => expect(modal.getAnimations()).not.toHaveLength(0));
    const width = document.documentElement.clientWidth;
    at(0);
    expect(box(modal).left).toBeCloseTo(width, 0);
    play();
    await settle(modal);
    expect(box(modal).right).toBe(width);
  });

  test('collapsing, it slides out to the leading edge with its content, which goes once that ends', async () => {
    const { rail, state } = await setup({ props: { modal: true, menu: true, expanded: true } });
    const modal = modalOf(rail);
    await settle(modal);
    const copy = copyOf(rail);
    state.expanded = false;
    await vi.waitFor(() => expect(modal.getAnimations()).not.toHaveLength(0));
    expect(modal.open).toBe(false);
    at(slide(modal) / 10);
    expect(box(modal).left).toBeLessThan(0);
    expect(box(modal).right).toBeGreaterThan(0);
    // Laid out expanded as it goes, nothing in it moving
    expect(copyOf(rail)).toBe(copy);
    expect(box(actionIn(copy!, 'Inbox')).width).toBe(220);
    expect(motionIn(copy!)).toHaveLength(0);
    play();
    await vi.waitFor(() => expect(copyOf(rail)).toBeNull(), { timeout: 3000 });
    expect(actionIn(ownOf(rail), 'Inbox').checkVisibility()).toBe(true);
  });

  test('expanded again as it closes, the modal goes on with the same content', async () => {
    const { rail, state } = await setup({ props: { modal: true, expanded: true } });
    const modal = modalOf(rail);
    await settle(modal);
    const copy = copyOf(rail);
    state.expanded = false;
    await vi.waitFor(() => expect(modal.getAnimations()).not.toHaveLength(0));
    state.expanded = true;
    await vi.waitFor(() => expect(modal.open).toBe(true));
    await settle(modal);
    expect(modalOf(rail)).toBe(modal);
    expect(modal.matches(':modal')).toBe(true);
    expect(copyOf(rail)).toBe(copy);
    expect(box(modal).left).toBe(0);
  });

  test('collapsed as it mounts expanded, before its modal could show, the modal keeps no content', async () => {
    const state = reactive({ expanded: true });
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() =>
      h(
        NavigationRail,
        {
          modal: true,
          expanded: state.expanded,
          'onUpdate:expanded': (next: boolean) => (state.expanded = next),
        },
        { default: items },
      ),
    );
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const rail = host.querySelector('.rio-navigation-rail')!;
    expect(copyOf(rail)).not.toBeNull();
    state.expanded = false;
    await vi.waitFor(() => expect(copyOf(rail)).toBeNull());
    expect(modalOf(rail).open).toBe(false);
  });

  test('a rail that hides stays hidden, while its modal slides in from the leading edge', async () => {
    const { rail } = await setup({
      props: { modal: true, hideWhenCollapsed: true, expanded: true },
    });
    const modal = modalOf(rail);
    await settle(modal);
    expect(box(rail).width).toBe(0);
    expect(actionIn(ownOf(rail), 'Inbox').checkVisibility({ visibilityProperty: true })).toBe(
      false,
    );
    expect([box(modal).left, box(modal).width]).toEqual([0, 220]);
    expect(actionIn(copyOf(rail)!, 'Inbox').checkVisibility()).toBe(true);
  });

  test('Escape collapses it, and the focus goes back to the menu button that opened it', async () => {
    const { rail, onExpanded } = await setup({ props: { modal: true, menu: true } });
    const menu = menuIn(ownOf(rail));
    await userEvent.click(menu);
    const modal = modalOf(rail);
    await vi.waitFor(() => expect(modal.open).toBe(true));
    await settle(modal);
    expect(modal.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(onExpanded).toHaveBeenLastCalledWith(false);
    await vi.waitFor(() => expect(document.activeElement).toBe(menu));
    await vi.waitFor(() => expect(copyOf(rail)).toBeNull(), { timeout: 3000 });
    expect(document.activeElement).toBe(menu);
  });

  test('the focus goes back to an app’s button that opened it', async () => {
    const { rail, screen, state } = await setup({ props: { modal: true, menu: true } });
    const opener = screen.getByRole('button', { name: 'Content' }).element() as HTMLElement;
    opener.addEventListener('click', () => (state.expanded = true));
    await userEvent.click(opener);
    await vi.waitFor(() => expect(modalOf(rail).open).toBe(true));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.activeElement).toBe(opener));
  });

  test('with nothing to give the focus back to, the menu button in the rail’s place takes it', async () => {
    // Expanded as it mounts, with the focus nowhere
    const first = await setup({ props: { modal: true, menu: true, expanded: true } });
    await settle(modalOf(first.rail));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.activeElement).toBe(menuIn(ownOf(first.rail))));
    first.screen.unmount();
    // What opened it has hidden since.
    const second = await setup({ props: { modal: true, menu: true } });
    const opener = second.screen.getByRole('button', { name: 'Content' }).element() as HTMLElement;
    opener.addEventListener('click', () => (second.state.expanded = true));
    await userEvent.click(opener);
    await vi.waitFor(() => expect(modalOf(second.rail).open).toBe(true));
    opener.hidden = true;
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(document.activeElement).toBe(menuIn(ownOf(second.rail))));
    second.screen.unmount();
    // The rail stops being modal, so its modal goes at once: expanded beside the content then
    const third = await setup({ props: { modal: true, menu: true } });
    await userEvent.click(menuIn(ownOf(third.rail)));
    await vi.waitFor(() => expect(modalOf(third.rail).open).toBe(true));
    third.state.props.modal = false;
    await vi.waitFor(() => expect(document.activeElement).toBe(menuIn(ownOf(third.rail))));
    expect(menuIn(ownOf(third.rail)).ariaExpanded).toBe('true');
    await settle(third.rail);
    expect(box(third.rail).width).toBe(220);
  });

  test('without a menu button, the focus goes nowhere when there is nothing to give it back to', async () => {
    const { rail } = await setup({ props: { modal: true, expanded: true } });
    await settle(modalOf(rail));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(copyOf(rail)).toBeNull(), { timeout: 3000 });
    expect(rail.contains(document.activeElement)).toBe(false);
  });

  test('a press on a destination in the modal chooses it and collapses the rail', async () => {
    const { rail, onActive, onExpanded } = await setup({ props: { modal: true, expanded: true } });
    await settle(modalOf(rail));
    await userEvent.click(actionIn(copyOf(rail)!, 'Sent'));
    expect(onActive).toHaveBeenCalledWith('sent');
    expect(onExpanded).toHaveBeenLastCalledWith(false);
    // The rail's own shows it too.
    await vi.waitFor(() =>
      expect(actionIn(ownOf(rail), 'Sent').getAttribute('aria-current')).toBe('page'),
    );
  });

  test('the arrows move between the modal’s destinations', async () => {
    const { rail } = await setup({ props: { modal: true, expanded: true } });
    await settle(modalOf(rail));
    const copy = copyOf(rail)!;
    actionIn(copy, 'Inbox').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(actionIn(copy, 'Sent'));
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(document.activeElement).toBe(actionIn(copy, 'Drafts'));
  });

  test('a click on the scrim collapses it', async () => {
    const { rail, onExpanded } = await setup({ props: { modal: true, expanded: true } });
    const modal = modalOf(rail);
    await settle(modal);
    await userEvent.click(document.body, { position: { x: 600, y: 300 } });
    expect(onExpanded).toHaveBeenLastCalledWith(false);
  });

  test('an id the app gives in the content is the modal’s while it shows, and only the rail’s once it has closed', async () => {
    const content = () => [
      h(NavigationRailItem, { value: 'inbox', label: 'Inbox' }, () =>
        h('span', { id: 'app-icon', style: 'display: block; width: 24px; height: 24px' }),
      ),
    ];
    const { rail, state } = await setup({ props: { modal: true }, content });
    const own = document.getElementById('app-icon');
    expect(ownOf(rail).contains(own)).toBe(true);
    state.expanded = true;
    await vi.waitFor(() => expect(modalOf(rail).open).toBe(true));
    expect(document.querySelectorAll('#app-icon')).toHaveLength(2);
    expect(copyOf(rail)!.contains(document.getElementById('app-icon'))).toBe(true);
    state.expanded = false;
    await vi.waitFor(() => expect(copyOf(rail)).toBeNull(), { timeout: 3000 });
    expect(document.querySelectorAll('#app-icon')).toHaveLength(1);
    expect(document.getElementById('app-icon')).toBe(own);
  });

  test('a section’s ids are its own in each content, each list named by its own header', async () => {
    const content = () => [
      ...items(),
      h(NavigationRailSection, { label: 'Labels' }, () => [
        h(NavigationRailItem, { value: 'work', label: 'Work' }, () => icon()),
      ]),
    ];
    const { rail } = await setup({ props: { modal: true, expanded: true }, content });
    await settle(modalOf(rail));
    const headers = [...rail.querySelectorAll('.rio-navigation-rail__section-label')];
    expect(headers).toHaveLength(2);
    expect(headers[0]!.id).not.toBe(headers[1]!.id);
    expect(copyOf(rail)!.contains(headers[0]!)).toBe(true);
    for (const header of headers) {
      const list = header.parentElement!.querySelector('.rio-navigation-rail__section-items')!;
      expect(list.getAttribute('aria-labelledby')).toBe(header.id);
    }
  });

  test('an app’s template refs in the content stay on the rail’s own, while the modal shows and after', async () => {
    let refs: Record<string, Readonly<ShallowRef<unknown>>> = {};
    const screen = await render(NavigationRailApp, {
      props: {
        state: 'a',
        onRefs: (given: typeof refs) => {
          refs = given;
        },
      },
    });
    const rail = (screen.container as HTMLElement).querySelector('.rio-navigation-rail')!;
    /** Where each ref's element is */
    const where = () =>
      Object.fromEntries(
        Object.entries(refs).map(([name, ref]) => {
          const value = ref.value as { $el?: Element } | Element | null;
          const element = value instanceof Element ? value : (value?.$el ?? null);
          if (!element) return [name, null];
          return [name, copyOf(rail)?.contains(element) ? 'modal' : ownOf(rail).contains(element)];
        }),
      );
    const own = { item: true, icon: true, wrapped: true, inner: true, fab: true };
    expect(where()).toEqual(own);
    await userEvent.click(menuIn(ownOf(rail)));
    const modal = modalOf(rail);
    await vi.waitFor(() => expect(modal.open).toBe(true));
    await settle(modal);
    expect(where()).toEqual(own);
    // The modal's content follows the app's state as the rail's does.
    await screen.rerender({ state: 'b' });
    for (const content of [copyOf(rail)!, ownOf(rail)]) {
      const states = [...content.querySelectorAll<HTMLElement>('[data-state]')].map(
        (element) => element.dataset.state,
      );
      expect(states).toEqual(['b', 'b', 'b']);
    }
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(copyOf(rail)).toBeNull(), { timeout: 3000 });
    expect(where()).toEqual(own);
  });

  test.each([false, true])(
    'content an app keeps until its state changes (`v-memo`) follows that state in the modal as in the rail, the rail expanded as it mounts: %s',
    async (startExpanded) => {
      const screen = await render(NavigationRailApp, {
        props: { startExpanded, count: 0, onRefs: () => {} },
      });
      const rail = (screen.container as HTMLElement).querySelector('.rio-navigation-rail')!;
      if (!startExpanded) await userEvent.click(menuIn(ownOf(rail)));
      await followsCount(rail, (count) => screen.rerender({ count }));
    },
  );

  test('an app’s refs in slots and vnodes it keeps from one render to the next stay on the rail’s own, and what it gave stays as it was', async () => {
    const icon = shallowRef<Element | null>(null);
    const held = shallowRef<Element | null>(null);
    const style = 'display: block; width: 24px; height: 24px';
    /** The same slots on each render */
    const slots = { default: () => h('span', { ref: icon, class: 'app-icon', style }) };
    const given = slots.default;
    /** A vnode the app keeps once made, as `v-once` does */
    let kept: VNode | undefined;
    const content = () => [
      h(NavigationRailItem, { value: 'inbox', label: 'Inbox' }, slots),
      h(
        NavigationRailItem,
        { value: 'sent', label: 'Sent' },
        () => (kept ??= h('span', { ref: held, class: 'app-kept', style })),
      ),
    ];
    // Expanded as it mounts, the modal renders its content first.
    const { rail, state } = await setup({ props: { modal: true, expanded: true }, content });
    const own = (name: string) => ownOf(rail).querySelector(`.${name}`);
    for (let round = 0; round < 2; round++) {
      await vi.waitFor(() => expect(modalOf(rail).open).toBe(true));
      expect(copyOf(rail)!.querySelector('.app-icon')).not.toBeNull();
      expect(copyOf(rail)!.querySelector('.app-kept')).not.toBeNull();
      expect([icon.value, held.value]).toEqual([own('app-icon'), own('app-kept')]);
      state.expanded = false;
      await vi.waitFor(() => expect(copyOf(rail)).toBeNull(), { timeout: 3000 });
      expect([icon.value, held.value]).toEqual([own('app-icon'), own('app-kept')]);
      state.expanded = true;
    }
    expect(slots.default).toBe(given);
  });

  test('the modal’s FAB is extended, and stays so as it closes', async () => {
    const { rail, state } = await setup({
      props: { modal: true, menu: true, expanded: true },
      fab: true,
    });
    const modal = modalOf(rail);
    await settle(modal);
    const fabIn = (content: Element) =>
      content.querySelector<HTMLElement>('.rio-navigation-rail__fab button')!;
    const copy = copyOf(rail)!;
    await vi.waitFor(() => expect(motionIn(fabIn(copy))).toHaveLength(0));
    expect(box(fabIn(copy)).width).toBeGreaterThan(56);
    expect(box(fabIn(ownOf(rail))).width).toBe(56);
    state.expanded = false;
    await vi.waitFor(() => expect(modal.getAnimations()).not.toHaveLength(0));
    at(slide(modal) / 10);
    expect(motionIn(fabIn(copy))).toHaveLength(0);
    expect(box(fabIn(copy)).width).toBeGreaterThan(56);
    play();
  });
});

describe('RioNavigationRail, rendered on a server', () => {
  const app = (props: Record<string, unknown>) => {
    const state = reactive({ expanded: !!props.expanded });
    const component = () =>
      h('div', { style: { display: 'flex', blockSize: '800px' } }, [
        h(
          NavigationRail,
          {
            label: 'Main',
            menu: true,
            modelValue: 'inbox',
            ...props,
            expanded: state.expanded,
            'onUpdate:expanded': (next: boolean) => (state.expanded = next),
          },
          { default: items },
        ),
      ]);
    return { state, component };
  };
  const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');
  const labels = (content: Element) =>
    [...content.querySelectorAll('.rio-navigation-rail__label')].map((label) => label.textContent);
  const CASES = [
    { modal: false },
    { modal: false, hideWhenCollapsed: true },
    { modal: true },
    { modal: true, hideWhenCollapsed: true },
  ];

  test.each(CASES)('the content in the rail’s place, collapsed and expanded: %o', async (props) => {
    for (const expanded of [false, true]) {
      const doc = parse(await renderToString(createSSRApp(app({ ...props, expanded }).component)));
      const own = doc.querySelector('.rio-navigation-rail > nav.rio-navigation-rail__panel')!;
      expect(own.getAttribute('aria-label')).toBe('Main');
      expect(labels(own)).toEqual(['Inbox', 'Sent', 'Drafts']);
      // An expanded modal rail's modal holds the content again, before the rail's.
      const copy = doc.querySelector(
        '.rio-navigation-rail__modal > nav.rio-navigation-rail__panel',
      );
      if (props.modal && expanded) {
        expect(labels(copy!)).toEqual(['Inbox', 'Sent', 'Drafts']);
        expect(copy!.compareDocumentPosition(own) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      } else expect(copy).toBeNull();
    }
  });

  test.each(CASES)(
    'the page takes over the server’s HTML, then expands and collapses: %o',
    async (props) => {
      for (const expanded of [false, true]) {
        const { state, component } = app({ ...props, expanded });
        const host = document.body.appendChild(document.createElement('div'));
        host.innerHTML = await renderToString(createSSRApp(component));
        // A mismatch would warn, which fails the test.
        const client = createSSRApp(component);
        client.mount(host);
        const done = () => {
          client.unmount();
          host.remove();
        };
        onTestFinished(() => {
          if (host.isConnected) done();
        });
        const rail = host.querySelector<HTMLElement>('.rio-navigation-rail')!;
        // Right away, before the modal of one expanded from the start has shown
        for (const next of [!expanded, expanded, !expanded]) {
          state.expanded = next;
          await nextTick();
          if (props.modal) {
            const modal = modalOf(rail);
            await vi.waitFor(() => expect(modal.open).toBe(next));
            // Once its motion has ended, the modal holds the content only while open.
            await vi.waitFor(() => expect(copyOf(rail) !== null).toBe(next), { timeout: 3000 });
          } else await settle(rail);
          expect(labels(ownOf(rail))).toEqual(['Inbox', 'Sent', 'Drafts']);
        }
        done();
      }
    },
  );

  test('content an app keeps until its state changes (`v-memo`) follows that state in the modal as in the rail, once the page takes over the server’s HTML of an expanded rail', async () => {
    const state = reactive({ count: 0 });
    const component = () =>
      h(NavigationRailApp, { startExpanded: true, count: state.count, onRefs: () => {} });
    const host = document.body.appendChild(document.createElement('div'));
    host.innerHTML = await renderToString(createSSRApp(component));
    const client = createSSRApp(component);
    client.mount(host);
    onTestFinished(() => {
      client.unmount();
      host.remove();
    });
    await followsCount(host.querySelector('.rio-navigation-rail')!, async (count) => {
      state.count = count;
      await nextTick();
    });
  });
});

// Expanding or collapsing, the destinations move between their two layouts (core's `motion.ts`).
describe('RioNavigationRail, motion', () => {
  // The rail of the spec's video: the menu button, the FAB, and four destinations, the first active
  const NAMES = { inbox: 'Inbox', outbox: 'Outbox', favorites: 'Favorites', trash: 'Trash' };
  const ICONS = Object.keys(NAMES) as (keyof typeof NAMES)[];
  const UNDER = ['outbox', 'favorites'] as const;
  const SIDE = ['favorites', 'trash'] as const;
  const content = () => [
    h(NavigationRailItem, { value: 'inbox', label: 'Inbox' }, () => icon()),
    h(NavigationRailItem, { value: 'outbox', label: 'Outbox', badge: 3 }, () => icon()),
    h(NavigationRailItem, { value: 'favorites', label: 'Favorites', badge: true }, () => icon()),
    h(NavigationRailItem, { value: 'trash', label: 'Trash' }, () => icon()),
  ];

  /** Everything paused `t` ms into its motion */
  const at = (t: number) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = t;
    }
  };

  /** What the rail shows, from its top left corner */
  const look = (rail: HTMLElement, part: (label: string, name: string) => HTMLElement) => {
    const origin = box(rail);
    const edges = (element: Element) => {
      const { left, right, top, bottom } = box(element);
      return {
        left: left - origin.left,
        right: right - origin.left,
        top: top - origin.top,
        bottom: bottom - origin.top,
      };
    };
    const middle = (element: Element) => {
      const { top, bottom } = edges(element);
      return (top + bottom) / 2;
    };
    const label = (name: string, kind: string) => {
      const element = part(name, kind);
      return {
        opacity: parseFloat(getComputedStyle(element).opacity),
        left: edges(element).left,
        top: edges(element).top,
        y: middle(element),
      };
    };
    return {
      indicator: edges(part('Inbox', 'indicator')),
      icons: Object.fromEntries(
        Object.entries(NAMES).map(([key, name]) => [key, middle(part(name, 'icon'))]),
      ) as Record<keyof typeof NAMES, number>,
      underLabels: {
        outbox: label('Outbox', 'under-label'),
        favorites: label('Favorites', 'under-label'),
      },
      sideLabels: { favorites: label('Favorites', 'label'), trash: label('Trash', 'label') },
    };
  };

  test('under a CSS zoom, the destinations move from where they were', async () => {
    const { rail, part, state } = await setup();
    rail.parentElement!.style.zoom = '2';
    const parts = [part('Sent', 'icon'), part('Inbox', 'indicator')];
    const before = parts.map(box);
    state.expanded = true;
    await vi.waitFor(() => expect(part('Sent', 'icon').getAnimations()).not.toHaveLength(0));
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
    parts.forEach((element, i) => {
      const at = box(element);
      expect(at.left).toBeCloseTo(before[i]!.left, 0);
      expect(at.top).toBeCloseTo(before[i]!.top, 0);
      expect(at.width).toBeCloseTo(before[i]!.width, 0);
    });
    for (const animation of document.getAnimations()) animation.play();
  });

  test('turned back in the middle, it goes on from where everything is', async () => {
    const { rail, part, state } = await setup({ props: { menu: true }, fab: true, content });
    await settle(rail);
    state.expanded = true;
    await vi.waitFor(() => expect(part('Inbox', 'icon').getAnimations()).not.toHaveLength(0));
    at(100);
    const was = look(rail, part);
    const expanding = document.getAnimations();
    state.expanded = false;
    await vi.waitFor(() =>
      expect(
        part('Inbox', 'icon')
          .getAnimations()
          .some((a) => !expanding.includes(a)),
      ).toBe(true),
    );
    at(0);
    const now = look(rail, part);
    for (const name of ICONS)
      expect(now.icons[name], `${name} icon`).toBeCloseTo(was.icons[name], 0);
    for (const edge of ['left', 'right', 'top', 'bottom'] as const) {
      expect(now.indicator[edge], `indicator ${edge}`).toBeCloseTo(was.indicator[edge], 0);
    }
    for (const name of UNDER) {
      expect(now.underLabels[name].opacity).toBeCloseTo(was.underLabels[name].opacity, 2);
      // By its top, where its text starts: a hidden one has no room of its own.
      expect(now.underLabels[name].top).toBeCloseTo(was.underLabels[name].top, 0);
    }
    for (const name of SIDE) {
      expect(now.sideLabels[name].opacity).toBeCloseTo(was.sideLabels[name].opacity, 2);
      expect(now.sideLabels[name].left).toBeCloseTo(was.sideLabels[name].left, 0);
    }
  });
});
