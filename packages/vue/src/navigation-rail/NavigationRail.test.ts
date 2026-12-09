import type { NavigationRailValue } from '@rio-m3e/core';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, reactive, type VNode } from 'vue';
import Fab from '../fab/Fab.vue';
import { accentTheme, rgb, scheme } from '../test/accent';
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

interface Setup {
  props?: Record<string, unknown>;
  content?: () => VNode[];
  fab?: boolean;
  dir?: string;
}

/** A rail beside the page's content, 800px high, as an app lays it out */
const setup = async ({ props = {}, content = items, fab = false, dir = 'ltr' }: Setup = {}) => {
  const state = reactive({
    active: (props.modelValue ?? 'inbox') as NavigationRailValue | undefined,
    expanded: !!props.expanded,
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
                ...props,
                modelValue: state.active,
                'onUpdate:modelValue': onActive,
                expanded: state.expanded,
                'onUpdate:expanded': onExpanded,
              },
              {
                default: content,
                ...(fab
                  ? {
                      fab: ({ expanded }: { expanded: boolean }) =>
                        h(Fab, { label: 'Compose', extended: expanded }, () => icon()),
                    }
                  : {}),
              },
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
/** Waits for the element's own motion, as the rail's width, to end. */
const settle = (element: Element) =>
  vi.waitFor(() => expect(element.getAnimations()).toHaveLength(0));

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

  test('centered: the items in the middle of the room under the header', async () => {
    const { rail, action } = await setup({ props: { align: 'center', menu: true } });
    const header = 44 + 56 + 40;
    const height = 3 * 64 + 2 * 4;
    expect(from(rail, action('Inbox')).top).toBe(header + (800 - header - height) / 2);
  });

  test('right to left, on the right, mirrored', async () => {
    const { rail, part } = await setup({ props: { menu: true }, dir: 'rtl' });
    expect(box(rail).right).toBe(document.documentElement.clientWidth);
    expect(box(rail).right - box(part('Inbox', 'indicator')).right).toBe(20);
  });
});

