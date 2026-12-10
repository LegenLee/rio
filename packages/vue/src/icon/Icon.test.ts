import { mdiCheck, mdiChevronLeft, mdiClockOutline, mdiHome, mdiMenuRight } from '@mdi/js';
import { describe, expect, onTestFinished, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, ref, type VNode } from 'vue';
import Button from '../button/Button.vue';
import NavigationBar from '../navigation-bar/NavigationBar.vue';
import NavigationBarItem from '../navigation-bar/NavigationBarItem.vue';
import { createRio } from '../rio/rio';
import Icon from './Icon.vue';
import type { RioIcons } from './icons';

const show = async (icon: () => VNode, icons?: RioIcons) => {
  const screen = await render(
    defineComponent(() => () => h('div', { style: { color: 'rgb(0, 128, 0)' } }, [icon()])),
    { global: { plugins: [createRio({ icons })] } },
  );
  return (screen.container as HTMLElement).querySelector<HTMLElement>('.rio-icon');
};

const symbols = (name: string) =>
  ({ type: 'ligature', name, className: 'material-symbols-outlined' }) as const;

describe('RioIcon', () => {
  test('SVG paths: 24px in the text’s color, hidden from assistive technology', async () => {
    const svg = (await show(() => h(Icon, { icon: { type: 'svg', path: mdiCheck } })))!;
    expect(svg.localName).toBe('svg');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.querySelector('path')!.getAttribute('d')).toBe(mdiCheck);
    const box = svg.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([24, 24]);
    expect(getComputedStyle(svg).fill).toBe('rgb(0, 128, 0)');
  });

  test('an icon font’s ligature: its name drawn, not in the page’s text, as tall as the box', async () => {
    const span = (await show(() =>
      h('span', { style: { '--rio-icon-size': '18px' } }, [h(Icon, { icon: symbols('home') })]),
    ))!;
    const glyph = span.firstElementChild as HTMLElement;
    expect([span.localName, span.getAttribute('aria-hidden')]).toEqual(['span', 'true']);
    expect(glyph.className).toBe('material-symbols-outlined');
    expect(glyph.textContent).toBe('');
    expect(getComputedStyle(glyph, '::before').content).toBe('"home"');
    expect(span.getBoundingClientRect().height).toBe(18);
    expect(getComputedStyle(glyph).fontSize).toBe('18px');
  });

  test('the box sizes the glyph, over the font’s own class outside any layer', async () => {
    // As Material Symbols' stylesheet writes it
    const style = document.head.appendChild(document.createElement('style'));
    style.textContent = '.material-symbols-outlined { font-size: 24px; line-height: 1.5; }';
    onTestFinished(() => style.remove());
    const span = (await show(() =>
      h('span', { style: { '--rio-icon-size': '18px' } }, [h(Icon, { icon: symbols('home') })]),
    ))!;
    const glyph = span.firstElementChild as HTMLElement;
    expect(getComputedStyle(glyph).fontSize).toBe('18px');
    expect(getComputedStyle(glyph).lineHeight).toBe('18px');
    const [box, drawn] = [span, glyph].map((element) => element.getBoundingClientRect());
    expect([drawn.top, drawn.height]).toEqual([box.top, 18]);
  });

  test('an icon font’s class, which its stylesheet draws', async () => {
    const span = (await show(() =>
      h(Icon, { icon: { type: 'class', className: 'mdi mdi-home' } }),
    ))!;
    expect(span.firstElementChild!.className).toBe('mdi mdi-home');
    expect(span.firstElementChild!.hasAttribute('data-ligature')).toBe(false);
  });

  test('a component, as from an icon library, keeping its own view box at any size', async () => {
    const Home = defineComponent(
      () => () => h('svg', { viewBox: '0 0 24 24' }, [h('path', { d: mdiHome })]),
    );
    const svg = (await show(() => h(Icon, { icon: Home })))!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.querySelector('path')!.getAttribute('d')).toBe(mdiHome);
    expect(svg.getBoundingClientRect().width).toBe(24);
    const large = (await show(() =>
      h('span', { style: { '--rio-icon-size': '48px' } }, [h(Icon, { icon: Home })]),
    ))!;
    expect(large.getAttribute('viewBox')).toBe('0 0 24 24');
    // mdiHome is 20 units wide in its 24: twice that at 48px
    expect(large.querySelector('path')!.getBoundingClientRect().width).toBeCloseTo(40, 0);
  });

  test('a name through the app’s resolve, and an alias the app gave', async () => {
    const icons: RioIcons = {
      aliases: { check: { type: 'svg', path: mdiCheck }, dropdown: 'arrow_drop_down' },
      resolve: symbols,
    };
    const named = (await show(() => h(Icon, { icon: 'home' }), icons))!;
    expect(named.firstElementChild!.getAttribute('data-ligature')).toBe('home');
    const check = (await show(() => h(Icon, { alias: 'check' }), icons))!;
    expect(check.querySelector('path')!.getAttribute('d')).toBe(mdiCheck);
    const dropdown = (await show(() => h(Icon, { alias: 'dropdown' }), icons))!;
    expect(dropdown.firstElementChild!.getAttribute('data-ligature')).toBe('arrow_drop_down');
  });

  test('right to left, an alias pointing along the line is mirrored, and nothing else', async () => {
    const svg = (path: string) => ({ type: 'svg', path }) as const;
    const icons: RioIcons = {
      aliases: {
        previous: svg(mdiChevronLeft),
        submenu: svg(mdiMenuRight),
        clock: svg(mdiClockOutline),
      },
    };
    const scales = async (dir: string) => {
      const screen = await render(
        defineComponent(
          () => () =>
            h('div', { dir }, [
              h(Icon, { alias: 'previous' }),
              h(Icon, { alias: 'submenu' }),
              h(Icon, { alias: 'clock' }),
              h(Icon, { icon: svg(mdiChevronLeft) }),
            ]),
        ),
        { global: { plugins: [createRio({ icons })] } },
      );
      const drawn = (screen.container as HTMLElement).querySelectorAll('.rio-icon');
      // Mirrored: scaled by -1 along the line
      const out = [...drawn].map((icon) => getComputedStyle(icon).scale.startsWith('-1'));
      screen.unmount();
      return out;
    };
    expect(await scales('rtl')).toEqual([true, true, false, false]);
    expect(await scales('ltr')).toEqual([false, false, false, false]);
  });

  test('an alias that no longer points along the line loses the mark', async () => {
    const icons: RioIcons = {
      aliases: {
        previous: { type: 'svg', path: mdiChevronLeft },
        clock: { type: 'svg', path: mdiClockOutline },
      },
    };
    const alias = ref<'previous' | 'clock'>('previous');
    const screen = await render(
      defineComponent(() => () => h(Icon, { alias: alias.value })),
      { global: { plugins: [createRio({ icons })] } },
    );
    const drawn = () => (screen.container as HTMLElement).querySelector('.rio-icon')!;
    expect(drawn().hasAttribute('data-mirrored')).toBe(true);
    alias.value = 'clock';
    await nextTick();
    expect(drawn().hasAttribute('data-mirrored')).toBe(false);
  });

  test('without an icon for it, nothing', async () => {
    expect(await show(() => h(Icon, { alias: 'menu' }), { aliases: {} })).toBeNull();
    expect(await show(() => h(Icon, { alias: 'menu' }))).toBeNull();
    expect(await show(() => h(Icon, { icon: 'home' }))).toBeNull();
  });
});

