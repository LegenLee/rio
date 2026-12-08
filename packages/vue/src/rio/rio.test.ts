import type { PartialMessages } from '@rio-m3e/core';
import { createDefaultThemeCss, createThemeVariables } from '@rio-m3e/tokens';
import { afterEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import { createApp, defineComponent, h, ref, type Component } from 'vue';
import DatePicker from '../date-picker/DatePicker.vue';
import LocaleProvider from '../locale/LocaleProvider.vue';
import TimeInput from '../time-picker/TimeInput.vue';
import { createRio, type RioOptions, type RioThemeOptions } from './rio';

const root = document.documentElement;
const primary = (sourceColor: string) =>
  createThemeVariables({ sourceColor })['--rio-color-primary'];
/** The root's primary color as the page's styles have it, the default theme's included */
const computedPrimary = () => getComputedStyle(root).getPropertyValue('--rio-color-primary').trim();

/** Mounts a component in an app with Rio, and unmounts it when the test ends. */
const mount = (options: RioOptions, component: Component = { render: () => null }) => {
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(component);
  app.use(createRio(options));
  app.mount(host);
  const unmount = () => {
    app.unmount();
    host.remove();
  };
  onTestFinished(() => {
    if (host.isConnected) unmount();
  });
  return { host, unmount };
};

afterEach(() => root.style.removeProperty('color-scheme'));

// What the theme writes is `attachTheme`'s, tested in @rio-m3e/tokens; these check the wiring.
describe('createRio, the theme', () => {
  test('is on the root before the app mounts, following the system’s light or dark', () => {
    let seen = '';
    const { unmount } = mount(
      { theme: { sourceColor: '#6750a4' } },
      defineComponent(() => {
        seen = root.style.getPropertyValue('--rio-color-primary');
        return () => null;
      }),
    );
    expect(seen).toBe(primary('#6750a4'));
    expect(root.style.colorScheme).toBe('light dark');
    // Unmounting takes it off again.
    unmount();
    expect(root.style.getPropertyValue('--rio-color-primary')).toBe('');
    expect(root.style.colorScheme).toBe('');
  });

  test('a ref writes it again as it changes; taken away, the default one is left', async () => {
    const theme = ref<RioThemeOptions | undefined>({ sourceColor: '#006a6a' });
    mount({ theme });
    theme.value = { sourceColor: '#00639b', colorScheme: 'dark' };
    await vi.waitFor(() =>
      expect(root.style.getPropertyValue('--rio-color-primary')).toBe(primary('#00639b')),
    );
    expect(root.style.colorScheme).toBe('dark');
    theme.value = undefined;
    await vi.waitFor(() => expect(root.style.getPropertyValue('--rio-color-primary')).toBe(''));
    expect(root.style.colorScheme).toBe('');
    expect(computedPrimary()).toBe(primary('#6750a4'));
    theme.value = { sourceColor: '#006a6a' };
    await vi.waitFor(() => expect(computedPrimary()).toBe(primary('#006a6a')));
  });

  test('a theme without a source color takes the default one, #6750a4', () => {
    mount({ theme: { colorScheme: 'dark' } });
    expect(root.style.getPropertyValue('--rio-color-primary')).toBe(primary('#6750a4'));
    expect(root.style.colorScheme).toBe('dark');
  });

  test('css: the theme as a stylesheet, for server rendering', () => {
    const css = createRio({ theme: { sourceColor: '#6750a4' } }).css;
    expect(css.startsWith(':root {\n  color-scheme: light dark;\n')).toBe(true);
    expect(css).toContain(`--rio-color-primary: ${primary('#6750a4')};`);
    // Without a theme, the default one, its line heights the language's; with false, none
    const fallback = createRio({ locale: 'ko' }).css;
    expect(fallback).toBe(createDefaultThemeCss({ languageHeight: 'medium' }));
    expect(createRio({ theme: false }).css).toBe('');
  });

  test('the line heights follow the language’s script, unless the theme gives its own', async () => {
    const lineHeight = () => root.style.getPropertyValue('--rio-typescale-body-large-line-height');
    const locale = ref('en');
    const theme = ref<RioThemeOptions>({ sourceColor: '#6750a4' });
    mount({ theme, locale });
    expect(lineHeight()).toBe('1.5rem');
    locale.value = 'ko';
    await vi.waitFor(() => expect(lineHeight()).toBe('1.6875rem'));
    locale.value = 'my';
    await vi.waitFor(() => expect(lineHeight()).toBe('1.9375rem'));
    theme.value = { sourceColor: '#6750a4', languageHeight: 'small' };
    await vi.waitFor(() => expect(lineHeight()).toBe('1.5rem'));
    // The server's stylesheet as well
    const css = createRio({ theme: { sourceColor: '#6750a4' }, locale: 'ja' }).css;
    expect(css).toContain('--rio-typescale-body-large-line-height: 1.6875rem;');
  });

  test('without a theme, the default one, beneath the page’s own styles', () => {
    const { unmount } = mount({ locale: 'ko' });
    // Not on the root itself, where it would win over the page's styles
    expect(root.style.getPropertyValue('--rio-color-primary')).toBe('');
    expect(root.style.colorScheme).toBe('');
    expect(computedPrimary()).toBe(primary('#6750a4'));
    // The page's light or dark stays the page's.
    expect(getComputedStyle(root).colorScheme).toBe('normal');
    expect(getComputedStyle(root).getPropertyValue('--rio-typescale-body-large-line-height')).toBe(
      '1.6875rem',
    );
    // The page's own theme wins, as a stylesheet of the app's own
    const own = document.head.appendChild(document.createElement('style'));
    own.textContent = ':root { --rio-color-primary: #006a6a; }';
    expect(computedPrimary()).toBe('#006a6a');
    own.remove();
    // Unmounting takes it off.
    unmount();
    expect(computedPrimary()).toBe('');
  });

  test('false writes none', () => {
    mount({ theme: false });
    expect(root.style.getPropertyValue('--rio-color-primary')).toBe('');
    expect(computedPrimary()).toBe('');
  });

  test('where the document can’t adopt a stylesheet, as jsdom’s, in a <style>', () => {
    vi.stubGlobal('CSSStyleSheet', undefined);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const before = document.head.querySelectorAll('style').length;
    const { unmount } = mount({});
    expect(computedPrimary()).toBe(primary('#6750a4'));
    expect(document.head.querySelectorAll('style').length).toBe(before + 1);
    unmount();
    expect(computedPrimary()).toBe('');
    expect(document.head.querySelectorAll('style').length).toBe(before);
  });
});

describe('createRio, the language', () => {
  test('sets it for the app; a RioLocaleProvider inside takes over', () => {
    const { host } = mount({ locale: 'de-DE' }, () =>
      h('div', [
        h(DatePicker, { label: 'Datum', modelValue: '2026-11-27' }),
        h(LocaleProvider, { locale: 'ko-KR' }, () =>
          h(DatePicker, { label: '출발', modelValue: '2026-11-27' }),
        ),
      ]),
    );
    const [german, korean] = host.querySelectorAll('input');
    expect(german!.value).toBe('27.11.2026');
    expect(korean!.value).toBe('2026. 11. 27.');
  });

  test('the app’s tables add a language, the fallback fills in, and a ref changes them', async () => {
    const messages = ref<Record<string, PartialMessages>>({ ja: { timePicker: { hour: '時' } } });
    const { host } = mount({ locale: 'ja-JP', fallbackLocale: 'ko', messages }, () =>
      h(TimeInput, { modelValue: '19:05', hourCycle: 12 }),
    );
    const [hour, minute] = host.querySelectorAll('input');
    const period = host.querySelector('[role="radiogroup"]')!;
    expect(hour!.getAttribute('aria-label')).toBe('時');
    // What the app's Japanese leaves out comes from Korean, the fallback.
    expect(minute!.getAttribute('aria-label')).toBe('분');
    expect(period.getAttribute('aria-label')).toBe('오전 또는 오후 선택');
    messages.value = { ja: { timePicker: { hour: '時間' } } };
    await vi.waitFor(() => expect(hour!.getAttribute('aria-label')).toBe('時間'));
  });

  test('without a fallback, a language without a table gets English, with the app’s own over it', () => {
    const { host } = mount(
      { locale: 'sw', messages: { en: { timePicker: { minute: 'Minutes' } } } },
      () => h(TimeInput, { modelValue: '19:05', hourCycle: 24 }),
    );
    const [hour, minute] = host.querySelectorAll('input');
    expect([hour!.getAttribute('aria-label'), minute!.getAttribute('aria-label')]).toEqual([
      'Hour',
      'Minutes',
    ]);
  });
});
