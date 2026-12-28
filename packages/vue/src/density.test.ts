// A component's `density`, and `--rio-density` around it: the spec's scale, 0 to -3, each step
// taking 4px off what the component shrinks, down to its least, and off the 48px of what takes its
// presses. Each case measures the component at every step of its prop, and inside an element that
// sets the variable.
import type { Density } from '@rio-m3e/core';
import '@rio-m3e/styles/app-bar.css';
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
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive, type VNode } from 'vue';
import Button from './button/Button.vue';
import ButtonGroup from './button-group/ButtonGroup.vue';
import Card from './card/Card.vue';
import CardContent from './card/CardContent.vue';
import Checkbox from './checkbox/Checkbox.vue';
import DatePicker from './date-picker/DatePicker.vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import BaselineInputChip from './chip/BaselineInputChip.vue';
import InputChip from './chip/InputChip.vue';
import ChipSet from './chip/ChipSet.vue';
import Dialog from './dialog/Dialog.vue';
import IconButton from './icon-button/IconButton.vue';
import List from './list/List.vue';
import ListItem from './list/ListItem.vue';
import Radio from './radio/Radio.vue';
import RadioGroup from './radio/RadioGroup.vue';
import Select from './select/Select.vue';
import SelectOption from './select/SelectOption.vue';
import SplitButton from './split-button/SplitButton.vue';
import Switch from './switch/Switch.vue';
import Tab from './tabs/Tab.vue';
import Tabs from './tabs/Tabs.vue';
import BaselineTextField from './text-field/BaselineTextField.vue';
import TextField from './text-field/TextField.vue';
import TimeInput from './time-picker/TimeInput.vue';
import Tooltip from './tooltip/Tooltip.vue';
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

