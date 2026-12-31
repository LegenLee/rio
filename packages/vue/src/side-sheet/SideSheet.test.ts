import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, reactive } from 'vue';
import Button from '../button/Button.vue';
import { endMotion, holdMotion } from '../test/motion';
import SideSheet from './SideSheet.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

const INSTANT = {
  '--rio-motion-default-spatial': '0ms',
  '--rio-motion-fast-spatial': '0ms',
  '--rio-motion-default-spatial-duration': '0ms',
  '--rio-motion-fast-spatial-duration': '0ms',
  '--rio-motion-default-effects': '0ms',
  '--rio-motion-fast-effects': '0ms',
  '--rio-motion-fast-effects-duration': '0ms',
};

/**
 * A page with its content and a sheet beside it, before it with `side: 'start'`, as an app would lay
 * them out
 */
const setup = async (
  props: Record<string, unknown> = {},
  { dir = 'ltr', actions = false, instant = true } = {},
) => {
  const state = reactive({ open: false, backs: 0, modal: !!props.modal });
  const inOrder = <T>(parts: T[]) => (props.side === 'start' ? parts.reverse() : parts);
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            dir,
            class: 'page',
            style: { ...theme, ...(instant ? INSTANT : {}), display: 'flex', blockSize: '400px' },
          },
          inOrder([
            h('main', { style: { flex: '1', minInlineSize: '0' } }, [
              h('button', { onClick: () => (state.open = true) }, 'Filter'),
            ]),
            h(
              SideSheet,
              {
                headline: 'Filters',
                ...props,
                modal: state.modal,
                open: state.open,
                'onUpdate:open': (next: boolean) => (state.open = next),
                onBack: () => state.backs++,
              },
              {
                default: () => h('p', null, 'Price'),
                ...(actions
                  ? {
                      actions: () => [
                        h(Button, null, () => 'Save'),
                        h(Button, { variant: 'outlined' }, () => 'Cancel'),
                      ],
                    }
                  : {}),
              },
            ),
          ]),
        ),
    ),
  );
  const sheet = () => document.querySelector<HTMLElement>('.rio-side-sheet')!;
  const part = (name: string) => sheet().querySelector<HTMLElement>(`.rio-side-sheet__${name}`)!;
  const button = (name: string) => screen.getByRole('button', { name }).element() as HTMLElement;
  const page = () => rect(document.querySelector('.page')!);
  return { screen, state, sheet, part, button, page };
};

const rect = (element: Element) => element.getBoundingClientRect();
const frame = () => new Promise(requestAnimationFrame);

/** What `read` finds in each frame, until it has found the same for ten frames */
const readFrames = async <T>(read: () => T) => {
  const found: T[] = [];
  for (let same = 0; same < 10;) {
    await frame();
    found.push(read());
    same = String(found.at(-2)) === String(found.at(-1)) ? same + 1 : 0;
  }
  return found;
};

