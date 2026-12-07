import type { ListSelected } from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, reactive, ref, type VNode } from 'vue';
import Checkbox from '../checkbox/Checkbox.vue';
import IconButton from '../icon-button/IconButton.vue';
import List from './List.vue';
import ListItem from './ListItem.vue';
import { expectRingOnFocus } from '../test/focus-ring';

const theme = createThemeVariables({ sourceColor: '#6750a4' });

/** A list between two buttons, as an app would put it in a page */
const setup = async (listProps: Record<string, unknown>, items: () => VNode[]) => {
  const state = reactive({ selected: listProps.modelValue as ListSelected });
  const screen = await render(
    defineComponent(
      () => () =>
        h('div', { style: { ...theme, inlineSize: '360px' } }, [
          h('button', { type: 'button' }, 'Before'),
          h(
            List,
            {
              ...listProps,
              modelValue: state.selected,
              'onUpdate:modelValue': (next: ListSelected) => (state.selected = next),
            },
            items,
          ),
          h('button', { type: 'button' }, 'After'),
        ]),
    ),
  );
  const container = screen.container as HTMLElement;
  const list = container.querySelector<HTMLElement>('.rio-list')!;
  return { screen, state, container, list };
};

const focused = () => document.activeElement as HTMLElement | null;
const focusedText = () => focused()?.textContent?.trim();

describe('RioList, static', () => {
  test('a list of list items, none of which takes the focus', async () => {
    const { screen, list } = await setup({}, () => [
      h(ListItem, null, () => 'One'),
      h(ListItem, null, () => 'Two'),
    ]);
    await expect.element(screen.getByRole('list')).toBeVisible();
    expect(screen.getByRole('listitem').all()).toHaveLength(2);
    expect(list.querySelectorAll('[tabindex]')).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    expect(focusedText()).toBe('After');
  });
});