describe('RioIcon’s own size', () => {
  const check = { type: 'svg', path: mdiCheck } as const;
  const size = (element: Element) => {
    const box = element.getBoundingClientRect();
    return [box.width, box.height];
  };

  test('in px, for every kind of icon, over the size around it, the app’s style kept', async () => {
    const Home = defineComponent(
      () => () => h('svg', { viewBox: '0 0 24 24' }, [h('path', { d: mdiHome })]),
    );
    for (const icon of [check, symbols('home'), { type: 'class', className: 'mdi' }, Home]) {
      const drawn = (await show(() =>
        h('span', { style: { '--rio-icon-size': '18px' } }, [
          h(Icon, { icon, size: 32, style: { opacity: '0.5' } }),
        ]),
      ))!;
      expect(size(drawn)).toEqual([32, 32]);
      expect(drawn.style.opacity).toBe('0.5');
    }
    const glyph = (await show(() => h(Icon, { icon: symbols('home'), size: 32 })))!;
    expect(getComputedStyle(glyph.firstElementChild!).fontSize).toBe('32px');
    // Without it, no mark and no style
    const plain = (await show(() => h(Icon, { icon: check })))!;
    expect([plain.hasAttribute('data-sized'), plain.hasAttribute('style')]).toEqual([false, false]);
  });

  test('in a button, the icon’s box takes it too, and the button keeps its height', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', [
            h(Button, null, { default: () => 'Plain', icon: () => h(Icon, { icon: check }) }),
            h(Button, null, {
              default: () => 'Sized',
              icon: () => h(Icon, { icon: check, size: 32 }),
            }),
          ]),
      ),
    );
    const [plain, sized] = (screen.container as HTMLElement).querySelectorAll('.rio-button');
    expect(size(plain!.querySelector('.rio-icon')!)).toEqual([20, 20]);
    expect(size(sized!.querySelector('.rio-icon')!)).toEqual([32, 32]);
    expect(size(sized!.querySelector('.rio-button__icon')!)).toEqual([32, 32]);
    expect(sized!.getBoundingClientRect().height).toBe(plain!.getBoundingClientRect().height);
  });

  test('in a navigation bar’s destination, through its badge, the icon’s box takes it too', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(NavigationBar, { modelValue: 'inbox' }, () => [
            h(NavigationBarItem, { value: 'inbox', label: 'Inbox', badge: 3 }, () =>
              h(Icon, { icon: check, size: 32 }),
            ),
          ]),
      ),
    );
    const item = (screen.container as HTMLElement).querySelector('.rio-navigation-bar__icon')!;
    expect(item.querySelector('.rio-badge')).not.toBeNull();
    expect(size(item.querySelector('.rio-icon')!)).toEqual([32, 32]);
    expect(size(item)).toEqual([32, 32]);
  });
});
