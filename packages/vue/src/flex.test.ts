// The components of a fixed size, in an app's flex boxes: beside content with `flex: auto`, which
// starts at its whole size, the column or row shrinks what is in it, and they keep their size. Each
// case compares the component with itself beside content with `flex: 1`, which starts at nothing.
import { mdiPlus } from '@mdi/js';
import type { ToolbarProps } from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, type VNode } from 'vue';
import Button from './button/Button.vue';
import ButtonGroup from './button-group/ButtonGroup.vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import ChipSet from './chip/ChipSet.vue';
import FilterChip from './chip/FilterChip.vue';
import InputChip from './chip/InputChip.vue';
import Fab from './fab/Fab.vue';
import FabMenu from './fab-menu/FabMenu.vue';
import FabMenuItem from './fab-menu/FabMenuItem.vue';
import RioIcon from './icon/Icon.vue';
import IconButton from './icon-button/IconButton.vue';
import CircularProgress from './progress/CircularProgress.vue';
import LinearProgress from './progress/LinearProgress.vue';
import RangeSlider from './slider/RangeSlider.vue';
import Slider from './slider/Slider.vue';
import Toolbar from './toolbar/Toolbar.vue';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const icon = () => h(RioIcon, { icon: { type: 'svg', path: mdiPlus } });

type Direction = 'column' | 'row';

/** The component's size along a 480 × 400px flex box, after long content with the given `flex` */
const sizeBeside = async (flex: '1' | 'auto', direction: Direction, component: () => VNode) => {
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            'data-testid': 'box',
            style: {
              ...theme,
              display: 'flex',
              flexDirection: direction,
              inlineSize: '480px',
              blockSize: '400px',
            },
          },
          [
            h('div', { style: { flex, minInlineSize: 0, minBlockSize: 0, overflow: 'auto' } }, [
              h('div', { style: { inlineSize: '2000px', blockSize: '2000px' } }),
            ]),
            component(),
          ],
        ),
    ),
  );
  // An overflow menu takes the items that don't fit a frame later.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const { width, height } = screen
    .getByTestId('box')
    .element()
    .children[1]!.getBoundingClientRect();
  screen.unmount();
  return direction === 'column' ? height : width;
};

const chips = () => ['One', 'Two', 'Three'].map((name) => h(FilterChip, { key: name }, () => name));

const vertical: ToolbarProps = { type: 'floating', orientation: 'vertical' };
const fab = { fab: () => h(Fab, { label: 'Add' }, icon) };
const toolbar = (props: ToolbarProps & { overflow?: boolean }, count = 2, slots = {}) =>
  h(
    Toolbar,
    { 'aria-label': 'Formatting', ...props },
    {
      default: () =>
        Array.from({ length: count }, (_, i) =>
          h(IconButton, { key: i, label: `Item ${i + 1}` }, icon),
        ),
      ...slots,
    },
  );

const both: Direction[] = ['column', 'row'];
const cases: [name: string, directions: Direction[], component: () => VNode][] = [
  ['a button', ['column'], () => h(Button, null, () => 'Save')],
  ['a large button', ['column'], () => h(Button, { size: 'large' }, () => 'Save')],
  ['a dense button', ['column'], () => h(Button, { density: -1 }, () => 'Save')],
  ['an icon button', both, () => h(IconButton, { label: 'Add' }, icon)],
  [
    'a button group',
    both,
    () =>
      h(ButtonGroup, null, () => [
        h(IconButton, { label: 'Undo' }, icon),
        h(IconButton, { label: 'Redo' }, icon),
      ]),
  ],
  ['a FAB', both, () => h(Fab, { label: 'Add' }, icon)],
  ['an extended FAB', both, () => h(Fab, { label: 'Compose', extended: true }, icon)],
  [
    'a FAB menu',
    both,
    () => h(FabMenu, { label: 'Add' }, { icon, default: () => h(FabMenuItem, { label: 'Note' }) }),
  ],
  ['a filter chip', ['column'], () => h(FilterChip, null, () => 'Vegan')],
  ['an input chip', ['column'], () => h(InputChip, null, () => 'Ada')],
  ['an assist chip', ['column'], () => h(BaselineAssistChip, null, () => 'Call')],
  [
    'a chip set that scrolls',
    ['column'],
    () => h(ChipSet, { scroll: true, 'aria-label': 'Filters' }, chips),
  ],
  ['a slider', ['column'], () => h(Slider, { 'aria-label': 'Volume' })],
  ['an xlarge slider', ['column'], () => h(Slider, { 'aria-label': 'Volume', size: 'xlarge' })],
  ['a vertical slider', ['row'], () => h(Slider, { 'aria-label': 'Volume', vertical: true })],
  ['a range slider', ['column'], () => h(RangeSlider, { 'aria-label': 'Price' })],
  ['a linear progress', ['column'], () => h(LinearProgress, { value: 0.4, 'aria-label': 'Copy' })],
  [
    'a wavy linear progress',
    ['column'],
    () => h(LinearProgress, { value: 0.4, wavy: true, 'aria-label': 'Copy' }),
  ],
  ['a circular progress', both, () => h(CircularProgress, { value: 0.4, 'aria-label': 'Copy' })],
  ['a docked toolbar', ['column'], () => toolbar({ type: 'docked' })],
  ['a floating toolbar', ['column'], () => toolbar({ type: 'floating' })],
  ['a vertical toolbar', ['row'], () => toolbar(vertical)],
  ['a vertical toolbar with a FAB', ['column'], () => toolbar(vertical, 2, fab)],
  [
    'a vertical toolbar with a FAB and an overflow menu',
    ['column'],
    () => toolbar({ ...vertical, overflow: true }, 8, fab),
  ],
];

describe('beside long content in a flex box', () => {
  test.each(
    cases.flatMap(([name, directions, component]) =>
      directions.map((direction) => [name, direction, component] as const),
    ),
  )('%s keeps its size in a %s', async (_, direction, component) => {
    const size = await sizeBeside('1', direction, component);
    expect(size).toBeGreaterThan(0);
    expect(await sizeBeside('auto', direction, component)).toBe(size);
  });

  test('a button as wide as the row still gives way', async () => {
    const wide = () => h(Button, { style: { inlineSize: '100%' } }, () => 'Save');
    expect(await sizeBeside('auto', 'row', wide)).toBeLessThan(480);
  });

  test('a vertical slider is as tall as the app makes it', async () => {
    const short = () =>
      h(Slider, {
        'aria-label': 'Volume',
        vertical: true,
        size: 'xlarge',
        style: { blockSize: '80px' },
      });
    expect(await sizeBeside('1', 'column', short)).toBe(80);
  });
});

test('icon buttons in a docked toolbar too narrow for them shrink to fit', async () => {
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { style: { ...theme, inlineSize: '320px' } }, [
          toolbar({ type: 'docked', style: 'gap: 4px' } as ToolbarProps, 6),
        ]),
    ),
  );
  // 320px less the padding, the 4px gaps, and 4px either side of each button: 40px don't fit.
  const button = screen.getByRole('button', { name: 'Item 1' }).element();
  expect(button.getBoundingClientRect().width).toBeCloseTo((320 - 32 - 5 * 4 - 6 * 8) / 6, 1);
});
