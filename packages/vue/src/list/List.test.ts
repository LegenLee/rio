import type { ListSelected, SwipeSide } from '@rio-m3e/core';
import { createThemeVariables } from '@rio-m3e/tokens';
import { describe, expect, onTestFinished, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, nextTick, reactive, ref, type VNode } from 'vue';
import Checkbox from '../checkbox/Checkbox.vue';
import IconButton from '../icon-button/IconButton.vue';
import List from './List.vue';
import ListItem from './ListItem.vue';
import { expectRingOnFocus } from '../test/focus-ring';
import { NO_SPRINGS, swipe } from '../test/swipe';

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

const rect = (element: Element) => element.getBoundingClientRect();
const style = (element: Element) => getComputedStyle(element);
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

  test('a field in an item’s trailing element keeps its keys: the caret, typing, and a value', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h(List, null, () => [
            h(
              ListItem,
              { onClick: vi.fn() },
              {
                default: () => 'Note',
                trailing: () => h('input', { 'aria-label': 'Note', value: 'abc' }),
              },
            ),
            h(
              ListItem,
              { onClick: vi.fn() },
              {
                default: () => 'Size',
                trailing: () =>
                  h('select', { 'aria-label': 'Size' }, [
                    h('option', 'Small'),
                    h('option', 'Medium'),
                    h('option', 'Large'),
                  ]),
              },
            ),
            h(
              ListItem,
              { onClick: vi.fn() },
              {
                default: () => 'Volume',
                trailing: () => h('input', { type: 'range', 'aria-label': 'Volume', value: '50' }),
              },
            ),
          ]),
      ),
    );
    const field = screen.getByRole('textbox', { name: 'Note' }).element() as HTMLInputElement;
    field.focus();
    field.setSelectionRange(3, 3);
    await userEvent.keyboard('{ArrowLeft}');
    expect([document.activeElement, field.selectionStart]).toEqual([field, 2]);
    await userEvent.keyboard('{Home}');
    expect([document.activeElement, field.selectionStart]).toEqual([field, 0]);
    const select = screen.getByRole('combobox', { name: 'Size' }).element() as HTMLSelectElement;
    select.focus();
    await userEvent.keyboard('l');
    expect([document.activeElement, select.value]).toEqual([select, 'Large']);
    const range = screen.getByRole('slider', { name: 'Volume' }).element() as HTMLInputElement;
    range.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect([document.activeElement, range.value]).toEqual([range, '51']);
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

  test('as an item whose secondary action has the focus goes, the item in its place takes it', async () => {
    const labels = ref(['Inbox', 'Sent', 'Drafts']);
    const { screen } = await setup({}, () =>
      labels.value.map((label) =>
        h(
          ListItem,
          { key: label, onClick: vi.fn() },
          {
            default: () => label,
            trailing: () =>
              h(IconButton, { label: `Save ${label}`, variant: 'standard' }, () => 'S'),
          },
        ),
      ),
    );
    const save = screen.getByRole('button', { name: 'Save Inbox' }).element() as HTMLElement;
    save.focus();
    labels.value = ['Sent', 'Drafts'];
    // Its main action, as from the main action of the item that went, not the secondary action
    // now in the one that went's place among the stops
    await vi.waitFor(() => expect(focusedText()).toBe('Sent'));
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

  test('a link follows once while Space is held', async () => {
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault());
    const { screen } = await setup({}, () => [
      h(ListItem, { href: '#sent', onClick }, { default: () => 'Sent' }),
    ]);
    const link = screen.getByRole('link', { name: 'Sent' }).element();
    for (const repeat of [false, true, true]) {
      link.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', repeat, bubbles: true, cancelable: true }),
      );
    }
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('Space on a disabled link, which goes nowhere, is the browser’s own', async () => {
    const onClick = vi.fn();
    const { screen } = await setup({}, () => [
      h(ListItem, { href: '#sent', disabled: true, onClick }, { default: () => 'Sent' }),
    ]);
    const link = screen.getByRole('link', { name: 'Sent' }).element();
    const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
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

  test('a key held on an option chooses it once', async () => {
    const { screen, state } = await setup({ selection: 'multiple', modelValue: [] }, toppings);
    const cheese = screen.getByRole('option', { name: 'Cheese' }).element();
    // An even number of presses, which a toggle on each would undo, a render apart, as a key's
    // repeats come
    const hold = async (key: string) => {
      for (const repeat of [false, true]) {
        cheese.dispatchEvent(
          new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true }),
        );
        await nextTick();
      }
    };
    await hold(' ');
    expect(state.selected).toEqual(['cheese']);
    await hold('Enter');
    expect(state.selected).toEqual([]);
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

  test('from a checkbox or a switch in an item’s trailing element too, as from a button', async () => {
    const { list } = await setup({}, () => [
      h(ListItem, { onClick: () => {} }, { default: () => 'Inbox', trailing: () => h(Checkbox) }),
      h(ListItem, { href: '#sent' }, { default: () => 'Sent' }),
    ]);
    list.querySelector<HTMLElement>('.rio-list-item__trailing input')!.focus();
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

describe('RioListItem, swiped', () => {
  /** Plain 48px buttons behind an item's sides, in a 360px page without springs */
  const button = (label: string, onClick = vi.fn()) =>
    h(
      'button',
      { type: 'button', style: { inlineSize: '48px', blockSize: '40px' }, onClick },
      label,
    );
  const swipeable = async (
    props: Record<string, unknown> = {},
    { listProps = {}, dir = 'ltr', start = false } = {},
  ) => {
    const state = reactive({ revealed: undefined as SwipeSide | undefined });
    const onDismiss = vi.fn();
    const onArchive = vi.fn();
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { dir, style: { ...theme, ...NO_SPRINGS, inlineSize: '360px' } }, [
            h(List, listProps, () => [
              h(
                ListItem,
                {
                  ...props,
                  revealed: state.revealed,
                  'onUpdate:revealed': (side: SwipeSide | undefined) => (state.revealed = side),
                  onDismiss,
                },
                {
                  default: () => 'Inbox',
                  ...(start ? { 'swipe-start': () => button('Pin') } : {}),
                  'swipe-end': () => [button('Flag'), button('Archive', onArchive)],
                },
              ),
              h(ListItem, { href: '#sent' }, { default: () => 'Sent' }),
            ]),
          ]),
      ),
    );
    const list = screen.container.querySelector<HTMLElement>('.rio-list')!;
    const item = () => list.querySelector<HTMLElement>('.rio-list-item')!;
    const actions = (side = 'end') =>
      item().querySelector<HTMLElement>(`[data-swipe-actions="${side}"]`);
    return { screen, state, onDismiss, onArchive, list, item, actions };
  };

  test('a swipe toward the start reveals the actions behind its end, 2px from it and apart', async () => {
    const { state, onArchive, list, item, actions } = await swipeable({ href: '#inbox' });
    expect(rect(actions()!).width).toBe(0);
    expect(actions()!.inert).toBe(true);

    await swipe(item().querySelector('a')!, -150);
    expect(state.revealed).toBe('end');
    // Two 48px buttons, 2px apart and 2px from the item
    await vi.waitFor(() => expect(rect(list).left - rect(item()).left).toBe(100));
    expect(actions()!.inert).toBe(false);
    const [flag, archive] = actions()!.querySelectorAll('button');
    expect(rect(archive!).right).toBe(rect(list).right);
    expect(rect(archive!).left - rect(flag!).right).toBe(2);
    expect(rect(flag!).left - rect(item()).right).toBe(2);
    // Centered across the item
    expect(rect(flag!).top - rect(item()).top).toBe((56 - 40) / 2);
    // Open, its corners round, as Compose's RevealListTokens have it.
    expect(item().dataset.revealed).toBe('end');
    await vi.waitFor(() => expect(style(item()).borderTopLeftRadius).toBe('16px'));
    await userEvent.click(archive!);
    expect(onArchive).toHaveBeenCalledOnce();
  });

  test('its container moves with it, under the state layer, and the page shows where it was', async () => {
    const { item } = await swipeable({ href: '#inbox' }, { start: true });
    const surface = item().querySelector<HTMLElement>('.rio-list-item__surface')!;
    expect(style(item()).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    const probe = item().appendChild(document.createElement('span'));
    probe.style.color = 'var(--rio-color-surface)';
    expect(style(surface).backgroundColor).toBe(style(probe).color);
    probe.remove();
    expect(rect(surface)).toEqual(rect(item()));
    await swipe(item(), 120);
    await vi.waitFor(() => expect(rect(surface).left).toBe(rect(item()).left));
    expect(rect(item()).left - rect(item().parentElement!).left).toBe(50);
  });

  test('`swipe="reveal-dismiss"`: swiped on past its actions, the outermost grows, and it goes away', async () => {
    const { onDismiss, item, actions } = await swipeable({ swipe: 'reveal-dismiss' });
    const { release } = await swipe(item(), -260, { release: false });
    const archive = actions()!.querySelectorAll('button')[1]!;
    expect(rect(actions()!).width).toBe(260);
    expect(rect(archive).width).toBe(260 - 2 - 48 - 2);
    await new Promise((resolve) => setTimeout(resolve, 130));
    release();
    expect(onDismiss).toHaveBeenCalledWith('end');
    // Kept by the app, it comes back.
    await vi.waitFor(() => expect(rect(actions()!).width).toBe(0));
  });

  test('an option doesn’t swipe: it holds no controls', async () => {
    const { item, actions } = await swipeable(
      { value: 'a' },
      { listProps: { selection: 'single' } },
    );
    expect(actions()).toBeNull();
    expect(item().hasAttribute('data-swipe')).toBe(false);
    expect(item().querySelector('.rio-list-item__surface')).toBeNull();
  });

  test('the arrow keys pass by the actions behind an item', async () => {
    const { screen } = await swipeable({ onClick: vi.fn() });
    await userEvent.click(screen.getByText('Inbox'));
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()?.textContent).toBe('Sent');
  });

  test('a divider from the text ends at the item’s end, as it moves', async () => {
    const { item } = await swipeable({ divider: 'text' }, { start: true });
    const divider = () =>
      getComputedStyle(item().querySelector('.rio-list-item__text')!, '::after');
    await vi.waitFor(() => expect(divider().inlineSize).toBe(`${360 - 16}px`));
  });

  test('right to left, a swipe to the right reveals the actions behind its end', async () => {
    const { state, list, item } = await swipeable({}, { dir: 'rtl' });
    await swipe(item(), 150);
    expect(state.revealed).toBe('end');
    await vi.waitFor(() => expect(rect(item()).left - rect(list).left).toBe(100));
  });
});

describe('RioList, reorderable', () => {
  /** Motion reduced: what slides goes there at once. */
  const reduceMotion = () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    onTestFinished(() => {
      vi.unstubAllGlobals();
    });
  };
  /** A reorderable list of four links, the app moving them as told, under a CSS `zoom` if given */
  const reorderable = async (
    props: Record<string, unknown> = {},
    item: (label: string) => Record<string, unknown> = () => ({}),
    zoom?: number,
  ) => {
    const labels = reactive(['Inbox', 'Sent', 'Drafts', 'Spam']);
    const onReorder = vi.fn(({ from, to }: { from: number; to: number }) =>
      labels.splice(to, 0, ...labels.splice(from, 1)),
    );
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, inlineSize: '360px', zoom } }, [
            h(List, { reorderable: true, onReorder, ...props }, () =>
              labels.map((label) =>
                h(
                  ListItem,
                  { key: label, href: `#${label}`, ...item(label) },
                  { default: () => label, handle: () => h('svg', { viewBox: '0 0 24 24' }) },
                ),
              ),
            ),
          ]),
      ),
    );
    const items = () => [...screen.container.querySelectorAll<HTMLElement>('.rio-list-item')];
    return { screen, labels, onReorder, items };
  };
  const press = (target: Element, type: string, clientY: number, pointerType = 'mouse') =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        isPrimary: true,
        pointerId: 9,
        pointerType,
        button: 0,
        // Held, as a browser reports a press, until its up
        buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
        clientX: 100,
        clientY,
      }),
    );
  const middle = (element: Element) => {
    const box = element.getBoundingClientRect();
    return box.top + box.height / 2;
  };

  test('a mouse drags an item to another place, which the app takes', async () => {
    reduceMotion();
    const { labels, onReorder, items } = await reorderable();
    const inbox = items()[0]!;
    const y = middle(inbox);
    press(inbox, 'pointerdown', y);
    press(inbox, 'pointermove', y + 12);
    expect(inbox.dataset.reorderDragged).toBe('');
    // Past the middle of the third
    press(inbox, 'pointermove', y + 2 * 56 + 4);
    press(inbox, 'pointerup', y + 2 * 56 + 4);
    expect(onReorder).toHaveBeenCalledWith({ from: 0, to: 2 });
    await nextTick();
    expect([...labels]).toEqual(['Sent', 'Drafts', 'Inbox', 'Spam']);
    expect(items().map((item) => item.textContent)).toEqual(['Sent', 'Drafts', 'Inbox', 'Spam']);
    expect(items().map((item) => item.style.transform)).toEqual(['', '', '', '']);
  });

  test('under a CSS zoom, the item follows the pointer, and the others make room', async () => {
    reduceMotion();
    const { onReorder, items } = await reorderable({}, () => ({}), 2);
    const [inbox, sent] = items();
    const top = inbox!.getBoundingClientRect().top;
    const y = middle(inbox!);
    press(inbox!, 'pointerdown', y);
    press(inbox!, 'pointermove', y + 12);
    press(inbox!, 'pointermove', y + 40);
    expect(inbox!.getBoundingClientRect().top).toBeCloseTo(top + 40, 0);
    // Its middle past the second's, the items showing 112px high: the second moves up.
    press(inbox!, 'pointermove', y + 120);
    expect(inbox!.getBoundingClientRect().top).toBeCloseTo(top + 120, 0);
    expect(sent!.getBoundingClientRect().top).toBeCloseTo(top, 0);
    press(inbox!, 'pointerup', y + 120);
    expect(onReorder).toHaveBeenCalledWith({ from: 0, to: 1 });
  });

  test('picked up, it takes the dragged state: the state layer, level 4, and 16px corners', async () => {
    const { items } = await reorderable();
    const sent = items()[1]!;
    const handle = sent.querySelector('.rio-list-item__handle')!;
    press(handle, 'pointerdown', middle(sent), 'touch');
    expect(sent.dataset.reorderDragged).toBe('');
    const probe = sent.appendChild(document.createElement('span'));
    probe.style.boxShadow = 'var(--rio-elevation-level4)';
    const shadow = getComputedStyle(probe).boxShadow;
    probe.remove();
    await vi.waitFor(() => expect(getComputedStyle(sent).boxShadow).toBe(shadow));
    expect(getComputedStyle(sent, '::before').opacity).toBe('0.16');
    await vi.waitFor(() => expect(getComputedStyle(sent).borderTopLeftRadius).toBe('16px'));
    press(handle, 'pointerup', middle(sent), 'touch');
  });

  test('the handle sits at the end, out of the focus and hidden from assistive technology', async () => {
    const { items } = await reorderable();
    const handle = items()[0]!.querySelector<HTMLElement>('.rio-list-item__handle')!;
    expect(handle.getAttribute('aria-hidden')).toBe('true');
    expect(handle.dataset.reorderHandle).toBe('');
    expect(handle.getBoundingClientRect().right).toBeCloseTo(
      items()[0]!.getBoundingClientRect().right - 2,
      0,
    );
    expect(getComputedStyle(handle).touchAction).toBe('none');
  });

  test('Alt and an arrow move the focused item a place; it keeps the focus, and its place is heard', async () => {
    const { labels, items } = await reorderable();
    const link = items()[1]!.querySelector('a')!;
    link.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect([...labels]).toEqual(['Inbox', 'Drafts', 'Sent', 'Spam']);
    await nextTick();
    expect(document.activeElement?.textContent).toBe('Sent');
    expect(document.querySelector('[aria-live="polite"]')!.textContent).toBe(
      'Moved to position 3 of 4',
    );
    await userEvent.keyboard('{Alt>}{ArrowUp}{ArrowUp}{/Alt}');
    expect([...labels]).toEqual(['Sent', 'Inbox', 'Drafts', 'Spam']);
  });

  test('the announcement in the list’s language', async () => {
    const { items } = await reorderable({ locale: 'ko' });
    items()[0]!.querySelector('a')!.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(document.querySelector('[aria-live="polite"]')!.textContent).toBe('4개 중 2번째로 옮김');
  });

  test('a disabled item stays where it is; the others move past it', async () => {
    reduceMotion();
    const { labels, items } = await reorderable({}, (label) => ({ disabled: label === 'Sent' }));
    const sent = items()[1]!;
    press(sent, 'pointerdown', middle(sent));
    press(sent, 'pointermove', middle(sent) + 60);
    expect('reorderDragged' in sent.dataset).toBe(false);
    press(sent, 'pointerup', middle(sent) + 60);
    const inbox = items()[0]!;
    press(inbox, 'pointerdown', middle(inbox));
    press(inbox, 'pointermove', middle(inbox) + 60);
    press(inbox, 'pointerup', middle(inbox) + 60);
    await nextTick();
    expect([...labels]).toEqual(['Sent', 'Inbox', 'Drafts', 'Spam']);
  });

  test('not reorderable, the list draws no handle and takes no moves', async () => {
    const { labels, items } = await reorderable({ reorderable: false });
    expect(items()[0]!.querySelector('.rio-list-item__handle')).toBeNull();
    items()[0]!.querySelector('a')!.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect([...labels]).toEqual(['Inbox', 'Sent', 'Drafts', 'Spam']);
  });
});
