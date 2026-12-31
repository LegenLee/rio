import { describe, expect, test, vi } from 'vitest';
import {
  createList,
  createListItem,
  listItemSkeleton,
  type ListItemContent,
  type ListItemProps,
  type ListProps,
} from './list';

const listSetup = (props: ListProps = {}, tabStop?: string) => {
  const onChange = vi.fn();
  const list = createList({ props: () => props, tabStop: () => tabStop, onChange });
  return { list, onChange };
};

const none: ListItemContent = {
  leading: false,
  overline: false,
  supporting: false,
  trailing: false,
  swipeStart: false,
  swipeEnd: false,
  handle: false,
};

const itemSetup = (
  props: ListItemProps = {},
  listProps: ListProps = {},
  content: Partial<ListItemContent> = {},
  textLines?: number,
) => {
  const { list, onChange } = listSetup(listProps, 'k1');
  const onClick = vi.fn();
  const item = createListItem({
    props: () => props,
    list: () => list,
    key: 'k1',
    content: () => ({ ...none, ...content }),
    textLines: () => textLines,
    onClick,
  });
  return { item, onChange, onClick };
};

describe('createList', () => {
  test('a list, or with a selection, a list box named by its label', () => {
    expect(listSetup().list.parts.root()).toEqual({
      class: 'rio-list',
      role: undefined,
      'aria-multiselectable': undefined,
      'aria-label': undefined,
      'data-variant': 'standard',
    });
    expect(
      listSetup({
        selection: 'multiple',
        label: 'Toppings',
        variant: 'segmented',
      }).list.parts.root(),
    ).toEqual({
      class: 'rio-list',
      role: 'listbox',
      'aria-multiselectable': 'true',
      'aria-label': 'Toppings',
      'data-variant': 'segmented',
    });
    expect(
      listSetup({ selection: 'single' }).list.parts.root()['aria-multiselectable'],
    ).toBeUndefined();
  });

  test('toggle turns an item on and off by the selection’s rules', () => {
    const single = listSetup({ selection: 'single', selected: 'a' });
    single.list.toggle('b');
    expect(single.onChange).toHaveBeenLastCalledWith('b');
    single.list.toggle('a');
    expect(single.onChange).toHaveBeenLastCalledWith(undefined);
    const required = listSetup({ selection: 'single', selected: 'a', required: true });
    required.list.toggle('a');
    expect(required.onChange).not.toHaveBeenCalled();
    const multiple = listSetup({ selection: 'multiple', selected: ['a'] });
    multiple.list.toggle('b');
    expect(multiple.onChange).toHaveBeenLastCalledWith(['a', 'b']);
    expect(multiple.list.isSelected('a')).toBe(true);
    const nothing = listSetup({ selected: 'a' });
    nothing.list.toggle('a');
    expect(nothing.onChange).not.toHaveBeenCalled();
    expect(nothing.list.isSelected('a')).toBe(false);
  });

  test('the selection control: a radio button for one, a checkbox or a switch for several', () => {
    const control = (props: ListProps) => listSetup(props).list.control();
    expect(control({})).toBe('none');
    expect(control({ control: 'checkbox' })).toBe('none');
    expect(control({ selection: 'single' })).toBe('radio');
    expect(control({ selection: 'single', control: 'none' })).toBe('none');
    expect(control({ selection: 'single', control: 'checkbox' })).toBe('radio');
    expect(control({ selection: 'single', control: 'switch' })).toBe('radio');
    expect(control({ selection: 'multiple' })).toBe('checkbox');
    expect(control({ selection: 'multiple', control: 'switch' })).toBe('switch');
    expect(control({ selection: 'multiple', control: 'none' })).toBe('none');
    expect(control({ selection: 'multiple', control: 'radio' })).toBe('checkbox');
    expect(listSetup().list.controlPosition()).toBe('trailing');
    expect(listSetup({ controlPosition: 'leading' }).list.controlPosition()).toBe('leading');
  });

  test('the tab stop is the item the adapter keeps, or none yet', () => {
    const { list } = listSetup({}, 'k2');
    expect([list.isTabStop('k2'), list.isTabStop('k1')]).toEqual([true, false]);
    expect(listSetup().list.isTabStop('k1')).toBeUndefined();
  });
});

