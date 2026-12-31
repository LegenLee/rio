// A component's `color`: the theme color it takes where the spec has primary, or secondary, and
// their containers. Each component here is painted in the theme without a color, in tertiary,
// error, and a static color, and in a name the theme doesn't have; each case reads the colors of
// the parts that take the accent. The buttons have their own tests (`button/Button.test.ts`).
import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, onMounted, ref, type Component, type VNode } from 'vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import BaselineFilterChip from './chip/BaselineFilterChip.vue';
import ChipSet from './chip/ChipSet.vue';
import FilterChip from './chip/FilterChip.vue';
import ButtonGroup from './button-group/ButtonGroup.vue';
import Checkbox from './checkbox/Checkbox.vue';
import DatePicker from './date-picker/DatePicker.vue';
import DatePickerDialog from './date-picker/DatePickerDialog.vue';
import DateRangePickerDialog from './date-picker/DateRangePickerDialog.vue';
import List from './list/List.vue';
import ListItem from './list/ListItem.vue';
import IconButton from './icon-button/IconButton.vue';
import LoadingIndicator from './loading-indicator/LoadingIndicator.vue';
import CircularProgress from './progress/CircularProgress.vue';
import LinearProgress from './progress/LinearProgress.vue';
import Radio from './radio/Radio.vue';
import RadioGroup from './radio/RadioGroup.vue';
import ScrollField from './scroll-field/ScrollField.vue';
import Select from './select/Select.vue';
import SelectOption from './select/SelectOption.vue';
import RangeSlider from './slider/RangeSlider.vue';
import Slider from './slider/Slider.vue';
import Switch from './switch/Switch.vue';
import BaselineTextField from './text-field/BaselineTextField.vue';
import TextField from './text-field/TextField.vue';
import TimePickerDialog from './time-picker/TimePickerDialog.vue';
import { accentTheme, rgb, scheme, success } from './test/accent';
import { endMotion } from './test/motion';

/** A color's four roles, as `getComputedStyle` writes them */
interface Roles {
  color: string;
  onColor: string;
  container: string;
  onContainer: string;
}

const ROLES: Record<string, Roles> = {
  primary: {
    color: rgb(scheme.primary),
    onColor: rgb(scheme.onPrimary),
    container: rgb(scheme.primaryContainer),
    onContainer: rgb(scheme.onPrimaryContainer),
  },
  tertiary: {
    color: rgb(scheme.tertiary),
    onColor: rgb(scheme.onTertiary),
    container: rgb(scheme.tertiaryContainer),
    onContainer: rgb(scheme.onTertiaryContainer),
  },
  error: {
    color: rgb(scheme.error),
    onColor: rgb(scheme.onError),
    container: rgb(scheme.errorContainer),
    onContainer: rgb(scheme.onErrorContainer),
  },
  success: {
    color: rgb(success.color),
    onColor: rgb(success.onColor),
    container: rgb(success.colorContainer),
    onContainer: rgb(success.onColorContainer),
  },
};

/**
 * Renders a component in the theme, reads its colors from the element around it, and unmounts it
 */
const paint = async (
  vnode: () => VNode,
  read: (root: HTMLElement) => string[] | Promise<string[]>,
) => {
  const screen = await render(
    defineComponent(() => () => h('div', { style: accentTheme }, [vnode()])),
  );
  const colors = await read((screen.container as HTMLElement).firstElementChild as HTMLElement);
  screen.unmount();
  return colors;
};

const background = (element: Element | null, pseudo?: string) =>
  getComputedStyle(element!, pseudo).backgroundColor;

/** The loading indicator, in the element the test renders it in */
const indicator = (root: HTMLElement) => root.querySelector<HTMLElement>('.rio-loading-indicator')!;

/** Waits for the motion a focus starts, as colors fading in, to end */
const settle = async (root: HTMLElement) => {
  await expect.poll(() => root.matches(':focus-within')).toBe(true);
  await expect.poll(() => root.getAnimations({ subtree: true }).length).toBe(0);
};

/** A picker that opens once it is in the page, as one the app opens does */
const opened = (picker: Component, props: Record<string, unknown>) =>
  defineComponent(() => {
    const open = ref(false);
    onMounted(() => (open.value = true));
    return () =>
      h(picker, {
        ...props,
        open: open.value,
        'onUpdate:open': (next: boolean) => (open.value = next),
      });
  });

