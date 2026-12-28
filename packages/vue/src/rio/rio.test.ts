import type { PartialMessages, TimePickerMessages } from '@rio-m3e/core';
import { RIO_LAYER_ORDER, createThemeCss, createThemeVariables } from '@rio-m3e/tokens';
import { beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import { createApp, defineComponent, h, ref, type Component } from 'vue';
import DatePicker from '../date-picker/DatePicker.vue';
import LocaleProvider from '../locale/LocaleProvider.vue';
import { useLocale, useMessages } from '../locale/locale';
import Button from '../button/Button.vue';
import ThemeProvider from '../theme/ThemeProvider.vue';
import NavigationBar from '../navigation-bar/NavigationBar.vue';
import NavigationBarItem from '../navigation-bar/NavigationBarItem.vue';
import TimeInput from '../time-picker/TimeInput.vue';
import { createRio, type RioOptions, type RioThemeOptions, type RioUtilities } from './rio';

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

/** The root's value of a property, as the page's styles have it */
const computed = (name: string) => getComputedStyle(root).getPropertyValue(name).trim();
/** A stylesheet of the page's own, outside any layer, taken off when the test ends */
const pageStyle = (css: string) => {
  const style = document.head.appendChild(document.createElement('style'));
  style.textContent = css;
  onTestFinished(() => style.remove());
};

// What the theme writes is `attachThemeSheet`'s, tested in @rio-m3e/tokens; these check the wiring.
describe('createRio, the theme', () => {
  test('is in the page before the app mounts, following the system’s light or dark', () => {
    let seen = '';
    const { unmount } = mount(
      { theme: { sourceColor: '#6750a4' } },
      defineComponent(() => {
        seen = computedPrimary();
        return () => null;
      }),
    );
    expect(seen).toBe(primary('#6750a4'));
    expect(getComputedStyle(root).colorScheme).toBe('light dark');
    // In a stylesheet, not on the root, where it would win over the page's styles
    expect(root.getAttribute('style')).toBeNull();
    // Unmounting takes it off again.
    unmount();
    expect(computedPrimary()).toBe('');
    expect(getComputedStyle(root).colorScheme).toBe('normal');
  });

  test('the page’s own styles win over it: its variables and its color-scheme', () => {
    mount({ theme: { sourceColor: '#6750a4' } });
    pageStyle(':root { --rio-color-primary: #006a6a; color-scheme: dark; }');
    expect(computedPrimary()).toBe('#006a6a');
    expect(getComputedStyle(root).colorScheme).toBe('dark');
  });

  test('a ref writes it again as it changes; taken away, the default one is left', async () => {
    const theme = ref<RioThemeOptions | undefined>({ sourceColor: '#006a6a' });
    mount({ theme });
    theme.value = { sourceColor: '#00639b', colorScheme: 'dark' };
    await vi.waitFor(() => expect(computedPrimary()).toBe(primary('#00639b')));
    expect(getComputedStyle(root).colorScheme).toBe('dark');
    theme.value = undefined;
    await vi.waitFor(() => expect(computedPrimary()).toBe(primary('#6750a4')));
    expect(getComputedStyle(root).colorScheme).toBe('light dark');
    theme.value = { sourceColor: '#006a6a' };
    await vi.waitFor(() => expect(computedPrimary()).toBe(primary('#006a6a')));
  });

  test('a theme without a source color takes the default one, #6750a4', () => {
    mount({ theme: { colorScheme: 'dark' } });
    expect(computedPrimary()).toBe(primary('#6750a4'));
    expect(getComputedStyle(root).colorScheme).toBe('dark');
  });

  test('css: the stylesheet the page gets, for server rendering', () => {
    const css = createRio({ theme: { sourceColor: '#6750a4' } }).css;
    expect(css).toBe(createThemeCss({ sourceColor: '#6750a4', languageHeight: 'small' }));
    expect(css.startsWith(`${RIO_LAYER_ORDER}\n\n@layer rio.theme {\n  :root {\n`)).toBe(true);
    // Without a theme, the default one, in a layer inside rio.theme, its line heights the
    // language's; with false, none
    expect(createRio({ locale: 'ko' }).css).toBe(
      createThemeCss({ languageHeight: 'medium' }).replace(
        '@layer rio.theme {',
        '@layer rio.theme.default {',
      ),
    );
    expect(createRio({ theme: false }).css).toBe('');
  });

  test('css is what the app writes as it installs Rio, so a server’s page agrees', () => {
    /** The rules of a stylesheet, as the browser reads them */
    const rules = (sheet: CSSStyleSheet) => [...sheet.cssRules].map((rule) => rule.cssText);
    for (const options of [
      { locale: 'ko' },
      { theme: { sourceColor: '#006a6a' }, locale: 'en' },
      { reset: true },
      { utilities: true },
    ]) {
      const rio = createRio(options);
      const app = createApp({ render: () => null });
      app.use(rio);
      const host = document.body.appendChild(document.createElement('div'));
      app.mount(host);
      const served = new CSSStyleSheet();
      served.replaceSync(rio.css);
      expect(rules(document.adoptedStyleSheets.at(-1)!)).toEqual(rules(served));
      app.unmount();
      host.remove();
    }
  });

  test('a theme the page writes itself, in rio.theme, wins over the default one', () => {
    pageStyle(createThemeCss({ sourceColor: '#006a6a', colorScheme: 'light' }));
    mount({});
    expect(computedPrimary()).toBe(primary('#006a6a'));
    expect(getComputedStyle(root).colorScheme).toBe('light');
    // The app's own theme, given to createRio, is the page's: it wins as it did.
    const { unmount } = mount({ theme: { sourceColor: '#00639b' } });
    expect(computedPrimary()).toBe(primary('#00639b'));
    unmount();
    expect(computedPrimary()).toBe(primary('#006a6a'));
  });

  test('the line heights follow the language’s script, unless the theme gives its own', async () => {
    const lineHeight = () => computed('--rio-typescale-body-large-line-height');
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

  test('without a theme, the default one: following the system, the language’s line heights', () => {
    const { unmount } = mount({ locale: 'ko' });
    expect(computedPrimary()).toBe(primary('#6750a4'));
    expect(getComputedStyle(root).colorScheme).toBe('light dark');
    expect(computed('--rio-typescale-body-large-line-height')).toBe('1.6875rem');
    unmount();
    expect(computedPrimary()).toBe('');
    expect(getComputedStyle(root).colorScheme).toBe('normal');
  });

  test('the page’s own color-scheme wins over the default theme’s', () => {
    mount({});
    pageStyle(':root { color-scheme: dark; }');
    expect(getComputedStyle(root).colorScheme).toBe('dark');
  });

  test('a color-scheme in a layer before rio needs a theme with colorScheme: false', () => {
    // First in the page, so its order of layers is the page's
    const style = document.createElement('style');
    style.textContent = '@layer page, rio; @layer page { :root { color-scheme: dark; } }';
    document.head.prepend(style);
    onTestFinished(() => style.remove());
    const defaults = mount({});
    expect(getComputedStyle(root).colorScheme).toBe('light dark');
    defaults.unmount();
    const own = mount({ theme: { colorScheme: false } });
    expect(computedPrimary()).toBe(primary('#6750a4'));
    expect(getComputedStyle(root).colorScheme).toBe('dark');
    own.unmount();
    mount({ theme: false });
    expect(getComputedStyle(root).colorScheme).toBe('dark');
  });

  test('false writes none', () => {
    mount({ theme: false });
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

describe('createRio, the reset', () => {
  // Vitest's page has a reset of its own, outside any layer, which would win over what is tested.
  beforeEach(() => {
    const own = [...document.styleSheets].filter((sheet) =>
      [...sheet.cssRules].some((rule) => 'selectorText' in rule && rule.selectorText === 'body'),
    );
    for (const sheet of own) sheet.disabled = true;
    return () => {
      for (const sheet of own) sheet.disabled = false;
    };
  });

  /** The margins and paddings of the root and the body, as the page's styles have them */
  const spacing = () =>
    [root, document.body].map((element) => {
      const { margin, padding } = getComputedStyle(element);
      return `${margin} ${padding}`;
    });
  /** As a browser has them on its own */
  const BROWSER = ['0px 0px', '8px 0px'];
  const RESET = ['0px 0px', '0px 0px'];

  test('takes the margin and the padding off the page before the app mounts; not without it', () => {
    expect(spacing()).toEqual(BROWSER);
    for (const reset of [undefined, false]) {
      const { unmount } = mount({ reset });
      expect(spacing()).toEqual(BROWSER);
      unmount();
    }
    let seen: string[] = [];
    const { unmount } = mount(
      { reset: true },
      defineComponent(() => {
        seen = spacing();
        return () => null;
      }),
    );
    expect(seen).toEqual(RESET);
    // Beside the theme
    expect(computedPrimary()).toBe(primary('#6750a4'));
    // Unmounting takes it off again.
    unmount();
    expect(spacing()).toEqual(BROWSER);
  });

  test('a ref puts it on and takes it off', async () => {
    const reset = ref(false);
    mount({ reset });
    expect(spacing()).toEqual(BROWSER);
    reset.value = true;
    await vi.waitFor(() => expect(spacing()).toEqual(RESET));
    reset.value = false;
    await vi.waitFor(() => expect(spacing()).toEqual(BROWSER));
  });

  test('the page’s styles outside any layer, or in one after rio, win; in one before, lose', () => {
    // First in the page, so its order of layers is the page's
    const style = document.createElement('style');
    document.head.prepend(style);
    onTestFinished(() => style.remove());
    const { unmount } = mount({ reset: true });
    style.textContent = 'html { padding: 4px; } body { margin: 16px; padding: 24px; }';
    expect(spacing()).toEqual(['0px 4px', '16px 24px']);
    unmount();
    const bodyIn = (layer: string) => {
      style.textContent = `@layer before, rio, after; @layer ${layer} { body { margin: 16px; } }`;
      const { unmount } = mount({ reset: true });
      const { margin } = getComputedStyle(document.body);
      unmount();
      return margin;
    };
    expect(bodyIn('after')).toBe('16px');
    expect(bodyIn('before')).toBe('0px');
  });

  test('css holds it, for server rendering, with `theme: false` too, as the app writes it', () => {
    const layer = '@layer rio.reset {';
    expect(createRio().css).not.toContain(layer);
    const rio = createRio({ theme: { sourceColor: '#6750a4' }, reset: true });
    expect(rio.css).toContain(layer);
    expect(rio.css).toContain('--rio-color-primary: ');
    const css = createRio({ theme: false, reset: true }).css;
    expect(css.startsWith(`${RIO_LAYER_ORDER}\n\n${layer}`)).toBe(true);
    expect(css).not.toContain('--rio-');
    // A server's page, before the app
    pageStyle(css);
    expect(spacing()).toEqual(RESET);
    mount({ theme: false, reset: true });
    expect(spacing()).toEqual(RESET);
    expect(computedPrimary()).toBe('');
  });

  test('where the document can’t adopt a stylesheet, as jsdom’s, in a <style>', () => {
    vi.stubGlobal('CSSStyleSheet', undefined);
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
    const { unmount } = mount({ reset: true });
    expect(spacing()).toEqual(RESET);
    unmount();
    expect(spacing()).toEqual(BROWSER);
  });

  test('reset.css, which an app imports in place of the option, does the same', async () => {
    const { default: css } = await import('../../reset.css?inline');
    expect(spacing()).toEqual(BROWSER);
    pageStyle(css);
    expect(spacing()).toEqual(RESET);
  });
});

describe('createRio, the utility classes', () => {
  const NAMES = 'typography-body-small elevation-1 rounded-medium';
  const theme = { sourceColor: '#6750a4' };
  /** What the classes set on an element, as the page's styles have it */
  const looks = (element: Element) => {
    const { fontSize, letterSpacing, boxShadow, borderRadius } = getComputedStyle(element);
    return { fontSize, letterSpacing, boxShadow, borderRadius };
  };
  /** Mounts an element of the app's with the classes, or with `attrs` over them */
  const mountText = (options: RioOptions, attrs: Record<string, unknown> = {}) => {
    const { host, unmount } = mount({ theme, ...options }, () =>
      h('p', { class: NAMES, ...attrs }),
    );
    return { text: host.querySelector('p')!, unmount };
  };
  const PLAIN = {
    fontSize: '16px',
    letterSpacing: 'normal',
    boxShadow: 'none',
    borderRadius: '0px',
  };

  test('none without the option; every one with `true`; or those asked for', () => {
    for (const utilities of [undefined, null, false, {}]) {
      const { text, unmount } = mountText({ utilities });
      expect(looks(text)).toEqual(PLAIN);
      unmount();
    }
    const { text, unmount } = mountText({ utilities: true });
    const all = looks(text);
    expect(all).toMatchObject({
      fontSize: '12px',
      letterSpacing: '0.4px',
      borderRadius: '12px',
    });
    // As the variables give them, written out
    const { text: written } = mountText(
      {},
      {
        class: '',
        style: {
          font: 'var(--rio-typescale-body-small)',
          letterSpacing: 'var(--rio-typescale-body-small-tracking)',
          boxShadow: 'var(--rio-elevation-level1)',
          borderRadius: 'var(--rio-shape-corner-medium)',
        },
      },
    );
    expect(all).toEqual(looks(written));
    expect(all.boxShadow).not.toBe('none');
    unmount();

    const { text: some } = mountText({ utilities: { elevation: true, rounded: true } });
    expect(looks(some)).toEqual({ ...all, fontSize: '16px', letterSpacing: 'normal' });
  });

  test('a ref puts them on and takes them off', async () => {
    const utilities = ref<RioUtilities | boolean | null>(null);
    const { text } = mountText({ utilities });
    expect(looks(text)).toEqual(PLAIN);
    utilities.value = { rounded: true };
    await vi.waitFor(() => expect(looks(text)).toEqual({ ...PLAIN, borderRadius: '12px' }));
    utilities.value = null;
    await vi.waitFor(() => expect(looks(text)).toEqual(PLAIN));
  });

  test('the app’s styles outside any layer, inline, or in one after rio win; in one before, lose', () => {
    // First in the page, so its order of layers is the page's
    const style = document.createElement('style');
    document.head.prepend(style);
    onTestFinished(() => style.remove());
    const radius = (css: string, attrs = {}) => {
      style.textContent = css;
      const { text, unmount } = mountText({ utilities: true }, attrs);
      const { borderRadius } = getComputedStyle(text);
      unmount();
      return borderRadius;
    };
    expect(radius('')).toBe('12px');
    // Whatever its specificity
    expect(radius(':where(p) { border-radius: 3px; }')).toBe('3px');
    expect(radius('', { style: { borderRadius: '3px' } })).toBe('3px');
    const order = '@layer before, rio, after;';
    expect(radius(`${order} @layer after { :where(p) { border-radius: 3px; } }`)).toBe('3px');
    expect(radius(`${order} @layer before { p { border-radius: 3px; } }`)).toBe('12px');
  });

  test('under a theme provider, they take its theme', () => {
    const { host } = mount({ theme, utilities: true }, () =>
      h(ThemeProvider, { theme: { shapes: { medium: 5 } } }, () => h('p', { class: NAMES })),
    );
    expect(getComputedStyle(host.querySelector('p')!).borderRadius).toBe('5px');
  });

  /** The background and the text color of an element, or as the variables of the roles give them */
  const colors = (element: Element) => {
    const { backgroundColor, color } = getComputedStyle(element);
    return [backgroundColor, color];
  };
  const roles = (near: Element, background: string, text: string) => {
    const probe = near.parentElement!.appendChild(document.createElement('i'));
    probe.style.cssText = `background: var(--rio-color-${background}); color: var(--rio-color-${text})`;
    const seen = colors(probe);
    probe.remove();
    return seen;
  };
  /** Mounts an element with each of the classes given */
  const mountEach = (options: RioOptions, classes: string[]) => {
    const { host } = mount(options, () => classes.map((name) => h('p', { class: name })));
    return [...host.querySelectorAll('p')];
  };

  test('a background brings its text color; a text color on it wins, a static color’s too', () => {
    const [plain, text, onStatic, ofStatic, container] = mountEach(
      { theme: { ...theme, staticColors: { success: '#2e7d32' } }, utilities: { color: true } },
      [
        'bg-primary-container',
        'text-error bg-primary-container',
        'text-error bg-success',
        'text-success bg-primary',
        'bg-success-container',
      ],
    );
    expect(colors(plain!)).toEqual(roles(plain!, 'primary-container', 'on-primary-container'));
    expect(colors(text!)).toEqual(roles(text!, 'primary-container', 'error'));
    expect(colors(onStatic!)).toEqual(roles(onStatic!, 'success', 'error'));
    expect(colors(ofStatic!)).toEqual(roles(ofStatic!, 'primary', 'success'));
    expect(colors(container!)).toEqual(
      roles(container!, 'success-container', 'on-success-container'),
    );
    expect(
      new Set([plain, text, onStatic, ofStatic, container].map((p) => `${colors(p!)}`)).size,
    ).toBe(5);
  });

  test('a static color the theme gains or loses gains or loses its classes', async () => {
    const appTheme = ref<RioThemeOptions>(theme);
    const [p] = mountEach({ theme: appTheme, utilities: { color: true } }, ['bg-success']);
    const none = colors(p!);
    expect(none[0]).toBe('rgba(0, 0, 0, 0)');
    appTheme.value = { ...theme, staticColors: { success: '#2e7d32' } };
    await vi.waitFor(() => expect(colors(p!)).not.toEqual(none));
    expect(colors(p!)).toEqual(roles(p!, 'success', 'on-success'));
    appTheme.value = theme;
    await vi.waitFor(() => expect(colors(p!)).toEqual(none));
  });

  test('under a theme provider, the colors are its own, a static color’s of the app’s too', () => {
    const names = ['bg-primary', 'bg-success', 'bg-info'];
    const own = { sourceColor: '#006a6a', staticColors: { success: '#b3261e', info: '#0061a4' } };
    const { host } = mount(
      { theme: { ...theme, staticColors: { success: '#2e7d32' } }, utilities: { color: true } },
      () => [
        h(
          'div',
          names.map((name) => h('p', { class: name })),
        ),
        h(ThemeProvider, { theme: own }, () => names.map((name) => h('p', { class: name }))),
      ],
    );
    const [primary, success, info, nestedPrimary, nestedSuccess, nestedInfo] = [
      ...host.querySelectorAll('p'),
    ].map(colors);
    const inner = host.querySelectorAll('p')[3]!;
    expect(nestedPrimary).toEqual(roles(inner, 'primary', 'on-primary'));
    expect(nestedPrimary).not.toEqual(primary);
    expect(nestedSuccess).toEqual(roles(inner, 'success', 'on-success'));
    expect(nestedSuccess).not.toEqual(success);
    // The app's theme has no such color, so there is no class.
    expect(info![0]).toBe('rgba(0, 0, 0, 0)');
    expect(nestedInfo![0]).toBe('rgba(0, 0, 0, 0)');
  });

  test('on a component, they win over its variant and shape, through a press; the app’s win over them', async () => {
    const { host } = mount({ theme, utilities: true }, () => [
      h(Button, { variant: 'elevated', class: 'rounded-medium elevation-3' }, () => 'Save'),
      h(Button, { class: 'rounded-medium', style: { borderRadius: '3px' } }, () => 'Send'),
      h('p', { class: 'elevation-3' }),
    ]);
    const buttons = [...host.querySelectorAll('button')];
    const shadow = getComputedStyle(host.querySelector('p')!).boxShadow;
    const seen = new Set<string>();
    let frame = requestAnimationFrame(function record() {
      seen.add(
        [
          ...buttons.map((button) => getComputedStyle(button).borderRadius),
          getComputedStyle(buttons[0]!).boxShadow === shadow,
        ].join(),
      );
      frame = requestAnimationFrame(record);
    });
    const press = { bubbles: true, isPrimary: true, buttons: 1, pointerId: 1 };
    for (const type of ['pointerdown', 'pointerup']) {
      for (const button of buttons) button.dispatchEvent(new PointerEvent(type, press));
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
    cancelAnimationFrame(frame);
    expect([...seen]).toEqual(['12px,3px,true']);
  });

  test('on a component, the color classes win over its `color`, and the app’s styles over them', () => {
    const { host } = mount({ theme, utilities: { color: true } }, () => [
      h(Button, { color: 'tertiary', class: 'bg-error-container' }, () => 'Save'),
      h(Button, { class: 'bg-error-container', style: { color: 'rgb(1, 2, 3)' } }, () => 'Send'),
    ]);
    const [save, send] = [...host.querySelectorAll('button')];
    const expected = roles(save!, 'error-container', 'on-error-container');
    expect(colors(save!)).toEqual(expected);
    expect(colors(send!)).toEqual([expected[0], 'rgb(1, 2, 3)']);
  });

  test('css holds them, for server rendering, with `theme: false` too', () => {
    const layer = '@layer rio.utilities {';
    expect(createRio().css).not.toContain(layer);
    expect(createRio({ utilities: true }).css).toContain(layer);
    const css = createRio({ theme: false, utilities: { rounded: true } }).css;
    expect(css.startsWith(`${RIO_LAYER_ORDER}\n\n${layer}`)).toBe(true);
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

  test('a RioLocaleProvider without a locale leaves the one around it', () => {
    const { host } = mount({ locale: 'de-DE' }, () =>
      h(LocaleProvider, null, () => h(DatePicker, { label: 'Datum', modelValue: '2026-11-27' })),
    );
    expect(host.querySelector('input')!.value).toBe('27.11.2026');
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

  test('a component’s `messages` replace any of them; one given as undefined leaves the one under it', async () => {
    const own = ref<Partial<TimePickerMessages>>({ hour: 'Own hour', minute: undefined });
    const { host } = mount(
      { locale: 'en', messages: { en: { timePicker: { hour: 'App hour' } } } },
      () => h(TimeInput, { modelValue: '19:05', hourCycle: 24, messages: own.value }),
    );
    const labels = () =>
      [...host.querySelectorAll('input')].map((input) => input.getAttribute('aria-label'));
    // The minute's is Rio's, and then the hour's the app's.
    expect(labels()).toEqual(['Own hour', 'Minute']);
    own.value = { hour: undefined, minute: 'Own minute' };
    await vi.waitFor(() => expect(labels()).toEqual(['App hour', 'Own minute']));
  });

  test('a component’s `messages` written anew render the items inside only as the text changes', async () => {
    const word = ref('새 소식');
    const appRenders = ref(0);
    const updated = new Set<string | undefined>();
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() => [
      h('output', appRenders.value),
      h(NavigationBar, { modelValue: 'a', messages: { newNotification: word.value } }, () =>
        h(NavigationBarItem, { value: 'a', label: '받은편지함', badge: true }),
      ),
    ]);
    app.use(createRio({ locale: 'ko' }));
    app.mixin({
      updated() {
        updated.add(this.$options.__name);
      },
    });
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const name = () => host.querySelector('[aria-label*="받은편지함"]')?.getAttribute('aria-label');
    expect(name()).toBe('받은편지함, 새 소식');
    appRenders.value++;
    await vi.waitFor(() => expect(host.querySelector('output')!.textContent).toBe('1'));
    // The bar takes a new object, as any prop's; what draws the item reads the same text.
    expect([...updated]).toContain('NavigationBar');
    expect([...updated]).not.toContain('DestinationItem');
    word.value = '새 메일';
    await vi.waitFor(() => expect(name()).toBe('받은편지함, 새 메일'));
    expect([...updated]).toContain('DestinationItem');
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

describe('RioLocaleProvider’s messages', () => {
  /** A table with the names of a time input's fields, in one language */
  const table = (tag: string, timePicker: PartialMessages['timePicker']) => ({
    [tag]: { timePicker },
  });
  const input = (props: Record<string, unknown> = {}) =>
    h(TimeInput, { modelValue: '19:05', hourCycle: 24, ...props });
  const labels = (host: Element) =>
    [...host.querySelectorAll('input')].map((field) => field.getAttribute('aria-label'));

  test('go over the app’s, an inner provider’s over an outer’s, and a component’s own over all', () => {
    const { host } = mount(
      {
        locale: 'ko',
        messages: table('ko', { hour: '앱의 시', minute: '앱의 분' }),
      },
      () => [
        input(),
        h(LocaleProvider, { messages: table('ko', { hour: '바깥 시' }) }, () => [
          input(),
          h(LocaleProvider, { messages: table('ko', { minute: '안쪽 분' }) }, () => [
            input(),
            input({ messages: { hour: '제 시' } }),
          ]),
        ]),
      ],
    );
    expect(labels(host)).toEqual([
      '앱의 시',
      '앱의 분',
      '바깥 시',
      '앱의 분',
      '바깥 시',
      '안쪽 분',
      '제 시',
      '안쪽 분',
    ]);
  });

  test('an inner provider’s for a language go over an outer’s for its region', () => {
    const { host } = mount({ locale: 'en-GB', messages: table('en-GB', { hour: 'App' }) }, () =>
      h(LocaleProvider, { messages: table('en-GB', { hour: 'Outer', minute: 'Outer' }) }, () =>
        h(LocaleProvider, { messages: table('en', { hour: 'Inner' }) }, () => input()),
      ),
    );
    expect(labels(host)).toEqual(['Inner', 'Outer']);
  });

  test('with a `locale`, they are in that language; with one alone, the messages around stay', () => {
    const messages = { ...table('ko', { hour: '앱의 시' }), ...table('en', { hour: 'App hour' }) };
    const { host } = mount({ locale: 'ko', messages }, () => [
      h(LocaleProvider, { locale: 'en' }, () => input()),
      h(LocaleProvider, { locale: 'en', messages: table('en', { hour: 'Inner hour' }) }, () => [
        input(),
        // A component's own language takes its table.
        input({ locale: 'ko' }),
      ]),
    ]);
    expect(labels(host)).toEqual(['App hour', 'Minute', 'Inner hour', 'Minute', '앱의 시', '분']);
  });

  test('take the app’s fallback language', () => {
    const { host } = mount({ locale: 'ja', fallbackLocale: 'ko' }, () =>
      h(LocaleProvider, { messages: table('ja', { hour: '時' }) }, () => input()),
    );
    expect(labels(host)).toEqual(['時', '분']);
  });

  test('given as null, which Vue lets through, leave the messages around', () => {
    const messages = null as unknown as undefined;
    const { host } = mount({ locale: 'ko', messages }, () =>
      h(LocaleProvider, { messages: table('ko', { hour: '바깥 시' }) }, () =>
        h(LocaleProvider, { messages }, () => input()),
      ),
    );
    expect(labels(host)).toEqual(['바깥 시', '분']);
  });

  test('written anew on each render, as with `t()`, render what is inside only as the text changes', async () => {
    const hour = ref('시');
    const appRenders = ref(0);
    const rendered = vi.fn();
    const Hour = defineComponent(() => {
      const text = useMessages(
        'timePicker',
        useLocale(() => undefined),
        () => undefined,
      );
      return () => {
        rendered(text.value.hour);
        return text.value.hour;
      };
    });
    const { host } = mount({ locale: 'ko' }, () => [
      h('output', appRenders.value),
      h(LocaleProvider, { messages: table('ko', { hour: hour.value }) }, () => h(Hour)),
    ]);
    appRenders.value++;
    await vi.waitFor(() => expect(host.querySelector('output')!.textContent).toBe('1'));
    expect(rendered.mock.calls).toEqual([['시']]);
    hour.value = '시각';
    await vi.waitFor(() => expect(rendered.mock.calls).toEqual([['시'], ['시각']]));
  });

  test('without `createRio`, and as they change', async () => {
    const outer = ref<Record<string, PartialMessages> | undefined>(table('en', { hour: 'Outer' }));
    const inner = ref<Record<string, PartialMessages> | undefined>();
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(() =>
      h(LocaleProvider, { locale: 'en', messages: outer.value }, () =>
        h(LocaleProvider, { messages: inner.value }, () => input()),
      ),
    );
    app.mount(host);
    onTestFinished(() => {
      app.unmount();
      host.remove();
    });
    const areNamed = (...names: string[]) => vi.waitFor(() => expect(labels(host)).toEqual(names));
    await areNamed('Outer', 'Minute');
    inner.value = table('en', { hour: undefined, minute: 'Inner' });
    await areNamed('Outer', 'Inner');
    outer.value = table('en', { hour: 'Changed' });
    await areNamed('Changed', 'Inner');
    outer.value = undefined;
    inner.value = undefined;
    await areNamed('Hour', 'Minute');
  });
});
