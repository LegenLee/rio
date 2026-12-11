import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, reactive } from 'vue';
import BottomSheet from './BottomSheet.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

/** No motion: the sheet is where it goes at once. */
const INSTANT = {
  '--rio-motion-default-spatial': '0ms',
  '--rio-motion-fast-spatial': '0ms',
  '--rio-motion-default-spatial-duration': '0ms',
  '--rio-motion-fast-spatial-duration': '0ms',
  '--rio-motion-default-effects': '0ms',
  '--rio-motion-fast-effects': '0ms',
  '--rio-motion-fast-effects-duration': '0ms',
};

interface Setup {
  /** The content's height, in px */
  content?: number;
  props?: Record<string, unknown>;
  /** In place of no motion */
  motion?: Record<string, string>;
  /** Turns down the sheet's own asks to close, as an app might */
  keepOpen?: boolean;
  /** A CSS zoom around the sheet */
  zoom?: number;
}

/** A button that opens a modal sheet, as an app would write it */
const setup = async ({
  content = 200,
  props = {},
  motion = INSTANT,
  keepOpen = false,
  zoom,
}: Setup = {}) => {
  const state = reactive({ open: false });
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { style: { ...theme, ...motion, zoom } }, [
          h('button', { onClick: () => (state.open = true) }, 'Share'),
          h(
            BottomSheet,
            {
              label: 'Share to',
              modal: true,
              ...props,
              open: state.open,
              'onUpdate:open': (next: boolean) => {
                if (!keepOpen || next) state.open = next;
              },
            },
            () =>
              h('div', { class: 'body', style: { blockSize: `${content}px` } }, [
                h('button', null, 'Email'),
              ]),
          ),
        ]),
    ),
  );
  const sheet = document.querySelector<HTMLDialogElement>('.rio-bottom-sheet')!;
  const part = (name: string) => sheet.querySelector<HTMLElement>(`.rio-bottom-sheet__${name}`)!;
  const opened = async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    await vi.waitFor(() => expect(sheet.open).toBe(true));
    await settled();
  };
  const settled = () =>
    vi.waitFor(() => expect(sheet.getAnimations({ subtree: true })).toHaveLength(0), {
      timeout: 3000,
    });
  return { screen, state, sheet, part, opened, settled };
};

const rect = (element: Element) => element.getBoundingClientRect();

/** The errors the window reports from now on, as a ResizeObserver's loop */
const windowErrors = () => {
  const errors: string[] = [];
  const onError = (event: ErrorEvent) => errors.push(event.message);
  window.addEventListener('error', onError);
  onTestFinished(() => window.removeEventListener('error', onError));
  return errors;
};
const height = () => window.innerHeight;
const width = () => document.documentElement.clientWidth;

/** Drags `element` from its middle by `dy`, a pointer of `type`, flung or slowly, or canceled. */
const drag = async (
  element: HTMLElement,
  dy: number,
  { fling = false, type = 'mouse', cancel = false } = {},
) => {
  const box = rect(element);
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const send = (kind: string, at: number) =>
    element.dispatchEvent(
      new PointerEvent(kind, {
        bubbles: true,
        isPrimary: true,
        pointerId: 3,
        pointerType: type,
        // Held, as a browser reports a press, until its up
        buttons: kind === 'pointerup' || kind === 'pointercancel' ? 0 : 1,
        clientX: x,
        clientY: at,
      }),
    );
  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  send('pointerdown', y);
  for (let step = 1; step <= 4; step++) {
    send('pointermove', y + (dy * step) / 4);
    await pause(fling ? 16 : 30);
  }
  // A slow drag stops before it lets go.
  if (!fling) await pause(150);
  send(cancel ? 'pointercancel' : 'pointerup', y + dy);
};

