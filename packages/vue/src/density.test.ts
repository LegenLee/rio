// A component's `density`, and `--rio-density` around it: the spec's scale, 0 to -3, each step
// taking 4px off what the component shrinks, down to its least, while what takes presses keeps its
// 48px target. Each case measures the component at every step of its prop, and inside an element
// that sets the variable.
import type { Density } from '@rio-m3e/core';
import '@rio-m3e/styles/app-bar.css';
import '@rio-m3e/styles/button-group.css';
import '@rio-m3e/styles/card.css';
import '@rio-m3e/styles/date-picker.css';
import '@rio-m3e/styles/dialog.css';
import '@rio-m3e/styles/menu.css';
import '@rio-m3e/styles/navigation-rail.css';
import '@rio-m3e/styles/search.css';
import '@rio-m3e/styles/sheet.css';
import '@rio-m3e/styles/snackbar.css';
import '@rio-m3e/styles/time-picker.css';
import '@rio-m3e/styles/toolbar.css';
import { createThemeVariables } from '@rio-m3e/tokens';
import { mdiAirplane, mdiClose, mdiHeart } from '@mdi/js';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive, type VNode } from 'vue';
import Checkbox from './checkbox/Checkbox.vue';
import DatePicker from './date-picker/DatePicker.vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import BaselineInputChip from './chip/BaselineInputChip.vue';
import ChipSet from './chip/ChipSet.vue';
import Dialog from './dialog/Dialog.vue';
import IconButton from './icon-button/IconButton.vue';
import Radio from './radio/Radio.vue';
import RadioGroup from './radio/RadioGroup.vue';
import Select from './select/Select.vue';
import SelectOption from './select/SelectOption.vue';
import Switch from './switch/Switch.vue';
import Tab from './tabs/Tab.vue';
import Tabs from './tabs/Tabs.vue';
import TextField from './text-field/TextField.vue';
import { icon } from './test/vrt';

const theme = createThemeVariables({ sourceColor: '#6750a4' });
const STEPS = [0, -1, -2, -3] as const;

/** Renders the component inside an element that sets `--rio-density` to `around`, if given */
const mount = async (vnode: () => VNode, around?: number | string) => {
  const screen = await render(
    defineComponent(
      () => () =>
        h(
          'div',
          {
            style: {
              ...theme,
              ...(around === undefined ? {} : { '--rio-density': String(around) }),
              padding: '24px',
              inlineSize: '360px',
            },
          },
          [vnode()],
        ),
    ),
  );
  return screen.container as HTMLElement;
};

/** The height of the first element the selector finds, or its width with `'width'` */
const size = (container: HTMLElement, selector: string, side: 'width' | 'height' = 'height') => {
  const element = container.querySelector<HTMLElement>(selector)!;
  return side === 'width' ? element.offsetWidth : element.offsetHeight;
};

/** Whether a press 1px above the element, at its middle, lands on it, inside the 48px target */
const reachesAbove = (element: Element) => {
  const box = element.getBoundingClientRect();
  return element.ownerDocument.elementFromPoint(box.left + box.width / 2, box.top - 1) === element;
};

interface Case {
  vnode: (density?: Density) => VNode;
  measure: (container: HTMLElement) => (number | string | boolean)[];
  /** What `measure` gives at 0, -1, -2, and -3 */
  steps: (number | string | boolean)[][];
}

