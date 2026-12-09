// A bar at the bottom that hides as the content scrolls, a navigation bar or a docked toolbar, in
// an app's layouts. They set the root's and the body's styles: each component's file of them is
// one of its own, as each test file has a page of its own.
import { createThemeVariables } from '@rio-m3e/tokens';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref, type VNode } from 'vue';
import { restoreStyles, scrollOn, styled } from './scroll';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

export interface BottomBarLayoutsOptions {
  /** Renders the bar, hiding on scroll, with its scroll target and style */
  bar: (props: { scrollTarget?: HTMLElement | null; style?: string }) => VNode;
  /** Its root's class, as `.rio-navigation-bar` */
  selector: string;
  /** The variable it hides through, as `--rio-navigation-bar-offset` */
  offset: string;
}

/** The bar's tests in an app's layouts */
export function describeBottomBarLayouts(options: BottomBarLayoutsOptions) {
  const root = document.documentElement;
  const body = document.body;
  afterEach(restoreStyles);

  const find = (container: Element) => container.querySelector<HTMLElement>(options.selector)!;
  /** Where the bar starts, from the window's top: the window's height once it has gone */
  const top = (bar: HTMLElement) => bar.getBoundingClientRect().top;

  describe('in the last row of a column as high as the window, under main, which scrolls', () => {
    test.each(['flex', 'grid'] as const)('%s: main takes its room as it goes', async (layout) => {
      styled(root, 'block-size: 100vh; overflow: hidden;');
      styled(body, 'margin: 0; block-size: 100vh; overflow: hidden;');
      const flex = layout === 'flex';
      const main = ref<HTMLElement | null>(null);
      const screen = await render(
        defineComponent(
          () => () =>
            h(
              'div',
              {
                style: {
                  ...theme,
                  blockSize: '100%',
                  // The bar goes down past the column's bottom.
                  overflow: 'clip',
                  ...(flex
                    ? { display: 'flex', flexDirection: 'column' }
                    : { display: 'grid', gridTemplateRows: '1fr auto' }),
                },
              },
              [
                h(
                  'main',
                  {
                    ref: main,
                    style: flex
                      ? { flex: '1', overflowY: 'auto' }
                      : { minBlockSize: '0', overflowY: 'auto' },
                  },
                  [h('div', { style: { blockSize: '3000px' } })],
                ),
                options.bar({ scrollTarget: main.value }),
              ],
            ),
        ),
      );
      styled(screen.container as HTMLElement, 'block-size: 100%;');
      const bar = find(screen.container);
      const box = screen.container.querySelector('main')!;
      const end = window.innerHeight;
      const edges = () => ({ main: box.getBoundingClientRect().bottom, bar: top(bar) });
      expect(edges()).toEqual({ main: end - bar.offsetHeight, bar: end - bar.offsetHeight });
      await scrollOn(box, 400);
      await vi.waitFor(() => expect(edges()).toEqual({ main: end, bar: end }));
    });
  });

  test("in a fixed footer of the app's: down over the content, back at the end at its pace", async () => {
    styled(body, 'margin: 0;');
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: theme }, [
            h('div', { style: { blockSize: '3000px' } }),
            h('footer', { style: 'position: fixed; inset-inline: 0; bottom: 0' }, [
              options.bar({}),
            ]),
          ]),
      ),
    );
    const bar = find(screen.container);
    await scrollOn(window, 400);
    await vi.waitFor(() => expect(top(bar)).toBe(window.innerHeight));
    // 40px from the end: 40px out, as far as the content can still scroll. Its room would go to
    // the footer alone: giving it to the content, it would go half as far as that leaves, 52px.
    const end = document.scrollingElement!.scrollHeight - window.innerHeight;
    await scrollOn(window, end - 40);
    expect(bar.style.getPropertyValue(options.offset)).toBe('40px');
  });

  describe('sticky at the bottom of what scrolls: down through its inset, keeping its room', () => {
    const sticky = 'position: sticky; bottom: 0';

    test('in an element, its scroll target, and back at the end at its pace', async () => {
      const main = ref<HTMLElement | null>(null);
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h('main', { ref: main, style: { blockSize: '300px', overflowY: 'auto' } }, [
                h('div', { style: { blockSize: '3000px' } }),
                options.bar({ scrollTarget: main.value, style: sticky }),
              ]),
            ]),
        ),
      );
      const bar = find(screen.container);
      const box = screen.container.querySelector('main')!;
      const length = box.scrollHeight;
      const bottom = box.getBoundingClientRect().bottom;
      await scrollOn(box, 400);
      await vi.waitFor(() => expect(top(bar)).toBe(bottom));
      expect(box.scrollHeight).toBe(length);
      expect(bar.style.getPropertyValue(options.offset)).toBe('');
      // 20px from the end: 20px out, as far as the content can still scroll
      const end = box.scrollHeight - box.clientHeight;
      await scrollOn(box, end - 20);
      expect(top(bar)).toBe(bottom - bar.offsetHeight + 20);
      // In place, with its own inset again
      await scrollOn(box, end);
      await vi.waitFor(() => expect(bar.style.bottom).toBe('0px'));
      expect(top(bar)).toBe(bottom - bar.offsetHeight);
    });

    test('in the document, without a scroll target, above the bottom: out of sight', async () => {
      styled(body, 'margin: 0;');
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { style: theme }, [
              h('div', { style: { blockSize: '3000px' } }),
              options.bar({ style: 'position: sticky; bottom: 16px' }),
            ]),
        ),
      );
      const bar = find(screen.container);
      await scrollOn(window, 400);
      await vi.waitFor(() => expect(top(bar)).toBe(window.innerHeight));
    });
  });

  test('fixed at the bottom, over the body, which scrolls itself, without a scroll target', async () => {
    styled(root, 'overflow: hidden;');
    styled(body, 'margin: 0; block-size: 100vh; overflow: auto;');
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: theme }, [
            h('div', { style: { blockSize: '3000px' } }),
            options.bar({ style: 'position: fixed; inset-inline: 0; bottom: 0' }),
          ]),
      ),
    );
    const bar = find(screen.container);
    await scrollOn(body, 400);
    await vi.waitFor(() => expect(top(bar)).toBe(window.innerHeight));
  });
}