/** Waits for an element to show, in a dialog or a popover that opens, and ends its motion */
const shown = async (root: HTMLElement, selector: string) => {
  await expect.poll(() => root.querySelector(selector)?.checkVisibility() ?? false).toBe(true);
  await expect
    .poll(() => {
      endMotion();
      return document.getAnimations().length;
    })
    .toBe(0);
  return root.querySelector<HTMLElement>(selector)!;
};

/** A text button's label color, as the pickers' Cancel and OK */
const textButton = (root: HTMLElement, label: string) =>
  getComputedStyle(
    [...root.querySelectorAll('.rio-button')].find((b) => b.textContent?.trim() === label)!,
  ).color;

interface Case {
  name: string;
  /** The component, selected, in `color` */
  render: (color?: string) => VNode;
  /** The colors of the parts that take the accent */
  read: (root: HTMLElement) => string[] | Promise<string[]>;
  /** What those parts should be in a color's roles */
  expected: (roles: Roles) => string[];
  /** What they are without a color, where the spec has secondary container: primary's otherwise */
  spec?: string[];
}

const CASES: Case[] = [
  {
    name: 'RioCheckbox, checked: the box, and the checkmark on it',
    render: (color) => h(Checkbox, { modelValue: true, color }),
    read: (root) => [
      background(root.querySelector('.rio-checkbox__container'), '::before'),
      background(root.querySelector('.rio-checkbox__icon'), '::before'),
    ],
    expected: (r) => [r.color, r.onColor],
  },
  {
    name: 'RioRadio, selected: the ring and the dot',
    render: (color) => h(Radio, { selected: true, color, 'aria-label': 'One' }),
    read: (root) => {
      const icon = root.querySelector('.rio-radio__icon')!;
      return [getComputedStyle(icon).borderTopColor, background(icon, '::after')];
    },
    expected: (r) => [r.color, r.color],
  },
  {
    name: 'RioSwitch, on: the track and the handle',
    render: (color) => h(Switch, { modelValue: true, color, 'aria-label': 'Wi-Fi' }),
    read: (root) => [
      background(root.querySelector('.rio-switch__track')),
      background(root.querySelector('.rio-switch__handle')),
    ],
    expected: (r) => [r.color, r.onColor],
  },
  ...(['RioSlider', 'RioRangeSlider'] as const).map((name) => ({
    name: `${name}: the active track and the handle, and the inactive track`,
    render: (color?: string) =>
      name === 'RioSlider'
        ? h(Slider, { modelValue: 50, color, 'aria-label': 'Volume' })
        : h(RangeSlider, { modelValue: [20, 60], color, 'aria-label': 'Price' }),
    read: (root: HTMLElement) => [
      background(root.querySelector('.rio-slider__track-active')),
      background(root.querySelector('.rio-slider__handle')),
      background(root.querySelector('.rio-slider__track-upper')),
    ],
    expected: (r: Roles) => [r.color, r.color, r.container],
    spec: [ROLES.primary!.color, ROLES.primary!.color, rgb(scheme.secondaryContainer)],
  })),
  {
    name: 'RioLinearProgress: the indicator and the track',
    render: (color) => h(LinearProgress, { value: 0.5, color, 'aria-label': 'Upload' }),
    read: (root) => [
      background(root.querySelector('.rio-linear-progress__indicator')),
      background(root.querySelector('.rio-linear-progress__track-upper')),
    ],
    expected: (r) => [r.color, r.container],
    spec: [ROLES.primary!.color, rgb(scheme.secondaryContainer)],
  },
  {
    name: 'RioCircularProgress: the indicator and the track',
    render: (color) => h(CircularProgress, { value: 0.5, color, 'aria-label': 'Upload' }),
    read: (root) => [
      getComputedStyle(root.querySelector('.rio-circular-progress__indicator')!).stroke,
      getComputedStyle(root.querySelector('.rio-circular-progress__track')!).stroke,
    ],
    expected: (r) => [r.color, r.container],
    spec: [ROLES.primary!.color, rgb(scheme.secondaryContainer)],
  },
  {
    name: 'RioLoadingIndicator: the shape',
    render: (color) => h(LoadingIndicator, { color, 'aria-label': 'Loading' }),
    read: (root) => [getComputedStyle(indicator(root)).color],
    expected: (r) => [r.color],
  },
  {
    name: 'RioLoadingIndicator, contained: the container and the shape',
    render: (color) => h(LoadingIndicator, { contained: true, color, 'aria-label': 'Loading' }),
    read: (root) => [background(indicator(root)), getComputedStyle(indicator(root)).color],
    expected: (r) => [r.container, r.onContainer],
  },
  {
    name: 'RioTextField: the caret, and the ring while focused',
    render: (color) => h(TextField, { label: 'Name', modelValue: '', color }),
    read: async (root) => {
      const input = root.querySelector<HTMLInputElement>('input')!;
      input.focus();
      await settle(root);
      return [
        getComputedStyle(input).caretColor,
        getComputedStyle(root.querySelector('.rio-text-field__frame')!).outlineColor,
      ];
    },
    expected: (r) => [r.color, r.color],
  },
  {
    name: 'RioBaselineTextField: the caret, and the label while focused',
    render: (color) => h(BaselineTextField, { label: 'Name', modelValue: '', color }),
    read: async (root) => {
      const input = root.querySelector<HTMLInputElement>('input')!;
      input.focus();
      await settle(root);
      return [
        getComputedStyle(input).caretColor,
        getComputedStyle(root.querySelector('.rio-text-field__label')!).color,
      ];
    },
    expected: (r) => [r.color, r.color],
  },
  {
    name: 'RioSelect: the ring while focused',
    render: (color) =>
      h(Select, { label: 'Size', color }, () => [h(SelectOption, { value: 's' }, () => 'Small')]),
    read: async (root) => {
      root.querySelector<HTMLElement>('.rio-select__field')!.focus();
      await settle(root);
      return [getComputedStyle(root.querySelector('.rio-text-field__frame')!).outlineColor];
    },
    expected: (r) => [r.color],
  },
  {
    name: 'RioSelect, with a baseline field: the arrow while focused',
    render: (color) =>
      h(Select, { label: 'Size', baselineField: true, color }, () => [
        h(SelectOption, { value: 's' }, () => 'Small'),
      ]),
    read: async (root) => {
      root.querySelector<HTMLElement>('.rio-select__field')!.focus();
      await settle(root);
      return [getComputedStyle(root.querySelector('.rio-select__arrow')!).color];
    },
    expected: (r) => [r.color],
  },
  {
    name: 'RioFilterChip, selected: the container and the label',
    render: (color) => h(FilterChip, { modelValue: true, color }, () => 'Shoes'),
    read: (root) => {
      const chip = root.querySelector('.rio-chip')!;
      return [background(chip), getComputedStyle(chip).color];
    },
    expected: (r) => [r.container, r.onContainer],
    spec: [rgb(scheme.secondaryContainer), rgb(scheme.onSecondaryContainer)],
  },
  {
    name: 'RioBaselineFilterChip, selected: the container and the label',
    render: (color) => h(BaselineFilterChip, { modelValue: true, color }, () => 'Shoes'),
    read: (root) => {
      const chip = root.querySelector('.rio-chip')!;
      return [background(chip), getComputedStyle(chip).color];
    },
    expected: (r) => [r.container, r.onContainer],
    spec: [rgb(scheme.secondaryContainer), rgb(scheme.onSecondaryContainer)],
  },
  {
    name: 'RioBaselineAssistChip: the icon',
    render: (color) =>
      h(
        BaselineAssistChip,
        { color },
        { default: () => 'Share', icon: () => h('svg', { width: 18 }) },
      ),
    read: (root) => [getComputedStyle(root.querySelector('.rio-chip__icon')!).color],
    expected: (r) => [r.color],
  },
  {
    name: 'RioListItem, selected: the container and the text',
    render: (color) =>
      h(List, { selection: 'single', modelValue: 'a', label: 'Size' }, () => [
        h(ListItem, { value: 'a', color }, () => 'Small'),
      ]),
    read: (root) => {
      const item = root.querySelector('.rio-list-item')!;
      return [background(item), getComputedStyle(item).color];
    },
    expected: (r) => [r.container, r.onContainer],
    spec: [rgb(scheme.secondaryContainer), rgb(scheme.onSecondaryContainer)],
  },
  {
    name: 'RioListItem, active: the container and the text',
    render: (color) =>
      h(List, null, () => [h(ListItem, { href: '#a', active: true, color }, () => 'Small')]),
    read: (root) => {
      const item = root.querySelector('.rio-list-item')!;
      return [background(item), getComputedStyle(item.querySelector('a')!).color];
    },
    expected: (r) => [r.container, r.onContainer],
    spec: [rgb(scheme.secondaryContainer), rgb(scheme.onSecondaryContainer)],
  },
  {
    name: 'RioDatePickerDialog: the selected day, and OK',
    render: (color) =>
      h(opened(DatePickerDialog, { locale: 'en-US', modelValue: '2026-11-27', color })),
    read: async (root) => {
      const day = await shown(root, '.rio-date-picker__day[data-selected]');
      return [background(day), getComputedStyle(day).color, textButton(root, 'OK')];
    },
    expected: (r) => [r.color, r.onColor, r.color],
  },
  {
    name: 'RioDateRangePickerDialog: the range between the ends, and OK',
    render: (color) =>
      h(
        opened(DateRangePickerDialog, {
          locale: 'en-US',
          start: '2026-11-10',
          end: '2026-11-14',
          color,
        }),
      ),
    read: async (root) => {
      const between = await shown(
        root,
        '.rio-date-picker__cell[data-in-range] .rio-date-picker__day',
      );
      return [
        background(between.parentElement, '::before'),
        getComputedStyle(between).color,
        textButton(root, 'OK'),
      ];
    },
    expected: (r) => [r.container, r.onContainer, r.color],
    spec: [rgb(scheme.secondaryContainer), rgb(scheme.onSecondaryContainer), rgb(scheme.primary)],
  },
  {
    name: 'RioDatePicker, docked: the selected day in its calendar',
    render: (color) =>
      h(opened(DatePicker, { label: 'Date', locale: 'en-US', modelValue: '2026-11-27', color })),
    read: async (root) => {
      const day = await shown(root, '.rio-date-picker__menu .rio-date-picker__day[data-selected]');
      return [background(day), getComputedStyle(day).color];
    },
    expected: (r) => [r.color, r.onColor],
  },
  {
    name: 'RioTimePickerDialog: the dial handle, the selected period, and OK',
    render: (color) => h(opened(TimePickerDialog, { locale: 'en-US', modelValue: '07:30', color })),
    read: async (root) => {
      const handle = await shown(root, '.rio-time-picker__handle');
      const period = root.querySelector('.rio-time-picker__period-button[data-selected]')!;
      return [
        background(handle),
        background(period),
        getComputedStyle(period).color,
        textButton(root, 'OK'),
      ];
    },
    expected: (r) => [r.color, r.container, r.onContainer, r.color],
  },
  {
    name: 'RioScrollField, typing: the text and the caret',
    render: (color) => h(ScrollField, { modelValue: 5, editing: true, label: 'Hour', color }),
    read: async (root) => {
      const input = await shown(root, '.rio-scroll-field__input');
      const style = getComputedStyle(input);
      return [style.color, style.caretColor];
    },
    expected: (r) => [r.color, r.color],
  },
];