const CASES: [string, Case][] = [
  [
    'RioCheckbox: its room and its state circle; its target stays',
    {
      vnode: (density) => h(Checkbox, { density, 'aria-label': 'Done' }),
      measure: (c) => [
        size(c, '.rio-checkbox'),
        size(c, '.rio-checkbox', 'width'),
        size(c, '.rio-checkbox__state'),
        size(c, '.rio-checkbox__input'),
      ],
      steps: [
        [48, 48, 40, 48],
        [44, 44, 36, 48],
        [40, 40, 32, 48],
        [36, 36, 28, 48],
      ],
    },
  ],
  [
    'RioRadio: its room and its state circle; its target stays',
    {
      vnode: (density) =>
        h(RadioGroup, { label: 'Size' }, () =>
          h(Radio, { value: 's', density, 'aria-label': 'S' }),
        ),
      measure: (c) => [
        size(c, '.rio-radio'),
        size(c, '.rio-radio__state'),
        size(c, '.rio-radio__input'),
      ],
      steps: [
        [48, 40, 48],
        [44, 36, 48],
        [40, 32, 48],
        [36, 28, 48],
      ],
    },
  ],
  [
    'RioSwitch: its room and its state circle, down to -2; the track and the target stay',
    {
      vnode: (density) => h(Switch, { density, 'aria-label': 'Wi-Fi' }),
      measure: (c) => [
        size(c, '.rio-switch'),
        size(c, '.rio-switch__track'),
        size(c, '.rio-switch__state'),
        size(c, '.rio-switch__input'),
      ],
      steps: [
        [48, 32, 40, 48],
        [44, 32, 36, 48],
        [40, 32, 32, 48],
        [40, 32, 32, 48],
      ],
    },
  ],
  [
    'RioBaselineAssistChip: its height, down to 24px; its target stays',
    {
      vnode: (density) => h(BaselineAssistChip, { density }, () => 'Share'),
      measure: (c) => [size(c, '.rio-chip'), size(c, '.rio-chip__touch')],
      steps: [
        [32, 48],
        [28, 48],
        [24, 48],
        [24, 48],
      ],
    },
  ],
  [
    'RioBaselineInputChip: its height, its remove circle as tall as the room inside the border',
    {
      vnode: (density) =>
        h(
          BaselineInputChip,
          { density },
          { default: () => 'Ada', 'remove-icon': () => icon(mdiClose) },
        ),
      measure: (c) => [
        size(c, '.rio-chip'),
        getComputedStyle(c.querySelector('.rio-chip__remove')!, '::before').top,
      ],
      steps: [
        [32, '-3px'],
        [28, '-3px'],
        [24, '-2px'],
        [24, '-2px'],
      ],
    },
  ],
  [
    'RioBaselineInputChip with an avatar: down to 28px',
    {
      vnode: (density) =>
        h(
          BaselineInputChip,
          { density },
          { default: () => 'Ada', avatar: () => h('img', { alt: '' }), 'remove-icon': () => 'x' },
        ),
      measure: (c) => [size(c, '.rio-chip')],
      steps: [[32], [28], [28], [28]],
    },
  ],
  [
    'RioIconButton, small: its height and width; its target stays',
    {
      vnode: (density) => h(IconButton, { density, label: 'Like' }, () => icon(mdiHeart)),
      measure: (c) => [
        size(c, '.rio-icon-button'),
        size(c, '.rio-icon-button', 'width'),
        size(c, '.rio-button__touch'),
      ],
      steps: [
        [40, 40, 48],
        [36, 36, 48],
        [32, 32, 48],
        [28, 28, 48],
      ],
    },
  ],
  [
    'RioIconButton, extra small: down to 24px',
    {
      vnode: (density) =>
        h(IconButton, { density, size: 'xsmall', label: 'Like' }, () => icon(mdiHeart)),
      measure: (c) => [size(c, '.rio-icon-button'), size(c, '.rio-icon-button', 'width')],
      steps: [
        [32, 32],
        [28, 28],
        [24, 24],
        [24, 24],
      ],
    },
  ],
  [
    'RioTabs: a tab’s height; its target stays',
    {
      vnode: (density) =>
        h(Tabs, { density, label: 'Travel', modelValue: 'a' }, () => [
          h(Tab, { value: 'a', label: 'Flights' }),
          h(Tab, { value: 'b', label: 'Trips' }),
        ]),
      measure: (c) => [size(c, '.rio-tab'), size(c, '.rio-tab__touch')],
      steps: [
        [48, 48],
        [44, 48],
        [40, 48],
        [36, 48],
      ],
    },
  ],
  [
    'RioTabs, an icon over the label: down to 56px',
    {
      vnode: (density) =>
        h(Tabs, { density, label: 'Travel', modelValue: 'a' }, () => [
          h(Tab, { value: 'a', label: 'Flights' }, () => icon(mdiAirplane)),
        ]),
      measure: (c) => [size(c, '.rio-tab')],
      steps: [[64], [60], [56], [56]],
    },
  ],
  [
    'RioTextField, outlined: its height, where the label rests, and its target',
    {
      vnode: (density) => h(TextField, { density, variant: 'outlined', label: 'Name' }),
      measure: (c) => [
        size(c, '.rio-text-field__container'),
        getComputedStyle(c.querySelector('.rio-text-field__label')!).top,
        reachesAbove(c.querySelector('.rio-text-field__container')!),
      ],
      steps: [
        [56, '16px', false],
        [52, '14px', false],
        [48, '12px', false],
        [44, '10px', true],
      ],
    },
  ],
  [
    'RioTextField, filled without a label: its height',
    {
      vnode: (density) =>
        h(TextField, { density, variant: 'filled', 'aria-label': 'Name', placeholder: 'Name' }),
      measure: (c) => [size(c, '.rio-text-field__container')],
      steps: [[56], [52], [48], [44]],
    },
  ],
  [
    'RioTextField, filled with a label: down to 52px',
    {
      vnode: (density) => h(TextField, { density, variant: 'filled', label: 'Name' }),
      measure: (c) => [size(c, '.rio-text-field__container')],
      steps: [[56], [52], [52], [52]],
    },
  ],
  [
    'RioSelect, outlined: its height',
    {
      vnode: (density) =>
        h(Select, { density, variant: 'outlined', label: 'Size' }, () => [
          h(SelectOption, { value: 's', label: 'Small' }),
        ]),
      measure: (c) => [size(c, '.rio-text-field__container')],
      steps: [[56], [52], [48], [44]],
    },
  ],
];

