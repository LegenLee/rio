import { attachDrag, type ListSelected, type SwipeSide } from '@rio-m3e/core';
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
import { past, pressedButton } from '../test/press';
import Slider from '../slider/Slider.vue';
import Switch from '../switch/Switch.vue';
import { NO_SPRINGS, scrollSideways, swipe } from '../test/swipe';
import Tooltip from '../tooltip/Tooltip.vue';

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

  test('an active item is the current one, and its slots are told', async () => {
    const at = ref('/b');
    const leading = ({ selected }: { selected: boolean }) => (selected ? '★' : '☆');
    const { container } = await setup({}, () => [
      ...['/a', '/b'].map((href) =>
        h(ListItem, { href, active: at.value === href }, { default: () => href, leading }),
      ),
      h(ListItem, { onClick: vi.fn(), active: at.value === '/c' }, { default: () => '/c' }),
      // The app's own, where the item isn't active
      h(ListItem, { href: '/d', 'aria-current': 'step' }, () => '/d'),
    ]);
    const actions = () => [...container.querySelectorAll('.rio-list-item__action')];
    const current = () => actions().map((action) => action.getAttribute('aria-current'));
    const icons = () =>
      [...container.querySelectorAll('.rio-list-item__leading')].map((el) => el.textContent);
    expect(current()).toEqual([null, 'page', null, 'step']);
    expect(icons()).toEqual(['☆', '★']);
    at.value = '/c';
    await nextTick();
    expect(current()).toEqual([null, null, 'true', 'step']);
    expect(icons()).toEqual(['☆', '☆']);
  });

  test.each([
    ['active', {}, (value: string, at: string) => ({ href: `#${value}`, active: value === at })],
    ['selected', { selection: 'single', control: 'none' }, (value: string) => ({ value })],
  ] as const)('Tab enters at the %s item, wherever it goes', async (_, listProps, itemProps) => {
    const at = ref('b');
    const { screen, state, list } = await setup({ ...listProps, modelValue: 'b' }, () =>
      ['a', 'b', 'c', 'd'].map((value) => h(ListItem, itemProps(value, at.value), () => value)),
    );
    const go = async (value: string) => {
      at.value = value;
      state.selected = value;
      await nextTick();
    };
    const before = screen.getByRole('button', { name: 'Before' });
    // The tab stop moves in a task after the focus has left the list
    const leave = async () => {
      (before.element() as HTMLElement).focus();
      await expect.poll(() => list.querySelector('[tabindex="0"]')?.textContent).toBe(at.value);
    };
    const enter = async () => {
      await leave();
      await userEvent.tab();
      return focusedText();
    };
    expect(await enter()).toBe('b');
    // Set by the app while the focus is in the list, which keeps it
    await userEvent.keyboard('{ArrowUp}');
    await go('c');
    expect(focusedText()).toBe('a');
    expect(await enter()).toBe('c');
    // And while the focus is elsewhere, once the tab stop has moved from the item it left
    await userEvent.keyboard('{ArrowUp}');
    await leave();
    await go('d');
    expect(await enter()).toBe('d');
  });

  test('Tab enters at the active item, though the items alone render again, as in links of a router’s', async () => {
    const at = ref('b');
    const Item = defineComponent<{ name: string }>(
      (props) => () =>
        h(ListItem, { href: `#${props.name}`, active: at.value === props.name }, () => props.name),
      { props: ['name'] },
    );
    const { screen, list } = await setup({}, () =>
      ['a', 'b', 'c'].map((name) => h(Item, { name })),
    );
    const stop = () => list.querySelector('[tabindex="0"]')?.textContent;
    await expect.poll(stop).toBe('b');
    at.value = 'c';
    await expect.poll(stop).toBe('c');
    (screen.getByRole('button', { name: 'Before' }).element() as HTMLElement).focus();
    await userEvent.tab();
    expect(focusedText()).toBe('c');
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

  test('an option with a control is 56px: the control lays out at its own size, its input over it', async () => {
    const lists = [
      [{ selection: 'single', modelValue: 'a' }, '.rio-radio', [24, 24]],
      [{ selection: 'multiple', modelValue: ['a'] }, '.rio-checkbox', [24, 24]],
      [{ selection: 'multiple', control: 'switch', modelValue: ['a'] }, '.rio-switch', [52, 32]],
    ] as const;
    for (const [props, control, size] of lists) {
      const { screen, container } = await setup(props, () => [
        h(ListItem, { value: 'a' }, () => 'A'),
        // The app's own control, in a slot
        h(
          ListItem,
          { value: 'b' },
          { default: () => 'B', leading: () => h(Checkbox, { modelValue: false }) },
        ),
      ]);
      const items = [...container.querySelectorAll<HTMLElement>('.rio-list-item')];
      expect(items.map((item) => item.offsetHeight)).toEqual([56, 56]);
      const root = items[0]!.querySelector<HTMLElement>(control)!;
      const box = root.getBoundingClientRect();
      expect([box.width, box.height]).toEqual(size);
      const input = root.querySelector('input')!.getBoundingClientRect();
      expect([input.width, input.height]).toEqual(size);
      const slot = items[1]!.querySelector('.rio-checkbox')!.getBoundingClientRect();
      expect([slot.width, slot.height]).toEqual([24, 24]);
      screen.unmount();
    }
  });

  test('a switch that takes its own presses, in a link’s trailing place, keeps its 48px room', async () => {
    const { container } = await setup({}, () => [
      h(
        ListItem,
        { href: '#wifi' },
        { default: () => 'Wi-Fi', trailing: () => h(Switch, { 'aria-label': 'Wi-Fi on' }) },
      ),
    ]);
    const root = container.querySelector<HTMLElement>('.rio-switch')!;
    const input = root.querySelector('input')!.getBoundingClientRect();
    expect([root.offsetHeight, input.height]).toEqual([48, 48]);
    expect(container.querySelector<HTMLElement>('.rio-list-item')!.offsetHeight).toBe(68);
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

  test('a label too long for its line wraps, a word longer than the line too, and the item grows to hold it', async () => {
    const { list } = await setup({}, () =>
      [
        'Inbox',
        'A label long enough to go on past the end of its line, and the next, and the one after that',
        'https://example.com/an/address/with/no/spaces/in/it/that/runs/on/past/the/end/of/its/line/and/the/next',
      ].map((label) =>
        h(ListItem, null, {
          default: () => label,
          leading: () => h('i', 'L'),
          trailing: () => 'T',
        }),
      ),
    );
    const [short, ...long] = [...list.querySelectorAll<HTMLElement>('.rio-list-item')];
    for (const item of long) {
      const label = item.querySelector<HTMLElement>('.rio-list-item__label')!;
      const lineHeight = parseFloat(getComputedStyle(label).lineHeight);
      expect(label.offsetHeight, label.textContent!).toBeGreaterThanOrEqual(3 * lineHeight);
      expect(label.scrollWidth, label.textContent!).toBe(label.clientWidth);
      // Its lines, and 10px above and below them
      expect(item.offsetHeight).toBeCloseTo(label.offsetHeight + 20, 0);
      // The leading and trailing elements stay at the sides, as narrow as they were, and the text
      // between them as wide as the short label's.
      expect(item.offsetWidth).toBe(short!.offsetWidth);
      for (const part of ['leading', 'text', 'trailing']) {
        const at = (each: HTMLElement) =>
          each.querySelector(`.rio-list-item__${part}`)!.getBoundingClientRect();
        expect(at(item).left, part).toBeCloseTo(at(short!).left, 0);
        expect(at(item).right, part).toBeCloseTo(at(short!).right, 0);
      }
    }
  });

  test('in a grid’s column, a list keeps its place, its label breaking a word longer than the line', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, display: 'grid', gap: '24px', inlineSize: '360px' } }, [
            h(List, null, () => [
              h(
                ListItem,
                null,
                () =>
                  'https://example.com/an/address/with/no/spaces/in/it/that/runs/on/past/the/end/of/its/line/and/the/next/and/the/one/after',
              ),
            ]),
          ]),
      ),
    );
    const list = screen.container.querySelector<HTMLElement>('.rio-list')!;
    const item = list.querySelector<HTMLElement>('.rio-list-item')!;
    const label = item.querySelector<HTMLElement>('.rio-list-item__label')!;
    expect(list.offsetWidth).toBe(360);
    expect(label.scrollWidth).toBe(label.clientWidth);
    await vi.waitFor(() => expect(item.dataset.lines).toBe('3'));
  });

  test('a label that wraps takes its lines: two make 72px, and three, aligned to the top', async () => {
    const twoLines = 'A label that runs on a little past the end of its first line';
    const lead = () => h('i', 'L');
    const { list } = await setup({}, () => [
      h(ListItem, null, { default: () => twoLines, leading: lead }),
      h(ListItem, null, { default: () => twoLines, supporting: () => 'Supporting', leading: lead }),
    ]);
    const [two, three] = [...list.querySelectorAll<HTMLElement>('.rio-list-item')];
    const label = two!.querySelector<HTMLElement>('.rio-list-item__label')!;
    expect(label.offsetHeight).toBe(2 * parseFloat(getComputedStyle(label).lineHeight));
    await vi.waitFor(() => expect([two!.dataset.lines, three!.dataset.lines]).toEqual(['2', '3']));
    expect([two!.offsetHeight, three!.offsetHeight]).toEqual([72, 88]);
    // The leading element in the middle of two lines, and at the top of three
    const leadTop = (item: HTMLElement) =>
      item.querySelector('.rio-list-item__leading')!.getBoundingClientRect().top -
      item.getBoundingClientRect().top;
    expect(leadTop(three!)).toBe(10);
    expect(leadTop(two!)).toBeGreaterThan(10);
  });

  test('narrowed, with no render, an item whose label wraps takes more lines', async () => {
    const { list } = await setup({}, () => [
      h(ListItem, null, () => 'A label that fits on its line in a wide list'),
    ]);
    const item = list.querySelector<HTMLElement>('.rio-list-item')!;
    await vi.waitFor(() => expect(item.dataset.lines).toBe('1'));
    list.parentElement!.style.inlineSize = '160px';
    await vi.waitFor(() => expect(item.dataset.lines).toBe('3'));
  });

  test('a part of the text whose line height is `normal` counts a line', async () => {
    const { list } = await setup({}, () => [
      h(ListItem, null, { default: () => 'Inbox', supporting: () => 'Supporting' }),
    ]);
    const item = list.querySelector<HTMLElement>('.rio-list-item')!;
    await vi.waitFor(() => expect(item.dataset.lines).toBe('2'));
    item.querySelector<HTMLElement>('.rio-list-item__label')!.style.lineHeight = 'normal';
    // Its height changes, and it is measured again before the next frame paints.
    for (let frame = 0; frame < 2; frame++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    expect(item.dataset.lines).toBe('2');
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

  test('under the pointer, an item is 12px round, and 16px while pressed, focused, or selected', async () => {
    const { screen, container } = await setup(
      { variant: 'segmented', selection: 'single', modelValue: 'b' },
      () => ['a', 'b', 'c', 'd', 'e'].map((value) => h(ListItem, { value }, () => value)),
    );
    const [, selected, pressed, tabbed] = [
      ...container.querySelectorAll<HTMLElement>('.rio-list-item'),
    ];
    onTestFinished(() => userEvent.unhover(document.body));
    const corner = (item: HTMLElement) => style(item).borderTopLeftRadius;

    await userEvent.hover(pressed!);
    await vi.waitFor(() => expect(corner(pressed!)).toBe('12px'));
    const press = { bubbles: true, isPrimary: true, buttons: 1, pointerId: 1 };
    pressed!.dispatchEvent(new PointerEvent('pointerdown', press));
    await vi.waitFor(() => expect(corner(pressed!)).toBe('16px'));
    pressed!.dispatchEvent(new PointerEvent('pointerup', press));
    await vi.waitFor(() => expect(corner(pressed!)).toBe('12px'));

    await userEvent.hover(tabbed!);
    await vi.waitFor(() => expect(corner(tabbed!)).toBe('12px'));
    // Tab enters at the selected item, two above the one under the pointer.
    (screen.getByRole('button', { name: 'Before' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Tab}{ArrowDown}{ArrowDown}');
    expect(tabbed!.matches(':hover:focus-visible')).toBe(true);
    await vi.waitFor(() => expect(corner(tabbed!)).toBe('16px'));

    await userEvent.hover(selected!);
    // Long enough for the spring to have left 16px, were it to
    const frames = new Set<string>();
    for (let i = 0; i < 20; i++) {
      await new Promise(requestAnimationFrame);
      frames.add(corner(selected!));
    }
    expect([...frames]).toEqual(['16px']);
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

  test.each(['inset', 'text', 'text-inset', 'full'] as const)(
    '%s: it gives a box around it that scrolls nothing to scroll to',
    async (divider) => {
      const { list } = await setup({}, () =>
        (['ltr', 'rtl'] as const).flatMap((dir) =>
          [{}, { leading }].map((slots) =>
            h('div', { dir, 'data-scrolls': '', style: { overflow: 'auto' } }, [
              h(ListItem, { divider }, { default: () => 'Ali', ...slots }),
            ]),
          ),
        ),
      );
      const boxes = [...list.querySelectorAll<HTMLElement>('[data-scrolls]')];
      expect(boxes).toHaveLength(4);
      for (const box of boxes) {
        expect(box.scrollWidth).toBe(box.clientWidth);
        expect(box.scrollHeight).toBe(box.clientHeight);
      }
    },
  );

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
    { listProps = {}, dir = 'ltr', start = false, tooltips = false } = {},
  ) => {
    const inTooltip = (action: VNode, text: string) =>
      tooltips ? h(Tooltip, { text }, () => action) : action;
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
                  ...(start ? { 'swipe-start': () => inTooltip(button('Pin'), 'Pin') } : {}),
                  'swipe-end': () => [
                    inTooltip(button('Flag'), 'Flag'),
                    inTooltip(button('Archive', onArchive), 'Archive'),
                  ],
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
    // Open, its corners round (Compose's `RevealListTokens`).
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

  test.each([
    ['plain', false],
    ['in tooltips', true],
  ])('its actions keep their widths and spaces as it moves: %s', async (_, tooltips) => {
    const { item, actions } = await swipeable(
      { swipe: 'reveal-dismiss' },
      { start: true, tooltips },
    );
    const widths = (side: string) =>
      [...actions(side)!.querySelectorAll('button')].map((el) => rect(el).width);
    // Short of them, they keep their widths, the outermost showing first.
    const short = await swipe(item(), -60, { release: false });
    const [flag, archive] = actions()!.querySelectorAll('button');
    expect(widths('end')).toEqual([48, 48]);
    expect(rect(archive!).right).toBe(rect(actions()!).right);
    expect(rect(archive!).left - rect(flag!).right).toBe(2);
    short.release();
    // Past them, the outermost grows into the room.
    const beyond = await swipe(item(), -200, { release: false });
    const room = rect(actions()!).width;
    expect(room).toBeGreaterThan(150);
    expect(widths('end')).toEqual([48, room - 48 - 4]);
    expect(rect(flag!).left - rect(item()).right).toBe(2);
    beyond.release();
    await vi.waitFor(() => expect(item().hasAttribute('data-swiping')).toBe(false));
    const other = await swipe(item(), 200, { release: false });
    const pin = actions('start')!.querySelector('button')!;
    expect(rect(item()).left - rect(pin).right).toBe(2);
    expect(rect(pin).width).toBe(rect(actions('start')!).width - 2);
    expect(rect(pin).width).toBeGreaterThan(48);
    other.release();
  });

  test.each([
    ['start', false],
    ['start', true],
    ['end', false],
    ['end', true],
  ] as const)(
    'open, it moves with its outermost action as that gets narrower: its %s’s, in tooltips: %s',
    async (side, tooltips) => {
      const { list, item, actions } = await swipeable({}, { start: true, tooltips });
      const moved = () => Math.abs(rect(list).left - rect(item()).left);
      const opened = side === 'start' ? 48 + 2 : 2 * (48 + 2);
      await swipe(item(), side === 'start' ? 150 : -150);
      await vi.waitFor(() => expect(moved()).toBe(opened));
      // Past the observers' first calls, which tell the sizes as they start
      await new Promise((resolve) => setTimeout(resolve, 50));
      const outermost = [...actions(side)!.querySelectorAll('button')].at(
        side === 'start' ? 0 : -1,
      )!;
      // Its width alone, with no render, as a text that gets shorter. A stylesheet's, as a render
      // would write the button's own style over.
      outermost.id = 'outermost';
      const narrower = document.head.appendChild(document.createElement('style'));
      onTestFinished(() => narrower.remove());
      narrower.textContent = '#outermost { inline-size: 30px !important; overflow: hidden; }';
      await vi.waitFor(() => expect(moved()).toBe(opened - 18));
      expect(rect(outermost).width).toBe(30);
    },
  );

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

  test('a mouse doesn’t swipe an item, unless the list’s `mouse-swipe`, or its own, says so', async () => {
    const off = await swipeable();
    await swipe(off.item(), -150, { pointerType: 'mouse' });
    expect(off.state.revealed).toBeUndefined();
    off.screen.unmount();

    const fromList = await swipeable({}, { listProps: { mouseSwipe: true } });
    await swipe(fromList.item(), -150, { pointerType: 'mouse' });
    expect(fromList.state.revealed).toBe('end');
    fromList.screen.unmount();

    const own = await swipeable({ mouseSwipe: true });
    await swipe(own.item(), -150, { pointerType: 'mouse' });
    expect(own.state.revealed).toBe('end');
    own.screen.unmount();

    const ownOff = await swipeable({ mouseSwipe: false }, { listProps: { mouseSwipe: true } });
    await swipe(ownOff.item(), -150, { pointerType: 'mouse' });
    expect(ownOff.state.revealed).toBeUndefined();
  });

  test('a trackpad’s sideways scroll swipes it', async () => {
    const { state, list, item } = await swipeable();
    await scrollSideways(item(), 150);
    expect(state.revealed).toBe('end');
    await vi.waitFor(() => expect(rect(list).left - rect(item()).left).toBe(100));
  });

  /** An item that swipes, a mouse's too, with `control` in its trailing element */
  const withControl = async (control: () => VNode) => {
    const state = reactive({ revealed: undefined as SwipeSide | undefined });
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, ...NO_SPRINGS, inlineSize: '360px' } }, [
            h(List, { mouseSwipe: true }, () => [
              h(
                ListItem,
                {
                  revealed: state.revealed,
                  'onUpdate:revealed': (side: SwipeSide | undefined) => (state.revealed = side),
                },
                { default: () => 'Volume', trailing: control, 'swipe-end': () => button('Mute') },
              ),
            ]),
          ]),
      ),
    );
    const swiped = () => !!state.revealed || !!screen.container.querySelector('[data-swiping]');
    return { screen, swiped };
  };
  /** Presses `target` at its middle, moves `dx` sideways in steps, and lets go */
  const dragAcross = (target: Element, dx: number, pointerType: string) => {
    const box = target.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const send = (type: string, at: number) =>
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          isPrimary: true,
          pointerId: 4,
          pointerType,
          button: type === 'pointermove' ? -1 : 0,
          buttons: type === 'pointerup' ? 0 : 1,
          clientX: at,
          clientY: box.top + box.height / 2,
        }),
      );
    send('pointerdown', x);
    for (let step = 1; step <= 4; step++) send('pointermove', x + (dx * step) / 4);
    send('pointerup', x + dx);
  };

  test('a slider in an item that swipes takes the drag, a mouse’s or a finger’s', async () => {
    for (const pointerType of ['mouse', 'touch']) {
      const value = ref(50);
      const { screen, swiped } = await withControl(() =>
        h(Slider, {
          modelValue: value.value,
          'onUpdate:modelValue': (next: number) => (value.value = next),
          'aria-label': 'Volume',
          style: { inlineSize: '200px' },
        }),
      );
      dragAcross(screen.container.querySelector('.rio-slider')!, -60, pointerType);
      expect(value.value, pointerType).toBeLessThan(50);
      expect(swiped(), pointerType).toBe(false);
      screen.unmount();
    }
  });

  test('a slider keeps a drag it took, though the pointer leaves it for the item', async () => {
    for (const pointerType of ['mouse', 'touch']) {
      const value = ref(50);
      const { screen, swiped } = await withControl(() =>
        h(Slider, {
          modelValue: value.value,
          'onUpdate:modelValue': (next: number) => (value.value = next),
          'aria-label': 'Volume',
          style: { inlineSize: '200px' },
        }),
      );
      const slider = screen.container.querySelector<HTMLElement>('.rio-slider')!;
      const item = screen.container.querySelector<HTMLElement>('.rio-list-item')!;
      const box = slider.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const send = (target: Element, type: string, at: number) =>
        target.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            isPrimary: true,
            pointerId: 4,
            pointerType,
            button: type === 'pointermove' ? -1 : 0,
            buttons: type === 'pointerup' ? 0 : 1,
            clientX: at,
            clientY: box.top + box.height / 2,
          }),
        );
      send(slider, 'pointerdown', x);
      send(slider, 'pointermove', x - 20);
      // Off the slider, as a pointer the browser didn't let it capture
      send(item, 'pointermove', x - 120);
      send(item, 'pointerup', x - 120);
      expect(swiped(), pointerType).toBe(false);
      screen.unmount();
    }
  });

  test('a soft-disabled slider leaves the drag to the item', async () => {
    const { screen, swiped } = await withControl(() =>
      h(Slider, { modelValue: 50, softDisabled: true, 'aria-label': 'Volume' }),
    );
    dragAcross(screen.container.querySelector('.rio-slider')!, -100, 'mouse');
    expect(swiped()).toBe(true);
  });

  test('a switch’s handle in an item that swipes takes a finger’s drag', async () => {
    const on = ref(false);
    const { screen, swiped } = await withControl(() =>
      h(Switch, {
        modelValue: on.value,
        'onUpdate:modelValue': (next: boolean) => (on.value = next),
        'aria-label': 'Sound',
      }),
    );
    dragAcross(screen.container.querySelector('.rio-switch__input')!, 40, 'touch');
    expect(on.value).toBe(true);
    expect(swiped()).toBe(false);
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
  /**
   * A reorderable list of four links, the app moving them as told, under a CSS `zoom` if given,
   * each with an action behind its end if `swipes`
   */
  const reorderable = async (
    props: Record<string, unknown> = {},
    item: (label: string) => Record<string, unknown> = () => ({}),
    zoom?: number,
    swipes = false,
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
                  {
                    default: () => label,
                    handle: () => h('svg', { viewBox: '0 0 24 24' }),
                    ...(swipes
                      ? { 'swipe-end': () => h('button', { type: 'button' }, 'Archive') }
                      : {}),
                  },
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

  test.each(['text', 'text-inset'] as const)(
    'picked up, an item with a divider from the text shows its whole shadow: %s',
    async (divider) => {
      reduceMotion();
      const { items } = await reorderable({}, () => ({ divider }));
      const inbox = items()[0]!;
      const y = middle(inbox);
      press(inbox, 'pointerdown', y);
      press(inbox, 'pointermove', y + 20);
      expect(inbox.dataset.reorderDragged).toBe('');
      // The item clips its divider at its end, and nothing around itself.
      expect(style(inbox)).toMatchObject({
        clipPath: 'none',
        overflowX: 'clip',
        overflowY: 'visible',
      });
      press(inbox, 'pointerup', y + 20);
    },
  );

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

  test('an item that swipes with a mouse: a drag that sets off sideways swipes, up or down picks up', async () => {
    reduceMotion();
    const revealed = ref<SwipeSide>();
    const { onReorder, items } = await reorderable(
      { mouseSwipe: true },
      (label) =>
        label === 'Inbox'
          ? {
              revealed: revealed.value,
              'onUpdate:revealed': (side: SwipeSide | undefined) => (revealed.value = side),
            }
          : {},
      undefined,
      true,
    );
    const inbox = items()[0]!;
    const { left, top, height } = inbox.getBoundingClientRect();
    const send = (type: string, dx: number, dy: number) =>
      inbox.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          isPrimary: true,
          pointerId: 9,
          pointerType: 'mouse',
          button: type === 'pointermove' ? -1 : 0,
          buttons: type === 'pointerup' ? 0 : 1,
          clientX: left + 200 + dx,
          clientY: top + height / 2 + dy,
        }),
      );
    send('pointerdown', 0, 0);
    // Past the 8px a mouse picks an item up by, short of the 8px sideways a swipe starts by
    send('pointermove', -6, 6);
    expect(inbox.dataset.reorderDragged).toBeUndefined();
    send('pointermove', -12, 6);
    expect(inbox.dataset.reorderDragged).toBeUndefined();
    send('pointermove', -150, 6);
    await new Promise((resolve) => setTimeout(resolve, 130));
    send('pointerup', -150, 6);
    expect(revealed.value).toBe('end');
    expect(onReorder).not.toHaveBeenCalled();

    revealed.value = undefined;
    await nextTick();
    send('pointerdown', 0, 0);
    send('pointermove', 2, 12);
    expect(inbox.dataset.reorderDragged).toBe('');
    send('pointermove', 2, 12 + 56);
    send('pointerup', 2, 12 + 56);
    expect(onReorder).toHaveBeenCalledWith({ from: 0, to: 1 });
  });

  test('picked up by its handle, an item that swipes doesn’t, though the finger goes sideways', async () => {
    reduceMotion();
    const { items } = await reorderable({}, () => ({}), undefined, true);
    const inbox = items()[0]!;
    const handle = inbox.querySelector('.rio-list-item__handle')!;
    const y = middle(inbox);
    const send = (type: string, dx: number) =>
      handle.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          isPrimary: true,
          pointerId: 9,
          pointerType: 'touch',
          buttons: type === 'pointerup' ? 0 : 1,
          clientX: 300 + dx,
          clientY: y,
        }),
      );
    send('pointerdown', 0);
    expect(inbox.dataset.reorderDragged).toBe('');
    send('pointermove', -40);
    send('pointermove', -120);
    expect(inbox.dataset.reorderDragged).toBe('');
    expect('swiping' in inbox.dataset).toBe(false);
    send('pointerup', -120);
  });

  test('a finger that sets off before it held still leaves the press to what drags around the list', async () => {
    reduceMotion();
    const { screen, items } = await reorderable();
    const onStart = vi.fn();
    const around = attachDrag(screen.container.firstElementChild as HTMLElement, {
      onStart,
      onMove: () => {},
      onEnd: () => {},
    });
    onTestFinished(() => around.detach());
    const inbox = items()[0]!;
    const y = middle(inbox);
    press(inbox, 'pointerdown', y, 'touch');
    press(inbox, 'pointermove', y + 20, 'touch');
    press(inbox, 'pointermove', y + 40, 'touch');
    expect(onStart).toHaveBeenCalled();
    expect(inbox.dataset.reorderDragged).toBeUndefined();
    press(inbox, 'pointerup', y + 40, 'touch');
  });

  test('a finger’s long press on a slider in an item picks the item up, and the slider lets go', async () => {
    reduceMotion();
    const value = ref(50);
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, inlineSize: '360px' } }, [
            h(List, { reorderable: true }, () =>
              ['Volume', 'Balance'].map((label) =>
                h(
                  ListItem,
                  { key: label },
                  {
                    default: () => label,
                    trailing: () =>
                      h(Slider, {
                        modelValue: value.value,
                        'onUpdate:modelValue': (next: number) => (value.value = next),
                        'aria-label': label,
                        style: { inlineSize: '160px' },
                      }),
                    handle: () => h('svg', { viewBox: '0 0 24 24' }),
                  },
                ),
              ),
            ),
          ]),
      ),
    );
    const item = screen.container.querySelector<HTMLElement>('.rio-list-item')!;
    const slider = item.querySelector('.rio-slider')!;
    const box = slider.getBoundingClientRect();
    const send = (type: string, dx: number) =>
      slider.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          isPrimary: true,
          pointerId: 9,
          pointerType: 'touch',
          buttons: type === 'pointerup' ? 0 : 1,
          clientX: box.left + box.width / 2 + dx,
          clientY: box.top + box.height / 2,
        }),
      );
    send('pointerdown', 0);
    await new Promise((resolve) => setTimeout(resolve, 450));
    expect(item.dataset.reorderDragged).toBe('');
    send('pointermove', 40);
    send('pointermove', 60);
    expect(value.value).toBe(50);
    send('pointerup', 60);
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

  test('after a trailing icon button, the handle sits 18px from it, where their targets meet', async () => {
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: { ...theme, inlineSize: '360px' } }, [
            h(List, { reorderable: true }, () => [
              h(
                ListItem,
                { key: 'inbox' },
                {
                  default: () => 'Inbox',
                  trailing: () => h(IconButton, { label: 'More' }, () => '⋮'),
                  handle: () => h('svg', { viewBox: '0 0 24 24' }),
                },
              ),
            ]),
          ]),
      ),
    );
    const button = screen.getByRole('button', { name: 'More' }).element() as HTMLElement;
    const handle = screen.container.querySelector<HTMLElement>('.rio-list-item__handle')!;
    const box = button.getBoundingClientRect();
    expect(handle.querySelector('svg')!.getBoundingClientRect().left - box.right).toBe(18);
    const y = Math.round(box.top + box.height / 2);
    expect(pressedButton(past(box.right, 3), y)).toBe(button);
    expect(handle.contains(document.elementFromPoint(past(box.right, 5), y))).toBe(true);
  });

  test('after an option’s trailing control, which takes no presses, the handle sits 12px from it', async () => {
    const { container } = await setup(
      { selection: 'multiple', reorderable: true, modelValue: [] },
      () => [
        h(
          ListItem,
          { value: 'inbox' },
          { default: () => 'Inbox', handle: () => h('svg', { viewBox: '0 0 24 24' }) },
        ),
      ],
    );
    const trailing = container.querySelector('.rio-list-item__trailing')!;
    expect(trailing.querySelector('input[type="checkbox"]')).not.toBeNull();
    const icon = container.querySelector('.rio-list-item__handle svg')!;
    expect(rect(icon).left - rect(trailing).right).toBe(12);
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