/** Whether a press 1px above the element, at its middle, lands on it */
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
    'RioCheckbox: its room, its state circle, and its target',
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
        [44, 44, 36, 44],
        [40, 40, 32, 40],
        [36, 36, 28, 36],
      ],
    },
  ],
  [
    'RioRadio: its room, its state circle, and its target',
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
        [44, 36, 44],
        [40, 32, 40],
        [36, 28, 36],
      ],
    },
  ],
  [
    'RioSwitch: its room, its state circle, and its target, down to -2; the track stays',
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
        [44, 32, 36, 44],
        [40, 32, 32, 40],
        [40, 32, 32, 40],
      ],
    },
  ],
  [
    'RioBaselineAssistChip: its height, down to 24px, and its target, down to 40px',
    {
      vnode: (density) => h(BaselineAssistChip, { density }, () => 'Share'),
      measure: (c) => [size(c, '.rio-chip'), size(c, '.rio-chip__touch')],
      steps: [
        [32, 48],
        [28, 44],
        [24, 40],
        [24, 40],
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
    'RioInputChip, selected: its height, as unselected, and its checkmark’s circle',
    {
      vnode: (density) =>
        h(
          'div',
          (['icon', 'avatar'] as const).map((leading) =>
            h(
              InputChip,
              { density, toggle: true, modelValue: true },
              {
                default: () => 'Ada',
                [leading]: () => icon(mdiClose),
                'selected-icon': () => icon(mdiClose),
              },
            ),
          ),
        ),
      measure: (c) =>
        [...c.querySelectorAll<HTMLElement>('.rio-chip')].flatMap((chip) => {
          const circle = chip.querySelector('.rio-chip__selected-icon')!;
          const box = circle.getBoundingClientRect();
          return [
            chip.getBoundingClientRect().height,
            box.width,
            box.height,
            Math.round(circle.firstElementChild!.getBoundingClientRect().height),
          ];
        }),
      // With an icon, then with an avatar
      steps: [
        [32, 24, 24, 16, 32, 24, 24, 16],
        [28, 24, 24, 16, 28, 24, 24, 16],
        [24, 20, 20, 13, 28, 24, 24, 16],
        [24, 20, 20, 13, 28, 24, 24, 16],
      ],
    },
  ],
  [
    'RioButton, small, the default: its height and its target; its width stays',
    {
      vnode: (density) => h(Button, { density, style: { inlineSize: '90px' } }, () => 'Send'),
      measure: (c) => [
        size(c, '.rio-button'),
        size(c, '.rio-button', 'width'),
        size(c, '.rio-button__touch'),
        getComputedStyle(c.querySelector('.rio-button')!).paddingInlineStart,
      ],
      steps: [
        [40, 90, 48, '16px'],
        [36, 90, 44, '16px'],
        [32, 90, 40, '16px'],
        [28, 90, 36, '16px'],
      ],
    },
  ],
  [
    'RioButton, extra small: down to 24px, while its target goes on to 36px',
    {
      vnode: (density) => h(Button, { density, size: 'xsmall' }, () => 'Send'),
      measure: (c) => [size(c, '.rio-button'), size(c, '.rio-button__touch')],
      steps: [
        [32, 48],
        [28, 44],
        [24, 40],
        [24, 36],
      ],
    },
  ],
  [
    'RioButton, medium, large, and extra large: their heights; their targets are what shows',
    {
      vnode: (density) =>
        h(
          'div',
          (['medium', 'large', 'xlarge'] as const).map((of) =>
            h(Button, { density, size: of }, () => 'Send'),
          ),
        ),
      measure: (c) =>
        [...c.querySelectorAll<HTMLElement>('.rio-button')].flatMap((button) => [
          button.offsetHeight,
          // Over the border, inside which the target's 100% is
          Math.max(button.offsetHeight, size(button, '.rio-button__touch')) === button.offsetHeight,
        ]),
      steps: [
        [56, true, 96, true, 136, true],
        [52, true, 92, true, 132, true],
        [48, true, 88, true, 128, true],
        [44, true, 84, true, 124, true],
      ],
    },
  ],
  [
    'RioButtonGroup: its height, and its buttons’, down to theirs',
    {
      vnode: (density) =>
        h(ButtonGroup, { density, variant: 'connected' }, () => [
          h(Button, () => 'Day'),
          h(Button, { size: 'xsmall' }, () => 'Week'),
          h(IconButton, { label: 'Like' }, () => icon(mdiHeart)),
        ]),
      measure: (c) => [
        size(c, '.rio-button-group'),
        ...[...c.querySelectorAll<HTMLElement>('.rio-button')].map((b) => b.offsetHeight),
      ],
      steps: [
        [40, 40, 32, 40],
        [36, 36, 28, 36],
        [32, 32, 24, 32],
        [28, 28, 24, 28],
      ],
    },
  ],
  [
    'RioSplitButton: its buttons’ heights and targets; the trailing one’s width stays',
    {
      vnode: (density) => h(SplitButton, { density, menuLabel: 'More' }, () => 'Save'),
      measure: (c) => [
        size(c, '.rio-split-button__leading'),
        size(c, '.rio-split-button__trailing'),
        size(c, '.rio-split-button__trailing', 'width'),
        ...[...c.querySelectorAll<HTMLElement>('.rio-button__touch')].map((t) => t.offsetHeight),
      ],
      steps: [
        [40, 40, 48, 48, 48],
        [36, 36, 48, 44, 44],
        [32, 32, 48, 40, 40],
        [28, 28, 48, 36, 36],
      ],
    },
  ],
  [
    'RioIconButton, small: its height, its width, and its target',
    {
      vnode: (density) => h(IconButton, { density, label: 'Like' }, () => icon(mdiHeart)),
      measure: (c) => [
        size(c, '.rio-icon-button'),
        size(c, '.rio-icon-button', 'width'),
        size(c, '.rio-button__touch'),
      ],
      steps: [
        [40, 40, 48],
        [36, 36, 44],
        [32, 32, 40],
        [28, 28, 36],
      ],
    },
  ],
  [
    'RioIconButton, extra small: down to 24px, while its target goes on to 36px',
    {
      vnode: (density) =>
        h(IconButton, { density, size: 'xsmall', label: 'Like' }, () => icon(mdiHeart)),
      measure: (c) => [
        size(c, '.rio-icon-button'),
        size(c, '.rio-icon-button', 'width'),
        size(c, '.rio-button__touch'),
      ],
      steps: [
        [32, 32, 48],
        [28, 28, 44],
        [24, 24, 40],
        [24, 24, 36],
      ],
    },
  ],
  [
    'RioList: its items of one, two, and three lines, and the paddings above, below, and beside',
    {
      vnode: (density) =>
        h(List, { density }, () => [
          h(ListItem, () => 'One'),
          h(ListItem, {}, { default: () => 'Two', supporting: () => 'Lines' }),
          h(
            ListItem,
            {},
            {
              default: () => 'Three',
              overline: () => 'Over',
              supporting: () => 'Under',
            },
          ),
        ]),
      measure: (c) => [
        ...[...c.querySelectorAll<HTMLElement>('.rio-list-item')].map((item) => item.offsetHeight),
        getComputedStyle(c.querySelector('.rio-list-item')!).padding,
      ],
      steps: [
        [56, 72, 88, '10px 16px'],
        [52, 68, 84, '8px 16px'],
        [48, 64, 80, '6px 16px'],
        [44, 60, 76, '4px 16px'],
      ],
    },
  ],
  [
    'RioList: an item as tall as an avatar and the paddings, and an option as its control is small',
    {
      vnode: (density) =>
        h('div', [
          h(List, { density }, () =>
            h(
              ListItem,
              {},
              {
                default: () => 'Ada',
                leading: () => h('img', { alt: '', style: 'width: 40px; height: 40px' }),
              },
            ),
          ),
          h(List, { density, selection: 'multiple', label: 'Tags' }, () =>
            h(ListItem, { value: 'a' }, () => 'Work'),
          ),
        ]),
      measure: (c) => [
        ...[...c.querySelectorAll<HTMLElement>('.rio-list-item')].map((item) => item.offsetHeight),
        size(c, '.rio-checkbox'),
      ],
      steps: [
        [60, 56, 24],
        [56, 52, 24],
        [52, 48, 24],
        [48, 44, 24],
      ],
    },
  ],
  [
    'RioTabs: a tab’s height, and its target, as tall',
    {
      vnode: (density) =>
        h(Tabs, { density, label: 'Travel', modelValue: 'a' }, () => [
          h(Tab, { value: 'a', label: 'Flights' }),
          h(Tab, { value: 'b', label: 'Trips' }),
        ]),
      measure: (c) => [size(c, '.rio-tab'), size(c, '.rio-tab__touch')],
      steps: [
        [48, 48],
        [44, 44],
        [40, 40],
        [36, 36],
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
    'RioTextField, outlined with a label: down to 52px, and where the label rests; presses past it aren’t its own',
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
        [52, '14px', false],
        [52, '14px', false],
      ],
    },
  ],
  [
    'RioBaselineTextField, outlined: its height and where the label rests; presses past it aren’t its own',
    {
      vnode: (density) => h(BaselineTextField, { density, variant: 'outlined', label: 'Name' }),
      measure: (c) => [
        size(c, '.rio-text-field__container'),
        getComputedStyle(c.querySelector('.rio-text-field__label')!).top,
        reachesAbove(c.querySelector('.rio-text-field__container')!),
      ],
      steps: [
        [56, '16px', false],
        [52, '14px', false],
        [48, '12px', false],
        [44, '10px', false],
      ],
    },
  ],
  [
    'RioTextField, without a label: its height, filled and outlined',
    {
      vnode: (density) =>
        h('div', [
          h(TextField, { density, variant: 'filled', 'aria-label': 'Name' }),
          h(TextField, { density, variant: 'outlined', 'aria-label': 'Name' }),
        ]),
      measure: (c) =>
        [...c.querySelectorAll<HTMLElement>('.rio-text-field__container')].map(
          (field) => field.offsetHeight,
        ),
      steps: [
        [56, 56],
        [52, 52],
        [48, 48],
        [44, 44],
      ],
    },
  ],
  [
    'RioTextField and RioBaselineTextField, filled with a label: down to 52px',
    {
      vnode: (density) =>
        h('div', [
          h(TextField, { density, variant: 'filled', label: 'Name' }),
          h(BaselineTextField, { density, variant: 'filled', label: 'Name' }),
        ]),
      measure: (c) =>
        [...c.querySelectorAll<HTMLElement>('.rio-text-field__container')].map(
          (field) => field.offsetHeight,
        ),
      steps: [
        [56, 56],
        [52, 52],
        [52, 52],
        [52, 52],
      ],
    },
  ],
  [
    'RioSelect, outlined: its height, and with a baseline field',
    {
      vnode: (density) =>
        h(
          'div',
          [false, true].map((baselineField) =>
            h(Select, { density, baselineField, variant: 'outlined', label: 'Size' }, () => [
              h(SelectOption, { value: 's', label: 'Small' }),
            ]),
          ),
        ),
      measure: (c) =>
        [...c.querySelectorAll<HTMLElement>('.rio-text-field__container')].map(
          (field) => field.offsetHeight,
        ),
      steps: [
        [56, 56],
        [52, 52],
        [52, 48],
        [52, 44],
      ],
    },
  ],
  [
    'RioDatePicker: its field with a label, without one, and baseline',
    {
      vnode: (density) =>
        h('div', [
          h(DatePicker, { density, label: 'Date', class: 'labeled' }),
          h(DatePicker, { density, 'aria-label': 'Date', class: 'bare' }),
          h(DatePicker, { density, label: 'Date', baselineField: true, class: 'baseline' }),
        ]),
      measure: (c) =>
        ['.labeled', '.bare', '.baseline'].map((picker) =>
          size(c, `${picker} .rio-text-field__container`),
        ),
      steps: [
        [56, 56, 56],
        [52, 52, 52],
        [52, 48, 48],
        [52, 44, 44],
      ],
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

  test('past -3 it stops at -3, and over 0 at 0; a value that isn’t an integer is left out', async () => {
    expect(size(await mount(checkbox, -5), '.rio-checkbox')).toBe(36);
    const button = () => h(Button, () => 'Send');
    expect(size(await mount(button, -5), '.rio-button')).toBe(28);
    expect(size(await mount(button, 1), '.rio-button')).toBe(40);
    const list = () => h(List, () => h(ListItem, () => 'Inbox'));
    expect(size(await mount(list, -5), '.rio-list-item')).toBe(44);
    expect(size(await mount(list, 1), '.rio-list-item')).toBe(56);
    expect(size(await mount(checkbox, -1.5), '.rio-checkbox')).toBe(48);
    expect(size(await mount(checkbox, 'compact'), '.rio-checkbox')).toBe(48);
    // Left out, it keeps the density around it.
    const inside = await mount(
      () => h('div', { style: { '--rio-density': 'compact' } }, [checkbox()]),
      -2,
    );
    expect(size(inside, '.rio-checkbox')).toBe(40);
  });

  test('a chip set, a radio group, and a button group give theirs to what is inside', async () => {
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
    // One with its own keeps it.
    const buttons = await mount(() =>
      h(ButtonGroup, { density: -3 }, () => [
        h(Button, () => 'Day'),
        h(IconButton, { density: -1, label: 'Like' }, () => icon(mdiHeart)),
      ]),
    );
    expect(size(buttons, '.rio-button:not(.rio-icon-button)')).toBe(28);
    expect(size(buttons, '.rio-icon-button')).toBe(36);
  });

  test('a list gives its density to what its items hold, unless that sets its own', async () => {
    const container = await mount(() =>
      h(List, { density: -3 }, () => [
        h(
          ListItem,
          { href: '#wifi' },
          { default: () => 'Wi-Fi', trailing: () => h(Switch, { 'aria-label': 'On' }) },
        ),
        h(
          ListItem,
          { href: '#inbox' },
          { default: () => 'Inbox', trailing: () => h(IconButton, { label: 'Sort' }, () => 'S') },
        ),
        h(
          ListItem,
          { href: '#sent' },
          {
            default: () => 'Sent',
            trailing: () => h(IconButton, { label: 'Pin', density: 0 }, () => 'P'),
          },
        ),
      ]),
    );
    expect(size(container, '.rio-switch')).toBe(40);
    const buttons = [...container.querySelectorAll<HTMLElement>('.rio-icon-button')];
    expect(buttons.map((button) => button.offsetHeight)).toEqual([28, 40]);
    const items = [...container.querySelectorAll<HTMLElement>('.rio-list-item')];
    expect(items.map((item) => item.offsetHeight)).toEqual([48, 44, 48]);
  });

  // Each in its own page, as an observer's loop in one hides in the other's
  test.each([
    ['an item', 'swipe-end', false],
    ['an item', 'swipe-end', true],
    ['a card', 'swipe-start', false],
    ['a card', 'swipe-start', true],
  ] as const)(
    '%s open on its %s actions moves with them, with no render (in tooltips: %s)',
    async (name, slot, inTooltips) => {
      const errors: string[] = [];
      const onError = (event: ErrorEvent) => errors.push(event.message);
      window.addEventListener('error', onError);
      onTestFinished(() => window.removeEventListener('error', onError));
      const action = (label: string) => {
        const button = () => h(IconButton, { label }, () => 'A');
        return inTooltips ? h(Tooltip, { text: label }, button) : button();
      };
      const actions = () => [action('Pin'), action('Archive')];
      const container = await mount(() =>
        name === 'an item'
          ? h(List, null, () =>
              h(
                ListItem,
                { revealed: 'end', 'onUpdate:revealed': () => {} },
                { default: () => 'Inbox', [slot]: actions },
              ),
            )
          : h(
              Card,
              { revealed: 'start', 'onUpdate:revealed': () => {} },
              { default: () => h(CardContent, null, () => 'Paris'), [slot]: actions },
            ),
      );
      const around = container.firstElementChild as HTMLElement;
      const surface = container.querySelector('[data-swipe-surface]')!;
      const closed = around.getBoundingClientRect().left + 24;
      const opened = () => Math.abs(surface.getBoundingClientRect().left - closed);
      const widths = () =>
        [...container.querySelectorAll<HTMLElement>('.rio-icon-button')].map(
          (button) => button.offsetWidth,
        );
      // Two 40px buttons: 2px from the item and 2px apart, or 8px apart and from the card's edges
      const spaces = name === 'an item' ? 4 : 24;
      await vi.waitFor(() => expect(opened()).toBe(80 + spaces));
      // Past the observers' first calls, which tell the sizes as they start
      await new Promise((resolve) => setTimeout(resolve, 50));
      for (const [density, width] of [
        ['-3', 28],
        ['-1', 36],
        ['0', 40],
      ] as const) {
        around.style.setProperty('--rio-density', density);
        await vi.waitFor(() => expect(opened()).toBe(2 * width + spaces));
        expect(widths()).toEqual([width, width]);
      }
      // No "ResizeObserver loop" error
      expect(errors).toEqual([]);
    },
  );

  test('a connected group’s small icon buttons are at least as wide as their targets', async () => {
    const widths = [];
    for (const density of STEPS) {
      const container = await mount(() =>
        h(
          ButtonGroup,
          { density, variant: 'connected', size: 'xsmall', style: { inlineSize: 'min-content' } },
          () => ['A', 'B'].map((label) => h(IconButton, { label }, () => icon(mdiHeart))),
        ),
      );
      widths.push(size(container, '.rio-icon-button', 'width'));
      expect(size(container, '.rio-button__touch', 'width')).toBe(widths.at(-1));
    }
    expect(widths).toEqual([48, 44, 40, 36]);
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
  ])('stops at a %s: what is inside counts from 0', async (className) => {
    const container = await mount(() => h('div', { class: className }, [h('span')]), -2);
    const inside = container.querySelector(`.${className} > span`)!;
    expect(getComputedStyle(inside).getPropertyValue('--rio-density')).toBe('0');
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
            h(TextField, { variant: 'outlined', label: 'Note', density: -1 }),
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
    expect(fields.map((field) => field.offsetHeight)).toEqual([56, 52]);
  });

  test.each([
    ['a density of its own', -3, undefined],
    ['one around it', undefined, -3],
  ] as const)(
    'a date picker’s calendar and calendar button keep their size, with %s',
    async (_, density, around) => {
      const container = await mount(() => h(DatePicker, { label: 'Date', density }), around);
      expect(size(container, '.rio-text-field__container')).toBe(52);
      expect(size(container, '.rio-text-field__trailing-icon .rio-icon-button')).toBe(40);
      await userEvent.click(container.querySelector('.rio-text-field__trailing-icon button')!);
      await vi.waitFor(() =>
        expect(container.querySelector('.rio-date-picker__day')).not.toBeNull(),
      );
      expect(size(container, '.rio-date-picker__day')).toBe(40);
      const calendar = getComputedStyle(container.querySelector('.rio-date-picker__calendar')!);
      expect(calendar.getPropertyValue('--rio-density')).toBe('0');
    },
  );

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
    expect([leading!.left - box.left, box.right - trailing!.right]).toEqual([16, 16]);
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

  test.each([0, -1, -2] as const)(
    'a scrolling chip set at density %i cuts off none of its chips’ targets, and doesn’t scroll down',
    async (density) => {
      const container = await mount(() =>
        h(ChipSet, { density, scroll: true, 'aria-label': 'Filters' }, () =>
          h(BaselineAssistChip, () => 'Share'),
        ),
      );
      const set = container.querySelector<HTMLElement>('.rio-chip-set')!;
      expect(set.scrollHeight).toBe(set.clientHeight);
      const chip = container.querySelector('.rio-chip')!;
      const target = chip.querySelector('.rio-chip__touch')!.getBoundingClientRect();
      for (const y of [target.top + 1, target.bottom - 1]) {
        const hit = document.elementFromPoint(target.left + target.width / 2, y);
        expect(chip.contains(hit)).toBe(true);
      }
    },
  );

  test('a text area of one row takes the steps too, growing or not', async () => {
    const container = await mount(
      () =>
        h('div', [
          h(TextField, { 'aria-label': 'Grows', multiline: true, grow: true, rows: 1 }),
          h(TextField, { 'aria-label': 'One row', multiline: true, rows: 1 }),
        ]),
      -3,
    );
    const [grows, oneRow] = [
      ...container.querySelectorAll<HTMLElement>('.rio-text-field__container'),
    ];
    expect([grows!.offsetHeight, oneRow!.offsetHeight]).toEqual([44, 44]);
  });

  test.each([
    ['RioTextField', TextField, 'filled'],
    ['RioTextField', TextField, 'outlined'],
    ['RioBaselineTextField', BaselineTextField, 'filled'],
  ] as const)(
    '%s, %#, with its label inside: the label 6px from the top at -1, and the text under it',
    async (_, Field, variant) => {
      const container = await mount(() =>
        h(Field, { variant, label: 'City', modelValue: 'Seoul', density: -1 }),
      );
      const box = container.querySelector('.rio-text-field__container')!.getBoundingClientRect();
      const label = container.querySelector('.rio-text-field__label')!.getBoundingClientRect();
      const content = getComputedStyle(container.querySelector('.rio-text-field__content')!);
      expect([label.top - box.top, content.paddingTop, content.paddingBottom]).toEqual([
        6,
        '22px',
        '6px',
      ]);
    },
  );

  test.each(['ltr', 'rtl'])(
    'a dense checkbox’s and radio button’s inputs sit at their middles, %s',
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

  /** The corners of a button, round, square, selected, and pressed, in the order of `SHAPES` */
  const SHAPES = [
    {},
    { shape: 'square' },
    { toggle: true, modelValue: true },
    { 'data-pressed': '' },
  ] as const;
  const corners = async (
    props: { density?: Density; size?: 'xsmall' | 'medium' },
    style: Record<string, string> = {},
  ) => {
    const container = await mount(() =>
      h(
        'div',
        { style },
        SHAPES.flatMap((shape) => [
          h(Button, { ...props, ...shape }, () => 'Send'),
          h(IconButton, { ...props, ...shape, label: 'Like' }, () => icon(mdiHeart)),
        ]),
      ),
    );
    const radii = [...container.querySelectorAll('.rio-button')].map((button) =>
      parseFloat(getComputedStyle(button).borderStartStartRadius),
    );
    const of = (from: number) => radii.filter((_, i) => i % 2 === from);
    // A button and an icon button of a size have the same.
    expect(of(0)).toEqual(of(1));
    return of(0);
  };

  test('dense buttons keep round, half the height, apart from square, selected, and pressed', async () => {
    expect(await corners({})).toEqual([20, 12, 12, 8]);
    expect(await corners({ density: -2 })).toEqual([16, 12, 12, 8]);
    expect(await corners({ density: -3 })).toEqual([14, 10, 10, 6]);
    expect(await corners({ size: 'xsmall' })).toEqual([16, 12, 12, 8]);
    expect(await corners({ size: 'xsmall', density: -1 })).toEqual([14, 10, 10, 6]);
    expect(await corners({ size: 'xsmall', density: -3 })).toEqual([12, 8, 8, 4]);
    expect(await corners({ size: 'medium', density: -3 })).toEqual([22, 16, 16, 12]);
  });

  test('at density 0, a theme’s bigger corners go up to round', async () => {
    const theme = { '--rio-shape-corner-medium': '20px', '--rio-shape-corner-small': '18px' };
    expect(await corners({}, theme)).toEqual([20, 20, 20, 18]);
    expect(await corners({ size: 'xsmall' }, theme)).toEqual([16, 16, 16, 16]);
    expect(await corners({ density: -1 }, theme)).toEqual([18, 14, 14, 10]);
  });

  test('a dense select’s list keeps a menu’s size', async () => {
    const container = await mount(() =>
      h(Select, { variant: 'outlined', label: 'Size', density: -3 }, () => [
        h(SelectOption, { value: 's', label: 'Small' }),
      ]),
    );
    const list = container.querySelector('.rio-select__listbox')!;
    expect(getComputedStyle(list).getPropertyValue('--rio-density')).toBe('0');
  });
});

describe('press targets', () => {
  /** The components stacked as far apart as their 48px targets need at density 0 */
  const STACKS: [string, number, string, (density: Density) => VNode][] = [
    ['checkboxes', 0, '.rio-checkbox__input', (density) => h(Checkbox, { density })],
    ['switches', 0, '.rio-switch__input', (density) => h(Switch, { density })],
    [
      'radio buttons',
      0,
      '.rio-radio__input',
      (density) => h(RadioGroup, { label: 'Size' }, () => h(Radio, { value: 's', density })),
    ],
    ['small buttons', 8, '.rio-button__touch', (density) => h(Button, { density }, () => 'Send')],
    [
      'extra small buttons',
      16,
      '.rio-button__touch',
      (density) => h(Button, { density, size: 'xsmall' }, () => 'Send'),
    ],
    [
      'medium buttons',
      0,
      '.rio-button',
      (density) => h(Button, { density, size: 'medium' }, () => 'Send'),
    ],
    [
      'small split buttons',
      8,
      '.rio-split-button__trailing > .rio-button__touch',
      (density) => h(SplitButton, { density, menuLabel: 'More' }, () => 'Save'),
    ],
    [
      'small icon buttons',
      8,
      '.rio-button__touch',
      (density) => h(IconButton, { density, label: 'Like' }, () => icon(mdiHeart)),
    ],
    [
      'extra small icon buttons',
      16,
      '.rio-button__touch',
      (density) => h(IconButton, { density, size: 'xsmall', label: 'Like' }, () => icon(mdiHeart)),
    ],
    ['chips', 16, '.rio-chip__touch', (density) => h(BaselineAssistChip, { density }, () => 'Go')],
  ];

  test.each(STACKS)(
    'stacked %s, %ipx apart, don’t overlap their targets at any density',
    async (_, gap, target, vnode) => {
      const between = [];
      for (const density of STEPS) {
        const container = await mount(() =>
          h('div', { style: { display: 'grid', justifyItems: 'start', gap: `${gap}px` } }, [
            vnode(density),
            vnode(density),
          ]),
        );
        const [one, two] = [...container.querySelectorAll(target)].map((el) =>
          el.getBoundingClientRect(),
        );
        between.push(two!.top - one!.bottom);
      }
      expect(between[0]).toBe(0);
      expect(Math.min(...between)).toBe(0);
    },
  );

  test.each([
    ['standard', 8],
    ['segmented', 10],
  ] as const)(
    'a %s list’s handles keep their targets %ipx apart, each in its own item, at any density',
    async (variant, apart) => {
      const heights = [];
      for (const density of STEPS) {
        const container = await mount(() =>
          h(List, { density, variant, reorderable: true }, () =>
            ['A', 'B'].map((name) =>
              h(
                ListItem,
                { key: name },
                { default: () => name, handle: () => h('svg', { viewBox: '0 0 24 24' }) },
              ),
            ),
          ),
        );
        const boxes = (selector: string) =>
          [...container.querySelectorAll(selector)].map((el) => el.getBoundingClientRect());
        const [one, two] = boxes('.rio-list-item__handle');
        const [item] = boxes('.rio-list-item');
        heights.push([one!.width, one!.height]);
        expect(two!.top - one!.bottom).toBe(apart);
        expect([one!.top - item!.top, item!.bottom - one!.bottom]).toEqual([4, 4]);
        // Its icon stays 16px from the item's end.
        expect(item!.right - boxes('.rio-list-item__handle svg')[0]!.right).toBe(16);
      }
      expect(heights).toEqual([
        [48, 48],
        [44, 44],
        [40, 40],
        [36, 36],
      ]);
    },
  );

  test('a list’s handle stays 18px from a trailing icon button, its target clear of the button’s', async () => {
    const between = [];
    for (const density of STEPS) {
      const container = await mount(() =>
        h(List, { density, reorderable: true }, () =>
          h(
            ListItem,
            {},
            {
              default: () => 'Inbox',
              trailing: () => h(IconButton, { label: 'Sort' }, () => 'S'),
              handle: () => h('svg', { viewBox: '0 0 24 24' }),
            },
          ),
        ),
      );
      const box = (selector: string) => container.querySelector(selector)!.getBoundingClientRect();
      expect(box('.rio-list-item__handle svg').left - box('.rio-icon-button').right).toBe(18);
      between.push(box('.rio-list-item__handle').left - box('.rio-button__touch').right);
    }
    expect(between).toEqual([0, 2, 4, 6]);
  });

  test('a button in a dense text field’s icon place keeps its size and its 48px target', async () => {
    const container = await mount(() =>
      h(
        TextField,
        { variant: 'outlined', label: 'Code', density: -3 },
        { 'trailing-icon': () => h(Button, { size: 'xsmall' }, () => 'Send') },
      ),
    );
    expect(size(container, '.rio-button')).toBe(32);
    expect(size(container, '.rio-button__touch')).toBe(48);
  });

  test('a component’s private `--_density` stays out of the targets of those inside it', async () => {
    const container = await mount(() =>
      // As any component with density sets it on its root
      h('div', { style: { '--_density': '-3' } }, [
        h(Button, { size: 'xsmall' }, () => 'Send'),
        h(SplitButton, { size: 'xsmall', menuLabel: 'More' }, () => 'Save'),
        h(TimeInput, { locale: 'en-US' }),
        h(DatePicker, { label: 'Date' }),
      ]),
    );
    await userEvent.click(container.querySelector('.rio-text-field__trailing-icon button')!);
    await vi.waitFor(() =>
      expect(container.querySelector('.rio-date-picker__touch')).not.toBeNull(),
    );
    for (const [selector, count] of [
      ['.rio-button:not(.rio-icon-button) > .rio-button__touch', 3],
      ['.rio-time-picker__touch', 2],
      ['.rio-date-picker__touch', 28],
    ] as const) {
      const targets = [...container.querySelectorAll<HTMLElement>(selector)];
      expect(targets.length, selector).toBeGreaterThanOrEqual(count);
      expect(new Set(targets.map((el) => el.offsetHeight)), selector).toEqual(new Set([48]));
    }
  });

  // Their widths shrink too, so the widths of their targets have to.
  test.each([
    ['checkboxes', 0, '.rio-checkbox__input', undefined],
    ['small icon buttons', 8, '.rio-button__touch', 'small'],
    ['extra small icon buttons', 16, '.rio-button__touch', 'xsmall'],
  ] as const)(
    '%s side by side, %ipx apart, don’t overlap their targets at any density',
    async (_, gap, target, buttonSize) => {
      const between = [];
      for (const density of STEPS) {
        const one = () =>
          buttonSize
            ? h(IconButton, { density, size: buttonSize, label: 'Like' }, () => icon(mdiHeart))
            : h(Checkbox, { density });
        const container = await mount(() =>
          h('div', { style: { display: 'flex', gap: `${gap}px` } }, [one(), one()]),
        );
        const [left, right] = [...container.querySelectorAll(target)].map((el) =>
          el.getBoundingClientRect(),
        );
        between.push(right!.left - left!.right);
      }
      expect(between[0]).toBe(0);
      expect(Math.min(...between)).toBe(0);
    },
  );

  test('a checkbox or a radio button an app makes smaller keeps its target', async () => {
    const style = { inlineSize: '24px', blockSize: '24px' };
    const container = await mount(() =>
      h('div', [
        h(Checkbox, { style }),
        h(RadioGroup, { label: 'Size' }, () => h(Radio, { value: 's', style })),
      ]),
    );
    for (const name of ['checkbox', 'radio']) {
      expect(size(container, `.rio-${name}`), name).toBe(24);
      for (const side of ['width', 'height'] as const)
        expect(size(container, `.rio-${name}__input`, side), name).toBe(48);
    }
  });

  describe('`--rio-target-size`, before density', () => {
    /** The targets' widths and heights: the button, at -1 the icon button, and so on */
    const targets = async (targetSize: string) => {
      const container = await mount(() =>
        h('div', { style: { '--rio-target-size': targetSize } }, [
          h(Button, { size: 'xsmall' }, () => 'Send'),
          h(IconButton, { density: -1, label: 'Like' }, () => icon(mdiHeart)),
          h(BaselineAssistChip, () => 'Share'),
          h(Checkbox, { density: -1 }),
          h(Switch, { density: -1 }),
        ]),
      );
      const both = (selector: string) => [
        size(container, selector, 'width'),
        size(container, selector),
      ];
      return {
        button: size(container, '.rio-button:not(.rio-icon-button) > .rio-button__touch'),
        iconButton: both('.rio-icon-button > .rio-button__touch'),
        chip: size(container, '.rio-chip__touch'),
        checkbox: both('.rio-checkbox__input'),
        switch: both('.rio-switch__input'),
      };
    };

    test('lower, it takes them all down, to what shows', async () => {
      expect(await targets('44px')).toEqual({
        button: 44,
        iconButton: [40, 40],
        chip: 44,
        checkbox: [40, 40],
        switch: [52, 40],
      });
      // Inside the 1px border of a button or a chip, which takes presses itself
      expect(await targets('0px')).toEqual({
        button: 30,
        iconButton: [34, 34],
        chip: 30,
        checkbox: [24, 24],
        switch: [52, 32],
      });
    });

    test('over 48px, only what lays out in it grows', async () => {
      expect(await targets('64px')).toEqual({
        button: 48,
        iconButton: [44, 44],
        chip: 48,
        checkbox: [60, 60],
        switch: [60, 60],
      });
    });
  });
});
