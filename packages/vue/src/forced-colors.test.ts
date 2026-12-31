// What is chosen, in forced colors mode, as in Windows' contrast themes: the system's colors take
// the place of the ones that show it, so it is filled with the system's own for a selection.
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { cloneVNode, h, nextTick, ref, type VNode } from 'vue';
import {
  RioBadge,
  RioButton,
  RioCheckbox,
  RioCircularProgress,
  RioDatePicker,
  RioDatePickerDialog,
  RioDateRangePickerDialog,
  RioIconButton,
  RioLinearProgress,
  RioList,
  RioListItem,
  RioLoadingIndicator,
  RioMenu,
  RioMenuItem,
  RioSelect,
  RioSelectOption,
  RioSwitch,
  RioTimeInput,
  RioTimePickerDialog,
} from './index';
import { forceColors, systemColor } from './test/forced-colors';

const CHOSEN = ['Highlight', 'HighlightText'];
const CHOSEN_OFF = ['GrayText', 'Canvas'];
const CLEAR = 'rgba(0, 0, 0, 0)';

/**
 * An element's fill, its text's color, and what becomes of the fill: unless the element keeps its
 * colors (`none`), the browser puts the page's behind the text, which then doesn't show.
 */
const fillOf = (element: Element | null) => {
  const style = getComputedStyle(element!);
  return [style.backgroundColor, style.color, style.getPropertyValue('forced-color-adjust')];
};
const system = (names: string[]) => [...names.map(systemColor), 'none'];

/** The color of an element's focus ring, with the focus on it */
const ringOf = async (element: Element | null) => {
  (element as HTMLElement).focus();
  await expect.poll(() => element!.matches(':focus-visible')).toBe(true);
  return getComputedStyle(element!).outlineColor;
};

/** How much of an element's fill is around a ring inside it, which would run into the page's color */
const ringInset = (element: Element) => {
  const { outlineOffset, outlineWidth } = getComputedStyle(element);
  return -parseFloat(outlineOffset) - parseFloat(outlineWidth);
};

/** Its shadows, its opacities, and its focus rings are the theme's. */
const theme = createThemeVariables({ sourceColor: '#6750a4' });

const show = async (node: (open: boolean) => VNode) => {
  await forceColors();
  const open = ref(false);
  const { container } = await render(() => h('div', { style: theme }, [node(open.value)]));
  // Only now: vitest-browser-vue moves what it renders into place, which closes what is open.
  open.value = true;
  await nextTick();
  return container as HTMLElement;
};

/** A calendar on December 2026, from the 8th on, with the 15th chosen */
const DATE = { locale: 'en-US', modelValue: '2026-12-15', min: '2026-12-08' };
const day = (container: Element, date: string) =>
  container.querySelector(`.rio-date-picker__day[data-date="${date}"]`);
const option = (container: Element, chosen: boolean) =>
  container.querySelector(
    `.rio-date-picker__option${chosen ? '[data-selected]' : ':not([data-selected])'}`,
  );

