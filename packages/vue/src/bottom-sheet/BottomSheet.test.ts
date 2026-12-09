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

/** A button that opens a sheet, as an app would write it */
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

describe('RioBottomSheet', () => {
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

  test('measures again as the window changes size', async () => {
    const { sheet, opened, settled } = await setup({ content: 1000 });
    await opened();
    expect(rect(sheet).top).toBe(height() / 2);
    await page.viewport(1280, 900);
    onTestFinished(() => page.viewport(1280, 720));
    await vi.waitFor(() => expect(rect(sheet).top).toBe(450), { timeout: 3000 });
    await settled();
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