describe('createListItem', () => {
  test('outside a list, it acts on its own: no selection, and its own tab stop', () => {
    const item = createListItem({
      props: () => ({ value: 'a', action: true }),
      key: 'k',
      content: () => none,
    });
    expect(item.kind()).toBe('button');
    expect(item.selected()).toBe(false);
    expect(item.parts.action().tabindex).toBe('0');
  });

  test('an item is static, a link, a button, or with a selection, an option', () => {
    expect(itemSetup().item.kind()).toBe('static');
    expect(itemSetup({ href: '/inbox' }).item.kind()).toBe('link');
    expect(itemSetup({ action: true }).item.kind()).toBe('button');
    expect(itemSetup({ value: 'a', href: '/x' }, { selection: 'single' }).item.kind()).toBe(
      'option',
    );
    expect(itemSetup({ href: '/x' }).item.acts()).toBe(true);
    expect(itemSetup().item.acts()).toBe(false);
  });

  test('its skeleton: an action item’s, an `<a>` or a `<button>`, or else the item’s own', () => {
    const tagOf = (props: ListItemProps, listProps: ListProps = {}) => {
      const { item } = itemSetup(props, listProps);
      expect(item.skeleton()).toBe(item.skeleton());
      const action = item.skeleton().children?.find((node) => node.part === 'action');
      return action?.tag;
    };
    expect(tagOf({ href: '/inbox' })).toBe('a');
    expect(tagOf({ action: true })).toBe('button');
    expect(itemSetup().item.skeleton()).toBe(listItemSkeleton);
    expect(itemSetup({ value: 'a' }, { selection: 'single' }).item.skeleton()).toBe(
      listItemSkeleton,
    );
  });

  test('a static item: a plain list item, its content as given', () => {
    const { item } = itemSetup({}, {}, { leading: true, trailing: true });
    expect(item.parts.root()).toEqual({
      class: 'rio-list-item rio-focus-ring-target',
      'data-focus-ring': 'inner',
      'data-kind': 'static',
      'data-lines': '1',
      'data-selected': undefined,
      'data-disabled': undefined,
      'data-divider': undefined,
    });
    expect(item.parts.leading()).toEqual({ class: 'rio-list-item__leading' });
    // A divider under it, when asked; `true` is the inset one.
    for (const [divider, shown] of [
      [true, 'inset'],
      ['inset', 'inset'],
      ['text', 'text'],
      ['text-inset', 'text-inset'],
      ['full', 'full'],
      [false, undefined],
    ] as const) {
      const { item: one } = itemSetup({ divider });
      expect([one.divider(), one.parts.root()['data-divider']]).toEqual([shown, shown]);
      expect(one.measuresTextStart()).toBe(divider === 'text-inset');
    }
    expect([item.showsLeading(), item.showsTrailing(), item.showsSupporting()]).toEqual([
      true,
      true,
      false,
    ]);
  });

  test('a divider 24px from the end, from the text, renders where the text starts, once measured', () => {
    const item = (divider: ListItemProps['divider'], start?: number) => {
      const { list } = listSetup({}, 'k1');
      return createListItem({
        props: () => ({ divider }),
        list: () => list,
        key: 'k1',
        content: () => none,
        textStart: () => start,
      });
    };
    expect(item('text-inset', 68).parts.root().style).toBe('--rio-list-item-text-start: 68px');
    expect(item('text-inset').parts.root().style).toBeUndefined();
    // The others don't need it.
    expect(item('text', 68).parts.root().style).toBeUndefined();
  });

  test('with actions behind it, it swipes, unless it is an option', () => {
    const { item } = itemSetup({ href: '/inbox' }, {}, { swipeEnd: true });
    expect([item.swipes(), item.swipe()]).toEqual([true, 'reveal']);
    expect(item.parts.root()).toMatchObject({ 'data-swipe': 'reveal', 'data-swipe-surface': '' });
    expect(item.parts.surface()).toEqual({ class: 'rio-list-item__surface' });
    // Out of reach until open
    expect(item.parts.swipeEnd()).toEqual({
      class: 'rio-list-item__swipe',
      'data-swipe-actions': 'end',
      inert: '',
    });
    expect([item.showsSwipeStart(), item.showsSwipeEnd()]).toEqual([false, true]);
    const open = itemSetup({ revealed: 'end' }, {}, { swipeEnd: true }).item;
    expect(open.parts.swipeEnd().inert).toBeUndefined();
    expect(open.parts.root()['data-revealed']).toBe('end');
    expect(item.parts.root()['data-revealed']).toBeUndefined();
    const away = itemSetup({ swipe: 'dismiss', revealed: 'end' }, {}, { swipeEnd: true }).item;
    expect(away.parts.root()['data-revealed']).toBeUndefined();
    // It rests where its open side's actions end, as measured.
    const { list } = listSetup();
    const measured = createListItem({
      props: () => ({ revealed: 'end' }),
      list: () => list,
      key: 'k1',
      content: () => ({ ...none, swipeEnd: true }),
      swipeWidths: () => ({ end: 100 }),
    });
    expect(measured.parts.root().style).toBe('--rio-swipe-rest: -100px');
    const both = itemSetup({ swipe: 'reveal-dismiss' }, {}, { swipeStart: true });
    expect(both.item.parts.root()['data-swipe']).toBe('reveal-dismiss');
    // A divider from the text can't be clipped at the item's end, which moves.
    expect(itemSetup({ divider: 'text' }, {}, { swipeEnd: true }).item.measuresTextStart()).toBe(
      true,
    );

    const option = itemSetup({ value: 'a' }, { selection: 'single' }, { swipeEnd: true }).item;
    expect([option.swipes(), option.showsSwipeEnd()]).toEqual([false, false]);
    expect(option.parts.root()['data-swipe']).toBeUndefined();
    expect(itemSetup().item.swipes()).toBe(false);
  });

  test('reorderable: the list says so, and its items show their handles', () => {
    const { list } = listSetup({ reorderable: true });
    expect(list.reorderable()).toBe(true);
    expect(list.parts.root()['data-reorderable']).toBe('');
    expect(listSetup().list.parts.root()['data-reorderable']).toBeUndefined();
    const item = (props: ListItemProps, handle: boolean, reorderable = true) =>
      createListItem({
        props: () => props,
        list: () => listSetup({ reorderable }).list,
        key: 'k1',
        content: () => ({ ...none, handle }),
      });
    expect(item({ handle: true }, false).showsHandle()).toBe(true);
    expect(item({}, true).showsHandle()).toBe(true);
    expect(item({}, false).showsHandle()).toBe(false);
    expect(item({ handle: true }, true, false).showsHandle()).toBe(false);
    // It takes no focus, and assistive technology passes over it: the keys move the item.
    expect(item({ handle: true }, false).parts.handle()).toEqual({
      class: 'rio-list-item__handle',
      'data-reorder-handle': '',
      'aria-hidden': 'true',
    });
  });

  test('a move is told in the list’s language, its numbers too', () => {
    const moved = (locale?: string) =>
      createList({
        props: () => ({ reorderable: true, locale }),
        tabStop: () => undefined,
        onChange: () => {},
        messages: () => ({ moved: 'Moved to position {position} of {count}' }),
      }).movedText(3, 12);
    expect(moved()).toBe('Moved to position 3 of 12');
    expect(moved('ar-EG')).toBe('Moved to position ٣ of ١٢');
    expect(listSetup().list.movedText(1, 2)).toBeUndefined();
  });

  test('an option: selected or not, the tab stop or not', () => {
    const { item } = itemSetup({ value: 'a' }, { selection: 'single', selected: 'a' });
    expect(item.parts.root()).toMatchObject({
      role: 'option',
      'aria-selected': 'true',
      tabindex: '0',
      'data-list-focus': 'k1',
      'data-kind': 'option',
      'data-selected': '',
    });
    expect(item.selected()).toBe(true);
    const other = itemSetup({ value: 'b' }, { selection: 'single', selected: 'a' });
    expect(other.item.parts.root()).toMatchObject({ 'aria-selected': 'false' });
  });

  test('an option draws the list’s control in its position, unless its content is there', () => {
    const option = (listProps: ListProps, content: Partial<ListItemContent> = {}) =>
      itemSetup({ value: 'a' }, listProps, content).item;
    const single = option({ selection: 'single' });
    expect([single.controlIn('leading'), single.controlIn('trailing')]).toEqual([
      undefined,
      'radio',
    ]);
    expect([single.showsLeading(), single.showsTrailing()]).toEqual([false, true]);
    const leading = option({ selection: 'multiple', controlPosition: 'leading' });
    expect([leading.controlIn('leading'), leading.showsLeading(), leading.showsTrailing()]).toEqual(
      ['checkbox', true, false],
    );
    const filled = option({ selection: 'multiple' }, { trailing: true });
    expect([filled.controlIn('trailing'), filled.showsTrailing()]).toEqual([undefined, true]);
    expect(option({ selection: 'multiple', control: 'none' }).showsTrailing()).toBe(false);
    expect(itemSetup({ value: 'a' }).item.controlIn('trailing')).toBeUndefined();
  });

  test('until the list picks a tab stop, an action keeps its own focus', () => {
    const { list } = listSetup();
    const item = createListItem({
      props: () => ({ action: true }),
      list: () => list,
      key: 'k1',
      content: () => none,
    });
    expect(item.parts.action().tabindex).toBeUndefined();
  });

  test('an action: a link or a button that takes the keys, the trailing element beside it', () => {
    const link = itemSetup({ href: '/inbox' }).item;
    expect(link.parts.action()).toEqual({
      class: 'rio-list-item__action',
      href: '/inbox',
      role: undefined,
      'aria-disabled': undefined,
      tabindex: '0',
      'data-list-focus': 'k1',
    });
    expect(link.parts.root().role).toBeUndefined();
    const button = itemSetup({ action: true, disabled: true }).item;
    expect(button.parts.action()).toMatchObject({
      type: 'button',
      'aria-disabled': 'true',
      tabindex: '0',
    });
    const disabledLink = itemSetup({ href: '/inbox', disabled: true }).item;
    expect(disabledLink.parts.action()).toMatchObject({
      href: undefined,
      role: 'link',
      'aria-disabled': 'true',
      tabindex: '0',
    });
  });

  test('an active link or button looks selected, and is the current one', () => {
    const color = { color: 'tertiary' } as const;
    const link = itemSetup({ href: '/inbox', active: true, ...color }).item;
    expect(link.selected()).toBe(true);
    expect(link.parts.root()).toMatchObject({ 'data-kind': 'link', 'data-selected': '' });
    expect(link.parts.root()['aria-selected']).toBeUndefined();
    expect(link.parts.action()).toMatchObject({ href: '/inbox', 'aria-current': 'page' });
    const button = itemSetup({ action: true, active: true, disabled: true }).item;
    expect(button.parts.root()).toMatchObject({ 'data-selected': '', 'data-disabled': '' });
    expect(button.parts.action()['aria-current']).toBe('true');
    const other = itemSetup({ href: '/sent' }).item;
    expect(other.selected()).toBe(false);
    expect(other.parts.root()['data-selected']).toBeUndefined();
    expect(other.parts.action()['aria-current']).toBeUndefined();
  });

  test('`active` does nothing on a static item or an option', () => {
    expect(itemSetup({ active: true }).item.selected()).toBe(false);
    const option = itemSetup({ value: 'b', active: true }, { selection: 'single', selected: 'a' });
    expect(option.item.selected()).toBe(false);
    expect(option.item.parts.root()).toMatchObject({ 'aria-selected': 'false' });
  });

  test('one, two, or three lines: as many as its text takes, a line for each part at least', () => {
    // Unmeasured
    expect(itemSetup().item.lines()).toBe(1);
    expect(itemSetup({}, {}, { supporting: true }).item.lines()).toBe(2);
    expect(itemSetup({}, {}, { overline: true }).item.lines()).toBe(2);
    expect(itemSetup({}, {}, { overline: true, supporting: true }).item.lines()).toBe(3);
    // Measured: a label or supporting text that wraps
    expect(itemSetup({}, {}, {}, 2).item.lines()).toBe(2);
    expect(itemSetup({}, {}, {}, 5).item.lines()).toBe(3);
    expect(itemSetup({}, {}, { supporting: true }, 3).item.lines()).toBe(3);
    expect(itemSetup({}, {}, { supporting: true }, 1).item.lines()).toBe(2);
    expect(itemSetup({}, {}, { supporting: true }, 3).item.parts.root()['data-lines']).toBe('3');
  });

  test('a click chooses an option, reports an action’s, and does nothing on a disabled one', () => {
    const event = { preventDefault: vi.fn() } as unknown as MouseEvent;
    const option = itemSetup({ value: 'a' }, { selection: 'multiple' });
    option.item.handleClick(event);
    expect(option.onChange).toHaveBeenLastCalledWith(['a']);
    expect(option.onClick).not.toHaveBeenCalled();
    const disabled = itemSetup({ value: 'a', disabled: true }, { selection: 'multiple' });
    disabled.item.handleClick(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(disabled.onChange).not.toHaveBeenCalled();
    const action = itemSetup({ action: true });
    action.item.handleClick(event);
    expect(action.onClick).toHaveBeenCalledWith(event);
    const blocked = itemSetup({ action: true, disabled: true });
    blocked.item.handleClick(event);
    expect(blocked.onClick).not.toHaveBeenCalled();
  });
});
