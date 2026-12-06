import { createColorScheme, createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, type VNode } from 'vue';
import Divider from './Divider.vue';

const SOURCE = '#6750a4';
const theme = createThemeVariables({ sourceColor: SOURCE });
const scheme = createColorScheme({ sourceColor: SOURCE });
const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

const show = async (content: () => VNode[], row = false) => {
  await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            class: 'box',
            style: {
              ...theme,
              inlineSize: '300px',
              blockSize: '100px',
              ...(row ? { display: 'flex' } : {}),
            },
          },
          content(),
        ),
    ),
  );
  const box = document.querySelector('.box')!.getBoundingClientRect();
  const dividers = [...document.querySelectorAll<HTMLElement>('.rio-divider')].map((divider) =>
    divider.getBoundingClientRect(),
  );
  return { box, dividers, elements: [...document.querySelectorAll<HTMLElement>('.rio-divider')] };
};

describe('RioDivider', () => {
  test('a 1px line on outline variant, full width, decorative', async () => {
    const { box, dividers, elements } = await show(() => [h(Divider)]);
    expect([dividers[0]!.width, dividers[0]!.height]).toEqual([box.width, 1]);
    expect(getComputedStyle(elements[0]!).backgroundColor).toBe(rgb(scheme.outlineVariant));
    expect(elements[0]!.hasAttribute('role')).toBe(false);
  });

  test('inset 16px at the start, or at both ends; right to left, from the right', async () => {
    const { box, dividers } = await show(() => [
      h(Divider, { inset: 'start' }),
      h(Divider, { inset: 'middle' }),
      h('div', { dir: 'rtl' }, [h(Divider, { inset: 'start' })]),
    ]);
    expect([dividers[0]!.left - box.left, box.right - dividers[0]!.right]).toEqual([16, 0]);
    expect([dividers[1]!.left - box.left, box.right - dividers[1]!.right]).toEqual([16, 16]);
    expect([dividers[2]!.left - box.left, box.right - dividers[2]!.right]).toEqual([0, 16]);
  });

  test('--rio-divider-inset sets another inset, as to line up with text after an icon', async () => {
    const { box, dividers } = await show(() => [
      h(Divider, { inset: 'start', style: { '--rio-divider-inset': '72px' } }),
      h(Divider, { inset: 'middle', style: { '--rio-divider-inset': '24px' } }),
    ]);
    expect([dividers[0]!.left - box.left, box.right - dividers[0]!.right]).toEqual([72, 0]);
    expect([dividers[1]!.left - box.left, box.right - dividers[1]!.right]).toEqual([24, 24]);
  });

  test('vertical, down a flex row; an app’s own role and orientation reach it', async () => {
    const { box, dividers, elements } = await show(
      () => [
        h('span', null, 'Text'),
        h(Divider, {
          orientation: 'vertical',
          inset: 'middle',
          role: 'separator',
          'aria-orientation': 'vertical',
        }),
      ],
      true,
    );
    expect([dividers[0]!.width, dividers[0]!.height]).toEqual([1, box.height - 32]);
    expect(elements[0]!.getAttribute('aria-orientation')).toBe('vertical');
  });
});