describe('RioBottomSheet, modal', () => {
  test('a modal dialog at the bottom, named by its label, the drag handle focused', async () => {
    const { sheet, part, opened } = await setup();
    await opened();
    expect(sheet.matches(':modal')).toBe(true);
    expect(sheet.getAttribute('aria-label')).toBe('Share to');
    // As high as its content and the 48px row of the handle, at the bottom
    expect(rect(sheet).height).toBe(248);
    expect(rect(sheet).bottom).toBe(height());
    expect(document.activeElement).toBe(part('handle'));
    expect(part('handle').getAttribute('aria-label')).toBe('Dismiss bottom sheet');
  });

  test('the spec’s measurements: up to 640px wide, centered, the handle 32 by 4px', async () => {
    const { sheet, part, opened } = await setup();
    await opened();
    expect(rect(sheet).width).toBe(640);
    expect(rect(sheet).left).toBe((width() - 640) / 2);
    const style = getComputedStyle(sheet);
    expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainerLow));
    expect([style.borderTopLeftRadius, style.borderBottomLeftRadius]).toEqual(['28px', '0px']);
    const handle = rect(part('handle'));
    expect([handle.width, handle.height]).toEqual([32, 4]);
    expect(handle.top - rect(sheet).top).toBe(22);
    expect(getComputedStyle(part('handle')).backgroundColor).toBe(rgb(scheme.onSurfaceVariant));
  });

  test('taller than half the window: half of it shows; the handle expands it, then closes it', async () => {
    const { state, sheet, part, opened, settled } = await setup({ content: 1000 });
    await opened();
    // 56px of the window left above it, wider than 640px
    expect(rect(sheet).height).toBe(height() - 56);
    expect(sheet.dataset.detent).toBe('partial');
    expect(rect(sheet).top).toBe(height() / 2);
    expect(part('handle').getAttribute('aria-label')).toBe('Expand bottom sheet');
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    expect(rect(sheet).top).toBe(56);
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('the keyboard presses the handle too', async () => {
    const { sheet, opened } = await setup({ content: 1000 });
    await opened();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
  });

  test('Escape and a click on the scrim close it, and the content goes once it has', async () => {
    const { state, sheet, part, opened } = await setup();
    await opened();
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(sheet.open).toBe(false));
    await vi.waitFor(() => expect(sheet.children).toHaveLength(0));
    await opened();
    expect(part('content')).not.toBeNull();
    await userEvent.click(document.body, { position: { x: 5, y: 5 } });
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('dragging the top: up to expand, down past 56px to go down a height, flung down to close', async () => {
    const { state, sheet, part, opened, settled } = await setup({ content: 1000 });
    await opened();
    // Less than 56px, it goes back.
    await drag(part('header'), -40);
    await settled();
    expect(sheet.dataset.detent).toBe('partial');
    await drag(part('header'), -200);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    expect(rect(sheet).top).toBe(56);
    expect(sheet.style.getPropertyValue('--rio-bottom-sheet-drag')).toBe('');
    await drag(part('header'), 150);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('partial'));
    await settled();
    await drag(part('header'), 120, { fling: true });
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('under a CSS zoom, it shows at half the window, and follows the pointer', async () => {
    const { sheet, part, opened, settled } = await setup({ content: 1000, zoom: 2 });
    await opened();
    expect(rect(sheet).top).toBeCloseTo(height() / 2, 0);
    const header = part('header');
    const x = rect(header).left + 10;
    const y = rect(header).top + 10;
    const send = (kind: string, at: number) =>
      header.dispatchEvent(
        new PointerEvent(kind, {
          bubbles: true,
          isPrimary: true,
          pointerId: 3,
          pointerType: 'mouse',
          buttons: kind === 'pointerup' ? 0 : 1,
          clientX: x,
          clientY: at,
        }),
      );
    send('pointerdown', y);
    send('pointermove', y - 20);
    send('pointermove', y - 60);
    expect(rect(sheet).top).toBeCloseTo(height() / 2 - 60, 0);
    // 60 of the page's px are 30 of the sheet's, short of its 56: it goes back.
    await new Promise((resolve) => setTimeout(resolve, 150));
    send('pointerup', y - 60);
    await settled();
    expect(sheet.dataset.detent).toBe('partial');
    expect(rect(sheet).top).toBeCloseTo(height() / 2, 0);
  });

  test('under a CSS zoom, dragged down by its height from expanded, it closes', async () => {
    const { state, sheet, part, opened, settled } = await setup({ content: 1000, zoom: 2 });
    await opened();
    await drag(part('header'), -400);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    // Nearer closed than its partial height
    await drag(part('header'), rect(sheet).height);
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('a press on the handle without moving is a press, not a drag', async () => {
    const { sheet, part, opened } = await setup({ content: 1000 });
    await opened();
    await drag(part('header'), 0);
    expect(sheet.dataset.detent).toBe('partial');
  });

  test('the content leaves the touch that moves the sheet to it', async () => {
    const { part, opened, sheet, settled } = await setup({ content: 1000 });
    await opened();
    const content = part('content');
    // Partly expanded, any way up or down
    expect(getComputedStyle(content).touchAction).toBe('pan-x');
    await drag(content, -200, { type: 'touch' });
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    // Expanded, down from its top; scrolled, none of it
    expect(getComputedStyle(content).touchAction).toBe('pan-x pan-down');
    content.scrollTop = 100;
    await vi.waitFor(() => expect(getComputedStyle(content).touchAction).toBe('auto'));
    // A mouse on the content selects, rather than drags.
    content.scrollTop = 0;
    await nextTick();
    await drag(content, 200);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('expanded');
  });

  test('it rises from below the window, and let go part way, moves on from where it is', async () => {
    const slow = {
      ...INSTANT,
      '--rio-motion-default-spatial': '1000ms linear',
      '--rio-motion-default-spatial-duration': '1000ms',
    };
    const { screen, sheet, part, settled } = await setup({ content: 1000, motion: slow });
    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    await vi.waitFor(() => expect(sheet.open).toBe(true));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const top = rect(sheet).top;
    expect(top).toBeGreaterThan(height() / 2 + 10);
    expect(top).toBeLessThan(height());
    await settled();
    expect(rect(sheet).top).toBe(height() / 2);
    // Dragged up 120px and let go slowly: past 56px, so on to expanded, from where it was let go
    await drag(part('header'), -120);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const after = rect(sheet).top;
    expect(after).toBeLessThanOrEqual(height() / 2 - 120 + 1);
    expect(after).toBeGreaterThan(56);
    await settled();
    expect(rect(sheet).top).toBe(56);
  });

  test('caught on its way up, it is dragged from where it shows', async () => {
    const slow = {
      ...INSTANT,
      '--rio-motion-default-spatial': '1000ms linear',
      '--rio-motion-default-spatial-duration': '1000ms',
    };
    const { screen, sheet, part } = await setup({ motion: slow });
    await userEvent.click(screen.getByRole('button', { name: 'Share' }));
    await new Promise((resolve) => setTimeout(resolve, 300));
    const top = rect(sheet).top;
    expect(top).toBeGreaterThan(height() - 248 + 20);
    expect(top).toBeLessThan(height() - 20);
    const pointer = press(part('header'));
    pointer.move(-20);
    expect(Math.abs(rect(sheet).top - (top - 20))).toBeLessThan(1.5);
    pointer.up(-20);
  });

  test('in a window up to 640px wide, as wide as it, and 72px of it left above', async () => {
    await page.viewport(412, 720);
    onTestFinished(() => page.viewport(1280, 720));
    const { sheet, opened } = await setup({ content: 1000, props: { dragHandle: false } });
    await opened();
    expect(rect(sheet).width).toBe(412);
    expect(rect(sheet).top).toBe(72);
  });

  test('dragged slowly well down, it closes; a drag the browser takes back goes back', async () => {
    const { state, sheet, part, opened, settled } = await setup();
    await opened();
    const top = rect(sheet).top;
    await drag(part('header'), 60, { cancel: true });
    await settled();
    expect(rect(sheet).top).toBe(top);
    expect(sheet.style.getPropertyValue('--rio-bottom-sheet-drag')).toBe('');
    // 248px high, dragged 200px down: nearer closed than expanded
    await drag(part('header'), 200);
    await vi.waitFor(() => expect(state.open).toBe(false));
  });

  test('a closing the app turns down takes it back to its height', async () => {
    const { state, sheet, part, opened, settled } = await setup({ keepOpen: true });
    await opened();
    const top = rect(sheet).top;
    await drag(part('header'), 150, { fling: true });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await settled();
    expect(state.open).toBe(true);
    expect(sheet.style.getPropertyValue('--rio-bottom-sheet-drag')).toBe('');
    expect(rect(sheet).top).toBe(top);
  });

  test('opened again after its content scrolled, a touch from the top drags it down again', async () => {
    const { state, sheet, part, opened } = await setup({
      content: 1000,
      props: { dragHandle: false },
    });
    await opened();
    part('content').scrollTop = 300;
    await vi.waitFor(() => expect(part('content').hasAttribute('data-scrolled')).toBe(true));
    state.open = false;
    await vi.waitFor(() => expect(sheet.children).toHaveLength(0));
    await opened();
    expect(part('content').scrollTop).toBe(0);
    expect(part('content').hasAttribute('data-scrolled')).toBe(false);
    expect(getComputedStyle(part('content')).touchAction).toBe('pan-x pan-down');
  });

  test('expanded, its content scrolled from its top, a touch on the content doesn’t drag it', async () => {
    const { state, sheet, part, opened, settled } = await setup({
      content: 1000,
      props: { dragHandle: false },
    });
    await opened();
    part('content').scrollTop = 300;
    await vi.waitFor(() => expect(part('content').hasAttribute('data-scrolled')).toBe(true));
    const top = rect(sheet).top;
    await drag(part('content'), 200, { type: 'touch' });
    await settled();
    expect(state.open).toBe(true);
    expect(rect(sheet).top).toBe(top);
  });

  test('measures again as the window changes size', async () => {
    const { sheet, opened, settled } = await setup({ content: 1000 });
    await opened();
    expect(rect(sheet).top).toBe(height() / 2);
    await page.viewport(1280, 900);
    onTestFinished(() => page.viewport(1280, 720));
    await vi.waitFor(() => expect(rect(sheet).top).toBe(450), { timeout: 3000 });
    await settled();
  });

  test('its content grown past half the window, it has a partial height to go down to', async () => {
    const { state, sheet, part, opened, settled } = await setup();
    await opened();
    expect(sheet.dataset.detent).toBe('expanded');
    // Grown as an image that loads would, with no render
    const more = document.createElement('div');
    more.style.blockSize = '1000px';
    part('content').append(more);
    await vi.waitFor(() =>
      expect(sheet.style.getPropertyValue('--rio-bottom-sheet-offset')).not.toBe(''),
    );
    // Dragged slowly well down, it goes down to that height, where it would have closed.
    await drag(part('header'), 100);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('partial'));
    await settled();
    expect(state.open).toBe(true);
    expect(rect(sheet).top).toBe(height() / 2);
  });

  test('partly expanded, a wheel down raises it in place of scrolling; expanded, it scrolls to the end', async () => {
    const { sheet, part, opened, settled } = await setup({ content: 1000 });
    await opened();
    expect(sheet.dataset.detent).toBe('partial');
    // Up, it stays.
    await userEvent.wheel(part('content'), { delta: { y: -100 } });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('partial');
    await userEvent.wheel(part('content'), { delta: { y: 100 } });
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    expect(part('content').scrollTop).toBe(0);
    await userEvent.wheel(part('content'), { delta: { y: 2000 } });
    const end = sheet.querySelector('.body')!;
    await vi.waitFor(() => expect(rect(end).bottom).toBeLessThanOrEqual(height()));
  });

  test('partly expanded, a wheel an element took, or with a modifier key, leaves it', async () => {
    const { sheet, part, opened } = await setup({ content: 1000 });
    await opened();
    const body = sheet.querySelector('.body')!;
    const take = (event: Event) => event.preventDefault();
    body.addEventListener('wheel', take);
    await userEvent.wheel(part('content'), { delta: { y: 100 } });
    body.removeEventListener('wheel', take);
    for (const key of ['ctrlKey', 'shiftKey', 'altKey', 'metaKey']) {
      const wheel = new WheelEvent('wheel', {
        deltaY: 100,
        [key]: true,
        bubbles: true,
        cancelable: true,
      });
      body.dispatchEvent(wheel);
      expect(wheel.defaultPrevented).toBe(false);
    }
    // Mostly sideways
    body.dispatchEvent(
      new WheelEvent('wheel', { deltaX: 100, deltaY: 50, bubbles: true, cancelable: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('partial');
  });

  test('partly expanded, a scroll of the content down from a script raises it', async () => {
    const { sheet, part, opened } = await setup({ content: 1000 });
    await opened();
    part('content').scrollTop = 100;
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
  });

  test('partly expanded, the focus from the keyboard below the window’s edge raises it', async () => {
    const { sheet, part, opened, settled } = await setup({ content: 320 });
    await opened();
    const below = document.createElement('button');
    below.textContent = 'Copy link';
    part('content').append(below);
    await vi.waitFor(() => expect(rect(below).bottom).toBeGreaterThan(height()));
    await settled();
    expect(sheet.dataset.detent).toBe('partial');
    // The content's first button shows.
    await userEvent.tab();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('partial');
    await userEvent.tab();
    expect(document.activeElement).toBe(below);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    // Its content had nothing to scroll.
    expect(part('content').scrollTop).toBe(0);
  });

  test('opened from the keyboard, the drag handle focused as it rises doesn’t raise it', async () => {
    const slow = {
      ...INSTANT,
      '--rio-motion-default-spatial': '300ms linear',
      '--rio-motion-default-spatial-duration': '300ms',
    };
    const { screen, sheet, part, settled } = await setup({ content: 1000, motion: slow });
    screen.getByRole('button', { name: 'Share' }).element().focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(sheet.open).toBe(true));
    expect(document.activeElement).toBe(part('handle'));
    await settled();
    expect(sheet.dataset.detent).toBe('partial');
  });

  test('56px of the window left above it only past 640px', async () => {
    onTestFinished(() => page.viewport(1280, 720));
    for (const [width, gap] of [
      [640, 72],
      [641, 56],
    ] as const) {
      await page.viewport(width, 720);
      const { screen, sheet, opened } = await setup({
        content: 1000,
        props: { dragHandle: false },
      });
      await opened();
      expect(rect(sheet).top).toBe(gap);
      screen.unmount();
    }
  });

  test('without the drag handle, it opens expanded however tall it is', async () => {
    const { sheet, opened } = await setup({ content: 1000, props: { dragHandle: false } });
    await opened();
    expect(sheet.querySelector('.rio-bottom-sheet__header')).toBeNull();
    expect(sheet.dataset.detent).toBe('expanded');
    expect(rect(sheet).top).toBe(56);
  });
});

interface StandardSetup {
  /** The content's height, in px */
  content?: number;
  props?: Record<string, unknown>;
  /** The app's style on the sheet, which places it */
  place?: Record<string, string>;
  /** The app's own row, in the `bar` slot */
  bar?: boolean;
  /** The column's own style, over its 600px */
  column?: Record<string, string>;
  /** A 40px footer after the sheet, in the column */
  footer?: boolean;
  /** In place of no motion */
  motion?: Record<string, string>;
}

/**
 * A column 600px high, as an app might lay it out: its app bar, its main area, which scrolls, and
 * the sheet as a row at the bottom, opened by a button in the main area. `state.props` change
 * the sheet's props as it shows, and `state.content` its content's height.
 */
const setupStandard = async ({
  content = 200,
  props = {},
  place,
  bar = false,
  column: columnStyle,
  footer = false,
  motion = INSTANT,
}: StandardSetup = {}) => {
  const state = reactive({ open: false, props: { ...props }, content });
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            class: 'column',
            style: {
              ...theme,
              ...motion,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              blockSize: '600px',
              ...columnStyle,
            },
          },
          [
            h('header', { style: { flex: 'none', blockSize: '64px' } }, 'App bar'),
            h('main', { style: { flex: '1', minBlockSize: '0', overflowY: 'auto' } }, [
              h('button', { onClick: () => (state.open = true) }, 'Share'),
            ]),
            h(
              BottomSheet,
              {
                label: 'Share to',
                ...state.props,
                style: place,
                open: state.open,
                'onUpdate:open': (next: boolean) => (state.open = next),
              },
              {
                default: () =>
                  h('div', { class: 'body', style: { blockSize: `${state.content}px` } }, [
                    h('button', null, 'Email'),
                  ]),
                ...(bar
                  ? {
                      bar: (row: {
                        fullHeight: boolean;
                        collapsible: boolean;
                        collapse: () => void;
                      }) =>
                        h(
                          'button',
                          { onClick: row.collapse },
                          ['Done', row.fullHeight && 'full', row.collapsible && 'collapsible']
                            .filter(Boolean)
                            .join(', '),
                        ),
                    }
                  : {}),
              },
            ),
            footer ? h('footer', { style: { flex: 'none', blockSize: '40px' } }, 'Footer') : null,
          ],
        ),
    ),
  );
  const column = document.querySelector<HTMLElement>('.column')!;
  const main = column.querySelector('main')!;
  const sheet = column.querySelector<HTMLElement>('.rio-bottom-sheet')!;
  const part = (name: string) => sheet.querySelector<HTMLElement>(`.rio-bottom-sheet__${name}`)!;
  const settled = () =>
    vi.waitFor(() => expect(sheet.getAnimations({ subtree: true })).toHaveLength(0), {
      timeout: 3000,
    });
  const share = () => screen.getByRole('button', { name: 'Share' }).element();
  const opened = async () => {
    await userEvent.click(share());
    await vi.waitFor(() => expect(sheet.hasAttribute('data-open')).toBe(true));
    await settled();
  };
  return { screen, state, column, main, sheet, part, share, opened, settled };
};

/** Presses `element` 10px into it, to move and let go of by hand */
const press = (element: HTMLElement) => {
  const x = rect(element).left + 10;
  const y = rect(element).top + 10;
  const send = (kind: string, dy: number) =>
    element.dispatchEvent(
      new PointerEvent(kind, {
        bubbles: true,
        isPrimary: true,
        pointerId: 3,
        pointerType: 'mouse',
        buttons: kind === 'pointerup' ? 0 : 1,
        clientX: x,
        clientY: y + dy,
      }),
    );
  send('pointerdown', 0);
  return {
    move: (dy: number) => send('pointermove', dy),
    up: (dy: number) => send('pointerup', dy),
  };
};

describe('RioBottomSheet, standard', () => {
  test('a row at the bottom of the column, its preview showing, the focus left where it was', async () => {
    const { column, main, sheet, part, share, opened } = await setupStandard();
    // Closed, of no height, and out of reach
    expect(rect(sheet).height).toBe(0);
    expect(sheet.inert).toBe(true);
    expect(rect(main).height).toBe(536);
    await opened();
    expect(sheet.getAttribute('role')).toBe('complementary');
    expect(sheet.getAttribute('aria-label')).toBe('Share to');
    expect(sheet.inert).toBe(false);
    // The main area makes room for its 56px.
    expect(rect(sheet).height).toBe(56);
    expect(rect(sheet).bottom).toBe(rect(column).bottom);
    expect(rect(main).height).toBe(480);
    // The top of the sheet shows, the rest below the column.
    expect(sheet.dataset.detent).toBe('preview');
    expect(rect(part('surface')).top).toBe(rect(sheet).top);
    expect(part('handle').getAttribute('aria-label')).toBe('Expand bottom sheet');
    expect(document.activeElement).toBe(share());
  });

  test('the spec’s measurements: up to 640px wide, centered, its top corners 28px', async () => {
    const { column, part, opened } = await setupStandard();
    await opened();
    const surface = rect(part('surface'));
    expect(surface.width).toBe(640);
    expect(surface.left - rect(column).left).toBe((rect(column).width - 640) / 2);
    const style = getComputedStyle(part('surface'));
    expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainerLow));
    expect([style.borderTopLeftRadius, style.borderBottomLeftRadius]).toEqual(['28px', '0px']);
    const handle = rect(part('handle'));
    expect([handle.width, handle.height]).toEqual([32, 4]);
    expect(handle.top - surface.top).toBe(22);
  });

  test('the drag handle raises it over the main area, which keeps its size, and lowers it', async () => {
    const { column, main, sheet, part, opened, settled } = await setupStandard();
    await opened();
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    // As high as its content and the 48px row of the handle
    expect(rect(part('surface')).height).toBe(248);
    expect(rect(part('surface')).bottom).toBe(rect(column).bottom);
    expect(rect(main).height).toBe(480);
    expect(sheet.hasAttribute('data-full')).toBe(false);
    expect(part('handle').getAttribute('aria-label')).toBe('Collapse bottom sheet');
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    await settled();
    expect(rect(part('surface')).top).toBe(rect(sheet).top);
  });

  test('taller than its room, it rises to the top of the column, where a collapse button takes over', async () => {
    const { column, sheet, part, opened, settled } = await setupStandard({
      content: 1000,
      props: { headline: 'Share' },
    });
    await opened();
    // The headline names it, at its preview too.
    expect(sheet.getAttribute('aria-labelledby')).toBe(part('headline').id);
    expect(sheet.hasAttribute('aria-label')).toBe(false);
    // What of it is below the column gives nothing more to scroll.
    column.style.overflowY = 'auto';
    expect(column.scrollHeight).toBe(column.clientHeight);
    column.style.overflowY = '';
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    expect(rect(part('surface')).top).toBe(rect(column).top);
    expect(rect(part('surface')).height).toBe(600);
    expect(getComputedStyle(part('surface')).borderTopLeftRadius).toBe('0px');
    // The drag handle fades out of reach; the collapse button goes before the headline.
    expect(getComputedStyle(part('handle')).opacity).toBe('0');
    expect(part('handle').inert).toBe(true);
    const collapse = part('collapse').querySelector('button')!;
    expect(collapse.getAttribute('aria-label')).toBe('Collapse bottom sheet');
    expect(rect(collapse).right).toBeLessThanOrEqual(rect(part('headline')).left);
    expect(rect(collapse).left - rect(part('surface')).left).toBe(8);
    await userEvent.click(collapse);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    expect(sheet.hasAttribute('data-full')).toBe(false);
    expect(part('collapse')).toBeNull();
  });

  test('the focus on the drag handle goes to the collapse button at the full height, and back', async () => {
    const { sheet, part, opened } = await setupStandard({
      content: 1000,
      props: { headline: 'Share' },
    });
    await opened();
    await userEvent.tab();
    expect(document.activeElement).toBe(part('handle'));
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(part('collapse').querySelector('button')),
    );
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    await vi.waitFor(() => expect(document.activeElement).toBe(part('handle')));
  });

  test('the focus outside stays there as the sheet comes to its full height', async () => {
    const { state, sheet, part, share, opened } = await setupStandard();
    await opened();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    share().focus();
    state.content = 1000;
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.activeElement).toBe(share());
    expect(part('collapse')).not.toBeNull();
  });

  test('a drag follows the pointer between its two heights, no further, and never closes it', async () => {
    const { state, sheet, part, opened, settled } = await setupStandard({ content: 400 });
    await opened();
    const top = rect(sheet).top;
    const pointer = press(part('header'));
    pointer.move(40);
    expect(rect(part('surface')).top).toBe(top);
    pointer.move(-100);
    expect(rect(part('surface')).top).toBe(top - 100);
    pointer.move(-1000);
    expect(rect(part('surface')).top).toBe(rect(sheet).bottom - 448);
    // Let go slowly 100px up: past 56px, on to expanded
    pointer.move(-100);
    await new Promise((resolve) => setTimeout(resolve, 150));
    pointer.up(-100);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    expect(part('surface').style.getPropertyValue('--rio-bottom-sheet-drag')).toBe('');
    await drag(part('header'), 150);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    await settled();
    // Flung down from its preview, it stays.
    await drag(part('header'), 100, { fling: true });
    await settled();
    expect(state.open).toBe(true);
    expect(sheet.dataset.detent).toBe('preview');
    expect(rect(part('surface')).top).toBe(top);
  });

  test('caught on its way up, it is dragged from where it shows', async () => {
    const slow = {
      ...INSTANT,
      '--rio-motion-default-spatial': '1000ms linear',
      '--rio-motion-default-spatial-duration': '1000ms',
    };
    const { sheet, part, opened } = await setupStandard({ content: 400, motion: slow });
    await opened();
    await userEvent.click(part('handle'));
    await new Promise((resolve) => setTimeout(resolve, 300));
    const top = rect(part('surface')).top;
    expect(top).toBeLessThan(rect(sheet).top - 20);
    expect(top).toBeGreaterThan(rect(sheet).bottom - 448 + 20);
    const pointer = press(part('header'));
    pointer.move(-20);
    expect(Math.abs(rect(part('surface')).top - (top - 20))).toBeLessThan(1.5);
    pointer.up(-20);
  });

  test('by touch, the content drags it at its preview, and expanded, down from its top', async () => {
    const { sheet, part, opened, settled } = await setupStandard({ content: 1000 });
    await opened();
    expect(getComputedStyle(part('content')).touchAction).toBe('pan-x');
    await drag(part('content'), -200, { type: 'touch' });
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    expect(getComputedStyle(part('content')).touchAction).toBe('pan-x pan-down');
  });

  test('expanded, its content scrolled from its top, a touch on the content doesn’t drag it', async () => {
    const { sheet, part, opened, settled } = await setupStandard({ content: 1000 });
    await opened();
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    part('content').scrollTop = 300;
    await vi.waitFor(() => expect(part('content').hasAttribute('data-scrolled')).toBe(true));
    await drag(part('content'), 200, { type: 'touch' });
    await settled();
    expect(sheet.dataset.detent).toBe('expanded');
  });

  test('at its preview, a wheel down raises it in place of scrolling', async () => {
    const { sheet, opened } = await setupStandard({ content: 1000 });
    await opened();
    const wheel = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
    sheet.querySelector('.body')!.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
  });

  test('at its preview, a scroll of the content down from a script raises it', async () => {
    const { sheet, part, opened } = await setupStandard({ content: 1000 });
    await opened();
    part('content').scrollTop = 100;
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
  });

  test('the focus from the keyboard on what the preview hides raises it, and leaving lowers it', async () => {
    const { sheet, part, opened, settled } = await setupStandard();
    await opened();
    // The drag handle shows at the preview.
    await userEvent.tab();
    expect(document.activeElement).toBe(part('handle'));
    expect(sheet.dataset.detent).toBe('preview');
    // The content's button doesn't.
    await userEvent.tab();
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    // Still in the sheet
    await userEvent.tab({ shift: true });
    expect(sheet.dataset.detent).toBe('expanded');
    await userEvent.tab({ shift: true });
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    await settled();
    // Raised again, and dragged since: it stays as the focus leaves.
    await userEvent.tab();
    await userEvent.tab();
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    await drag(part('header'), -10);
    await settled();
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('expanded');
  });

  test('raised by the focus, and moved by the drag handle since, it stays as the focus leaves', async () => {
    const { sheet, part, share, opened, settled } = await setupStandard();
    await opened();
    await userEvent.tab();
    await userEvent.tab();
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    await settled();
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(share());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('expanded');
  });

  test('raised by the focus, it lowers as the focus comes back from nowhere to an element outside', async () => {
    const { sheet, share, opened, settled } = await setupStandard();
    await opened();
    await userEvent.tab();
    await userEvent.tab();
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    // Gone nowhere, as to the browser's own UI, and back into the sheet: it stays.
    const email = sheet.querySelector<HTMLElement>('.body button')!;
    email.blur();
    email.focus();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('expanded');
    // Nowhere again, then outside
    email.blur();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('expanded');
    share().focus();
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
  });

  test('the focus from a click, or from a script after one, doesn’t raise it', async () => {
    const { sheet, opened } = await setupStandard();
    // The Share button's click
    await opened();
    sheet.querySelector<HTMLElement>('.body button')!.focus();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(sheet.dataset.detent).toBe('preview');
  });

  test('closed by the app, it goes to no height, out of reach, and gives the focus back', async () => {
    const { state, main, sheet, share, opened, settled } = await setupStandard();
    await opened();
    await userEvent.tab();
    await userEvent.tab();
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    state.open = false;
    await vi.waitFor(() => expect(sheet.hasAttribute('data-open')).toBe(false));
    await settled();
    expect(rect(sheet).height).toBe(0);
    expect(rect(main).height).toBe(536);
    expect(sheet.inert).toBe(true);
    expect(getComputedStyle(sheet).visibility).toBe('hidden');
    expect(document.activeElement).toBe(share());
    // Opened again, at its preview
    await opened();
    expect(sheet.dataset.detent).toBe('preview');
  });

  test('opened again after its content scrolled, the content starts at its top', async () => {
    const { state, sheet, part, opened, settled } = await setupStandard({ content: 1000 });
    await opened();
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    part('content').scrollTop = 300;
    await vi.waitFor(() => expect(part('content').hasAttribute('data-scrolled')).toBe(true));
    state.open = false;
    await vi.waitFor(() => expect(sheet.hasAttribute('data-open')).toBe(false));
    await settled();
    await opened();
    expect(part('content').scrollTop).toBe(0);
    expect(part('content').hasAttribute('data-scrolled')).toBe(false);
    expect(sheet.dataset.detent).toBe('preview');
  });

  test('turned modal as it closes, it is a closed dialog with nothing in it', async () => {
    const slow = {
      ...INSTANT,
      '--rio-motion-default-spatial': '1000ms linear',
      '--rio-motion-default-spatial-duration': '1000ms',
    };
    const { state, column, opened } = await setupStandard({ motion: slow });
    await opened();
    state.open = false;
    await nextTick();
    state.props.modal = true;
    await vi.waitFor(() => expect(column.querySelector('dialog.rio-bottom-sheet')).not.toBeNull());
    const dialog = column.querySelector<HTMLDialogElement>('dialog.rio-bottom-sheet')!;
    // Long before the standard sheet's closing would have ended
    await vi.waitFor(() => expect(dialog.children).toHaveLength(0), { timeout: 500 });
    expect(dialog.open).toBe(false);
  });

  test('turned modal while open, it is a modal sheet, measured as one', async () => {
    const { state, column, opened } = await setupStandard({ content: 1000 });
    await opened();
    state.props.modal = true;
    await vi.waitFor(() => expect(column.querySelector('dialog.rio-bottom-sheet')).not.toBeNull());
    const dialog = column.querySelector<HTMLDialogElement>('dialog.rio-bottom-sheet')!;
    await vi.waitFor(() => expect(dialog.open).toBe(true));
    // Past the frame that reports the standard sheet's root gone, which it no longer measures
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(dialog.dataset.detent).toBe('partial');
    expect(rect(dialog).top).toBe(height() / 2);
  });

  test('turned modal while open, the focus in it goes with it, and back where it came from as it closes', async () => {
    const { state, column, part, share, opened } = await setupStandard();
    await opened();
    await userEvent.tab();
    expect(document.activeElement).toBe(part('handle'));
    state.props.modal = true;
    await vi.waitFor(() => expect(column.querySelector('dialog.rio-bottom-sheet')).not.toBeNull());
    const dialog = column.querySelector<HTMLDialogElement>('dialog.rio-bottom-sheet')!;
    await vi.waitFor(() => expect(document.activeElement).toBe(dialog.querySelector('button')));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    await vi.waitFor(() => expect(document.activeElement).toBe(share()));
  });

  test('turned standard while open, the focus in it stays with it, and goes back as it closes', async () => {
    const { state, column, share } = await setupStandard({ props: { modal: true } });
    const root = () => column.querySelector<HTMLElement>('.rio-bottom-sheet')!;
    const handle = () => root().querySelector<HTMLElement>('.rio-bottom-sheet__handle')!;
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    expect(document.activeElement).toBe(handle());
    state.props.modal = false;
    await vi.waitFor(() => expect(root().localName).toBe('div'));
    await vi.waitFor(() => expect(document.activeElement).toBe(handle()));
    state.open = false;
    await vi.waitFor(() => expect(document.activeElement).toBe(share()));
  });

  test('turned standard while open, then opened again with the focus nowhere, it leaves it there', async () => {
    const { state, column, share } = await setupStandard({ props: { modal: true } });
    const root = () => column.querySelector<HTMLElement>('.rio-bottom-sheet')!;
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    state.props.modal = false;
    await vi.waitFor(() => expect(root().localName).toBe('div'));
    await vi.waitFor(() => expect(root().contains(document.activeElement)).toBe(true));
    state.open = false;
    await vi.waitFor(() => expect(document.activeElement).toBe(share()));
    share().blur();
    // The focus it took over has come and gone: opening doesn't move the focus, nor do the renders
    // after it.
    state.open = true;
    await vi.waitFor(() => expect(root().hasAttribute('data-open')).toBe(true));
    state.content = 300;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(document.activeElement).toBe(document.body);
  });

  test('without the drag handle, at its full height, it has no collapse button', async () => {
    const { sheet, part, opened } = await setupStandard({
      content: 1000,
      props: { dragHandle: false, headline: 'Share' },
    });
    await opened();
    expect(sheet.dataset.full).toBe('');
    expect(part('collapse')).toBeNull();
    expect(rect(part('headline')).left - rect(part('surface')).left).toBe(16);
  });

  test('what of it is below its place takes no presses', async () => {
    const { sheet, part, opened } = await setupStandard({ content: 400, footer: true });
    await opened();
    const x = rect(part('surface')).left + 20;
    // The surface goes on 392px below its preview, over the footer.
    expect(rect(part('surface')).bottom).toBeGreaterThan(rect(sheet).bottom + 40);
    const below = document.elementFromPoint(x, rect(sheet).bottom + 10);
    expect(below?.closest('footer')).not.toBeNull();
  });

  test('under a CSS zoom, its preview and its room keep to the zoom', async () => {
    const { column, sheet, part, opened, settled } = await setupStandard({
      content: 1000,
      column: { zoom: '2', blockSize: '300px' },
    });
    await opened();
    expect(rect(sheet).height).toBeCloseTo(112, 0);
    expect(rect(part('surface')).top).toBeCloseTo(rect(sheet).top, 0);
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    expect(rect(part('surface')).top).toBeCloseTo(rect(column).top, 0);
    expect(rect(part('surface')).height).toBeCloseTo(600, 0);
  });

  test('previewHeight sets how much of it the preview shows', async () => {
    const { main, sheet, part, opened } = await setupStandard({ props: { previewHeight: 120 } });
    await opened();
    expect(rect(sheet).height).toBe(120);
    expect(rect(main).height).toBe(416);
    expect(rect(part('surface')).top).toBe(rect(sheet).top);
  });

  test('with no more than its preview to show, or without the drag handle, it has one height', async () => {
    // The handle's 48px row and 8px of content, all of it in the preview
    const short = await setupStandard({ content: 8 });
    await short.opened();
    expect(short.sheet.dataset.detent).toBe('expanded');
    expect(short.part('handle').hasAttribute('disabled')).toBe(true);
    expect(rect(short.part('surface')).top).toBe(rect(short.sheet).top);
    short.screen.unmount();
    const bare = await setupStandard({ props: { dragHandle: false } });
    await bare.opened();
    expect(bare.part('header')).toBeNull();
    expect(bare.sheet.dataset.detent).toBe('expanded');
    expect(rect(bare.part('surface')).height).toBe(200);
    expect(rect(bare.part('surface')).bottom).toBe(rect(bare.sheet).bottom);
  });

  test('fixed at the bottom of the window, it rises to the window’s top', async () => {
    const { main, sheet, part, opened, settled } = await setupStandard({
      content: 1000,
      // Its parent's top isn't the window's, and a margin above it takes nothing from its room.
      column: { marginBlockStart: '60px' },
      place: { position: 'fixed', insetInline: '0', insetBlockEnd: '0', marginBlockStart: '10px' },
    });
    await opened();
    // Out of the column: the main area keeps its height.
    expect(rect(main).height).toBe(536);
    expect(rect(sheet).bottom).toBe(height());
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    expect(rect(part('surface')).top).toBe(0);
    expect(rect(part('surface')).height).toBe(height());
  });

  test('fixed in an ancestor that holds fixed elements, as one with a transform, it rises to that one’s top', async () => {
    const { column, sheet, part, opened, settled } = await setupStandard({
      content: 1000,
      column: { marginBlockStart: '60px', transform: 'translateZ(0)' },
      place: { position: 'fixed', insetInline: '0', insetBlockEnd: '0' },
    });
    await opened();
    expect(rect(sheet).bottom).toBe(rect(column).bottom);
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    expect(rect(part('surface')).top).toBe(rect(column).top);
    expect(rect(part('surface')).height).toBe(600);
  });

  test('fixed under a CSS zoom, it rises to the window’s top', async () => {
    const { sheet, part, opened, settled } = await setupStandard({
      content: 1000,
      column: { zoom: '2', blockSize: '300px' },
      place: { position: 'fixed', insetInline: '0', insetBlockEnd: '0' },
    });
    await opened();
    expect(rect(sheet).bottom).toBeCloseTo(height(), 0);
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    expect(rect(part('surface')).top).toBeCloseTo(0, 0);
    expect(rect(part('surface')).height).toBeCloseTo(height(), 0);
  });

  test('fixed, as what holds it stops showing, it has no room', async () => {
    const { column, sheet, opened } = await setupStandard({
      content: 1000,
      place: { position: 'fixed', insetInline: '0', insetBlockEnd: '0' },
    });
    await opened();
    column.style.display = 'none';
    await vi.waitFor(() =>
      expect(sheet.style.getPropertyValue('--rio-bottom-sheet-room')).toBe('0px'),
    );
  });

  test('absolute at the bottom of what holds it, it rises to that’s top', async () => {
    const { column, main, sheet, part, opened, settled } = await setupStandard({
      content: 1000,
      place: { position: 'absolute', insetInline: '0', insetBlockEnd: '0' },
    });
    await opened();
    expect(rect(main).height).toBe(536);
    expect(rect(sheet).bottom).toBe(rect(column).bottom);
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    expect(rect(part('surface')).top).toBe(rect(column).top);
  });

  test('grown to its full height, it stays there as the column changes height, measured again', async () => {
    const { state, column, sheet, part, opened, settled } = await setupStandard();
    await opened();
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await settled();
    // Observing again what it measures, as the row at its full height comes, would be an error.
    const errors = windowErrors();
    state.content = 1000;
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    await settled();
    // Shrinking, then growing past the room it was held to: its full height never goes.
    const marks: MutationRecord[] = [];
    const full = new MutationObserver((records) => marks.push(...records));
    full.observe(sheet, { attributeFilter: ['data-full'] });
    for (const size of [500, 400, 600]) {
      column.style.blockSize = `${size}px`;
      await vi.waitFor(() => expect(rect(part('surface')).height).toBe(size));
      await settled();
      expect(rect(part('surface')).top).toBe(rect(column).top);
    }
    full.disconnect();
    expect(marks).toHaveLength(0);
    expect(errors).toEqual([]);
  });

  test('the app’s own row takes the headline’s place, told of the full height, to collapse it', async () => {
    const { screen, sheet, part, opened } = await setupStandard({
      content: 1000,
      bar: true,
      props: { headline: 'Share' },
    });
    await opened();
    expect(part('headline')).toBeNull();
    expect(sheet.getAttribute('aria-label')).toBe('Share to');
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.full).toBe(''));
    expect(part('collapse')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Done, full, collapsible' }));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    expect(screen.getByRole('button', { name: 'Done' }).element()).toBeTruthy();
  });

  test('the app’s own row, at the full height of a sheet with one height, has nothing to collapse', async () => {
    const { screen, sheet, opened } = await setupStandard({
      content: 1000,
      bar: true,
      props: { dragHandle: false },
    });
    await opened();
    expect(sheet.dataset.full).toBe('');
    expect(screen.getByRole('button', { name: 'Done, full' }).element()).toBeTruthy();
  });
});

