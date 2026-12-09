import { createThemeVariables, languageHeightOf } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, ref, type VNode } from 'vue';
import Button from '../button/Button.vue';
import LocaleProvider from '../locale/LocaleProvider.vue';
import { createRio, type RioThemeOptions } from '../rio/rio';
import ThemeProvider from './ThemeProvider.vue';

const APP = '#6750a4';
const PART = '#006a6a';
const variable = (element: Element, name: string) =>
  getComputedStyle(element).getPropertyValue(name).trim();
const primaryOf = (options: RioThemeOptions) =>
  createThemeVariables(options)['--rio-color-primary'];

/** Renders in an app with Rio and the app's theme; returns the elements marked `data-at` */
const mount = async (vnode: () => VNode, theme?: RioThemeOptions) => {
  const screen = await render(
    defineComponent(() => vnode),
    {
      global: { plugins: [createRio({ theme })] },
    },
  );
  return (at: string) => screen.container.querySelector(`[data-at="${at}"]`)!;
};

describe('RioThemeProvider', () => {
  test('what is inside takes its theme; what is outside keeps the app’s', async () => {
    const at = await mount(
      () =>
        h('div', [
          h('span', { 'data-at': 'outside' }),
          h(ThemeProvider, { theme: { sourceColor: PART } }, () =>
            h('span', { 'data-at': 'inside' }),
          ),
        ]),
      { sourceColor: APP },
    );
    expect(variable(at('outside'), '--rio-color-primary')).toBe(primaryOf({ sourceColor: APP }));
    expect(variable(at('inside'), '--rio-color-primary')).toBe(primaryOf({ sourceColor: PART }));
  });

  test('what it leaves out stays the app’s, and records merge by name', async () => {
    const at = await mount(
      () =>
        h(
          ThemeProvider,
          { theme: { sourceColor: PART, staticColors: { warning: '#f9a825' } } },
          () => h('span', { 'data-at': 'inside' }),
        ),
      { sourceColor: APP, shapes: { medium: 20 }, staticColors: { success: '#2e7d32' } },
    );
    expect(variable(at('inside'), '--rio-shape-corner-medium')).toBe('20px');
    expect(variable(at('inside'), '--rio-color-success')).not.toBe('');
    expect(variable(at('inside'), '--rio-color-warning')).not.toBe('');
  });

  test('a provider inside another nests over it', async () => {
    const at = await mount(
      () =>
        h(ThemeProvider, { theme: { sourceColor: PART } }, () =>
          h(ThemeProvider, { theme: { variant: 'vibrant' } }, () =>
            h('span', { 'data-at': 'inside' }),
          ),
        ),
      { sourceColor: APP },
    );
    expect(variable(at('inside'), '--rio-color-primary')).toBe(
      primaryOf({ sourceColor: PART, variant: 'vibrant' }),
    );
  });

  test('it nests over the app’s theme without a source color, as #6750a4’s', async () => {
    const at = await mount(
      () => h(ThemeProvider, { theme: { contrast: 1 } }, () => h('span', { 'data-at': 'inside' })),
      { variant: 'vibrant' },
    );
    expect(variable(at('inside'), '--rio-color-primary')).toBe(
      primaryOf({ sourceColor: '#6750a4', variant: 'vibrant', contrast: 1 }),
    );
  });

  test('it follows the page’s light or dark, unless its own colorScheme sets the part’s', async () => {
    const at = await mount(() =>
      h('div', { style: { colorScheme: 'light' } }, [
        h(ThemeProvider, { theme: { sourceColor: PART } }, () =>
          h(Button, { 'data-at': 'follows' }, () => 'Save'),
        ),
        h(ThemeProvider, { theme: { sourceColor: PART, colorScheme: 'dark' } }, () =>
          h(Button, { 'data-at': 'dark' }, () => 'Save'),
        ),
      ]),
    );
    const probe = (scheme: string) => {
      const span = document.body.appendChild(document.createElement('span'));
      span.style.colorScheme = scheme;
      span.style.color = primaryOf({ sourceColor: PART });
      const color = getComputedStyle(span).color;
      span.remove();
      return color;
    };
    expect(getComputedStyle(at('follows')).backgroundColor).toBe(probe('light'));
    expect(getComputedStyle(at('dark')).backgroundColor).toBe(probe('dark'));
    const [follows, dark] = document.querySelectorAll<HTMLElement>('.rio-theme-provider');
    expect([follows!.style.colorScheme, dark!.style.colorScheme]).toEqual(['', 'dark']);
  });

  test('without a languageHeight, its line heights follow the language there', async () => {
    const at = await mount(() =>
      h(LocaleProvider, { locale: 'ko' }, () =>
        h(ThemeProvider, { theme: { sourceColor: PART } }, () =>
          h('span', { 'data-at': 'inside' }),
        ),
      ),
    );
    const korean = createThemeVariables({
      sourceColor: PART,
      languageHeight: languageHeightOf('ko'),
    })['--rio-typescale-body-large-line-height'];
    expect(variable(at('inside'), '--rio-typescale-body-large-line-height')).toBe(korean);
  });

  test('it lays out as if it weren’t there; overlays opened inside take its theme', async () => {
    const at = await mount(
      () =>
        h('div', { style: { display: 'flex', gap: '8px' }, 'data-at': 'row' }, [
          h('span', { style: { inlineSize: '20px' } }),
          h(ThemeProvider, { theme: { sourceColor: PART } }, () => [
            h('span', { style: { inlineSize: '20px' }, 'data-at': 'item' }),
            h('div', { popover: 'manual', 'data-at': 'popover' }, 'Menu'),
          ]),
        ]),
      { sourceColor: APP },
    );
    expect(getComputedStyle(document.querySelector('.rio-theme-provider')!).display).toBe(
      'contents',
    );
    // A flex item of the row, 8px after the first
    const row = at('row').getBoundingClientRect();
    expect(at('item').getBoundingClientRect().left - row.left).toBe(28);
    const popover = at('popover') as HTMLElement;
    popover.showPopover();
    expect(variable(popover, '--rio-color-primary')).toBe(primaryOf({ sourceColor: PART }));
    popover.hidePopover();
  });

  test('it writes the theme again as it changes; without any, it writes nothing', async () => {
    const theme = ref<Partial<RioThemeOptions>>({ sourceColor: PART });
    const at = await mount(() =>
      h(ThemeProvider, { theme: theme.value }, () => h('span', { 'data-at': 'inside' })),
    );
    expect(variable(at('inside'), '--rio-color-primary')).toBe(primaryOf({ sourceColor: PART }));
    theme.value = { sourceColor: APP };
    await vi.waitFor(() =>
      expect(variable(at('inside'), '--rio-color-primary')).toBe(primaryOf({ sourceColor: APP })),
    );
    theme.value = {};
    await vi.waitFor(() =>
      expect(document.querySelector('.rio-theme-provider')!.hasAttribute('style')).toBe(false),
    );
  });
});
