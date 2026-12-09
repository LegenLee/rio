// The app bar in an app's layouts, which set the root's and the body's styles: a file of its own,
// as each test file has a page of its own.
import { mdiArrowLeft } from '@mdi/js';
import { createThemeVariables } from '@rio-m3e/tokens';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import { restoreStyles, scrollOn, styled } from '../test/scroll';
import AppBar from './AppBar.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const back = () =>
  h(IconButton, { label: 'Back', variant: 'standard' }, () =>
    h(RioIcon, { icon: { type: 'svg', path: mdiArrowLeft } }),
  );

const root = document.documentElement;
const body = document.body;

afterEach(restoreStyles);

const offset = (bar: HTMLElement) => bar.style.getPropertyValue('--rio-app-bar-offset');
/** Where the bar shows to, from the window's top: a collapsing bar cuts off its bottom edge. */
const shownTo = (bar: HTMLElement) =>
  bar.getBoundingClientRect().bottom -
  (bar.dataset.scrollBehavior === 'collapse' ? parseFloat(offset(bar) || '0') : 0);

describe('in a column as high as the window, above main, which scrolls', () => {
  /** The root and the body as high as the window, and the app a column in them */
  const column = async (layout: 'flex' | 'grid', scrollBehavior: 'collapse' | 'hide') => {
    styled(root, 'block-size: 100vh; overflow: hidden;');
    styled(body, 'margin: 0; block-size: 100vh; overflow: hidden;');
    const main = ref<HTMLElement | null>(null);
    const flex = layout === 'flex';
    const screen = await render(
      defineComponent(
        () => () =>
          h(
            'div',
            {
              style: {
                ...theme,
                blockSize: '100%',
                ...(flex
                  ? { display: 'flex', flexDirection: 'column' }
                  : { display: 'grid', gridTemplateRows: 'auto 1fr' }),
              },
            },
            [
              h(
                AppBar,
                {
                  variant: 'medium-flexible',
                  headline: 'Notes',
                  scrollBehavior,
                  scrollTarget: main.value,
                },
                { leading: back },
              ),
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
            ],
          ),
      ),
    );
    styled(screen.container as HTMLElement, 'block-size: 100%;');
    const container = screen.container as HTMLElement;
    const bar = container.querySelector<HTMLElement>('.rio-app-bar')!;
    const box = container.querySelector('main')!;
    /** Where the bar shows to, and where main starts and ends, from the window's top */
    const edges = () => ({
      bar: shownTo(bar),
      main: box.getBoundingClientRect().top,
      end: box.getBoundingClientRect().bottom,
    });
    return { bar, main: box, edges };
  };

  test.each(['flex', 'grid'] as const)(
    '%s: main takes the room a collapsing bar gives',
    async (layout) => {
      const { bar, main, edges } = await column(layout, 'collapse');
      const end = window.innerHeight;
      expect(edges()).toEqual({ bar: 112, main: 112, end });
      await scrollOn(main, 20);
      expect(offset(bar)).toBe('20px');
      expect(edges()).toEqual({ bar: 92, main: 92, end });
      await scrollOn(main, 600);
      await vi.waitFor(() => expect(edges()).toEqual({ bar: 64, main: 64, end }));
    },
  );

  test.each(['flex', 'grid'] as const)(
    '%s: main takes the room a hiding bar gives',
    async (layout) => {
      const { main, edges } = await column(layout, 'hide');
      const end = window.innerHeight;
      await scrollOn(main, 20);
      expect(edges()).toEqual({ bar: 92, main: 92, end });
      await scrollOn(main, 600);
      await vi.waitFor(() => expect(edges()).toEqual({ bar: 0, main: 0, end }));
    },
  );
});

describe('fixed at the top, over the document, which scrolls', () => {
  test.each([
    {
      name: 'the root scrolling, without a scroll target',
      root: '',
      body: 'margin: 0;',
      target: () => undefined,
      scrolls: () => window,
    },
    {
      name: 'the root scrolling, with the root as the target',
      root: '',
      body: 'margin: 0;',
      target: () => root,
      scrolls: () => window,
    },
    {
      // The body's overflow goes to the window: the window scrolls.
      name: 'the body’s overflow going to the window, with the body as the target',
      root: '',
      body: 'margin: 0; block-size: 100vh; overflow: auto;',
      target: () => body,
      scrolls: () => window,
    },
    {
      name: 'the body scrolling itself, with the body as the target',
      root: 'overflow: hidden;',
      body: 'margin: 0; block-size: 100vh; overflow: auto;',
      target: () => body,
      scrolls: () => body,
    },
    {
      name: 'the body scrolling itself, without a scroll target',
      root: 'overflow: hidden;',
      body: 'margin: 0; block-size: 100vh; overflow: auto;',
      target: () => undefined,
      scrolls: () => body,
    },
  ])('$name', async ({ root: rootStyle, body: bodyStyle, target, scrolls }) => {
    styled(root, rootStyle);
    styled(body, bodyStyle);
    const screen = await render(
      defineComponent(
        () => () =>
          // The app keeps the content clear of the bar, as high as it is.
          h('div', { style: { ...theme, paddingBlockStart: '112px' } }, [
            h(
              AppBar,
              {
                variant: 'medium-flexible',
                headline: 'Notes',
                scrollBehavior: 'collapse',
                scrollTarget: target(),
                style: 'position: fixed; inset-block-start: 0; inset-inline: 0; z-index: 1',
              },
              { leading: back },
            ),
            h('p', { style: { margin: '0', blockSize: '3000px' } }, 'First'),
          ]),
      ),
    );
    const container = screen.container as HTMLElement;
    const bar = container.querySelector<HTMLElement>('.rio-app-bar')!;
    const first = container.querySelector('p')!;
    await scrollOn(scrolls(), 20);
    // It follows the scroll, its bottom edge up with the content; fixed, it keeps its room.
    expect(offset(bar)).toBe('20px');
    expect(shownTo(bar)).toBe(92);
    expect(first.getBoundingClientRect().top).toBe(92);
    expect(bar.style.getPropertyValue('--rio-app-bar-room')).toBe('');
    await scrollOn(scrolls(), 600);
    await vi.waitFor(() => expect(offset(bar)).toBe('48px'));
    await vi.waitFor(() => expect(bar.hasAttribute('data-scrolled')).toBe(true));
    await scrollOn(scrolls(), 0);
    await vi.waitFor(() => expect(offset(bar)).toBe(''));
  });
});