describe('RioBottomSheet, v-model:detent', () => {
  /** A standard sheet whose height the app binds, from `detent` */
  const setupBound = async (detent: string | undefined, setup: StandardSetup = {}) => {
    const reported: unknown[] = [];
    const standard = await setupStandard({ ...setup, props: { ...setup.props, detent } });
    standard.state.props['onUpdate:detent'] = (next: unknown) => {
      reported.push(next);
      standard.state.props.detent = next;
    };
    await nextTick();
    return { ...standard, reported };
  };
  const root = () => document.querySelector<HTMLElement>('.rio-bottom-sheet')!;
  const warnings = () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    onTestFinished(() => warn.mockRestore());
    return warn;
  };

  test('bound, it opens at the app’s height, and closed, keeps it for the next opening', async () => {
    const { state, sheet, part, opened, settled, reported } = await setupBound('expanded');
    await opened();
    expect(sheet.dataset.detent).toBe('expanded');
    expect(reported).toEqual([]);
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    expect(reported).toEqual(['preview']);
    state.open = false;
    await settled();
    expect(state.props.detent).toBe('preview');
    state.props.detent = 'expanded';
    await opened();
    expect(sheet.dataset.detent).toBe('expanded');
    expect(reported).toEqual(['preview']);
    // The app moves it while it is open.
    state.props.detent = 'preview';
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
  });

  test('bound to a modal one, it opens at the app’s height, and keeps it closed', async () => {
    const { state, share, reported } = await setupBound('expanded', {
      content: 1000,
      props: { modal: true },
    });
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    expect(root().dataset.detent).toBe('expanded');
    state.props.detent = 'partial';
    await vi.waitFor(() => expect(root().dataset.detent).toBe('partial'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    expect(state.props.detent).toBe('partial');
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    expect(root().dataset.detent).toBe('partial');
    expect(reported).toEqual([]);
  });

  test('bound without a value, it opens at its lower height, and reports it', async () => {
    const { sheet, opened, reported } = await setupBound(undefined);
    await opened();
    expect(sheet.dataset.detent).toBe('preview');
    expect(reported).toEqual(['preview']);
  });

  test('unbound, a modal one opens partly expanded each time', async () => {
    const { sheet, part: modalPart, opened, settled } = await setup({ content: 1000 });
    await opened();
    expect(sheet.dataset.detent).toBe('partial');
    await userEvent.click(modalPart('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(sheet.open).toBe(false));
    await settled();
    await opened();
    expect(sheet.dataset.detent).toBe('partial');
  });

  test('unbound, it opens at its lower height each time, and reports each height it goes to', async () => {
    const onUpdate = vi.fn();
    const { state, sheet, part, opened, settled } = await setupStandard({
      props: { 'onUpdate:detent': onUpdate },
    });
    await opened();
    expect(sheet.dataset.detent).toBe('preview');
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    state.open = false;
    await settled();
    await opened();
    expect(sheet.dataset.detent).toBe('preview');
    expect(onUpdate.mock.calls).toEqual([['preview'], ['expanded'], ['preview']]);
  });

  test('with the prop alone, it opens at it, and what the person changes shows from then on', async () => {
    const { state, sheet, part, opened, settled } = await setupStandard({
      props: { detent: 'expanded' },
    });
    await opened();
    expect(sheet.dataset.detent).toBe('expanded');
    await userEvent.click(part('handle'));
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
    state.open = false;
    await settled();
    await opened();
    expect(sheet.dataset.detent).toBe('preview');
  });

  test('the other variant’s height: warned of, at its lower one, which it reports once open', async () => {
    const warn = warnings();
    const { state, sheet, opened, reported } = await setupBound('partial');
    expect(warn.mock.calls).toEqual([
      [
        "[Rio] detent 'partial' is a modal bottom sheet's height: a standard one is at 'preview' or 'expanded'.",
      ],
    ]);
    // Closed, it leaves the app's value alone.
    expect(state.props.detent).toBe('partial');
    await opened();
    expect(sheet.dataset.detent).toBe('preview');
    expect(reported).toEqual(['preview']);
    expect(warn).toHaveBeenCalledOnce();
    // Again, while open
    state.props.detent = 'expanded';
    await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
    state.props.detent = 'partial';
    await vi.waitFor(() => expect(state.props.detent).toBe('preview'));
    expect(sheet.dataset.detent).toBe('preview');
    expect(reported).toEqual(['preview', 'preview']);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  test('a report the app turns down isn’t made again, but for another value it can’t take', async () => {
    warnings();
    const onUpdate = vi.fn();
    const { state, sheet, part, opened } = await setupStandard({
      props: { detent: 'partial', 'onUpdate:detent': onUpdate },
    });
    await opened();
    expect(sheet.dataset.detent).toBe('preview');
    // Measured again as it renders
    state.content = 300;
    await vi.waitFor(() => expect(rect(part('surface')).height).toBe(348));
    expect(onUpdate.mock.calls).toEqual([['preview']]);
    state.props.detent = undefined;
    await vi.waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(2));
    expect(onUpdate).toHaveBeenLastCalledWith('preview');
  });

  test('a height lost while open isn’t reported, and comes back with the drag handle', async () => {
    for (const bound of [false, true]) {
      const onUpdate = vi.fn();
      const { state, sheet, opened, screen, reported } = bound
        ? await setupBound('preview')
        : { ...(await setupStandard({ props: { 'onUpdate:detent': onUpdate } })), reported: [] };
      await opened();
      onUpdate.mockClear();
      expect(sheet.dataset.detent).toBe('preview');
      state.props.dragHandle = false;
      await vi.waitFor(() => expect(sheet.dataset.detent).toBe('expanded'));
      state.props.dragHandle = true;
      await vi.waitFor(() => expect(sheet.dataset.detent).toBe('preview'));
      expect(onUpdate).not.toHaveBeenCalled();
      expect(reported).toEqual([]);
      screen.unmount();
    }
  });

  test('a modal one whose content shrinks under half the window, and grows again, is partly expanded again', async () => {
    const { state, share, reported } = await setupBound('partial', {
      content: 1000,
      props: { modal: true },
    });
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    expect(root().dataset.detent).toBe('partial');
    state.content = 100;
    await vi.waitFor(() => expect(root().dataset.detent).toBe('expanded'));
    state.content = 1000;
    await vi.waitFor(() => expect(root().dataset.detent).toBe('partial'));
    expect(state.props.detent).toBe('partial');
    expect(reported).toEqual([]);
  });

  test('opened again by a click, without the height it was at, a modal one reports expanded', async () => {
    const { state, share, reported } = await setupBound('partial', {
      content: 1000,
      props: { modal: true },
    });
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    state.open = false;
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(false));
    state.content = 100;
    await userEvent.click(share());
    await vi.waitFor(() => expect(state.props.detent).toBe('expanded'));
    expect(root().dataset.detent).toBe('expanded');
    expect(reported).toEqual(['expanded']);
  });

  // Closed from the keyboard, it opens again with the focus showing on its drag handle, which the
  // height measured before puts below the window's edge, and raises it.
  test('closed from the keyboard, opened again without the height it was at, a modal one reports expanded once', async () => {
    const { state, share, reported } = await setupBound('partial', {
      content: 1000,
      props: { modal: true },
    });
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    expect(root().dataset.detent).toBe('partial');
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    state.content = 100;
    await userEvent.click(share());
    await vi.waitFor(() => expect(state.props.detent).toBe('expanded'));
    expect(root().dataset.detent).toBe('expanded');
    expect(reported).toEqual(['expanded']);
    // Again, the app asking for the partly expanded height as it closed
    state.content = 1000;
    await vi.waitFor(() =>
      expect(root().style.getPropertyValue('--rio-bottom-sheet-offset')).not.toBe(''),
    );
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(state.open).toBe(false));
    state.props.detent = 'partial';
    state.content = 100;
    await userEvent.click(share());
    await vi.waitFor(() => expect(state.props.detent).toBe('expanded'));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    expect(reported).toEqual(['expanded', 'expanded']);
  });

  test('a height it lacks: expanded, reported, and not warned of', async () => {
    const warn = warnings();
    const { state, share, reported } = await setupBound('partial', { props: { modal: true } });
    await userEvent.click(share());
    await vi.waitFor(() => expect((root() as HTMLDialogElement).open).toBe(true));
    await vi.waitFor(() => expect(state.props.detent).toBe('expanded'));
    expect(root().dataset.detent).toBe('expanded');
    expect(reported).toEqual(['expanded']);
    expect(warn).not.toHaveBeenCalled();
  });

  test('turned modal while open, it keeps its height, the modal one’s, unwarned', async () => {
    const warn = warnings();
    const { state, opened } = await setupBound('preview', { content: 1000 });
    await opened();
    state.props.modal = true;
    await vi.waitFor(() => expect(root().localName).toBe('dialog'));
    await vi.waitFor(() => expect(state.props.detent).toBe('partial'));
    expect(root().dataset.detent).toBe('partial');
    state.props.detent = 'expanded';
    state.props.modal = false;
    await vi.waitFor(() => expect(root().localName).toBe('div'));
    expect(root().dataset.detent).toBe('expanded');
    expect(state.props.detent).toBe('expanded');
    expect(warn).not.toHaveBeenCalled();
  });
});