describe.skipIf(server.browser !== 'chromium')('in forced colors mode', () => {
  test.each(['filled', 'tonal', 'outlined', 'elevated'] as const)(
    'a toggle button that is on is filled (%s)',
    async (variant) => {
      const button = (props: Record<string, unknown>) =>
        h(RioButton, { variant, toggle: true, style: 'transition: none', ...props }, () => 'It');
      const container = await show(() =>
        h('div', [
          button({ modelValue: true }),
          button({}),
          button({ modelValue: true, disabled: true }),
          h('fieldset', { disabled: true }, [button({ modelValue: true })]),
        ]),
      );
      const [on, off, disabled, byFieldset] = [...container.querySelectorAll('button')];
      expect(fillOf(on!)).toEqual(system(CHOSEN));
      expect(fillOf(off!)[0]).not.toBe(systemColor('Highlight'));
      expect(fillOf(disabled!)).toEqual(system(CHOSEN_OFF));
      expect(fillOf(byFieldset!)).toEqual(system(CHOSEN_OFF));
      // Forced colors take shadows away, but not from what keeps its colors.
      expect(getComputedStyle(on!).boxShadow).toBe('none');
      await userEvent.hover(on!);
      expect(on!.matches(':hover')).toBe(true);
      expect(getComputedStyle(on!).boxShadow).toBe('none');
      expect(await ringOf(on!)).toBe(systemColor('Highlight'));
    },
  );

  test('a standard icon button that is on is filled, though it has no container', async () => {
    const container = await show(() =>
      h(RioIconButton, { label: 'It', toggle: true, modelValue: true }),
    );
    expect(fillOf(container.querySelector('button'))).toEqual(system(CHOSEN));
  });

  const items = (item: typeof RioSelectOption | typeof RioMenuItem) =>
    ['a', 'b', 'c'].map((value) =>
      h(
        item as typeof RioMenuItem,
        { value, disabled: value === 'c' },
        { default: () => value, icon: () => '★', 'supporting-text': () => 'More' },
      ),
    );
  const SELECTED = ['a', 'c'];
  test.each<[string, (open: boolean) => VNode]>([
    [
      'a select’s options',
      (open) =>
        h(RioSelect, { label: 'Size', multiple: true, modelValue: SELECTED, open }, () =>
          items(RioSelectOption),
        ),
    ],
    [
      'a menu’s items',
      (open) =>
        h(RioMenu, { selection: 'multiple', modelValue: SELECTED, open }, () => items(RioMenuItem)),
    ],
  ])('%s that are chosen', async (_, node) => {
    const container = await show(node);
    const [a, b, c] = [...container.querySelectorAll('.rio-menu-item')];
    expect(fillOf(a!)).toEqual(system(CHOSEN));
    expect(fillOf(b!)[0]).not.toBe(systemColor('Highlight'));
    expect(fillOf(c!)).toEqual(system(CHOSEN_OFF));
    for (const part of ['icon', 'text', 'supporting-text']) {
      const colorIn = (item: Element) => {
        const { color, opacity } = getComputedStyle(item.querySelector(`.rio-menu-item__${part}`)!);
        return [color, opacity];
      };
      expect(colorIn(a!), part).toEqual([systemColor('HighlightText'), '1']);
      expect(colorIn(c!), part).toEqual([systemColor('Canvas'), '1']);
    }
    await userEvent.keyboard('{End}{Home}');
    await expect.poll(() => a!.matches(':focus-visible')).toBe(true);
    expect(getComputedStyle(a!).outlineColor).toBe(systemColor('HighlightText'));
    expect(ringInset(a!)).toBe(3);
  });

  test.each(['standard', 'segmented'] as const)(
    'a %s list’s items that are chosen',
    async (variant) => {
      const container = await show(() =>
        h(
          RioList,
          {
            variant,
            selection: 'multiple',
            control: 'none',
            modelValue: SELECTED,
            reorderable: true,
            label: 'It',
          },
          () =>
            ['a', 'b', 'c'].map((value) =>
              h(
                RioListItem,
                { value, disabled: value === 'c', divider: 'full' },
                {
                  default: () => value,
                  overline: () => 'Over',
                  supporting: () => 'More',
                  leading: () => '★',
                  trailing: () => '9',
                  handle: () => '=',
                },
              ),
            ),
        ),
      );
      const [a, b, c] = [...container.querySelectorAll('.rio-list-item')];
      expect(fillOf(a!)).toEqual(system(CHOSEN));
      expect(fillOf(b!)[0]).not.toBe(systemColor('Highlight'));
      expect(fillOf(c!)).toEqual(system(CHOSEN_OFF));
      for (const [item, color] of [
        [a!, 'HighlightText'],
        [c!, 'Canvas'],
      ] as const) {
        for (const part of ['leading', 'overline', 'supporting', 'trailing', 'handle'])
          expect(fillOf(item.querySelector(`.rio-list-item__${part}`))[1], part).toBe(
            systemColor(color),
          );
        const divider = getComputedStyle(item.querySelector('.rio-list-item__text')!, '::after');
        expect(divider.borderBottomColor).toBe(systemColor(color));
        // The state layer is the theme's.
        expect(getComputedStyle(item, '::before').display).toBe('none');
      }
      expect(await ringOf(a!)).toBe(systemColor('HighlightText'));
      expect(ringInset(a!)).toBe(3);
    },
  );

  const HELD = [
    h(RioCircularProgress, { value: 0.5, label: 'It' }),
    h(RioLinearProgress, { value: 0.5, label: 'It' }),
    h(RioLoadingIndicator, { label: 'It' }),
    h(RioLoadingIndicator, { contained: true, label: 'It' }),
    h(RioBadge),
  ].map((node) => () => cloneVNode(node));
  test.each<[string, string, (open: boolean) => VNode]>([
    [
      'list',
      '.rio-list-item',
      () =>
        h(
          RioList,
          { selection: 'multiple', control: 'none', modelValue: SELECTED, label: 'It' },
          () =>
            SELECTED.map((value) =>
              h(
                RioListItem,
                { value, disabled: value === 'c' },
                { default: () => value, trailing: () => HELD.map((held) => held()) },
              ),
            ),
        ),
    ],
    [
      'menu',
      '.rio-menu-item',
      (open) =>
        h(RioMenu, { selection: 'multiple', modelValue: SELECTED, open }, () =>
          SELECTED.map((value) =>
            h(
              RioMenuItem,
              { value, disabled: value === 'c' },
              { default: () => value, 'trailing-icon': () => HELD.map((held) => held()) },
            ),
          ),
        ),
    ],
  ])('progress and badges in a %s’s chosen item show on its fill', async (_, selector, node) => {
    const container = await show(node);
    const [on, off] = [...container.querySelectorAll(selector)];
    for (const [item, [fill, text]] of [
      [on!, CHOSEN],
      [off!, CHOSEN_OFF],
    ] as const) {
      const style = (part: string) => getComputedStyle(item.querySelector(`.rio-${part}`)!);
      expect(style('circular-progress__indicator').stroke).toBe(systemColor(text!));
      expect(style('circular-progress__track').stroke).toBe(CLEAR);
      expect(style('linear-progress__indicator').backgroundColor).toBe(systemColor(text!));
      const loading = [...item.querySelectorAll('.rio-loading-indicator')];
      expect(loading.map((each) => getComputedStyle(each).color)).toEqual(
        loading.map(() => systemColor(text!)),
      );
      expect(getComputedStyle(loading[1]!).backgroundColor).toBe(CLEAR);
      expect([style('badge').backgroundColor, style('badge').color]).toEqual(
        [text!, fill!].map(systemColor),
      );
    }
  });

  test('a chosen list item has no shadow as it is dragged', async () => {
    const container = await show(() =>
      h(RioList, { selection: 'single', control: 'none', modelValue: 'a', label: 'It' }, () =>
        h(RioListItem, { value: 'a', style: 'transition: none' }, () => 'a'),
      ),
    );
    const item = container.querySelector('.rio-list-item')!;
    // As a drag marks it
    item.setAttribute('data-reorder-dragged', '');
    expect(getComputedStyle(item).boxShadow).toBe('none');
  });

  test.each([
    ['radio', 'single', 'a'],
    ['checkbox', 'multiple', SELECTED],
    ['switch', 'multiple', SELECTED],
  ] as const)(
    'a chosen list item isn’t filled as its %s shows it',
    async (control, selection, modelValue) => {
      const container = await show(() =>
        h(RioList, { selection, control, modelValue: modelValue as string, label: 'It' }, () =>
          ['a', 'b', 'c', 'd'].map((value) =>
            h(
              RioListItem,
              { value, disabled: value > 'b' },
              {
                default: () => value,
                supporting: () => [
                  h(RioBadge),
                  h(RioCircularProgress, { value: 0.5, label: 'It' }),
                ],
              },
            ),
          ),
        ),
      );
      const [a, b, c, d] = [...container.querySelectorAll('.rio-list-item')];
      const look = (item: Element) => {
        const [fill, ...text] = fillOf(item);
        // The browser takes the page's color for the fill, but keeps how opaque it is.
        const page = fill!.startsWith('rgba')
          ? fill!.replace(/^rgba(.*), [\d.]+\)$/, 'rgb$1)')
          : fill;
        const [indicator, track] = ['indicator', 'track'].map(
          (part) => getComputedStyle(item.querySelector(`.rio-circular-progress__${part}`)!).stroke,
        );
        return [page, text, fillOf(item.querySelector('.rio-badge')), indicator, track];
      };
      expect(a!.hasAttribute('data-selected')).toBe(true);
      expect(look(a!)).toEqual(look(b!));
      expect(c!.hasAttribute('data-selected')).toBe(control !== 'radio');
      expect(look(c!)).toEqual(look(d!));
    },
  );

  const CONTROLS: [string, () => VNode][] = [
    ...(['standard', 'tonal', 'filled', 'outlined'] as const).map(
      (variant): [string, () => VNode] => [
        `${variant} icon button`,
        () => h(RioIconButton, { label: 'It', variant, style: 'transition: none' }, () => 'x'),
      ],
    ),
    ['checkbox that is on', () => h(RioCheckbox, { modelValue: true })],
    ['checkbox that is off', () => h(RioCheckbox)],
    ['switch that is on', () => h(RioSwitch, { modelValue: true })],
  ];
  test.each(CONTROLS)(
    'an active list item is filled, and beside its action, a %s looks as in any other item',
    async (_, control) => {
      const container = await show(() =>
        h(RioList, null, () =>
          [true, false].flatMap((active) =>
            [false, true].map((disabled) =>
              h(
                RioListItem,
                { href: '#it', active, disabled, style: 'transition: none' },
                {
                  default: () => 'It',
                  supporting: () => 'More',
                  trailing: () => [
                    '9',
                    h(RioBadge),
                    h(RioCircularProgress, { value: 0.5, label: 'It' }),
                    control(),
                  ],
                  'swipe-end': control,
                },
              ),
            ),
          ),
        ),
      );
      const items = [...container.querySelectorAll('.rio-list-item')];
      const [on, off, other] = items;
      const colorOf = (item: Element, part: string) =>
        getComputedStyle(item.querySelector(`.rio-list-item__${part}`)!).color;
      for (const [item, [fill, text]] of [
        [on!, CHOSEN],
        [off!, CHOSEN_OFF],
      ] as const) {
        // An item that swipes draws its fill in its surface.
        const surface = item.querySelector('.rio-list-item__surface');
        expect(fillOf(surface)[0]).toBe(systemColor(fill!));
        expect([colorOf(item, 'text'), colorOf(item, 'supporting')]).toEqual(
          [text!, text!].map(systemColor),
        );
      }
      const trailing = (item: Element) =>
        item.querySelector<HTMLElement>('.rio-list-item__trailing')!;
      expect(fillOf(trailing(on!))).toEqual([...['Canvas', 'CanvasText'].map(systemColor), 'auto']);
      /** What the control draws, beside the action and behind the item */
      const look = (item: Element) =>
        ['trailing', 'swipe'].map((part) =>
          [
            ...item.querySelectorAll<HTMLElement>(
              `.rio-list-item__${part} :is(.rio-button, .rio-badge, [class^='rio-checkbox'], [class^='rio-switch'])`,
            ),
          ].map((el) => {
            const { backgroundColor, borderWidth, borderColor, color } = getComputedStyle(el);
            return [
              el.className,
              backgroundColor,
              borderWidth === '0px' || borderColor,
              // The other parts pass it on, and draw nothing in it.
              !el.matches('.rio-button, .rio-badge') || color,
            ];
          }),
        );
      expect(look(on!)[1]).not.toEqual([]);
      expect(colorOf(on!, 'swipe')).toBe(systemColor('CanvasText'));
      expect(look(on!)).toEqual(look(other!));
      // Its focus ring is on the page's color too.
      const button = trailing(on!).querySelector<HTMLElement>('button, input')!;
      const reach = () => parseFloat(getComputedStyle(trailing(on!)).outlineWidth);
      expect(reach()).toBe(2);
      const ring = await ringOf(button);
      expect(reach()).toBe(6);
      expect(ring).toBe(await ringOf(trailing(other!).querySelector('button, input')));
    },
  );

  test('without a control beside its action, an active list item is filled whole', async () => {
    const container = await show(() =>
      h(RioList, { reorderable: true }, () =>
        h(
          RioListItem,
          { href: '#it', active: true, divider: 'full' },
          {
            default: () => 'It',
            leading: () => '★',
            trailing: () => ['9', h(RioBadge)],
            handle: () => '=',
          },
        ),
      ),
    );
    const item = container.querySelector('.rio-list-item')!;
    expect(fillOf(item)).toEqual(system(CHOSEN));
    for (const part of ['leading', 'trailing', 'handle'])
      expect(fillOf(item.querySelector(`.rio-list-item__${part}`)), part).toEqual([
        CLEAR,
        systemColor('HighlightText'),
        'none',
      ]);
    expect(fillOf(item.querySelector('.rio-badge'))).toEqual(
      system(['HighlightText', 'Highlight']),
    );
    (item.querySelector('a') as HTMLElement).focus();
    expect(getComputedStyle(item).outlineColor).toBe(systemColor('HighlightText'));
    expect(ringInset(item)).toBe(3);
  });

  test('a day that is chosen, one that can’t be, and today', async () => {
    const container = await show((open) => h(RioDatePicker, { label: 'Date', ...DATE, open }));
    expect(fillOf(day(container, '2026-12-15'))).toEqual(system(CHOSEN));
    expect(fillOf(day(container, '2026-12-16'))[0]).not.toBe(systemColor('Highlight'));
    expect(fillOf(day(container, '2026-12-07'))[1]).toBe(systemColor('GrayText'));
    expect(await ringOf(day(container, '2026-12-15'))).toBe(systemColor('Highlight'));
    // The calendar itself, which its shadow showed
    const menu = getComputedStyle(container.querySelector('.rio-date-picker__menu')!);
    expect([menu.outlineStyle, menu.outlineWidth, menu.outlineOffset, menu.outlineColor]).toEqual([
      'solid',
      '1px',
      '-1px',
      systemColor('CanvasText'),
    ]);
  });

  test('today’s outline, chosen or out of reach', async () => {
    const today = async (props: Record<string, unknown> = {}) => {
      const container = await show((open) =>
        h(RioDatePicker, { label: 'Date', locale: 'en-US', ...props, open }),
      );
      return container.querySelector<HTMLElement>('[aria-current="date"]')!;
    };
    const outline = (element: Element) => {
      const { borderTopStyle, borderTopColor } = getComputedStyle(element);
      return [borderTopStyle, borderTopColor];
    };
    const plain = await today();
    expect(outline(plain)).toEqual(['solid', systemColor('CanvasText')]);
    const modelValue = plain.dataset.date;
    const isDateDisabled = () => true;
    expect(outline(await today({ modelValue }))).toEqual(['solid', systemColor('Highlight')]);
    for (const props of [{ isDateDisabled }, { modelValue, isDateDisabled }])
      expect(outline(await today(props))).toEqual(['solid', systemColor('GrayText')]);
  });

  test('a chosen day that can’t be chosen anymore', async () => {
    const container = await show((open) =>
      h(RioDatePicker, { label: 'Date', ...DATE, min: '2026-12-20', open }),
    );
    expect(fillOf(day(container, '2026-12-15'))).toEqual(system(CHOSEN_OFF));
  });

  test.each([
    [undefined, CHOSEN],
    ['2026-12-01', CHOSEN_OFF],
  ])(
    'a chosen day, among the days after another month, isn’t filled (max: %s)',
    async (max, fill) => {
      const container = await show((open) =>
        h(RioDatePicker, { label: 'Date', locale: 'en-US', modelValue: '2026-12-02', max, open }),
      );
      const chosen = () => day(container, '2026-12-02')!;
      expect(fillOf(chosen())).toEqual(system(fill));
      container.querySelector<HTMLElement>('[aria-label="Previous month"]')!.click();
      await expect.poll(() => chosen().hasAttribute('data-outside')).toBe(true);
      expect(fillOf(chosen())[0]).not.toBe(systemColor(fill[0]!));
    },
  );

  test('the month and the year shown, in their lists', async () => {
    for (const picker of [
      (open: boolean) => h(RioDatePicker, { label: 'Date', ...DATE, open }),
      (open: boolean) => h(RioDatePickerDialog, { ...DATE, open }),
    ]) {
      const container = await show(picker);
      container.querySelector<HTMLElement>('.rio-date-picker__menu-button')!.click();
      await expect.poll(() => option(container, true)).not.toBeNull();
      expect(fillOf(option(container, true))).toEqual(system(CHOSEN));
      expect(fillOf(option(container, false))[0]).not.toBe(systemColor('Highlight'));
      expect(await ringOf(option(container, true))).toBe(systemColor('Highlight'));
    }
  });

  test('a month out of reach, and the one shown as it gets there', async () => {
    const max = ref<string>();
    const container = await show((open) =>
      h(RioDatePicker, { label: 'Date', ...DATE, max: max.value, open }),
    );
    container.querySelector<HTMLElement>('.rio-date-picker__menu-button')!.click();
    await expect.poll(() => option(container, true)).not.toBeNull();
    const november = container.querySelector('.rio-date-picker__option[data-month="11"]');
    expect(fillOf(november)[1]).toBe(systemColor('GrayText'));
    max.value = '2026-11-30';
    await nextTick();
    const shown = option(container, true)!;
    expect(shown.getAttribute('aria-disabled')).toBe('true');
    expect(fillOf(shown)).toEqual(system(CHOSEN_OFF));
  });

  test('a range’s two ends, and the days between them', async () => {
    const container = await show((open) =>
      h(RioDateRangePickerDialog, {
        locale: 'en-US',
        start: '2026-12-10',
        end: '2026-12-13',
        isDateDisabled: (date: string) => date === '2026-12-12',
        open,
      }),
    );
    const band = (date: string) => {
      const cell = day(container, date)!.closest('.rio-date-picker__cell')!;
      const { content, borderTopStyle, borderTopColor } = getComputedStyle(cell, '::before');
      return content !== 'none' && borderTopStyle === 'solid' ? borderTopColor : undefined;
    };
    for (const date of ['2026-12-10', '2026-12-13'])
      expect(fillOf(day(container, date)), date).toEqual(system(CHOSEN));
    expect(fillOf(day(container, '2026-12-11'))[0]).not.toBe(systemColor('Highlight'));
    expect(fillOf(day(container, '2026-12-12'))[1]).toBe(systemColor('GrayText'));
    for (const date of ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'])
      expect(band(date), date).toBe(systemColor('Highlight'));
    expect(band('2026-12-14')).toBeUndefined();
  });

  test('AM or PM', async () => {
    const container = await show(() =>
      h('div', [
        h(RioTimeInput, { locale: 'en-US', modelValue: '10:20' }),
        h(RioTimeInput, { locale: 'en-US', modelValue: '10:20', disabled: true }),
      ]),
    );
    const [am, pm, amOff] = [...container.querySelectorAll('[role="radio"]')];
    expect(fillOf(am!)).toEqual(system(CHOSEN));
    expect(fillOf(pm!)[0]).not.toBe(systemColor('Highlight'));
    expect(fillOf(amOff!)).toEqual(system(CHOSEN_OFF));
    expect(await ringOf(am!)).toBe(systemColor('Highlight'));
  });

  test('the dial’s hour, its number, and the handle under it', async () => {
    const fieldset = ref(false);
    const container = await show((open) =>
      h('fieldset', { disabled: fieldset.value }, [
        h(RioTimePickerDialog, { locale: 'en-US', modelValue: '10:20', open }),
      ]),
    );
    const part = (name: string) => container.querySelector(`.rio-time-picker__${name}`);
    const hour = part('field[data-field="hour"]');
    const number = part('number[data-selected]');
    expect(fillOf(hour)).toEqual(system(CHOSEN));
    expect(fillOf(part('field[data-field="minute"]'))[0]).not.toBe(systemColor('Highlight'));
    // The number is on the handle, which is its fill.
    expect(fillOf(number).slice(1)).toEqual([systemColor('HighlightText'), 'none']);
    for (const name of ['handle', 'track', 'center'])
      expect(fillOf(part(name))[0], name).toBe(systemColor('Highlight'));
    for (const element of [hour, number])
      expect(await ringOf(element)).toBe(systemColor('Highlight'));
    fieldset.value = true;
    await nextTick();
    expect(fillOf(hour)).toEqual(system(CHOSEN_OFF));
  });
});