describe.each(CASES)('$name', ({ render: draw, read, expected, spec }) => {
  const plain = spec ?? expected(ROLES.primary!);

  test("the spec's colors without a color", async () => {
    expect(await paint(() => draw(), read)).toEqual(plain);
  });

  test.each(['tertiary', 'error', 'success'])('%s, by its name', async (color) => {
    expect(await paint(() => draw(color), read)).toEqual(expected(ROLES[color]!));
  });

  test("a name the theme doesn't have keeps the spec's", async () => {
    expect(await paint(() => draw('warning'), read)).toEqual(plain);
  });
});

describe('the states and groups around the color', () => {
  test("a checkbox in error keeps error's colors, whatever its color", async () => {
    const read = (root: HTMLElement) => [
      background(root.querySelector('.rio-checkbox__container'), '::before'),
    ];
    const error = () => h(Checkbox, { modelValue: true, error: true });
    expect(
      await paint(() => h(Checkbox, { modelValue: true, error: true, color: 'tertiary' }), read),
    ).toEqual(await paint(error, read));
  });

  test('an unselected switch keeps its neutral track, whatever its color', async () => {
    const read = (root: HTMLElement) => [background(root.querySelector('.rio-switch__track'))];
    const off = (color?: string) => () => h(Switch, { color, 'aria-label': 'Wi-Fi' });
    expect(await paint(off('tertiary'), read)).toEqual(await paint(off(), read));
  });

  test("a chip set's color reaches its chips; a list's, its items", async () => {
    const chip = await paint(
      () =>
        h(ChipSet, { color: 'tertiary' }, () => [
          h(BaselineFilterChip, { modelValue: true }, () => 'A'),
        ]),
      (root) => [background(root.querySelector('.rio-chip'))],
    );
    expect(chip).toEqual([ROLES.tertiary!.container]);
    const item = await paint(
      () =>
        h(List, { selection: 'single', modelValue: 'a', label: 'Size', color: 'tertiary' }, () => [
          h(ListItem, { value: 'a' }, () => 'Small'),
        ]),
      (root) => [background(root.querySelector('.rio-list-item'))],
    );
    expect(item).toEqual([ROLES.tertiary!.container]);
  });

  test("a selected item's control takes the on-container color in a color, primary without", async () => {
    const dot = (root: HTMLElement) => [
      background(root.querySelector('.rio-radio__icon'), '::after'),
    ];
    const list = (color?: string) => () =>
      h(List, { selection: 'single', modelValue: 'a', label: 'Size', color }, () => [
        h(ListItem, { value: 'a' }, () => 'Small'),
      ]);
    expect(await paint(list(), dot)).toEqual([ROLES.primary!.color]);
    expect(await paint(list('tertiary'), dot)).toEqual([ROLES.tertiary!.onContainer]);
  });

  test("a standard icon button keeps its neutral color in another component's, and takes its own or its group's", async () => {
    const iconButton = (props: Record<string, unknown> = {}) =>
      h(IconButton, { label: 'More', variant: 'standard', ...props }, () => h('svg'));
    const content = (root: HTMLElement) => [
      getComputedStyle(root.querySelector('.rio-icon-button')!).color,
    ];
    const neutral = rgb(scheme.onSurfaceVariant);
    // In a colored list, and in a colored date picker's field, the spec's neutral color
    expect(
      await paint(
        () =>
          h(List, { label: 'Files', color: 'tertiary' }, () => [
            h(ListItem, null, { default: () => 'Report', trailing: () => iconButton() }),
          ]),
        content,
      ),
    ).toEqual([neutral]);
    const calendarButton = await paint(
      () => h(DatePicker, { label: 'Date', locale: 'en-US', color: 'tertiary' }),
      (root) => [getComputedStyle(root.querySelector('.rio-icon-button')!).color],
    );
    expect(calendarButton).toEqual([neutral]);
    // Its own color, or its group's
    expect(await paint(() => iconButton({ color: 'tertiary' }), content)).toEqual([
      ROLES.tertiary!.color,
    ]);
    expect(
      await paint(() => h(ButtonGroup, { color: 'tertiary' }, () => [iconButton()]), content),
    ).toEqual([ROLES.tertiary!.color]);
  });

  test("the controls beside an active list item's action are in the color of its text", async () => {
    const iconButton = (props: Record<string, unknown>) =>
      h(IconButton, { label: 'More', ...props }, () => h('svg'));
    const off = () => [
      iconButton({ variant: 'standard' }),
      iconButton({ variant: 'standard', toggle: true }),
      iconButton({ variant: 'outlined' }),
      h(Checkbox),
      h(Radio),
    ];
    const colorsIn = (root: Element | null) =>
      [...root!.children].map((el) =>
        el.matches('button')
          ? getComputedStyle(el).color
          : getComputedStyle(el.querySelector('.rio-checkbox__container, .rio-radio__icon')!)
              .borderTopColor,
      );
    const read = (root: HTMLElement) =>
      ['beside', 'on', 'disabled', 'opened'].flatMap((name) =>
        colorsIn(root.querySelector(`[data-test="${name}"]`)),
      );
    const list =
      (color?: string, props: Record<string, unknown> = {}) =>
      () =>
        h(List, { color }, () =>
          h(
            ListItem,
            { href: '#it', active: true, ...props },
            {
              default: () => 'It',
              trailing: () => [
                h('div', { 'data-test': 'beside' }, off()),
                h('div', { 'data-test': 'on' }, [
                  iconButton({ variant: 'standard', toggle: true, modelValue: true }),
                ]),
                h('div', { 'data-test': 'disabled' }, [
                  iconButton({ variant: 'standard', disabled: true }),
                  h(Checkbox, { disabled: true }),
                  h(Radio, { disabled: true }),
                ]),
                // What opens inside it is on a surface of its own.
                h('div', { 'data-test': 'opened', popover: 'manual' }, off()),
              ],
            },
          ),
        );
    const neutral = rgb(scheme.onSurfaceVariant);
    const inItem = async (color?: string, props?: Record<string, unknown>) => {
      const colors = await paint(list(color, props), read);
      return {
        beside: colors.slice(0, 5),
        on: colors[5],
        disabled: colors.slice(6, 9),
        opened: colors.slice(9),
      };
    };
    const plain = await inItem(undefined, { active: false });
    expect(plain.beside).toEqual(Array(5).fill(neutral));
    expect(plain.on).toBe(ROLES.primary!.color);
    expect(plain.opened).toEqual(plain.beside);

    const { onContainer } = ROLES.tertiary!;
    // A toggle that is on is in the same color as one that is off: its icon tells them apart.
    expect(await inItem('tertiary')).toEqual({
      ...plain,
      beside: Array(5).fill(onContainer),
      on: onContainer,
    });
    const spec = rgb(scheme.onSecondaryContainer);
    expect(await inItem()).toEqual({ ...plain, beside: [spec, spec, neutral, spec, spec] });
    // Not active, or disabled, its container isn't in the color.
    expect(await inItem('tertiary', { active: false })).toMatchObject({ beside: plain.beside });
    expect(await inItem('tertiary', { disabled: true })).toMatchObject({ beside: plain.beside });
  });

  test("the app's own style sits beside the color's", async () => {
    const colors = await paint(
      () => h(Checkbox, { modelValue: true, color: 'error', style: 'margin: 4px' }),
      (root) => {
        const checkbox = root.querySelector<HTMLElement>('.rio-checkbox')!;
        return [
          background(checkbox.querySelector('.rio-checkbox__container'), '::before'),
          getComputedStyle(checkbox).marginTop,
        ];
      },
    );
    expect(colors).toEqual([ROLES.error!.color, '4px']);
  });

  test("a text field in error keeps error's colors, whatever its color", async () => {
    const read = async (root: HTMLElement) => {
      const input = root.querySelector('input')!;
      input.focus();
      await settle(root);
      return [
        getComputedStyle(input).caretColor,
        getComputedStyle(root.querySelector('.rio-text-field__frame')!).outlineColor,
        getComputedStyle(root.querySelector('.rio-text-field__label')!).color,
      ];
    };
    for (const Field of [TextField, BaselineTextField]) {
      const field = (color?: string) => () =>
        h(Field, { label: 'Name', modelValue: '', error: true, color });
      expect(await paint(field('tertiary'), read)).toEqual(await paint(field(), read));
    }
  });

  test("a radio group's color reaches its radio buttons; one's own comes first", async () => {
    const dots = (root: HTMLElement) =>
      [...root.querySelectorAll('.rio-radio__icon')].map((icon) => background(icon, '::after'));
    const colors = await paint(
      () =>
        h(RadioGroup, { modelValue: 'a', color: 'tertiary', label: 'Size' }, () => [
          h(Radio, { value: 'a', 'aria-label': 'A' }),
          h(Radio, { value: 'b', 'aria-label': 'B', color: 'error' }),
        ]),
      dots,
    );
    expect(colors[0]).toBe(ROLES.tertiary!.color);
    expect(colors[1]).toBe(ROLES.error!.color);
  });
});
