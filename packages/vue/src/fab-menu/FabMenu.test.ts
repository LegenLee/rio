import {
  mdiClose,
  mdiEmailOutline,
  mdiLinkVariant,
  mdiMessageOutline,
  mdiShareVariant,
} from '@mdi/js';
import type { FabMenuProps } from '@rio-m3e/core';
import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, ref, type VNode } from 'vue';
import RioIcon from '../icon/Icon.vue';
import { createRio } from '../rio/rio';
import FabMenu from './FabMenu.vue';
import FabMenuItem from './FabMenuItem.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

const svg = (path: string) => () => h(RioIcon, { icon: { type: 'svg', path } });
const ITEMS = [
  ['Email', mdiEmailOutline],
  ['Message', mdiMessageOutline],
  ['Copy link', mdiLinkVariant],
] as const;

/** No motion, unless a test asks for it */
const INSTANT = {
  '--rio-motion-fast-spatial': '0ms',
  '--rio-motion-fast-spatial-duration': '0ms',
  '--rio-motion-fast-effects': '0ms',
  '--rio-motion-fast-effects-duration': '0ms',
};

interface Setup {
  dir?: string;
  /** Styles of the box around, as the motion's */
  style?: Record<string, string>;
  /** Where the menu goes, in the box */
  place?: Record<string, string>;
  items?: () => VNode[];
}

const setup = async (props: Partial<FabMenuProps> = {}, options: Setup = {}) => {
  const open = ref(props.open ?? false);
  const chosen: string[] = [];
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            dir: options.dir ?? 'ltr',
            style: {
              position: 'relative',
              height: '480px',
              ...theme,
              ...INSTANT,
              ...options.style,
            },
          },
          [
            h('button', null, 'Before'),
            h(
              FabMenu,
              {
                label: 'Share',
                ...props,
                open: open.value,
                'onUpdate:open': (next: boolean) => (open.value = next),
                style: {
                  position: 'absolute',
                  insetInlineEnd: '16px',
                  bottom: '16px',
                  ...options.place,
                },
              },
              {
                icon: svg(mdiShareVariant),
                default:
                  options.items ??
                  (() =>
                    ITEMS.map(([label, path]) =>
                      h(
                        FabMenuItem,
                        { label, onClick: () => chosen.push(label) },
                        { icon: svg(path) },
                      ),
                    )),
              },
            ),
            h('button', null, 'After'),
          ],
        ),
    ),
    {
      global: {
        plugins: [createRio({ icons: { aliases: { close: { type: 'svg', path: mdiClose } } } })],
      },
    },
  );
  const fab = screen.getByRole('button', { name: 'Share' }).element() as HTMLElement;
  const root = fab.parentElement!;
  const list = document.getElementById(fab.getAttribute('aria-controls')!)!;
  const items = () => [...list.children] as HTMLElement[];
  const named = (name: string) =>
    screen.getByRole('button', { name, exact: true }).element() as HTMLElement;
  const rect = (element: Element) => element.getBoundingClientRect();
  return { screen, open, chosen, fab, root, list, items, named, rect };
};

const focusedName = () =>
  document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent;

