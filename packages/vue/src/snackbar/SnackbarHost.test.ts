import type { SnackbarResult } from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { cdp, page, server, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import {
  createApp,
  defineComponent,
  h,
  nextTick,
  ref,
  type Component,
  type ComponentPublicInstance,
  type VNode,
} from 'vue';
import Button from '../button/Button.vue';
import Dialog from '../dialog/Dialog.vue';
import Fab from '../fab/Fab.vue';
import Toolbar from '../toolbar/Toolbar.vue';
import { stopClock } from '../test/clock';
import { eventsLeaving } from '../test/events';
import Snackbar from './Snackbar.vue';
import SnackbarHost from './SnackbarHost.vue';
import { useSnackbar, type SnackbarController } from './snackbar';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

/**
 * A host around the app's content, as an app would place it: a button that shows snackbars, and
 * another one elsewhere, then what `around` adds, under a CSS `zoom` if given. `snackbar` is what
 * `useSnackbar()` gives the content.
 */
const setup = async (
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {},
  around: () => VNode[] = () => [],
  zoom?: number,
) => {
  let snackbar!: SnackbarController;
  const Content = defineComponent(() => {
    snackbar = useSnackbar();
    return () => [h('button', { id: 'trigger' }, 'Archive'), h('button', null, 'Elsewhere')];
  });
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { style: { ...theme, padding: '40px', zoom } }, [
          h(SnackbarHost, props, { default: () => [h(Content), ...around()], ...slots }),
        ]),
    ),
  );
  const host = () => document.querySelector<HTMLElement>('.rio-snackbar-host')!;
  const live = () => document.querySelector<HTMLElement>('.rio-snackbar-live')!;
  const isOpen = () => host().matches(':popover-open');
  const button = (name: string) =>
    [...host().querySelectorAll<HTMLElement>('button')].find(
      (each) => each.getAttribute('aria-label') === name || each.textContent?.trim() === name,
    )!;
  const trigger = () => document.querySelector<HTMLElement>('#trigger')!;
  // The pointer starts away from the bottom of the window, where snackbars show.
  await userEvent.hover(trigger());
  return { snackbar, screen, host, live, isOpen, button, trigger };
};

/** Records how each snackbar ended, in order */
const record = () => {
  const results: [string, SnackbarResult][] = [];
  const track = (message: string, result: Promise<SnackbarResult>) =>
    void result.then((each) => results.push([message, each]));
  return { results, track };
};

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
/** Waits for the host's showing motion to end, so it sits where it stays. */
const settled = (host: HTMLElement) =>
  Promise.all(host.getAnimations().map((animation) => animation.finished));
const rect = (element: Element) => element.getBoundingClientRect();
const messageOf = (host: HTMLElement) =>
  host.querySelector('.rio-snackbar__supporting-text')?.textContent?.trim();
/** The message's text itself, without the space around it */
const messageRect = (host: HTMLElement) => {
  const text = document.createRange();
  text.selectNodeContents(host.querySelector('.rio-snackbar__supporting-text')!);
  return text.getBoundingClientRect();
};