describe('RioNavigationRail, expanded', () => {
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
  const modalOf = (rail: Element) =>
    rail.querySelector<HTMLDialogElement>('.rio-navigation-rail__modal')!;

  test('expanded over the content, above a scrim, while the rail keeps its collapsed room', async () => {
    const { rail, screen } = await setup({ props: { modal: true, menu: true, expanded: true } });
    const modal = modalOf(rail);
    await settle(modal);
    expect(modal.matches(':modal')).toBe(true);
    expect(box(rail).width).toBe(96);
    expect([box(modal).left, box(modal).top, box(modal).width, box(modal).height]).toEqual([
      0,
      0,
      220,
      window.innerHeight,
    ]);
    const style = getComputedStyle(modal);
    expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainer));
    expect(style.borderRadius).toBe('16px');
    expect(modal.contains(screen.getByRole('button', { name: 'Inbox' }).element())).toBe(true);
    await expect.element(screen.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
    // The rest of the page is inert.
    const content = screen.getByRole('button', { name: 'Content' }).element() as HTMLElement;
    content.focus();
    expect(document.activeElement).not.toBe(content);
  });

  test('expanded from the start, the content stays in the modal as it closes', async () => {
    const { rail, part, state } = await setup({
      props: { modal: true, menu: true, expanded: true },
    });
    const modal = modalOf(rail);
    await settle(modal);
    expect(modal.contains(part('Sent', 'icon'))).toBe(true);
    state.expanded = false;
    await nextTick();
    // Until its closing motion ends, not out of the closing modal at once
    expect(modal.contains(part('Sent', 'icon'))).toBe(true);
    await vi.waitFor(() => expect(modal.contains(part('Sent', 'icon'))).toBe(false), {
      timeout: 3000,
    });
  });

  test('the destinations move into the modal as it opens, from their collapsed places in it, and back as it closes', async () => {
    const { rail, part, state } = await setup({ props: { modal: true, menu: true } });
    // Away from the window's edge, where the modal opens, as in a page's layout
    rail.parentElement!.style.padding = '100px 0 0 200px';
    const modal = modalOf(rail);
    const panel = () => rail.querySelector('.rio-navigation-rail__panel')!;
    /** The icon's place in the content's box, wherever that is */
    const where = () => {
      const icon = box(part('Sent', 'icon'));
      const content = box(panel());
      return [icon.left - content.left, icon.top - content.top];
    };
    const collapsed = where();
    const paused = () => {
      for (const animation of document.getAnimations()) animation.pause();
    };
    state.expanded = true;
    await vi.waitFor(() => expect(part('Sent', 'icon').getAnimations()).not.toHaveLength(0));
    paused();
    expect(modal.contains(part('Sent', 'icon'))).toBe(true);
    for (const animation of document.getAnimations()) animation.currentTime = 0;
    // From its collapsed place, in the modal at the window's edge: not from the rail, 200px away
    expect(where()).toEqual(collapsed);
    expect(box(part('Sent', 'icon')).left).toBe(36);
    for (const animation of document.getAnimations()) animation.play();
    await settle(modal);
    await vi.waitFor(() => expect(part('Sent', 'icon').getAnimations()).toHaveLength(0));
    const expanded = where();
    expect(expanded[1]).toBe(44 + 56 + 40 + 56 + 16);
    state.expanded = false;
    await vi.waitFor(() => expect(part('Sent', 'icon').getAnimations()).not.toHaveLength(0));
    paused();
    for (const animation of document.getAnimations()) animation.currentTime = 0;
    expect(where()).toEqual(expanded);
    // The content goes back to the rail once its own motion has ended too.
    for (const animation of document.getAnimations()) animation.play();
    await vi.waitFor(() => expect(modal.contains(part('Sent', 'icon'))).toBe(false), {
      timeout: 3000,
    });
    expect(part('Sent', 'icon').getAnimations()).toHaveLength(0);
  });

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

  test('the content goes back to the rail only once its own motion has ended, when the modal itself doesn’t move', async () => {
    const { rail, part, state } = await setup({ props: { modal: true, menu: true } });
    // As under reduced motion: the modal opens and closes at once, while the labels still fade.
    for (const token of ['fast-spatial', 'default-spatial', 'default-effects']) {
      rail.parentElement!.style.setProperty(`--rio-motion-${token}`, '0ms');
    }
    const modal = modalOf(rail);
    state.expanded = true;
    await vi.waitFor(() => expect(modal.contains(part('Sent', 'icon'))).toBe(true));
    await vi.waitFor(() => expect(modal.getAnimations({ subtree: true })).toHaveLength(0));
    let running: number | undefined;
    const back = new MutationObserver(() => {
      const panel = rail.querySelector(':scope > .rio-navigation-rail__panel');
      if (panel && running === undefined) {
        running = panel
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running').length;
      }
    });
    back.observe(rail, { childList: true });
    state.expanded = false;
    await vi.waitFor(() => expect(running).toBeDefined(), { timeout: 3000 });
    back.disconnect();
    expect(running).toBe(0);
  });

  test('a rail scrolled down moves into the modal from where its content was, not by how far it was scrolled', async () => {
    const many = () =>
      Array.from({ length: 12 }, (_, i) =>
        h(NavigationRailItem, { value: `item-${i}`, label: `Item ${i}` }, () => icon()),
      );
    const { rail, part, state } = await setup({ props: { modal: true }, content: many });
    const panel = () => rail.querySelector<HTMLElement>('.rio-navigation-rail__panel')!;
    panel().scrollTop = 200;
    /** The icon's place in the content, wherever it is scrolled to */
    const where = () => box(part('Item 2', 'icon')).top - box(panel()).top + panel().scrollTop;
    const collapsed = where();
    state.expanded = true;
    await vi.waitFor(() => expect(part('Item 2', 'icon').getAnimations()).not.toHaveLength(0));
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
    expect(panel().scrollTop).toBe(0);
    expect(where()).toBeCloseTo(collapsed, 0);
  });

  test('under a CSS zoom, a rail scrolled down moves into the modal from where its content was', async () => {
    const many = () =>
      Array.from({ length: 12 }, (_, i) =>
        h(NavigationRailItem, { value: `item-${i}`, label: `Item ${i}` }, () => icon()),
      );
    const { rail, part, state } = await setup({ props: { modal: true }, content: many });
    rail.parentElement!.style.zoom = '2';
    const panel = () => rail.querySelector<HTMLElement>('.rio-navigation-rail__panel')!;
    panel().scrollTop = 200;
    /** The icon's place in the content, in the page's px, wherever it is scrolled to */
    const where = () => box(part('Item 2', 'icon')).top - box(panel()).top + panel().scrollTop * 2;
    const collapsed = where();
    state.expanded = true;
    await vi.waitFor(() => expect(part('Item 2', 'icon').getAnimations()).not.toHaveLength(0));
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 0;
    }
    expect(panel().scrollTop).toBe(0);
    expect(where()).toBeCloseTo(collapsed, 0);
  });

  test('Escape collapses it, and the content goes back to the rail, with the focus', async () => {
    const { rail, screen, onExpanded } = await setup({ props: { modal: true, menu: true } });
    await userEvent.click(screen.getByRole('button', { name: 'Navigation menu' }));
    const modal = modalOf(rail);
    await vi.waitFor(() => expect(modal.open).toBe(true));
    await settle(modal);
    await userEvent.keyboard('{Escape}');
    expect(onExpanded).toHaveBeenLastCalledWith(false);
    await vi.waitFor(() =>
      expect(modal.contains(document.querySelector('.rio-navigation-rail__panel'))).toBe(false),
    );
    const menu = screen.getByRole('button', { name: 'Navigation menu' }).element();
    expect(rail.contains(menu)).toBe(true);
    await vi.waitFor(() => expect(document.activeElement).toBe(menu));
  });

  test('a press on a destination chooses it and collapses the rail', async () => {
    const { rail, screen, onActive, onExpanded } = await setup({
      props: { modal: true, expanded: true },
    });
    await settle(modalOf(rail));
    await userEvent.click(screen.getByRole('button', { name: 'Sent' }));
    expect(onActive).toHaveBeenCalledWith('sent');
    expect(onExpanded).toHaveBeenLastCalledWith(false);
  });

  test('a click on the scrim collapses it', async () => {
    const { rail, onExpanded } = await setup({ props: { modal: true, expanded: true } });
    const modal = modalOf(rail);
    await settle(modal);
    await userEvent.click(document.body, { position: { x: 600, y: 300 } });
    expect(onExpanded).toHaveBeenLastCalledWith(false);
  });

  test('a rail that hides slides in from the leading edge', async () => {
    const { rail } = await setup({
      props: { modal: true, hideWhenCollapsed: true, expanded: true },
    });
    const modal = modalOf(rail);
    await settle(modal);
    expect(box(rail).width).toBe(0);
    expect([box(modal).left, box(modal).width]).toEqual([0, 220]);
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