describe.each(CASES)('%s', (_, { vnode, measure, steps }) => {
  test.each(STEPS)('density %i, by its prop', async (step) => {
    const container = await mount(() => vnode(step));
    expect(measure(container)).toEqual(steps[-step]);
  });

  test('the density around it, which its own prop comes before', async () => {
    expect(measure(await mount(() => vnode(), -2))).toEqual(steps[2]);
    expect(measure(await mount(() => vnode(0), -3))).toEqual(steps[0]);
  });
});

describe('the density around', () => {
  const checkbox = () => h(Checkbox, { 'aria-label': 'Done' });

  test('past -3 it stops at -3; a value that isn’t an integer is left out', async () => {
    expect(size(await mount(checkbox, -5), '.rio-checkbox')).toBe(36);
    expect(size(await mount(checkbox, -1.5), '.rio-checkbox')).toBe(48);
    expect(size(await mount(checkbox, 'compact'), '.rio-checkbox')).toBe(48);
    // Left out, it keeps the density around it.
    const inside = await mount(
      () => h('div', { style: { '--rio-density': 'compact' } }, [checkbox()]),
      -2,
    );
    expect(size(inside, '.rio-checkbox')).toBe(40);
  });

  test('a chip set and a radio group give theirs to what is inside', async () => {
    const chips = await mount(() =>
      h(ChipSet, { density: -2 }, () => h(BaselineAssistChip, () => 'Share')),
    );
    expect(size(chips, '.rio-chip')).toBe(24);
    const radios = await mount(() =>
      h(RadioGroup, { label: 'Size', density: -3 }, () =>
        h(Radio, { value: 's', 'aria-label': 'S' }),
      ),
    );
    expect(size(radios, '.rio-radio')).toBe(36);
  });

  test.each([
    'rio-dialog',
    'rio-snackbar',
    'rio-date-picker__menu',
    'rio-date-picker__calendar',
    'rio-time-picker',
    'rio-menu',
    'rio-text-field__leading-icon',
    'rio-text-field__trailing-icon',
    'rio-app-bar',
    'rio-search',
    'rio-search__view',
    'rio-card__trailing',
    'rio-side-sheet__header',
    'rio-navigation-rail',
    'rio-toolbar',
    'rio-button-group',
  ])('stops at a %s: what is inside counts from 0', async (className) => {
    const container = await mount(() => h('div', { class: className }, [h('span')]), -2);
    const inside = container.querySelector(`.${className} > span`)!;
    expect(getComputedStyle(inside).getPropertyValue('--rio-density')).toBe('0');
  });

  test('a press just above a dense text field focuses it', async () => {
    const container = await mount(() => h(TextField, { variant: 'outlined', label: 'Name' }), -3);
    const box = container.querySelector('.rio-text-field__container')!.getBoundingClientRect();
    await userEvent.click(container.querySelector('.rio-text-field__container')!, {
      position: { x: box.width / 2, y: -1 },
    });
    expect(document.activeElement).toBe(container.querySelector('input'));
  });

  test('a dialog’s fields lay out at the default, unless they set their own', async () => {
    const state = reactive({ open: false });
    const container = await mount(
      () =>
        h(
          Dialog,
          {
            headline: 'Rename',
            open: state.open,
            'onUpdate:open': (next: boolean) => (state.open = next),
          },
          () => [
            h(TextField, { variant: 'outlined', label: 'Name' }),
            h(TextField, { variant: 'outlined', label: 'Note', density: -2 }),
          ],
        ),
      -3,
    );
    state.open = true;
    await vi.waitFor(() =>
      expect(container.ownerDocument.querySelector('dialog[open]')).not.toBeNull(),
    );
    const fields = [
      ...container.ownerDocument.querySelectorAll<HTMLElement>(
        'dialog[open] .rio-text-field__container',
      ),
    ];
    expect(fields.map((field) => field.offsetHeight)).toEqual([56, 48]);
  });

  test('a date picker’s field takes it, and its calendar button keeps its size', async () => {
    const container = await mount(() => h(DatePicker, { label: 'Date' }), -2);
    expect(size(container, '.rio-text-field__container')).toBe(48);
    expect(size(container, '.rio-text-field__trailing-icon .rio-icon-button')).toBe(40);
  });

  test('icon buttons in a field’s icon places keep their size and line up as plain icons', async () => {
    const container = await mount(() =>
      h(
        TextField,
        { variant: 'outlined', label: 'Name', density: -3 },
        {
          'leading-icon': () => h(IconButton, { label: 'Find' }, () => icon(mdiHeart)),
          'trailing-icon': () => h(IconButton, { label: 'Clear' }, () => icon(mdiClose)),
        },
      ),
    );
    const box = container.querySelector('.rio-text-field__container')!.getBoundingClientRect();
    const [leading, trailing] = [
      ...container.querySelectorAll('.rio-text-field__container .rio-icon-button svg'),
    ].map((svg) => svg.getBoundingClientRect());
    expect(size(container, '.rio-icon-button')).toBe(40);
    expect([leading!.left - box.left, box.right - trailing!.right]).toEqual([12, 12]);
  });

  test('a scrollable tab row doesn’t scroll down; its tabs’ targets stay inside it', async () => {
    const container = await mount(() =>
      h(Tabs, { density: -3, scrollable: true, label: 'Travel', modelValue: 'a' }, () => [
        h(Tab, { value: 'a', label: 'Flights' }),
        h(Tab, { value: 'b', label: 'Trips' }),
      ]),
    );
    const row = container.querySelector<HTMLElement>('.rio-tabs')!;
    expect(row.scrollHeight).toBe(row.clientHeight);
  });

  test('a scrolling chip set keeps its chips’ 48px targets, and doesn’t scroll down', async () => {
    const container = await mount(() =>
      h(ChipSet, { density: -2, scroll: true, 'aria-label': 'Filters' }, () =>
        h(BaselineAssistChip, () => 'Share'),
      ),
    );
    const set = container.querySelector<HTMLElement>('.rio-chip-set')!;
    expect(set.scrollHeight).toBe(set.clientHeight);
    const chip = container.querySelector('.rio-chip')!;
    const box = chip.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2 - 23);
    expect(chip.contains(hit)).toBe(true);
  });

  test('a text area stops at 48px, growing or not, as its container clips the target', async () => {
    const container = await mount(
      () =>
        h('div', [
          h(TextField, {
            variant: 'outlined',
            label: 'Grows',
            multiline: true,
            grow: true,
            rows: 1,
          }),
          h(TextField, { variant: 'outlined', label: 'One row', multiline: true, rows: 1 }),
        ]),
      -3,
    );
    const [grows, oneRow] = [
      ...container.querySelectorAll<HTMLElement>('.rio-text-field__container'),
    ];
    expect([grows!.offsetHeight, oneRow!.offsetHeight]).toEqual([48, 48]);
  });

  test('a filled field with a label: the label 6px from the top at -1, and the text under it', async () => {
    const container = await mount(() =>
      h(TextField, { variant: 'filled', label: 'City', modelValue: 'Seoul', density: -1 }),
    );
    const box = container.querySelector('.rio-text-field__container')!.getBoundingClientRect();
    const label = container.querySelector('.rio-text-field__label')!.getBoundingClientRect();
    const content = getComputedStyle(container.querySelector('.rio-text-field__content')!);
    expect([label.top - box.top, content.paddingTop, content.paddingBottom]).toEqual([
      6,
      '22px',
      '6px',
    ]);
  });

  test.each(['ltr', 'rtl'])(
    'a dense checkbox’s and radio button’s 48px inputs sit at their middles, %s',
    async (dir) => {
      const container = await mount(() =>
        h('div', { dir }, [
          h(Checkbox, { density: -3, 'aria-label': 'Done' }),
          h(RadioGroup, { label: 'Size' }, () =>
            h(Radio, { value: 's', density: -3, 'aria-label': 'S' }),
          ),
        ]),
      );
      for (const name of ['checkbox', 'radio']) {
        const root = container.querySelector(`.rio-${name}`)!.getBoundingClientRect();
        const input = container.querySelector(`.rio-${name}__input`)!.getBoundingClientRect();
        expect([
          input.left + input.width / 2 - (root.left + root.width / 2),
          input.top + input.height / 2 - (root.top + root.height / 2),
        ]).toEqual([0, 0]);
      }
    },
  );

  test('a dense switch’s state circle sits round its handle, on and off', async () => {
    for (const selected of [false, true]) {
      const container = await mount(() =>
        h(Switch, { density: -2, modelValue: selected, 'aria-label': 'Wi-Fi' }),
      );
      const state = container.querySelector('.rio-switch__state')!.getBoundingClientRect();
      const handle = container.querySelector('.rio-switch__handle')!.getBoundingClientRect();
      expect([
        Math.round(state.left + state.width / 2 - (handle.left + handle.width / 2)),
        Math.round(state.top + state.height / 2 - (handle.top + handle.height / 2)),
      ]).toEqual([0, 0]);
    }
  });

  test('dense icon buttons keep round apart from square: half the height, and less', async () => {
    const container = await mount(() =>
      h('div', [
        h(IconButton, { density: -3, label: 'A' }, () => icon(mdiHeart)),
        h(IconButton, { density: -2, size: 'xsmall', label: 'B' }, () => icon(mdiHeart)),
        h(IconButton, { density: -2, size: 'xsmall', shape: 'square', label: 'C' }, () =>
          icon(mdiHeart),
        ),
      ]),
    );
    const radii = [...container.querySelectorAll('.rio-icon-button')].map(
      (button) => getComputedStyle(button).borderStartStartRadius,
    );
    await vi.waitFor(() =>
      expect(
        [...container.querySelectorAll('.rio-icon-button')].map(
          (button) => getComputedStyle(button).borderStartStartRadius,
        ),
      ).toEqual(['14px', '12px', '8px']),
    );
    expect(radii).toHaveLength(3);
  });

  test('a dense select’s list keeps a menu’s size, and a press just above the field opens it', async () => {
    const container = await mount(() =>
      h(Select, { variant: 'outlined', label: 'Size', density: -3 }, () => [
        h(SelectOption, { value: 's', label: 'Small' }),
      ]),
    );
    const list = container.querySelector('.rio-select__listbox')!;
    expect(getComputedStyle(list).getPropertyValue('--rio-density')).toBe('0');
    const field = container.querySelector<HTMLElement>('.rio-text-field__container')!;
    expect(reachesAbove(field)).toBe(true);
  });
});