describe('RioSnackbarHost', () => {
  test('shows at the bottom of the window, centered, without taking the focus', async () => {
    const { snackbar, host, isOpen, trigger } = await setup();
    trigger().focus();
    expect(isOpen()).toBe(false);
    void snackbar.show({ message: 'Archived' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    expect(messageOf(host())).toBe('Archived');
    expect(document.activeElement).toBe(trigger());
    await settled(host());
    // As wide as its message, 12px above the window's bottom edge, centered
    const box = rect(host());
    const message = messageRect(host());
    // 16px before the message and 16px after it
    expect(message.left - box.left).toBeCloseTo(16, 0);
    expect(box.right - message.right).toBeCloseTo(16, 0);
    expect(box.width).toBeLessThan(200);
    expect(window.innerHeight - box.bottom).toBe(12);
    expect(box.left).toBeCloseTo((document.documentElement.clientWidth - box.width) / 2, 0);
    // A line of text: 48px high
    expect(rect(host().querySelector('.rio-snackbar')!).height).toBe(48);
  });

  test('the message keeps 8px before the action, and none before the close button', async () => {
    const { snackbar, host, isOpen, button } = await setup();
    void snackbar.show({ message: 'Archived', action: 'Undo' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await settled(host());
    expect(rect(button('Undo')).left - messageRect(host()).right).toBeCloseTo(8, 0);
    // The action 8px from the end
    expect(rect(host()).right - rect(button('Undo')).right).toBeCloseTo(8, 0);
    snackbar.dismiss();
    await vi.waitFor(() => expect(isOpen()).toBe(false));

    void snackbar.show({ message: 'Archived', action: 'Undo', dismissible: true });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await settled(host());
    expect(rect(button('Undo')).left - messageRect(host()).right).toBeCloseTo(0, 0);
  });

  test('a longer message widens it, up to 600px, past which it wraps', async () => {
    const { snackbar, host, isOpen } = await setup();
    void snackbar.show({
      message:
        'Your photos from the trip to the coast have been backed up, and the album is ready to share with the family.',
    });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await settled(host());
    const box = rect(host());
    expect(box.width).toBe(600);
    expect(box.left).toBe((document.documentElement.clientWidth - 600) / 2);
    expect(rect(host().querySelector('.rio-snackbar')!).height).toBe(68);
  });

  test('a compact window: the width less 12px each side; two lines are 68px high', async () => {
    await page.viewport(412, 720);
    onTestFinished(() => page.viewport(1280, 720));
    const { snackbar, host, isOpen } = await setup();
    void snackbar.show({
      message: 'The item already has the label “travel.” Add a new label to sort it.',
    });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await settled(host());
    const box = rect(host());
    expect([box.left, document.documentElement.clientWidth - box.right]).toEqual([12, 12]);
    expect(rect(host().querySelector('.rio-snackbar')!).height).toBe(68);
  });

  test('at the start edge, `offset` above the bottom of the window', async () => {
    const { snackbar, host, isOpen } = await setup({ align: 'start', offset: 24 });
    void snackbar.show({ message: 'Archived' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await settled(host());
    const box = rect(host());
    expect(box.left).toBe(12);
    expect(window.innerHeight - box.bottom).toBe(24);
  });

  describe('keeping clear', () => {
    /** The space from the snackbar to the bottom of the window, once it has settled */
    const lifted = async (host: HTMLElement) => {
      await settled(host);
      return window.innerHeight - rect(host).bottom;
    };
    const fixed = (style: Record<string, string>) => ({
      style: { position: 'fixed', ...style },
    });
    const toolbar = () =>
      h(Toolbar, { type: 'docked', ...fixed({ insetInline: '0', bottom: '0' }) }, () =>
        h(Button, null, () => 'Reply'),
      );
    const fab = (bottom: string) =>
      h(Fab, { label: 'Compose', ...fixed({ right: '16px', bottom }) }, () => '+');

    test('sits `offset` above a docked toolbar at the bottom of the window', async () => {
      const { snackbar, host, isOpen } = await setup({}, {}, () => [toolbar()]);
      void snackbar.show({ message: 'Archived' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      // The toolbar is 64px high.
      await vi.waitFor(async () => expect(await lifted(host())).toBe(76));
    });

    test('under a CSS zoom, sits `offset` above the toolbar, in its own px', async () => {
      const { snackbar, host, isOpen } = await setup({}, {}, () => [toolbar()], 2);
      void snackbar.show({ message: 'Archived' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      // The toolbar shows 128px high, and the 12px offset at 24.
      await vi.waitFor(async () => expect(await lifted(host())).toBe(152));
    });

    test('under a CSS zoom, keeps clear of what reaches into an end of its place', async () => {
      const { snackbar, host, isOpen } = await setup(
        { anchor: '.marker' },
        {},
        () => [
          h('div', {
            class: 'marker',
            style: { position: 'fixed', bottom: '0', inlineSize: '20px', blockSize: '30px' },
          }),
        ],
        2,
      );
      void snackbar.show({ message: 'Archived' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      // At the start of the line, away from it
      await vi.waitFor(async () => expect(await lifted(host())).toBe(24));
      // Into the last 30 of the page's px of its width, outside its middle half
      const marker = document.querySelector<HTMLElement>('.marker')!;
      marker.style.left = `${(rect(host()).right - 30) / 2}px`;
      await vi.waitFor(async () => expect(await lifted(host())).toBe(60 + 24));
    });

    test('follows a toolbar hiding on scroll, down to the bottom of the window', async () => {
      const page = h('div', { style: { blockSize: '3000px' } });
      const hiding = () =>
        h(
          Toolbar,
          { type: 'docked', hideOnScroll: true, ...fixed({ insetInline: '0', bottom: '0' }) },
          () => h(Button, null, () => 'Reply'),
        );
      const { snackbar, host, isOpen } = await setup({}, {}, () => [hiding(), page]);
      onTestFinished(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      await vi.waitFor(async () => expect(await lifted(host())).toBe(76));
      window.scrollTo({ top: 400, behavior: 'instant' });
      await vi.waitFor(async () => expect(await lifted(host())).toBe(12));
      window.scrollTo({ top: 300, behavior: 'instant' });
      await vi.waitFor(async () => expect(await lifted(host())).toBe(76), { timeout: 3000 });
    });

    test('follows a floating toolbar with a FAB, which hides with it as one', async () => {
      const page = h('div', { style: { blockSize: '3000px' } });
      const grouped = () =>
        h(
          Toolbar,
          {
            type: 'floating',
            hideOnScroll: true,
            style: {
              position: 'fixed',
              insetInline: '0',
              bottom: '16px',
              inlineSize: 'fit-content',
              marginInline: 'auto',
            },
          },
          {
            default: () => h(Button, null, () => 'Reply'),
            fab: () => h(Fab, { label: 'Compose' }, () => '+'),
          },
        );
      const { snackbar, host, isOpen } = await setup({}, {}, () => [grouped(), page]);
      onTestFinished(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      // The group is 80px high, 16px up; the 64px toolbar in it reaches 88px up.
      await vi.waitFor(async () => expect(await lifted(host())).toBe(100));
      // The group moves, not the toolbar or the FAB in it.
      window.scrollTo({ top: 400, behavior: 'instant' });
      await vi.waitFor(async () => expect(await lifted(host())).toBe(12), { timeout: 3000 });
      window.scrollTo({ top: 300, behavior: 'instant' });
      await vi.waitFor(async () => expect(await lifted(host())).toBe(100), { timeout: 3000 });
    });

    test('and above a FAB above it, which reaches into its place in a compact window', async () => {
      await page.viewport(412, 720);
      onTestFinished(() => page.viewport(1280, 720));
      const { snackbar, host, isOpen } = await setup({ offset: 8 }, {}, () => [
        toolbar(),
        fab('80px'),
      ]);
      void snackbar.show({ message: 'Archived' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      // The 56px FAB's top is 136px up; the snackbar sits 8px above it.
      await vi.waitFor(async () => expect(await lifted(host())).toBe(144));
    });

    test('a FAB beside its place, in a wider window, leaves it where it is', async () => {
      const { snackbar, host, isOpen } = await setup({}, {}, () => [fab('16px')]);
      void snackbar.show({ message: 'Archived' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      expect(await lifted(host())).toBe(12);
    });

    /** A footer at the bottom of the window as the page loads, but scrolling with it until fixed */
    const footer =
      (position = ref('absolute')) =>
      () => [
        h(
          'footer',
          { class: 'footer', style: { position: position.value, insetInline: '0', bottom: '0' } },
          [h(Toolbar, { type: 'docked' }, () => h(Button, null, () => 'Reply'))],
        ),
      ];

    test('only what stays put on the screen: not a footer that scrolls with the page', async () => {
      const position = ref('absolute');
      const { snackbar, host, isOpen } = await setup({}, {}, () => [
        // A page longer than the window, which scrolls
        h('div', { style: { blockSize: '2000px' } }),
        ...footer(position)(),
      ]);
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      expect(await lifted(host())).toBe(12);
      position.value = 'fixed';
      await vi.waitFor(async () => expect(await lifted(host())).toBe(76));
    });

    /**
     * An app shell: a column as high as the window, its content scrolling, a navigation bar its
     * last row, and a rail beside the content, as Rio's navigation components lay out
     */
    const shell = async (
      props: Record<string, unknown>,
      parts: { bar?: boolean; rail?: boolean },
      zoom?: number,
    ) => {
      let snackbar!: SnackbarController;
      const Content = defineComponent(() => {
        snackbar = useSnackbar();
        return () =>
          // As high as the window, which a zoom would make twice as high
          h(
            'div',
            {
              style: {
                display: 'flex',
                flexDirection: 'column',
                blockSize: `${100 / (zoom ?? 1)}vh`,
              },
            },
            [
              h('div', { style: { display: 'flex', flex: 'auto', minBlockSize: '0' } }, [
                parts.rail
                  ? h('nav', {
                      class: 'rio-navigation-rail',
                      style: { flex: 'none', inlineSize: '96px' },
                    })
                  : null,
                h('main', { style: { flex: 'auto', overflow: 'auto' } }, [
                  h('div', { style: { blockSize: '3000px' } }),
                ]),
              ]),
              parts.bar
                ? h('nav', {
                    class: 'rio-navigation-bar',
                    style: { flex: 'none', blockSize: '80px' },
                  })
                : null,
            ],
          );
      });
      document.body.style.margin = '0';
      onTestFinished(() => {
        document.body.style.margin = '';
      });
      await render(
        defineComponent(
          () => () =>
            h('div', { style: { ...theme, zoom } }, [h(SnackbarHost, props, () => h(Content))]),
        ),
      );
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      const host = document.querySelector<HTMLElement>('.rio-snackbar-host')!;
      await vi.waitFor(() => expect(host.matches(':popover-open')).toBe(true));
      await vi.waitFor(async () => {
        await settled(host);
        expect(host.getAnimations()).toHaveLength(0);
      });
      return host;
    };

    test('in an app shell, the navigation bar in its last row: nothing around it scrolls', async () => {
      const host = await shell({}, { bar: true });
      await vi.waitFor(async () => expect(await lifted(host)).toBe(80 + 12));
    });

    test('beside a navigation rail: in the width it leaves, centered or at its start', async () => {
      const width = document.documentElement.clientWidth;
      const centered = await shell({}, { rail: true });
      // The width follows the message: rounding in the layout can leave it a fraction of a pixel
      // off.
      await vi.waitFor(() =>
        expect(rect(centered).left).toBeCloseTo(96 + (width - 96 - rect(centered).width) / 2, 1),
      );
      document.body.replaceChildren();
      const start = await shell({ align: 'start' }, { rail: true });
      await vi.waitFor(() => expect(rect(start).left).toBe(96 + 12));
    });

    test('under a CSS zoom, beside a navigation rail, from its start', async () => {
      const host = await shell({ align: 'start' }, { rail: true }, 2);
      // The rail and the 12px space show at twice their size.
      await vi.waitFor(() => expect(rect(host).left).toBe(2 * (96 + 12)));
    });

    test('right to left, beside a rail on the right, from its start', async () => {
      document.documentElement.dir = 'rtl';
      onTestFinished(() => {
        document.documentElement.dir = '';
      });
      const width = document.documentElement.clientWidth;
      const host = await shell({ align: 'start' }, { rail: true });
      await vi.waitFor(() => expect(rect(host).right).toBe(width - 96 - 12));
    });

    test('`anchor` names one wherever it is', async () => {
      const { snackbar, host, isOpen } = await setup({ anchor: '.footer' }, {}, footer());
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      await vi.waitFor(async () => expect(await lifted(host())).toBe(76));
    });

    test('`anchor`: an element, a selector, or a component’s template ref', async () => {
      const Player = defineComponent(() => () => h('div', { class: 'player' }));
      const player = ref<ComponentPublicInstance | null>(null);
      const anchor = ref<Element | ComponentPublicInstance | string | null>(null);
      const height = ref(50);
      let snackbar!: SnackbarController;
      const Content = defineComponent(() => {
        snackbar = useSnackbar();
        return () =>
          h(Player, {
            ref: player,
            style: {
              position: 'fixed',
              insetInline: '0',
              bottom: '0',
              height: `${height.value}px`,
            },
          });
      });
      await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h(SnackbarHost, { anchor: anchor.value }, () => h(Content)),
            ]),
        ),
      );
      void snackbar.show({ message: 'Playing next', action: 'Undo' });
      const host = document.querySelector<HTMLElement>('.rio-snackbar-host')!;
      await vi.waitFor(() => expect(host.matches(':popover-open')).toBe(true));
      // Not one of Rio's: without `anchor`, the snackbar covers it.
      expect(await lifted(host)).toBe(12);
      anchor.value = '.player';
      await vi.waitFor(async () => expect(await lifted(host)).toBe(62));
      anchor.value = null;
      await vi.waitFor(async () => expect(await lifted(host)).toBe(12));
      anchor.value = player.value;
      await vi.waitFor(async () => expect(await lifted(host)).toBe(62));
      anchor.value = player.value!.$el as Element;
      await vi.waitFor(async () => expect(await lifted(host)).toBe(62));
      // It moves as what it keeps clear of changes size.
      height.value = 100;
      await vi.waitFor(async () => expect(await lifted(host)).toBe(112));
    });
  });

  test('announces each message through its status region, a moment after it shows', async () => {
    const { snackbar, live, isOpen } = await setup();
    expect(live().getAttribute('role')).toBe('status');
    expect(live().textContent).toBe('');
    void snackbar.show({ message: 'Archived', duration: 300 });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    expect(live().textContent).toBe('');
    await vi.waitFor(() => expect(live().textContent).toBe('Archived'));
    // Gone with the snackbar, so the same message again is news again
    await vi.waitFor(() => expect(isOpen()).toBe(false));
    expect(live().textContent).toBe('');
  });

  test('one at a time, in the order asked, each leaving after its duration', async () => {
    const { snackbar, host, isOpen } = await setup();
    const { results, track } = record();
    const shownAt: Record<string, number> = {};
    track('A', snackbar.show({ message: 'A', duration: 300 }));
    track('B', snackbar.show({ message: 'B', duration: 300 }));
    const start = performance.now();
    await vi.waitFor(() => expect(messageOf(host())).toBe('A'));
    shownAt.A = performance.now() - start;
    await vi.waitFor(() => expect(results).toEqual([['A', 'dismissed']]));
    // A's closing motion comes first: B shows once it has ended.
    expect(messageOf(host())).toBe('A');
    await vi.waitFor(() => expect([messageOf(host()), isOpen()]).toEqual(['B', true]));
    await vi.waitFor(() => expect(isOpen()).toBe(false), { timeout: 2000 });
    expect(results).toEqual([
      ['A', 'dismissed'],
      ['B', 'dismissed'],
    ]);
    // Nothing left: the host holds no snackbar.
    await vi.waitFor(() => expect(host().querySelector('.rio-snackbar')).toBeNull());
  });

  test('with an action, it stays until the action is pressed', async () => {
    const { snackbar, isOpen, button } = await setup();
    const result = snackbar.show({ message: 'Archived', action: 'Undo' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    await pause(4500);
    expect(isOpen()).toBe(true);
    await userEvent.click(button('Undo'));
    expect(await result).toBe('action');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
  }, 10_000);

  test('the close button and `dismiss()` end it, dismissed', async () => {
    const { snackbar, isOpen, button } = await setup();
    const closed = snackbar.show({ message: 'Archived', action: 'Undo', dismissible: true });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    expect(button('Dismiss').closest('.rio-snackbar__actions')).not.toBeNull();
    await userEvent.click(button('Dismiss'));
    expect(await closed).toBe('dismissed');
    await vi.waitFor(() => expect(isOpen()).toBe(false));

    const dismissed = snackbar.show({ message: 'Archived', action: 'Undo' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    snackbar.dismiss();
    expect(await dismissed).toBe('dismissed');
    await vi.waitFor(() => expect(isOpen()).toBe(false));
  });

  test('an aborted signal takes it off the screen, and the next one shows', async () => {
    const { snackbar, host } = await setup();
    const outdated = new AbortController();
    const result = snackbar.show({ message: 'Uploading…', signal: outdated.signal });
    await vi.waitFor(() => expect(messageOf(host())).toBe('Uploading…'));
    void snackbar.show({ message: 'Uploaded' });
    outdated.abort();
    expect(await result).toBe('dismissed');
    await vi.waitFor(() => expect(messageOf(host())).toBe('Uploaded'));
  });

  describe('the time', () => {
    test('stops while the pointer is over it, and runs on from there', async () => {
      const { snackbar, host, isOpen } = await setup();
      const pass = stopClock();
      void snackbar.show({ message: 'Archived', duration: 600 });
      await nextTick();
      expect(isOpen()).toBe(true);
      await pass(200);
      host().dispatchEvent(new PointerEvent('pointerenter'));
      await pass(900);
      expect(isOpen()).toBe(true);
      host().dispatchEvent(new PointerEvent('pointerleave'));
      // What was left of the 600ms, not all of it again
      await pass(399);
      expect(isOpen()).toBe(true);
      await pass(1);
      expect(isOpen()).toBe(false);
    });

    test('stops while the page is hidden', async () => {
      const { snackbar, isOpen } = await setup();
      void snackbar.show({ message: 'Archived', duration: 300 });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'hidden',
      });
      onTestFinished(() => {
        Reflect.deleteProperty(document, 'visibilityState');
      });
      document.dispatchEvent(new Event('visibilitychange'));
      await pause(600);
      expect(isOpen()).toBe(true);
      Reflect.deleteProperty(document, 'visibilityState');
      document.dispatchEvent(new Event('visibilitychange'));
      await vi.waitFor(() => expect(isOpen()).toBe(false));
    });

    test('stops while the focus is in it', async () => {
      const { snackbar, isOpen, button, trigger } = await setup();
      void snackbar.show({ message: 'Archived', dismissible: true, duration: 400 });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      button('Dismiss').focus();
      await pause(700);
      expect(isOpen()).toBe(true);
      trigger().focus();
      await vi.waitFor(() => expect(isOpen()).toBe(false));
    });
  });

  describe('keys', () => {
    test('Escape dismisses it with the focus in it, and only then', async () => {
      const { snackbar, isOpen, button, trigger } = await setup();
      const result = snackbar.show({ message: 'Archived', action: 'Undo' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      trigger().focus();
      await userEvent.keyboard('{Escape}');
      await pause(50);
      expect(isOpen()).toBe(true);
      button('Undo').focus();
      await userEvent.keyboard('{Escape}');
      expect(await result).toBe('dismissed');
      await vi.waitFor(() => expect(isOpen()).toBe(false));
      // The focus goes back to where it came from.
      expect(document.activeElement).toBe(trigger());
    });

    test('Escape while composing text, or handled already, is left alone', async () => {
      const { snackbar, isOpen, button } = await setup();
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      const undo = button('Undo');
      undo.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }),
      );
      undo.addEventListener('keydown', (event) => event.preventDefault(), { once: true });
      undo.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      );
      await pause(100);
      expect(isOpen()).toBe(true);
    });

    test('under a modal dialog, the shortcut leaves the key to the page', async () => {
      const { snackbar, isOpen, trigger } = await setup({ shortcut: 'Alt+G' });
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      const dialog = document.body.appendChild(document.createElement('dialog'));
      dialog.append(document.createElement('button'));
      onTestFinished(() => dialog.remove());
      dialog.showModal();
      const focused = document.activeElement;
      const event = new KeyboardEvent('keydown', {
        key: 'g',
        code: 'KeyG',
        altKey: true,
        bubbles: true,
        cancelable: true,
      });
      (focused ?? trigger()).dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(focused);
    });

    test('the shortcut moves the focus to its first button; leaving gives it back', async () => {
      const { snackbar, isOpen, button, trigger } = await setup({ shortcut: 'Alt+G' });
      trigger().focus();
      // Without a snackbar, the key goes on.
      const seen: boolean[] = [];
      const listen = (event: KeyboardEvent) => seen.push(event.defaultPrevented);
      window.addEventListener('keydown', listen);
      onTestFinished(() => window.removeEventListener('keydown', listen));
      await userEvent.keyboard('{Alt>}g{/Alt}');
      expect(seen.at(-1)).toBe(false);

      const result = snackbar.show({ message: 'Archived', action: 'Undo', dismissible: true });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      await userEvent.keyboard('{Alt>}g{/Alt}');
      expect(document.activeElement).toBe(button('Undo'));
      await userEvent.keyboard('{Enter}');
      expect(await result).toBe('action');
      await vi.waitFor(() => expect(document.activeElement).toBe(trigger()));
    });

    test('the shortcut as written: its modifiers exactly, and a letter by its place', async () => {
      const shortcut = ref('alt + g');
      let snackbar!: SnackbarController;
      const Content = defineComponent(() => {
        snackbar = useSnackbar();
        return () => h('button', { id: 'start' }, 'Start');
      });
      await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h(SnackbarHost, { shortcut: shortcut.value }, () => h(Content)),
            ]),
        ),
      );
      void snackbar.show({ message: 'Archived', action: 'Undo' });
      const host = document.querySelector<HTMLElement>('.rio-snackbar-host')!;
      await vi.waitFor(() => expect(host.matches(':popover-open')).toBe(true));
      const start = document.querySelector<HTMLElement>('#start')!;
      /** Presses a key with the focus on Start: whether the focus went to the snackbar */
      const reaches = async (text: string, init: KeyboardEventInit) => {
        shortcut.value = text;
        await nextTick();
        start.focus();
        start.dispatchEvent(
          new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
        );
        return host.contains(document.activeElement);
      };
      // Any case, spaces around the names
      expect(await reaches('alt + g', { key: 'g', code: 'KeyG', altKey: true })).toBe(true);
      // The modifiers named, and no others
      expect(await reaches('Alt+G', { key: 'g', code: 'KeyG' })).toBe(false);
      expect(await reaches('Alt+G', { key: 'G', code: 'KeyG', altKey: true, shiftKey: true })).toBe(
        false,
      );
      expect(
        await reaches('Ctrl+Shift+F6', { key: 'F6', code: 'F6', ctrlKey: true, shiftKey: true }),
      ).toBe(true);
      expect(await reaches('Cmd+K', { key: 'k', code: 'KeyK', metaKey: true })).toBe(true);
      // Option+G on macOS, G with a Korean input method, Option+1
      expect(await reaches('Alt+G', { key: '©', code: 'KeyG', altKey: true })).toBe(true);
      expect(await reaches('Alt+G', { key: 'ㅎ', code: 'KeyG', altKey: true })).toBe(true);
      expect(await reaches('Alt+1', { key: '¡', code: 'Digit1', altKey: true })).toBe(true);
      // AZERTY types A where a US keyboard has Q: the letter typed is the key.
      expect(await reaches('Alt+Q', { key: 'a', code: 'KeyQ', altKey: true })).toBe(false);
      expect(await reaches('Alt+A', { key: 'a', code: 'KeyQ', altKey: true })).toBe(true);
      // A character typed with Shift names it.
      expect(await reaches('?', { key: '?', code: 'Slash', shiftKey: true })).toBe(false);
      expect(await reaches('Shift+?', { key: '?', code: 'Slash', shiftKey: true })).toBe(true);
      // The plus key; an unknown modifier and no key name nothing.
      expect(await reaches('Ctrl + +', { key: '+', code: 'Equal', ctrlKey: true })).toBe(true);
      expect(await reaches('Hyper+G', { key: 'g', code: 'KeyG', altKey: true })).toBe(false);
      expect(await reaches('Alt+', { key: 'g', code: 'KeyG', altKey: true })).toBe(false);
    });

    test('without a shortcut, or without buttons, the key does nothing', async () => {
      const { snackbar, isOpen, trigger } = await setup({ shortcut: 'Alt+G' });
      void snackbar.show({ message: 'Archived' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      trigger().focus();
      await userEvent.keyboard('{Alt>}g{/Alt}');
      expect(document.activeElement).toBe(trigger());
    });
  });

  test('leaving with the focus, its old place gone, leaves it to the page', async () => {
    const shown = ref(true);
    let snackbar!: SnackbarController;
    const Content = defineComponent(() => {
      snackbar = useSnackbar();
      return () => (shown.value ? h('button', { id: 'gone' }, 'Delete') : null);
    });
    await render(
      defineComponent(
        () => () => h('div', { style: theme }, [h(SnackbarHost, null, () => h(Content))]),
      ),
    );
    const host = document.querySelector<HTMLElement>('.rio-snackbar-host')!;
    document.querySelector<HTMLElement>('#gone')!.focus();
    const result = snackbar.show({ message: 'Deleted', action: 'Undo' });
    await vi.waitFor(() => expect(host.matches(':popover-open')).toBe(true));
    host.querySelector<HTMLElement>('button')!.focus();
    shown.value = false;
    await nextTick();
    snackbar.dismiss();
    expect(await result).toBe('dismissed');
    expect(document.activeElement).toBe(document.body);
    await vi.waitFor(() => expect(host.matches(':popover-open')).toBe(false));
  });

  describe('a modal dialog', () => {
    const withDialog = async (inside: boolean) => {
      const open = ref(false);
      let outer!: SnackbarController;
      let inner!: SnackbarController;
      const Outer = defineComponent(() => {
        outer = useSnackbar();
        return () => h('button', { id: 'trigger' }, 'Open');
      });
      const Inner = defineComponent(() => {
        inner = useSnackbar();
        return () => h('button', null, 'Save');
      });
      await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h(SnackbarHost, null, () => [
                h(Outer),
                h(
                  Dialog,
                  {
                    open: open.value,
                    'onUpdate:open': (next: boolean) => (open.value = next),
                    headline: 'Edit',
                  },
                  () => (inside ? h(SnackbarHost, null, () => h(Inner)) : h(Inner)),
                ),
              ]),
            ]),
        ),
      );
      // The dialog comes before the outer host's snackbar, in the host's content.
      const outerHost = () =>
        document.querySelector<HTMLElement>(':not(dialog) > .rio-snackbar-host')!;
      const innerHost = () => document.querySelector<HTMLElement>('dialog .rio-snackbar-host');
      return { open, outer: () => outer, inner: () => inner, outerHost, innerHost };
    };

    test('the next snackbar waits for it to close', async () => {
      const { open, outer, outerHost } = await withDialog(false);
      open.value = true;
      await vi.waitFor(() => expect(document.querySelector('dialog')!.open).toBe(true));
      void outer().show({ message: 'Saved' });
      await pause(300);
      expect(outerHost().matches(':popover-open')).toBe(false);
      open.value = false;
      await vi.waitFor(() => expect(outerHost().matches(':popover-open')).toBe(true));
    });

    test('one taken out of the page while open lets the next snackbar show', async () => {
      const { snackbar, isOpen } = await setup();
      // As a framework unmounts a dialog that is open: it leaves the document with `open` on.
      const dialog = document.body.appendChild(document.createElement('dialog'));
      onTestFinished(() => dialog.remove());
      dialog.showModal();
      void snackbar.show({ message: 'Saved' });
      await pause(300);
      expect(isOpen()).toBe(false);
      dialog.remove();
      await vi.waitFor(() => expect(isOpen()).toBe(true));
    });

    test('a host inside it shows above it, and takes presses', async () => {
      const { open, inner, innerHost } = await withDialog(true);
      open.value = true;
      await vi.waitFor(() => expect(innerHost()).not.toBeNull());
      const result = inner().show({ message: 'Saved', action: 'Undo' });
      const host = innerHost()!;
      await vi.waitFor(() => expect(host.matches(':popover-open')).toBe(true));
      await userEvent.click(host.querySelector('button')!);
      expect(await result).toBe('action');
      expect(document.querySelector('dialog')!.open).toBe(true);
    });
  });

  test('a snackbar of the app’s own, in the `snackbar` slot', async () => {
    const { snackbar, host, isOpen, button } = await setup(
      {},
      {
        snackbar: ({
          snackbar: entry,
          action,
        }: {
          snackbar: { message: string; action?: string };
          action: () => void;
        }) =>
          h(Snackbar, { action: entry.action, onAction: action }, () => [
            h('strong', null, entry.message),
          ]),
      },
    );
    const result = snackbar.show({ message: 'Archived', action: 'Undo' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    expect(host().querySelector('strong')?.textContent).toBe('Archived');
    await userEvent.click(button('Undo'));
    expect(await result).toBe('action');
  });

  test('the app’s class goes to the element that holds the snackbar', async () => {
    const { host } = await setup({ class: 'above-fab', style: { marginInlineStart: '96px' } });
    expect(host().classList.contains('above-fab')).toBe(true);
    expect(host().classList.contains('rio-snackbar-host')).toBe(true);
    expect(host().style.marginInlineStart).toBe('96px');
  });

  test('presses stay in the snackbar; keys go on', async () => {
    const { snackbar, host, isOpen, button } = await setup();
    void snackbar.show({ message: 'Archived', action: 'Undo' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    const seen = eventsLeaving(host);
    button('Undo').focus();
    await userEvent.keyboard('{Shift}');
    await userEvent.click(button('Undo'));
    expect(seen).toEqual(['keydown']);
  });

  test.skipIf(server.browser !== 'chromium')(
    'under reduced motion it fades in and out without growing',
    async () => {
      await cdp().send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
      });
      onTestFinished(async () => {
        await cdp().send('Emulation.setEmulatedMedia', { features: [] });
      });
      const { snackbar, host, isOpen } = await setup();
      void snackbar.show({ message: 'Archived' });
      await vi.waitFor(() => expect(isOpen()).toBe(true));
      const durations = getComputedStyle(host())
        .transitionDuration.split(',')
        .map((d) => d.trim());
      // opacity, scale
      expect(durations[0]).not.toBe('0s');
      expect(durations[1]).toBe('0s');
    },
  );

  test('unmounting in the closing motion settles it, and nothing is left behind', async () => {
    const { snackbar, screen, isOpen } = await setup();
    const result = snackbar.show({ message: 'Archived', action: 'Undo' });
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    snackbar.dismiss();
    await nextTick();
    screen.unmount();
    expect(await result).toBe('dismissed');
    expect(document.querySelector('.rio-snackbar-host')).toBeNull();
  });

  test('unmounting dismisses every snackbar, shown or waiting', async () => {
    const { snackbar, screen, isOpen } = await setup();
    const results = [
      snackbar.show({ message: 'A', action: 'Undo' }),
      snackbar.show({ message: 'B' }),
    ];
    await vi.waitFor(() => expect(isOpen()).toBe(true));
    screen.unmount();
    expect(await Promise.all(results)).toEqual(['dismissed', 'dismissed']);
  });

  test('a template ref reaches it from the component that renders it', async () => {
    const host = ref<SnackbarController>();
    await render(
      defineComponent(() => () => h('div', { style: theme }, [h(SnackbarHost, { ref: host })])),
    );
    const result = host.value!.show({ message: 'Archived', action: 'Undo' });
    const root = document.querySelector<HTMLElement>('.rio-snackbar-host')!;
    await vi.waitFor(() => expect(root.matches(':popover-open')).toBe(true));
    host.value!.dismiss();
    expect(await result).toBe('dismissed');
  });

  test('useSnackbar() outside a host says so', () => {
    const errors: unknown[] = [];
    const app = createApp(
      defineComponent(() => {
        try {
          useSnackbar();
        } catch (error) {
          errors.push(error);
        }
        return () => null;
      }) as Component,
    );
    app.mount(document.createElement('div'));
    app.unmount();
    expect(String(errors[0])).toContain('RioSnackbarHost');
  });
});