describe('RioFabMenu', () => {
  test('the FAB shows and hides the items, a group it names and controls', async () => {
    const { fab, list, open, screen } = await setup();
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(list.getAttribute('role')).toBe('group');
    expect(list.getAttribute('aria-label')).toBe('Share');
    // Closed, the items are out of reach and out of sight.
    expect(list.inert).toBe(true);
    await vi.waitFor(() => expect(getComputedStyle(list).visibility).toBe('hidden'));

    await userEvent.click(fab);
    expect(open.value).toBe(true);
    await vi.waitFor(() => expect(fab.getAttribute('aria-expanded')).toBe('true'));
    expect(list.inert).toBe(false);
    expect(getComputedStyle(list).visibility).toBe('visible');
    await expect.element(screen.getByRole('group', { name: 'Share' })).toBeVisible();
    // The focus stays on the button, the close button now.
    expect(document.activeElement).toBe(fab);

    await userEvent.click(fab);
    expect(open.value).toBe(false);
    await vi.waitFor(() => expect(list.inert).toBe(true));
    expect(document.activeElement).toBe(fab);
  });

  test('Tab goes from the close button to the top item, and down', async () => {
    const { fab, named, open } = await setup();
    // Closed, Tab passes the items by.
    fab.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(named('After'));

    open.value = true;
    await nextTick();
    fab.focus();
    for (const [label] of ITEMS) {
      await userEvent.tab();
      expect(focusedName()).toBe(label);
    }
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(fab);
  });

  test('choosing an item tells the app and closes the menu, the focus back on the button', async () => {
    const { fab, named, open, chosen, list } = await setup({ open: true });
    fab.focus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(chosen).toEqual(['Message']);
    expect(open.value).toBe(false);
    expect(document.activeElement).toBe(fab);
    await vi.waitFor(() => expect(list.inert).toBe(true));

    open.value = true;
    await nextTick();
    await userEvent.click(named('Copy link'));
    expect(chosen).toEqual(['Message', 'Copy link']);
    expect(open.value).toBe(false);
    expect(document.activeElement).toBe(fab);
  });

  test.each(['a press', 'the keyboard'])(
    'an item another takes the place of as it is chosen, with %s: the focus goes back to the button',
    async (by) => {
      const pinned = ref(false);
      const item = () => {
        const label = pinned.value ? 'Unpin' : 'Pin';
        return h(FabMenuItem, { key: label, label, onClick: () => (pinned.value = !pinned.value) });
      };
      const { fab, named, open } = await setup({ open: true }, { items: () => [item()] });
      const pin = named('Pin');
      if (by === 'a press') {
        await userEvent.click(pin);
      } else {
        pin.focus();
        await userEvent.keyboard('{Enter}');
      }
      expect(open.value).toBe(false);
      expect(pin.isConnected).toBe(false);
      expect(document.activeElement).toBe(fab);
    },
  );

  test('Escape closes it from an item or the button, and goes no further', async () => {
    const { fab, open } = await setup({ open: true });
    const seen: boolean[] = [];
    const listen = (event: KeyboardEvent) => seen.push(event.defaultPrevented);
    document.addEventListener('keydown', listen);
    try {
      fab.focus();
      await userEvent.tab();
      await userEvent.keyboard('{Escape}');
      expect(open.value).toBe(false);
      expect(document.activeElement).toBe(fab);
      // A dialog around it would stay open.
      expect(seen).toEqual([false, true]);

      open.value = true;
      await nextTick();
      await userEvent.keyboard('{Escape}');
      expect(open.value).toBe(false);
      expect(document.activeElement).toBe(fab);
      // Closed, Escape is the page's.
      seen.length = 0;
      await userEvent.keyboard('{Escape}');
      expect(seen).toEqual([false]);
    } finally {
      document.removeEventListener('keydown', listen);
    }
  });

  test('a press outside closes it, and the focus goes where the press took it', async () => {
    const { named, open } = await setup({ open: true });
    await userEvent.click(named('Before'));
    expect(open.value).toBe(false);
    expect(document.activeElement).toBe(named('Before'));
  });

  test('the focus leaving closes it', async () => {
    const { fab, named, open } = await setup({ open: true });
    fab.focus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(open.value).toBe(true);
    await userEvent.tab();
    expect(document.activeElement).toBe(named('After'));
    expect(open.value).toBe(false);
  });

  test('the FAB turns into a 56px round close button at its top end, on the accent', async () => {
    const { fab, root, open, rect } = await setup({ size: 'medium' });
    const style = getComputedStyle(fab);
    expect([rect(root).width, rect(root).height]).toEqual([80, 80]);
    expect([rect(fab).width, rect(fab).height]).toEqual([80, 80]);
    expect(style.borderRadius).toBe('20px');
    expect([style.backgroundColor, style.color]).toEqual([
      rgb(scheme.primaryContainer),
      rgb(scheme.onPrimaryContainer),
    ]);

    open.value = true;
    await nextTick();
    expect([rect(fab).width, rect(fab).height]).toEqual([56, 56]);
    expect(style.borderRadius).toBe('28px');
    expect([rect(fab).top, rect(fab).right]).toEqual([rect(root).top, rect(root).right]);
    expect([style.backgroundColor, style.color]).toEqual([
      rgb(scheme.primary),
      rgb(scheme.onPrimary),
    ]);
    // The close icon in place of the FAB's
    const [icon, close] = [...fab.children] as HTMLElement[];
    expect(getComputedStyle(icon!).opacity).toBe('0');
    expect(getComputedStyle(close!).opacity).toBe('1');
    expect(rect(close!).width).toBe(20);
    expect(close!.querySelector('path')?.getAttribute('d')).toBe(mdiClose);
    // The place stays the FAB's.
    expect([rect(root).width, rect(root).height]).toEqual([80, 80]);
  });

  test('the items stack 8px above the close button, 4px apart, at its end', async () => {
    const { fab, items, rect } = await setup({ open: true });
    const pills = items().map(rect);
    for (const pill of pills) {
      expect(pill.height).toBe(56);
      expect(pill.right).toBe(rect(fab).right);
    }
    expect(pills[1]!.top - pills[0]!.bottom).toBe(4);
    expect(pills[2]!.top - pills[1]!.bottom).toBe(4);
    expect(rect(fab).top - pills[2]!.bottom).toBe(8);
    // Each hugs its icon and label, 24px from its edges.
    const [first] = items();
    const icon = first!.querySelector('.rio-fab-menu__item-icon')!;
    const label = first!.querySelector('.rio-fab-menu__label')!;
    expect(rect(icon).left - rect(first!).left).toBe(24);
    expect(rect(label).left - rect(icon).right).toBe(8);
    expect(rect(first!).right - rect(label).right).toBe(24);
    const style = getComputedStyle(first!);
    expect([style.backgroundColor, style.color]).toEqual([
      rgb(scheme.primaryContainer),
      rgb(scheme.onPrimaryContainer),
    ]);
    expect([style.fontSize, style.fontWeight]).toEqual(['16px', '500']);
  });

  test('a color set: the close button on the color, the items on its container', async () => {
    const { fab, items } = await setup({ open: true, color: 'tertiary', variant: 'filled' });
    expect(getComputedStyle(fab).backgroundColor).toBe(rgb(scheme.tertiary));
    expect(getComputedStyle(items()[0]!).backgroundColor).toBe(rgb(scheme.tertiaryContainer));
  });

  test('right to left, the items line up at the left, the icons on their right', async () => {
    const { fab, items, rect } = await setup({ open: true }, { dir: 'rtl' });
    for (const item of items()) {
      expect(rect(item).left).toBe(rect(fab).left);
      const icon = item.querySelector('.rio-fab-menu__item-icon')!;
      expect(rect(item).right - rect(icon).right).toBe(24);
    }
  });

  test('opening, each item grows from its end as it fades in, the closest first', async () => {
    const slow = {
      '--rio-motion-fast-spatial': '1000ms linear',
      '--rio-motion-fast-spatial-duration': '1000ms',
      '--rio-motion-fast-effects': '1000ms linear',
      '--rio-motion-fast-effects-duration': '1000ms',
    };
    const { items, open, rect } = await setup({}, { style: slow });
    const full = items().map((item) => rect(item.firstElementChild!).width);
    open.value = true;
    await nextTick();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    // 400ms in, whatever the machine's pace
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 400;
    }
    const [top, , bottom] = items();
    const widths = [top!, bottom!].map((item) => rect(item).width);
    const opacities = [top!, bottom!].map((item) => Number(getComputedStyle(item).opacity));
    // Part way, the bottom item ahead of the top one
    expect(widths[1]).toBeLessThan(full[2]! - 10);
    expect(widths[0]).toBeGreaterThan(10);
    expect(widths[1]! / full[2]! - widths[0]! / full[0]!).toBeGreaterThan(0.03);
    expect(opacities[1]).toBeGreaterThan(opacities[0]!);
    // Its content at its end, cut off at its start
    const content = bottom!.firstElementChild!;
    expect(rect(content).right).toBeCloseTo(rect(bottom!).right - 1, 0);
    expect(rect(content).left).toBeLessThan(rect(bottom!).left);
  });

  test('closing without spatial motion, as reduced motion has it, the items still fade out', async () => {
    const fading = {
      '--rio-motion-fast-spatial': '0ms',
      '--rio-motion-fast-spatial-duration': '0ms',
      '--rio-motion-fast-effects': '1000ms linear',
      '--rio-motion-fast-effects-duration': '1000ms',
    };
    const { list, items, open } = await setup({ open: true }, { style: fading });
    await vi.waitFor(() => expect(getComputedStyle(items()[0]!).opacity).toBe('1'), {
      timeout: 3000,
    });
    open.value = false;
    await nextTick();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 400;
    }
    expect(getComputedStyle(list).visibility).toBe('visible');
    const opacity = Number(getComputedStyle(items()[0]!).opacity);
    expect(opacity).toBeGreaterThan(0.1);
    expect(opacity).toBeLessThan(0.9);
  });

  test('with less room than the items need, they scroll behind the close button', async () => {
    const { fab, list, items, rect } = await setup(
      { open: true },
      { place: { position: 'fixed', top: '100px', bottom: 'auto' } },
    );
    await vi.waitFor(() =>
      expect(list.style.getPropertyValue('--rio-fab-menu-room')).toBe('156px'),
    );
    expect(rect(list).bottom).toBe(rect(fab).bottom);
    expect(rect(list).top).toBeGreaterThanOrEqual(0);
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    // At the end, the last item sits above the button; before it, behind it.
    list.scrollTop = list.scrollHeight;
    await vi.waitFor(() => expect(rect(fab).top - rect(items()[2]!).bottom).toBe(8));
    list.scrollTop = 0;
    await vi.waitFor(() => expect(rect(items()[2]!).bottom).toBeGreaterThan(rect(fab).top));
  });

  test('under a CSS zoom, the room is in the menu’s px', async () => {
    const { fab, list, rect } = await setup(
      { open: true },
      { place: { position: 'fixed', top: '100px', bottom: 'auto' }, style: { zoom: '2' } },
    );
    await vi.waitFor(() =>
      expect(list.style.getPropertyValue('--rio-fab-menu-room')).toBe('156px'),
    );
    expect(rect(list).bottom).toBe(rect(fab).bottom);
    expect(rect(list).top).toBeGreaterThanOrEqual(0);
  });
});