describe('RioList, actions', () => {
  const actions =
    (onInbox = vi.fn(), onSave = vi.fn()) =>
    () => [
      h(
        ListItem,
        { onClick: onInbox },
        {
          default: () => 'Inbox',
          trailing: () =>
            h('span', [
              '12',
              h(IconButton, { label: 'Save', variant: 'standard', onClick: onSave }, () => 'S'),
            ]),
        },
      ),
      h(ListItem, { href: '#sent' }, { default: () => 'Sent' }),
      h(ListItem, { onClick: vi.fn(), disabled: true }, { default: () => 'Drafts' }),
    ];

  test('one tab stop: Tab enters at the first item, and the arrows go through every action', async () => {
    const { screen } = await setup({}, actions());
    await userEvent.click(screen.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    expect(focusedText()).toContain('Inbox');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()?.getAttribute('aria-label')).toBe('Save');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()?.matches('a')).toBe(true);
    await userEvent.keyboard('{ArrowDown}');
    expect(focusedText()).toBe('Drafts');
    await userEvent.keyboard('{ArrowDown}');
    expect(focusedText()).toContain('Inbox');
    await userEvent.keyboard('{ArrowUp}');
    expect(focusedText()).toBe('Drafts');
    await userEvent.keyboard('{Home}');
    expect(focusedText()).toContain('Inbox');
    await userEvent.keyboard('{End}');
    expect(focusedText()).toBe('Drafts');
    await userEvent.tab();
    expect(focusedText()).toBe('After');
    await userEvent.tab({ shift: true });
    expect(focusedText()).toContain('Inbox');
  });

  test('the secondary actions are out of the tab order, until their item stops acting', async () => {
    const state = reactive({ acts: true });
    const screen = await render(
      defineComponent(
        () => () =>
          h(List, null, () =>
            h(
              ListItem,
              { onClick: state.acts ? vi.fn() : undefined },
              {
                default: () => 'Inbox',
                trailing: () => h(IconButton, { label: 'Save', variant: 'standard' }, () => 'S'),
              },
            ),
          ),
      ),
    );
    const save = screen.getByRole('button', { name: 'Save' }).element();
    await vi.waitFor(() => expect(save.getAttribute('tabindex')).toBe('-1'));
    state.acts = false;
    await vi.waitFor(() => expect(save.hasAttribute('tabindex')).toBe(false));
    // The app's own tabindex, set while the list holds the action, is the one it gets back.
    state.acts = true;
    await vi.waitFor(() => expect(save.getAttribute('tabindex')).toBe('-1'));
    save.setAttribute('tabindex', '0');
    await vi.waitFor(() => expect(save.getAttribute('tabindex')).toBe('-1'));
    state.acts = false;
    await vi.waitFor(() => expect(save.getAttribute('tabindex')).toBe('0'));
  });

  test('a press anywhere on an action item acts, but a secondary action acts on its own', async () => {
    const onInbox = vi.fn();
    const onSave = vi.fn();
    const { screen, container } = await setup({}, actions(onInbox, onSave));
    const trailing = container.querySelector<HTMLElement>('.rio-list-item__trailing')!;
    const box = trailing.getBoundingClientRect();
    // The count, left of the Save button
    // The trailing element passes presses through to the action under it.
    await userEvent.click(trailing, { position: { x: 4, y: box.height / 2 }, force: true });
    expect(onInbox).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onInbox).toHaveBeenCalledTimes(1);
  });

  test('a disabled item takes the focus, and nothing it does happens', async () => {
    const onDrafts = vi.fn();
    const { screen } = await setup({}, () => [
      h(ListItem, { onClick: onDrafts, disabled: true }, { default: () => 'Drafts' }),
    ]);
    const drafts = screen.getByRole('button', { name: 'Drafts' });
    await expect.element(drafts).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(drafts, { force: true });
    expect(onDrafts).not.toHaveBeenCalled();
    expect(focusedText()).toBe('Drafts');
  });

  test('Space follows a link, as Enter does', async () => {
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
    const { screen } = await setup({}, () => [
      h(ListItem, { href: '#sent', onClick }, { default: () => 'Sent' }),
    ]);
    screen.getByRole('link', { name: 'Sent' }).element().focus();
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('RioList, selection', () => {
  const toppings = () => [
    h(
      ListItem,
      { value: 'cheese' },
      {
        default: () => 'Cheese',
        leading: ({ selected }: { selected: boolean }) => h(Checkbox, { modelValue: selected }),
      },
    ),
    h(
      ListItem,
      { value: 'olive' },
      {
        default: () => 'Olive',
        leading: ({ selected }: { selected: boolean }) => h(Checkbox, { modelValue: selected }),
      },
    ),
    h(ListItem, { value: 'basil' }, { default: () => 'Basil', trailing: () => '2 left' }),
  ];

  test('a list box of options, named, with Tab entering at the selected one', async () => {
    const { screen } = await setup(
      { selection: 'multiple', modelValue: ['olive'], label: 'Toppings' },
      toppings,
    );
    const listbox = screen.getByRole('listbox', { name: 'Toppings' });
    await expect.element(listbox).toHaveAttribute('aria-multiselectable', 'true');
    await expect
      .element(screen.getByRole('option', { name: 'Olive' }))
      .toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    expect(focusedText()).toBe('Olive');
  });

  test('a press, Space, or Enter chooses; the arrows only move', async () => {
    const { screen, state } = await setup({ selection: 'multiple', modelValue: [] }, toppings);
    await userEvent.click(screen.getByRole('option', { name: 'Cheese' }));
    expect(state.selected).toEqual(['cheese']);
    await userEvent.keyboard('{ArrowDown}');
    expect(state.selected).toEqual(['cheese']);
    await userEvent.keyboard(' ');
    expect(state.selected).toEqual(['cheese', 'olive']);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(state.selected).toEqual(['cheese', 'olive', 'basil']);
    await userEvent.keyboard('{Enter}');
    expect(state.selected).toEqual(['cheese', 'olive']);
  });

  test('one at a time: choosing another turns the first off, and required keeps the last', async () => {
    const single = await setup({ selection: 'single', modelValue: 'cheese' }, toppings);
    await userEvent.click(single.screen.getByRole('option', { name: 'Olive' }));
    expect(single.state.selected).toBe('olive');
    await userEvent.click(single.screen.getByRole('option', { name: 'Olive' }));
    expect(single.state.selected).toBeUndefined();
    single.screen.unmount();
    // `required` written bare in a template, which Vue turns into `true`
    const required = await setup(
      { selection: 'single', modelValue: 'cheese', required: '' },
      toppings,
    );
    await userEvent.click(required.screen.getByRole('option', { name: 'Cheese' }));
    expect(required.state.selected).toBe('cheese');
  });

  test('without v-model, the list keeps its selection, and reports each change', async () => {
    const screen = await render(List, {
      props: { selection: 'multiple', label: 'Toppings' },
      slots: { default: toppings },
    });
    const cheese = screen.getByRole('option', { name: 'Cheese' });
    const olive = screen.getByRole('option', { name: 'Olive' });
    await cheese.click();
    await olive.click();
    await expect.element(cheese).toHaveAttribute('aria-selected', 'true');
    await expect.element(olive).toHaveAttribute('aria-selected', 'true');
    expect(screen.emitted('update:modelValue')).toEqual([[['cheese']], [['cheese', 'olive']]]);
  });

  test('a control in a slot shows the item’s state, and takes neither the focus nor presses', async () => {
    const { screen, state, container } = await setup(
      { selection: 'multiple', controlPosition: 'leading', modelValue: ['cheese'] },
      toppings,
    );
    const [cheese, olive] = [...container.querySelectorAll<HTMLInputElement>('input')];
    expect([cheese!.checked, olive!.checked]).toEqual([true, false]);
    expect([cheese!.getAttribute('tabindex'), olive!.getAttribute('tabindex')]).toEqual([
      '-1',
      '-1',
    ]);
    // A press on the control goes to the option.
    const box = olive!.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    expect(hit?.closest('[role="option"]')).toBe(hit);
    await userEvent.click(olive!, { force: true });
    expect(state.selected).toEqual(['cheese', 'olive']);
    await vi.waitFor(() => expect(olive!.checked).toBe(true));
    await userEvent.click(screen.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    expect(focused()?.getAttribute('role')).toBe('option');
  });

  test('each option draws the selection’s control after its text, with its state', async () => {
    const items = () => [
      h(ListItem, { value: 'cheese' }, () => 'Cheese'),
      h(ListItem, { value: 'olive' }, () => 'Olive'),
      h(ListItem, { value: 'basil', disabled: true }, () => 'Basil'),
    ];
    const single = await setup({ selection: 'single', modelValue: 'olive' }, items);
    const radios = () => [
      ...single.container.querySelectorAll<HTMLInputElement>(
        '.rio-list-item__trailing input[type="radio"]',
      ),
    ];
    expect(radios().map((radio) => [radio.checked, radio.disabled])).toEqual([
      [false, false],
      [true, false],
      [false, true],
    ]);
    await userEvent.click(single.screen.getByRole('option', { name: 'Cheese' }));
    expect(single.state.selected).toBe('cheese');
    await vi.waitFor(() =>
      expect(radios().map((radio) => radio.checked)).toEqual([true, false, false]),
    );
    single.screen.unmount();

    const multiple = await setup({ selection: 'multiple', modelValue: ['cheese'] }, items);
    const boxes = [
      ...multiple.container.querySelectorAll<HTMLInputElement>(
        '.rio-list-item__trailing input[type="checkbox"]',
      ),
    ];
    expect(boxes.map((box) => [box.checked, box.getAttribute('tabindex')])).toEqual([
      [true, '-1'],
      [false, '-1'],
      [false, '-1'],
    ]);
    expect(multiple.container.querySelector('.rio-list-item__leading')).toBeNull();
  });

  test('control and controlPosition: a switch or none, before the text; the app’s slot there wins', async () => {
    const items = () => [
      h(ListItem, { value: 'wifi' }, () => 'Wi-Fi'),
      h(ListItem, { value: 'bluetooth' }, { default: () => 'Bluetooth', leading: () => 'BT' }),
    ];
    const switches = await setup(
      { selection: 'multiple', control: 'switch', controlPosition: 'leading', modelValue: [] },
      items,
    );
    const leading = [...switches.container.querySelectorAll('.rio-list-item__leading')].map((el) =>
      el.querySelector('[role="switch"]') ? 'switch' : el.textContent?.trim(),
    );
    expect(leading).toEqual(['switch', 'BT']);
    expect(switches.container.querySelector('.rio-list-item__trailing')).toBeNull();
    switches.screen.unmount();

    const none = await setup({ selection: 'single', control: 'none' }, items);
    expect(none.container.querySelector('input')).toBeNull();
    expect(none.container.querySelector('.rio-list-item__trailing')).toBeNull();
  });

  test('the text in an option’s slots is part of its name', async () => {
    const { screen } = await setup({ selection: 'multiple' }, toppings);
    await expect.element(screen.getByRole('option', { name: 'Basil 2 left' })).toBeVisible();
  });
});

describe('RioList, typing to find an item', () => {
  const FRUIT = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Passion fruit', 'Peach'];

  test('a letter moves to the next item whose label starts with it, and repeating it cycles', async () => {
    const { list } = await setup({ selection: 'single', label: 'Fruit' }, () =>
      FRUIT.map((name) => h(ListItem, { value: name }, () => name)),
    );
    list.querySelector<HTMLElement>('[role="option"]')!.focus();
    await userEvent.keyboard('b');
    expect(focusedText()).toBe('Banana');
    await userEvent.keyboard('b');
    expect(focusedText()).toBe('Blueberry');
    // A new search, past the moment letters add up; a capital finds it too.
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard('{Shift>}C{/Shift}');
    expect(focusedText()).toBe('Cherry');
  });

  test('letters typed together find the label they start, a space among them too, without choosing', async () => {
    const { state, list } = await setup({ selection: 'single', label: 'Fruit' }, () =>
      FRUIT.map((name) => h(ListItem, { value: name }, () => name)),
    );
    list.querySelector<HTMLElement>('[role="option"]')!.focus();
    await userEvent.keyboard('apr');
    expect(focusedText()).toBe('Apricot');
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard('passion f');
    expect(focusedText()).toBe('Passion fruit');
    expect(state.selected).toBeUndefined();
    // Past the search, Space chooses.
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard(' ');
    expect(state.selected).toBe('Passion fruit');
  });

  test('in a list of actions, from a secondary action too, to the items only', async () => {
    const { list } = await setup({}, () => [
      h(
        ListItem,
        { onClick: () => {} },
        {
          default: () => 'Inbox',
          trailing: () => h(IconButton, { label: 'Sort', variant: 'standard' }, () => 'S'),
        },
      ),
      h(ListItem, { href: '#sent' }, { default: () => 'Sent' }),
    ]);
    list.querySelector<HTMLElement>('.rio-icon-button')!.focus();
    await userEvent.keyboard('s');
    expect(focused()?.getAttribute('href')).toBe('#sent');
  });
});

describe('RioListItem', () => {
  test('one, two, or three lines: 56, 72, and 88px, three aligned to the top', async () => {
    const { container } = await setup({}, () => [
      h(ListItem, null, () => 'One'),
      h(ListItem, null, { default: () => 'Two', supporting: () => 'Supporting' }),
      h(ListItem, null, {
        default: () => 'Three',
        overline: () => 'Over',
        supporting: () => 'Supporting',
      }),
      h(ListItem, null, {
        default: () => 'Wraps',
        supporting: () => 'Supporting text long enough to wrap onto a second line here',
      }),
    ]);
    const items = [...container.querySelectorAll<HTMLElement>('.rio-list-item')];
    await vi.waitFor(() =>
      expect(items.map((item) => item.dataset.lines)).toEqual(['1', '2', '3', '3']),
    );
    expect(items.slice(0, 3).map((item) => item.offsetHeight)).toEqual([56, 72, 88]);
    // Three lines: the text starts 10px from the top, where two lines center it.
    const top = (i: number) =>
      items[i]!.querySelector('.rio-list-item__text')!.getBoundingClientRect().top -
      items[i]!.getBoundingClientRect().top;
    expect(top(2)).toBe(10);
    expect(top(1)).toBeGreaterThan(10);
  });

  test('16px at the sides, 10px above and below, 12px between the parts', async () => {
    const { container } = await setup({}, () => [
      h(ListItem, null, {
        default: () => 'Label',
        leading: () => h('i', 'L'),
        trailing: () => 'T',
      }),
    ]);
    const item = container.querySelector<HTMLElement>('.rio-list-item')!;
    const style = getComputedStyle(item);
    expect([
      style.paddingInlineStart,
      style.paddingInlineEnd,
      style.paddingTop,
      style.columnGap,
    ]).toEqual(['16px', '16px', '10px', '12px']);
  });

  test('segmented: 2px apart, the ends 16px round and the joins 4px; a selected item 16px', async () => {
    const { container } = await setup(
      { variant: 'segmented', selection: 'single', modelValue: 'b' },
      () => [
        h(ListItem, { value: 'a' }, () => 'A'),
        h(ListItem, { value: 'b' }, () => 'B'),
        h(ListItem, { value: 'c' }, () => 'C'),
      ],
    );
    const [a, b, c] = [...container.querySelectorAll<HTMLElement>('.rio-list-item')];
    expect(b!.getBoundingClientRect().top - a!.getBoundingClientRect().bottom).toBe(2);
    await vi.waitFor(() => {
      expect(getComputedStyle(a!).borderTopLeftRadius).toBe('16px');
      expect(getComputedStyle(a!).borderBottomLeftRadius).toBe('4px');
      expect(getComputedStyle(b!).borderTopLeftRadius).toBe('16px');
      expect(getComputedStyle(c!).borderTopLeftRadius).toBe('4px');
      expect(getComputedStyle(c!).borderBottomRightRadius).toBe('16px');
    });
  });

  test('outside a list, an action item still takes the focus', async () => {
    const screen = await render(ListItem, {
      props: { onClick: vi.fn() },
      slots: { default: () => 'Alone' },
    });
    await expect
      .element(screen.getByRole('button', { name: 'Alone' }))
      .toHaveAttribute('tabindex', '0');
  });
});

describe('RioListItem, dividers', () => {
  /**
   * Where the item's divider shows, from its pseudo-element's box against the item's: an item
   * whose divider starts from the text clips what runs past it.
   */
  const line = (item: HTMLElement) => {
    const text = item.querySelector('.rio-list-item__text')!;
    const style = getComputedStyle(text, '::after');
    const box = item.getBoundingClientRect();
    const left = parseFloat(style.left);
    return {
      start: Math.max(0, left),
      end: Math.max(0, box.width - left - parseFloat(style.width)),
      bottom: parseFloat(style.bottom),
      thickness: parseFloat(style.borderBottomWidth),
      color: style.borderBottomColor,
    };
  };
  const leading = () => h('span', { style: { inlineSize: '40px', blockSize: '40px' } });
  const items = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>('.rio-list-item')];

  test('inset, or divider alone: 16px from the start and 24px from the end, as the list’s measurements', async () => {
    const { list } = await setup({}, () => [
      h(ListItem, { divider: 'inset' }, { default: () => 'Ali', leading }),
      h(ListItem, { divider: true }, () => 'Sandra'),
      h(ListItem, null, () => 'Trevor'),
    ]);
    const [ali, sandra, trevor] = items(list);
    expect(line(ali!)).toMatchObject({ start: 16, end: 24, bottom: 0, thickness: 1 });
    expect(sandra!.dataset.divider).toBe('inset');
    expect(line(sandra!)).toMatchObject({ start: 16, end: 24 });
    expect(trevor!.hasAttribute('data-divider')).toBe(false);
    expect(
      getComputedStyle(trevor!.querySelector('.rio-list-item__text')!, '::after').content,
    ).toBe('none');
    // The line is drawn over the item, which keeps its height, in outline variant.
    expect(sandra!.getBoundingClientRect().height).toBe(56);
    const probe = list.appendChild(document.createElement('span'));
    probe.style.color = 'var(--rio-color-outline-variant)';
    expect(line(ali!).color).toBe(getComputedStyle(probe).color);
    probe.remove();
  });

  test('text: from the text after a leading avatar, or 16px in without one, to the item’s end', async () => {
    const { list } = await setup({}, () => [
      h(ListItem, { divider: 'text' }, { default: () => 'Ali', leading }),
      h(ListItem, { divider: 'text' }, () => 'Sandra'),
    ]);
    const [ali, sandra] = items(list);
    const text = ali!.querySelector('.rio-list-item__text')!.getBoundingClientRect();
    // 16px of padding, the 40px avatar, and 12px between
    expect(text.left - ali!.getBoundingClientRect().left).toBe(68);
    expect(line(ali!)).toMatchObject({ start: 68, end: 0 });
    expect(line(sandra!)).toMatchObject({ start: 16, end: 0 });
    // It needs no measuring: the text places it.
    expect(ali!.style.getPropertyValue('--rio-list-item-text-start')).toBe('');
  });

  test('text-inset: from the text to 24px from the end, as the leading element grows', async () => {
    const size = ref(40);
    const { list } = await setup({}, () => [
      h(
        ListItem,
        { divider: 'text-inset' },
        {
          default: () => 'Ali',
          leading: () => h('span', { style: { inlineSize: `${size.value}px`, blockSize: '40px' } }),
        },
      ),
    ]);
    const [ali] = items(list);
    await vi.waitFor(() => expect(line(ali!)).toMatchObject({ start: 68, end: 24 }));
    size.value = 56;
    await vi.waitFor(() => expect(line(ali!)).toMatchObject({ start: 84, end: 24 }));
  });

  test('under a transform, as a scale, supporting text that wraps still makes three lines', async () => {
    const { list } = await setup({}, () => [
      h('div', { style: { transform: 'scale(0.5)', transformOrigin: '0 0' } }, [
        h(ListItem, null, {
          default: () => 'Photos',
          supporting: () =>
            'From the trip to the coast, sorted by the day they were taken, with notes',
        }),
      ]),
    ]);
    const [photos] = items(list);
    await vi.waitFor(() => expect(photos!.dataset.lines).toBe('3'));
  });

  test('text-inset under a transform, as a scale, measures the text in the item’s own pixels', async () => {
    const { list } = await setup({}, () => [
      h('div', { style: { transform: 'scale(0.5)', transformOrigin: '0 0' } }, [
        h(ListItem, { divider: 'text-inset' }, { default: () => 'Ali', leading }),
      ]),
    ]);
    const [ali] = items(list);
    await vi.waitFor(() =>
      expect(ali!.style.getPropertyValue('--rio-list-item-text-start')).toBe('68px'),
    );
    expect(line(ali!)).toMatchObject({ start: 68 });
  });

  test('full across the item; right to left, from the text at the right', async () => {
    const { list } = await setup({}, () => [
      h(ListItem, { divider: 'full' }, { default: () => 'Ali', leading }),
      h('div', { dir: 'rtl' }, [
        h(ListItem, { divider: 'text' }, { default: () => 'Ali', leading }),
        h(ListItem, { divider: 'text-inset' }, { default: () => 'Ali', leading }),
        h(ListItem, { divider: 'inset' }, { default: () => 'Ali', leading }),
      ]),
    ]);
    const [full, text, textInset, inset] = items(list);
    expect(line(full!)).toMatchObject({ start: 0, end: 0 });
    // Measured from the left: the text starts 68px from the right.
    expect(line(text!)).toMatchObject({ start: 0, end: 68 });
    await vi.waitFor(() => expect(line(textInset!)).toMatchObject({ start: 24, end: 68 }));
    expect(line(inset!)).toMatchObject({ start: 24, end: 16 });
  });

  test('in an option, the same, and nothing more for assistive technology', async () => {
    const { list } = await setup({ selection: 'single', label: 'Inbox' }, () => [
      h(ListItem, { value: 'a', divider: 'text' }, { default: () => 'Ali', leading }),
    ]);
    const option = list.querySelector<HTMLElement>('[role="option"]')!;
    expect(line(option)).toMatchObject({ start: 68, end: 0 });
    await expect.element(option).toHaveAccessibleName('Ali');
  });
});

describe('RioListItem, the focus ring', () => {
  test('goes round the item, inside it, while its action has keyboard focus', async () => {
    const { container } = await setup({}, () => [h(ListItem, { onClick: vi.fn() }, () => 'Inbox')]);
    await expectRingOnFocus(
      container.querySelector('.rio-list-item__action')!,
      container.querySelector('.rio-list-item')!,
      '-3px',
    );
  });

  test('goes round an option, inside it, while it has keyboard focus', async () => {
    const { container } = await setup({ selection: 'single' }, () => [
      h(ListItem, { value: 'a' }, () => 'A'),
    ]);
    const option = container.querySelector<HTMLElement>('.rio-list-item')!;
    await expectRingOnFocus(option, option, '-3px');
  });
});