describe('RioSideSheet', () => {
  describe('standard', () => {
    test('beside the content, which makes room for it, a landmark named by its headline', async () => {
      const { state, sheet, screen, page } = await setup();
      expect(rect(sheet()).width).toBe(0);
      expect(sheet().inert).toBe(true);
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      expect(rect(sheet()).right).toBe(page().right);
      await expect.element(screen.getByRole('complementary', { name: 'Filters' })).toBeVisible();
      expect(sheet().inert).toBe(false);
      const style = getComputedStyle(sheet());
      expect(style.backgroundColor).toBe(rgb(scheme.surface));
      // The divider on its inner edge
      expect(getComputedStyle(sheet().firstElementChild!).borderLeftColor).toBe(
        rgb(scheme.outline),
      );
    });

    test('the close button closes it; the back button tells the app', async () => {
      const { state, button, sheet, part } = await setup({ backButton: true });
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      // The back button's icon 16px from the start, past the divider, and the close button's
      // 24px from the end: the 40px buttons hold 8px around their icons.
      expect(rect(part('back')).left - rect(sheet()).left).toBe(1 + 8);
      expect(rect(sheet()).right - rect(part('close')).right).toBe(16);
      await userEvent.click(button('Back'));
      expect(state.backs).toBe(1);
      await userEvent.click(button('Close'));
      expect(state.open).toBe(false);
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(0));
    });

    test('closed with the focus in it, it gives the focus back to where it came from', async () => {
      const { state, button, sheet } = await setup();
      button('Filter').focus();
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      await userEvent.tab();
      expect(document.activeElement).toBe(button('Close'));
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(state.open).toBe(false));
      expect(document.activeElement).toBe(button('Filter'));
    });

    test('the header 24px in, the headline title large, the actions in a 72px row', async () => {
      const { state, part, sheet } = await setup({}, { actions: true });
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      const headline = part('headline');
      expect(rect(headline).left - rect(sheet()).left).toBe(24 + 1);
      expect(getComputedStyle(headline).fontSize).toBe('22px');
      expect(getComputedStyle(headline).color).toBe(rgb(scheme.onSurfaceVariant));
      const actions = part('actions');
      expect(rect(actions).height).toBe(72);
      expect(rect(actions).bottom).toBe(rect(sheet()).bottom);
      expect(getComputedStyle(actions).borderTopColor).toBe(rgb(scheme.outline));
    });

    test('right to left, at the left edge, its header reversed', async () => {
      const { state, sheet, page, part } = await setup({}, { dir: 'rtl' });
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      expect(rect(sheet()).left).toBe(page().left);
      // The headline 24px from the start, past the divider, now on the right
      expect(rect(sheet()).right - rect(part('headline')).right).toBe(24 + 1);
      expect(rect(part('close')).left - rect(sheet()).left).toBe(16);
    });

    test.each(['ltr', 'rtl'])('at the start, before the content, %s', async (dir) => {
      const { state, sheet, part, page } = await setup({ side: 'start' }, { dir });
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      const edge = dir === 'ltr' ? 'left' : 'right';
      expect(rect(sheet())[edge]).toBe(page()[edge]);
      // The divider on its inner edge, toward the content; the header as at the end
      const { borderLeftWidth, borderRightWidth } = getComputedStyle(sheet().firstElementChild!);
      expect([borderLeftWidth, borderRightWidth]).toEqual(
        dir === 'ltr' ? ['0px', '1px'] : ['1px', '0px'],
      );
      expect(Math.abs(rect(part('headline'))[edge] - rect(sheet())[edge])).toBe(24);
    });

    test.each([
      ['end', 'ltr', 'left'],
      ['end', 'rtl', 'right'],
      ['start', 'ltr', 'right'],
      ['start', 'rtl', 'left'],
    ] as const)(
      'at the %s, %s, its divider stays at its inner edge as it opens and closes',
      async (side, dir, inner) => {
        const { state, sheet } = await setup({ side }, { dir, instant: false });
        await frame();
        await frame();
        for (const open of [true, false]) {
          state.open = open;
          await nextTick();
          const ends = sheet()
            .getAnimations({ subtree: true })
            .map((animation) => Number(animation.effect!.getComputedTiming().endTime));
          // At eleven points of its motion, from its start to its end
          const found = Array.from({ length: 11 }, (_, i) => {
            holdMotion((Math.max(...ends) * i) / 10);
            return [
              rect(sheet()).width,
              Math.round(rect(sheet().firstElementChild!)[inner] - rect(sheet())[inner]),
            ];
          });
          expect(found.some(([width]) => width! > 40 && width! < 216)).toBe(true);
          expect(found.filter(([, off]) => off !== 0)).toEqual([]);
          endMotion();
        }
      },
    );

    test('moved out first, the focus stays where it went as the sheet closes', async () => {
      const { state, button, sheet } = await setup();
      button('Filter').focus();
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      await userEvent.tab();
      expect(document.activeElement).toBe(button('Close'));
      const elsewhere = document.body.appendChild(document.createElement('button'));
      elsewhere.textContent = 'Elsewhere';
      try {
        elsewhere.focus();
        state.open = false;
        await vi.waitFor(() => expect(rect(sheet()).width).toBe(0));
        expect(document.activeElement).toBe(elsewhere);
      } finally {
        elsewhere.remove();
      }
    });

    test('closed, then turned modal, its closed dialog renders no content', async () => {
      const { state, sheet, button } = await setup();
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect(sheet().hasAttribute('data-open')).toBe(true));
      state.open = false;
      await vi.waitFor(() => expect(sheet().hasAttribute('data-open')).toBe(false));
      state.modal = true;
      await vi.waitFor(() => expect(sheet().localName).toBe('dialog'));
      await vi.waitFor(() => expect(sheet().children).toHaveLength(0));
    });

    test('turned modal as it closes, its closed dialog renders no content', async () => {
      const { state, sheet, button } = await setup({}, { instant: false });
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect(sheet().hasAttribute('data-open')).toBe(true));
      state.open = false;
      await vi.waitFor(() =>
        expect(sheet().getAnimations({ subtree: true }).length).toBeGreaterThan(0),
      );
      state.modal = true;
      await vi.waitFor(() => expect(sheet().localName).toBe('dialog'));
      await vi.waitFor(() => expect(sheet().children).toHaveLength(0));
    });

    test('turned modal while open, the focus in it goes with it, and back where it came from as it closes', async () => {
      const { state, sheet, button } = await setup();
      button('Filter').focus();
      state.open = true;
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      await userEvent.tab();
      expect(document.activeElement).toBe(button('Close'));
      state.modal = true;
      await vi.waitFor(() => expect(sheet().localName).toBe('dialog'));
      await vi.waitFor(() => expect(document.activeElement).toBe(button('Close')));
      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() => expect(state.open).toBe(false));
      await vi.waitFor(() => expect(document.activeElement).toBe(button('Filter')));
    });

    test('named by the app without a headline', async () => {
      const { sheet } = await setup({ headline: undefined, 'aria-label': 'Filters for flights' });
      expect(sheet().getAttribute('aria-label')).toBe('Filters for flights');
    });
  });

  describe('modal', () => {
    test('a modal dialog along the end edge, as high as the window, its inner corners 16px', async () => {
      const { state, sheet, button } = await setup({ modal: true });
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect((sheet() as HTMLDialogElement).open).toBe(true));
      expect(sheet().matches(':modal')).toBe(true);
      expect(sheet().getAttribute('aria-labelledby')).toBe(sheet().querySelector('h2')!.id);
      const box = rect(sheet());
      expect([box.width, box.height]).toEqual([256, window.innerHeight]);
      expect(box.right).toBe(document.documentElement.clientWidth);
      const style = getComputedStyle(sheet());
      expect([style.borderTopLeftRadius, style.borderTopRightRadius]).toEqual(['16px', '0px']);
      expect(style.backgroundColor).toBe(rgb(scheme.surfaceContainerLow));
      // The first button takes the focus.
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Close');
      await userEvent.keyboard('{Escape}');
      await vi.waitFor(() => expect(state.open).toBe(false));
      // The focus goes back to the button that opened it.
      await vi.waitFor(() => expect(document.activeElement).toBe(button('Filter')));
    });

    test('a click on the scrim closes it, and its content goes once it has', async () => {
      const { state, sheet, button } = await setup({ modal: true });
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect((sheet() as HTMLDialogElement).open).toBe(true));
      await userEvent.click(document.body, { position: { x: 5, y: 5 } });
      await vi.waitFor(() => expect(state.open).toBe(false));
      await vi.waitFor(() => expect(sheet().children).toHaveLength(0));
    });

    test('right to left, along the left edge, its inner corners on the right', async () => {
      const { sheet, button } = await setup({ modal: true }, { dir: 'rtl' });
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect((sheet() as HTMLDialogElement).open).toBe(true));
      expect(rect(sheet()).left).toBe(0);
      expect(getComputedStyle(sheet()).borderTopRightRadius).toBe('16px');
    });

    test.each(['ltr', 'rtl'])(
      'at the start, %s: from that edge, inner corners 16px',
      async (dir) => {
        const { sheet, button } = await setup(
          { modal: true, side: 'start' },
          { dir, instant: false },
        );
        await frame();
        await frame();
        button('Filter').click();
        const ltr = dir === 'ltr';
        const edge = () =>
          ltr ? rect(sheet()).left : document.documentElement.clientWidth - rect(sheet()).right;
        await vi.waitFor(() => expect((sheet() as HTMLDialogElement).open).toBe(true));
        const frames = await readFrames(edge);
        expect(frames[0]).toBeLessThan(-40);
        expect(frames.at(-1)).toBe(0);
        // Clockwise from the top left
        expect(getComputedStyle(sheet()).borderRadius).toBe(
          ltr ? '0px 16px 16px 0px' : '16px 0px 0px 16px',
        );
        button('Close').click();
        const closing = await readFrames(edge);
        expect(Math.min(...closing)).toBeLessThan(-40);
      },
    );

    test('turned standard while open, the focus in it moves with it, and goes back as it closes', async () => {
      const { state, sheet, button } = await setup({ modal: true });
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect((sheet() as HTMLDialogElement).open).toBe(true));
      expect(document.activeElement).toBe(button('Close'));
      state.modal = false;
      await vi.waitFor(() => expect(sheet().localName).toBe('div'));
      await vi.waitFor(() => expect(document.activeElement).toBe(button('Close')));
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(() => expect(state.open).toBe(false));
      expect(document.activeElement).toBe(button('Filter'));
    });

    test('opening again, the content starts at its top', async () => {
      const { state, sheet, button, part } = await setup({ modal: true });
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect((sheet() as HTMLDialogElement).open).toBe(true));
      part('content').style.blockSize = '40px';
      part('content').scrollTop = 20;
      state.open = false;
      await vi.waitFor(() => expect(sheet().children).toHaveLength(0));
      state.open = true;
      await vi.waitFor(() => expect(part('content')).not.toBeNull());
      expect(part('content').scrollTop).toBe(0);
    });

    test('turned standard while open, it shows beside the content', async () => {
      const { state, sheet, button } = await setup({ modal: true });
      await userEvent.click(button('Filter'));
      await vi.waitFor(() => expect((sheet() as HTMLDialogElement).open).toBe(true));
      state.modal = false;
      await vi.waitFor(() => expect(sheet().localName).toBe('div'));
      await vi.waitFor(() => expect(rect(sheet()).width).toBe(256));
      expect(document.documentElement.style.overflow).toBe('');
    });
  });
});
