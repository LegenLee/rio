import { describe, expect, expectTypeOf, test, vi } from 'vitest';
import { messagesFor } from '../locale/messages';
import {
  chipDefaults,
  createAssistChip,
  createChipSet,
  createFilterChip,
  createInputChip,
  createSuggestionChip,
  type AssistChipProps,
  type ChipSetContext,
  type ChipSetProps,
  type FilterChipContent,
  type FilterChipProps,
  type InputChipApi,
  type InputChipContent,
  type InputChipProps,
} from './chip';

const event = () => ({ preventDefault: vi.fn() });

/** A chip set without a selection, whose tab stop is on the chip keyed 'k', or on another chip */
const setStopping = (stop: boolean): ChipSetContext => ({
  selection: () => 'none',
  isSelected: () => false,
  select: vi.fn(),
  isTabStop: (key) => (key === 'k' ? stop : undefined),
});

describe('assist and suggestion chips', () => {
  const setup = (props: AssistChipProps = {}, icon = false, tabStop?: boolean) => {
    const onClick = vi.fn();
    return {
      chip: createAssistChip({
        props: () => props,
        content: () => ({ icon }),
        set: tabStop === undefined ? undefined : () => setStopping(tabStop),
        key: 'k',
        onClick,
      }),
      onClick,
    };
  };

  test('a button by default, in the baseline style, outlined, with an icon that only decorates', () => {
    const { parts, showsIcon, isLink } = setup({}, true).chip;
    expect(parts.root()).toEqual({
      class: 'rio-chip rio-focus-ring',
      'data-type': 'assist',
      'data-baseline': '',
      'data-elevated': undefined,
      'data-icon': '',
      type: 'button',
      disabled: undefined,
      'aria-disabled': undefined,
      tabindex: undefined,
      'data-disabled': undefined,
      'data-chip-focus': undefined,
    });
    expect([showsIcon(), isLink()]).toEqual([true, false]);
    expect(parts.icon()).toEqual({ class: 'rio-chip__icon', 'aria-hidden': 'true' });
    expect(parts.state()).toEqual({ class: 'rio-chip__state', 'aria-hidden': 'true' });
    expect(parts.touch()).toEqual({
      class: 'rio-chip__touch rio-touch-target',
      'aria-hidden': 'true',
    });
    expect(parts.label()).toEqual({ class: 'rio-chip__label' });
  });

  test('a suggestion chip is marked so, in the baseline style too', () => {
    const chip = createSuggestionChip({
      key: 'k',
      props: () => ({ elevated: true }),
      onClick: vi.fn(),
    });
    expect(chip.parts.root()).toMatchObject({
      'data-type': 'suggestion',
      'data-baseline': '',
      'data-elevated': '',
    });
  });

  test('a click acts unless disabled or soft-disabled', () => {
    const { chip, onClick } = setup();
    chip.handleClick(event());
    expect(onClick).toHaveBeenCalledOnce();
    for (const props of [{ disabled: true }, { softDisabled: true }]) {
      const blocked = setup(props);
      const click = event();
      blocked.chip.handleClick(click);
      expect(blocked.onClick).not.toHaveBeenCalled();
      expect(click.preventDefault).toHaveBeenCalled();
    }
  });

  test('disabled is native; soft-disabled is aria-disabled and stays focusable', () => {
    expect(setup({ disabled: true }).chip.parts.root()).toMatchObject({
      disabled: '',
      'aria-disabled': undefined,
      'data-disabled': '',
    });
    expect(setup({ softDisabled: true }).chip.parts.root()).toMatchObject({
      disabled: undefined,
      'aria-disabled': 'true',
      'data-disabled': '',
    });
  });

  test('with href, a link; disabled, a link without an address', () => {
    const link = setup({ href: '/calendar' }).chip;
    expect(link.isLink()).toBe(true);
    expect(link.parts.root()).toMatchObject({
      href: '/calendar',
      role: undefined,
      tabindex: undefined,
    });
    expect(link.parts.root()).not.toHaveProperty('type');
    expect(setup({ href: '/calendar', disabled: true }).chip.parts.root()).toMatchObject({
      href: undefined,
      role: 'link',
      'aria-disabled': 'true',
      tabindex: undefined,
    });
    // The soft variant keeps the focus.
    expect(setup({ href: '/calendar', softDisabled: true }).chip.parts.root().tabindex).toBe('0');
  });

  test('in a chip set: marked for the arrow keys, and a tab stop or not', () => {
    expect(setup({}, false, true).chip.parts.root()).toMatchObject({
      tabindex: '0',
      'data-chip-focus': 'k',
    });
    expect(setup({}, false, false).chip.parts.root().tabindex).toBe('-1');
    expect(setup({ href: '#', softDisabled: true }, false, false).chip.parts.root().tabindex).toBe(
      '-1',
    );
    // A disabled chip takes no focus, so the arrow keys pass it, a link included, even as the
    // set's tab stop.
    expect(setup({ disabled: true }, false, false).chip.parts.root()).toMatchObject({
      tabindex: undefined,
      'data-chip-focus': undefined,
    });
    expect(setup({ href: '#', disabled: true }, false, true).chip.parts.root()).toMatchObject({
      tabindex: undefined,
      'data-chip-focus': undefined,
    });
  });
});

describe('filter chips', () => {
  const content: FilterChipContent = { icon: true, selectedIcon: true, dropdownIcon: true };
  const setup = (props: FilterChipProps = {}, own: Partial<FilterChipContent> = {}) => {
    const onChange = vi.fn();
    const onOpenChange = vi.fn();
    const onClick = vi.fn();
    return {
      chip: createFilterChip({
        key: 'k',
        props: () => props,
        content: () => ({ icon: false, selectedIcon: false, dropdownIcon: false, ...own }),
        onClick,
        onChange,
        onOpenChange,
      }),
      onChange,
      onOpenChange,
      onClick,
    };
  };

  test('the expressive style by default; `baseline` marks the root, a removable chip’s too', () => {
    const chip = (removable: boolean, baseline?: boolean) =>
      createFilterChip({
        key: 'k',
        props: () => ({ removable }),
        onClick: vi.fn(),
        onChange: vi.fn(),
        onOpenChange: vi.fn(),
        baseline,
      }).parts.root()['data-baseline'];
    expect([chip(false), chip(true)]).toEqual([undefined, undefined]);
    expect([chip(false, true), chip(true, true)]).toEqual(['', '']);
  });

  test('removable: a span around its toggle and a remove button named after the label', () => {
    const onRemove = vi.fn();
    const chip = createFilterChip({
      key: 'k',
      props: () => ({ removable: true, selected: true }),
      onClick: vi.fn(),
      onChange: vi.fn(),
      onOpenChange: vi.fn(),
      messages: () => ({ remove: 'Remove {label}' }),
      id: 'c',
      onRemove,
    });
    expect(chip.removable()).toBe(true);
    // The span carries no button's attributes: the toggle has them.
    expect(chip.parts.root()).toEqual({
      class: 'rio-chip rio-focus-ring-target',
      style: undefined,
      'data-type': 'filter',
      'data-baseline': undefined,
      'data-selected': '',
      'data-elevated': undefined,
      'data-icon': undefined,
      'data-trailing': undefined,
      'data-disabled': undefined,
      'data-removable': '',
    });
    expect(chip.parts.action()).toMatchObject({
      class: 'rio-chip__action',
      type: 'button',
      'aria-pressed': 'true',
    });
    expect(chip.parts.label().id).toBe('c-label');
    expect(chip.parts.remove()['aria-labelledby']).toBe('c-remove-before c-label');
    expect(chip.removeText()).toEqual({ before: 'Remove', after: '' });
    chip.handleRemoveClick(event());
    chip.handleKeydown({
      key: 'Backspace',
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      defaultPrevented: false,
      preventDefault: vi.fn(),
    });
    expect(onRemove).toHaveBeenCalledTimes(2);
    // A menu chip keeps its dropdown arrow: no remove button.
    const menu = createFilterChip({
      key: 'k',
      props: () => ({ removable: true, menu: true }),
      onClick: vi.fn(),
      onChange: vi.fn(),
      onOpenChange: vi.fn(),
    });
    expect(menu.removable()).toBe(false);
    expect(menu.parts.label().id).toBeUndefined();
  });

  test('removable and blocked: nothing removes it; without ids, no empty references', () => {
    const key = {
      key: 'Delete',
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      defaultPrevented: false,
      preventDefault: vi.fn(),
    };
    for (const blocked of [{ disabled: true }, { softDisabled: true }]) {
      const onRemove = vi.fn();
      const chip = createFilterChip({
        key: 'k',
        props: () => ({ removable: true, ...blocked }),
        onClick: vi.fn(),
        onChange: vi.fn(),
        onOpenChange: vi.fn(),
        onRemove,
      });
      chip.handleRemoveClick(event());
      chip.handleKeydown(key);
      expect(onRemove).not.toHaveBeenCalled();
      expect(chip.parts.label().id).toBeUndefined();
      expect(chip.parts.remove()['aria-labelledby']).toBeUndefined();
      expect(chip.parts.removeBefore().id).toBeUndefined();
    }
  });

  test('a toggle button, pressed while selected', () => {
    expect(setup().chip.parts.root()).toMatchObject({
      'aria-pressed': 'false',
      'data-type': 'filter',
      'data-selected': undefined,
      'aria-haspopup': undefined,
    });
    expect(setup({ selected: true }).chip.parts.root()).toMatchObject({
      'aria-pressed': 'true',
      'data-selected': '',
    });
  });

  test('a click asks for the opposite selection', () => {
    const { chip, onChange, onClick } = setup({ selected: true });
    chip.handleClick(event());
    expect(onChange).toHaveBeenCalledWith(false);
    expect(onClick).toHaveBeenCalledOnce();
    const blocked = setup({ softDisabled: true });
    blocked.chip.handleClick(event());
    expect(blocked.onChange).not.toHaveBeenCalled();
  });

  test('the selected icon shows while selected, the leading icon while not', () => {
    const off = setup({}, content).chip;
    expect([off.showsIcon(), off.showsSelectedIcon()]).toEqual([true, false]);
    const on = setup({ selected: true }, content).chip;
    expect([on.showsIcon(), on.showsSelectedIcon()]).toEqual([true, true]);
    // Selected without a selected icon: no icon, not the leading one.
    expect(setup({ selected: true }, { icon: true }).chip.showsIcon()).toBe(false);
    expect(setup({}, { selectedIcon: true }).chip.showsIcon()).toBe(false);
    expect(on.parts.root()['data-icon']).toBe('');
  });

  test('a menu chip is a menu button: a click asks to open it, and the app keeps its selection', () => {
    const { chip, onOpenChange, onChange } = setup({ menu: true, selected: true }, content);
    expect(chip.parts.root()).toMatchObject({
      'aria-pressed': undefined,
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      'data-selected': '',
      'data-trailing': '',
    });
    expect(chip.showsTrailing()).toBe(true);
    chip.handleClick(event());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(onChange).not.toHaveBeenCalled();
    expect(setup({ menu: true, open: true }).chip.parts.root()['aria-expanded']).toBe('true');
    // The dropdown icon only belongs to a menu chip.
    expect(setup({}, content).chip.showsTrailing()).toBe(false);
  });

  test('the trailing part stays out of the accessibility tree', () => {
    expect(setup().chip.parts.trailing()).toEqual({
      class: 'rio-chip__trailing',
      'aria-hidden': 'true',
    });
  });
});

/** A set with a single selection holding 'b' */
const keepingSet = (selection: ChipSetContext['selection'] = () => 'single'): ChipSetContext => ({
  selection,
  isSelected: (value) => value === 'b',
  select: vi.fn(),
  isTabStop: () => undefined,
});

describe('a filter chip in a chip set', () => {
  const inSet = (props: FilterChipProps, context = keepingSet()) => {
    const onChange = vi.fn();
    const chip = createFilterChip({
      key: 'k',
      props: () => props,
      set: () => context,
      onClick: () => {},
      onChange,
      onOpenChange: () => {},
    });
    return { chip, onChange, context };
  };

  test('a chip with a value is selected as the set says, and asks the set to change it', () => {
    expect(inSet({ value: 'b', selected: false }).chip.parts.root()['data-selected']).toBe('');
    const { chip, onChange, context } = inSet({ value: 'a', selected: true });
    expect(chip.parts.root()['data-selected']).toBeUndefined();
    chip.handleClick(event() as unknown as MouseEvent);
    expect(context.select).toHaveBeenCalledWith('a', true);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('without a value, as a menu chip, or in a set without a selection, it keeps its own', () => {
    for (const [props, context] of [
      [{ selected: true }, keepingSet()],
      [{ value: 'b', selected: false, menu: true }, keepingSet()],
      [{ value: 'b', selected: false }, keepingSet(() => 'none')],
    ] as const) {
      const { chip, context: used } = inSet(props, context);
      expect(chip.parts.root()['data-selected']).toBe(props.selected ? '' : undefined);
      if (!('menu' in props)) {
        chip.handleClick(event() as unknown as MouseEvent);
        expect(used.select).not.toHaveBeenCalled();
      }
    }
  });
});

describe('input chips', () => {
  const id = 'c';
  const setup = (
    props: InputChipProps = {},
    locale = 'en',
    content: InputChipContent = { icon: false, avatar: false },
    tabStop?: boolean,
    baseline?: boolean,
  ) => {
    const onRemove = vi.fn();
    const onClick = vi.fn();
    const onChange = vi.fn();
    return {
      chip: createInputChip({
        props: () => props,
        content: () => content,
        messages: () => messagesFor(locale).chip,
        id,
        set: tabStop === undefined ? undefined : () => setStopping(tabStop),
        key: 'k',
        onClick,
        onChange,
        onRemove,
        baseline,
      }),
      onRemove,
      onClick,
      onChange,
    };
  };

  test('the expressive style by default; `baseline` marks the root', () => {
    const chip = (baseline?: boolean) =>
      createInputChip({
        props: () => ({}),
        messages: () => messagesFor('en').chip,
        id,
        key: 'k',
        onClick: vi.fn(),
        onRemove: vi.fn(),
        baseline,
      }).parts.root()['data-baseline'];
    expect([chip(), chip(true)]).toEqual([undefined, '']);
  });

  test('an action and a remove button, named after the label, “Remove” first in English', () => {
    const { chip } = setup();
    expect(chip.isAction()).toBe(true);
    expect(chip.parts.action()).toEqual({
      class: 'rio-chip__action',
      type: 'button',
      disabled: undefined,
      'aria-disabled': undefined,
      'aria-pressed': undefined,
      tabindex: undefined,
      'data-chip-focus': undefined,
    });
    expect(chip.parts.label()).toEqual({ class: 'rio-chip__label', id: 'c-label' });
    expect(chip.parts.remove()).toMatchObject({
      class: 'rio-chip__remove rio-focus-ring',
      type: 'button',
      'aria-labelledby': 'c-remove-before c-label',
      tabindex: undefined,
    });
    expect(chip.removeText()).toEqual({ before: 'Remove', after: '' });
    expect([chip.showsRemoveBefore(), chip.showsRemoveAfter()]).toEqual([true, false]);
    expect(chip.parts.removeBefore()).toEqual({
      class: 'rio-chip__remove-before',
      id: 'c-remove-before',
      hidden: '',
    });
  });

  test('Korean names the label first', () => {
    const { chip } = setup({}, 'ko');
    expect(chip.removeText()).toEqual({ before: '', after: '삭제' });
    expect(chip.parts.remove()['aria-labelledby']).toBe('c-label c-remove-after');
  });

  test('a message without the label keeps its words before it', () => {
    const chip = createInputChip({
      key: 'k',
      props: () => ({}),
      messages: () => ({ remove: 'Delete' }),
      id,
      onClick: vi.fn(),
      onRemove: vi.fn(),
    });
    expect(chip.removeText()).toEqual({ before: 'Delete', after: '' });
  });

  test('the remove button and Backspace or Delete ask to remove it; other keys don’t', () => {
    const { chip, onRemove } = setup();
    chip.handleRemoveClick(event());
    const keys = { altKey: false, ctrlKey: false, metaKey: false, defaultPrevented: false };
    for (const key of ['Backspace', 'Delete']) {
      const keydown = { ...keys, key, preventDefault: vi.fn() };
      chip.handleKeydown(keydown);
      expect(keydown.preventDefault).toHaveBeenCalled();
    }
    expect(onRemove).toHaveBeenCalledTimes(3);
    chip.handleKeydown({ ...keys, key: 'Enter', preventDefault: vi.fn() });
    chip.handleKeydown({ ...keys, key: 'Delete', defaultPrevented: true, preventDefault: vi.fn() });
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
      const keydown = { ...keys, [modifier]: true, key: 'Backspace', preventDefault: vi.fn() };
      chip.handleKeydown(keydown);
      expect(keydown.preventDefault).not.toHaveBeenCalled();
    }
    expect(onRemove).toHaveBeenCalledTimes(3);
  });

  test('disabled or soft-disabled, nothing removes it or acts', () => {
    for (const props of [{ disabled: true }, { softDisabled: true }]) {
      const { chip, onRemove, onClick } = setup(props);
      chip.handleRemoveClick(event());
      chip.handleKeydown({
        key: 'Delete',
        altKey: false,
        ctrlKey: false,
        metaKey: false,
        defaultPrevented: false,
        preventDefault: vi.fn(),
      });
      chip.handleClick(event());
      expect(onRemove).not.toHaveBeenCalled();
      expect(onClick).not.toHaveBeenCalled();
    }
    expect(setup({ disabled: true }).chip.parts.remove()).toMatchObject({ disabled: '' });
    expect(setup({ softDisabled: true }).chip.parts.remove()['aria-disabled']).toBe('true');
  });

  test('a remove-only chip has no action: its remove button is the one focusable element, and a press on it removes it', () => {
    const { chip, onClick, onRemove } = setup(
      { removeOnly: true },
      'en',
      { icon: false, avatar: false },
      true,
    );
    expect(chip.isAction()).toBe(false);
    expect(chip.parts.action()).toEqual({ class: 'rio-chip__action' });
    expect(chip.parts.remove()).toMatchObject({ tabindex: '0', 'data-chip-focus': 'k' });
    expect(chip.parts.root()['data-remove-only']).toBe('');
    chip.handleClick(event());
    expect(onClick).not.toHaveBeenCalled();
    expect(onRemove).toHaveBeenCalledOnce();
    const blocked = setup({ removeOnly: true, softDisabled: true });
    blocked.chip.handleClick(event());
    expect(blocked.onRemove).not.toHaveBeenCalled();
  });

  test('in a chip set, the action is the tab stop and the arrow keys reach the remove button', () => {
    const stop = setup({}, 'en', { icon: false, avatar: false }, true).chip;
    expect(stop.parts.action()).toMatchObject({ tabindex: '0', 'data-chip-focus': 'k' });
    expect(stop.parts.remove()).toMatchObject({ tabindex: '-1', 'data-chip-focus': 'k' });
    const other = setup({}, 'en', { icon: false, avatar: false }, false).chip;
    expect(other.parts.action().tabindex).toBe('-1');
  });

  test('an avatar wins over the icon, and both only decorate', () => {
    const both = setup({}, 'en', { icon: true, avatar: true }).chip;
    expect([both.showsAvatar(), both.showsIcon()]).toEqual([true, false]);
    expect(both.parts.root()).toMatchObject({ 'data-avatar': '', 'data-icon': undefined });
    expect(both.parts.avatar()).toEqual({ class: 'rio-chip__avatar', 'aria-hidden': 'true' });
    expect(setup({}, 'en', { icon: true, avatar: false }).chip.showsIcon()).toBe(true);
  });

  test('toggle: its action is a toggle button, and a click asks to turn it over, after the click', () => {
    for (const selected of [false, true]) {
      const { chip, onClick, onChange } = setup({ toggle: true, selected });
      expect(chip.parts.action()['aria-pressed']).toBe(String(selected));
      expect(chip.parts.root()['data-selected']).toBe(selected ? '' : undefined);
      const click = event();
      chip.handleClick(click);
      expect(onClick).toHaveBeenCalledExactlyOnceWith(click);
      expect(onChange).toHaveBeenCalledExactlyOnceWith(!selected);
      expect(onClick).toHaveBeenCalledBefore(onChange);
    }
  });

  test('toggle, with the selection changed by the click’s own listener: the click asks for what it was not', () => {
    const props: InputChipProps = { toggle: true, selected: false };
    const { chip, onClick, onChange } = setup(props);
    onClick.mockImplementation(() => (props.selected = true));
    chip.handleClick(event());
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  test('toggle, disabled or soft-disabled: a click changes nothing, and it stays selected', () => {
    for (const props of [{ disabled: true }, { softDisabled: true }]) {
      const { chip, onChange } = setup({ toggle: true, selected: true, ...props });
      chip.handleClick(event());
      expect(onChange).not.toHaveBeenCalled();
      expect(chip.parts.action()['aria-pressed']).toBe('true');
      expect(chip.parts.root()).toMatchObject({ 'data-selected': '', 'data-disabled': '' });
    }
  });

  test('without toggle, or remove-only, it is never selected', () => {
    const content = { icon: false, avatar: true, selectedIcon: true };
    for (const props of [{}, { toggle: true, removeOnly: true }]) {
      const { chip, onChange } = setup({ ...props, selected: true }, 'en', content);
      chip.handleClick(event());
      expect(onChange).not.toHaveBeenCalled();
      expect(chip.parts.action()['aria-pressed']).toBeUndefined();
      expect(chip.parts.root()['data-selected']).toBeUndefined();
      expect([chip.showsSelectedIcon(), chip.showsAvatar()]).toEqual([false, true]);
    }
  });

  test('selected, its selected icon takes the avatar’s place, or an expressive chip’s icon’s', () => {
    const shown = (content: InputChipContent, baseline?: boolean, selected = true) => {
      const { chip } = setup({ toggle: true, selected }, 'en', content, undefined, baseline);
      const root = chip.parts.root();
      return [
        ...(chip.showsSelectedIcon() ? ['selected icon'] : []),
        ...(chip.showsAvatar() ? ['avatar'] : []),
        ...(chip.showsIcon() ? ['icon'] : []),
        ...['data-selected-icon', 'data-avatar', 'data-icon'].filter((name) => root[name] === ''),
      ];
    };
    const icon = { icon: true, avatar: false, selectedIcon: true };
    const avatar = { icon: false, avatar: true, selectedIcon: true };
    expect(shown(icon)).toEqual(['selected icon', 'data-selected-icon']);
    expect(shown(icon, true)).toEqual(['icon', 'data-icon']);
    for (const baseline of [false, true]) {
      // The root keeps `data-avatar`, which limits the chip's height.
      expect(shown(avatar, baseline)).toEqual([
        'selected icon',
        'data-selected-icon',
        'data-avatar',
      ]);
      expect(shown(avatar, baseline, false)).toEqual(['avatar', 'data-avatar']);
      // Without a selected icon, what leads stays; with nothing leading, nothing is added.
      expect(shown({ icon: true, avatar: false }, baseline)).toEqual(['icon', 'data-icon']);
      expect(shown({ icon: false, avatar: true }, baseline)).toEqual(['avatar', 'data-avatar']);
      expect(shown({ icon: false, avatar: false, selectedIcon: true }, baseline)).toEqual([]);
    }
    expect(setup().chip.parts.selectedIcon()).toEqual({
      class: 'rio-chip__selected-icon',
      'aria-hidden': 'true',
    });
  });
});

describe('an input chip in a chip set', () => {
  const inSet = (props: InputChipProps, context = keepingSet()) => {
    const onClick = vi.fn();
    const onChange = vi.fn();
    const onRemove = vi.fn();
    const chip = createInputChip({
      key: 'k',
      id: 'c',
      props: () => props,
      messages: () => messagesFor('en').chip,
      set: () => context,
      onClick,
      onChange,
      onRemove,
    });
    return { chip, onClick, onChange, onRemove, context };
  };
  const pressed = (chip: InputChipApi) => chip.parts.action()['aria-pressed'];

  test('a chip with a value is a toggle, selected as the set says, and asks the set to change it', () => {
    for (const toggle of [undefined, false, true]) {
      const on = inSet({ value: 'b', selected: false, toggle }).chip;
      expect([pressed(on), on.parts.root()['data-selected']]).toEqual(['true', '']);
      const { chip, onClick, onChange, context } = inSet({ value: 'a', selected: true, toggle });
      expect([pressed(chip), chip.parts.root()['data-selected']]).toEqual(['false', undefined]);
      chip.handleClick(event());
      expect(context.select).toHaveBeenCalledExactlyOnceWith('a', true);
      expect(onClick).toHaveBeenCalledBefore(vi.mocked(context.select));
      expect(onChange).not.toHaveBeenCalled();
    }
  });

  test('without a value, or in a set without a selection, it keeps its own, with `toggle`', () => {
    for (const [value, context] of [
      [undefined, keepingSet()],
      ['b', keepingSet(() => 'none')],
    ] as const) {
      const { chip, onChange } = inSet({ value, toggle: true, selected: false }, context);
      expect(pressed(chip)).toBe('false');
      chip.handleClick(event());
      expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(context.select).not.toHaveBeenCalled();
      expect(pressed(inSet({ value }, context).chip)).toBeUndefined();
    }
  });

  test('remove-only, it is never selected, and a press removes it; blocked, a press asks nothing', () => {
    const only = inSet({ value: 'b', removeOnly: true });
    expect(pressed(only.chip)).toBeUndefined();
    expect(only.chip.parts.root()['data-selected']).toBeUndefined();
    only.chip.handleClick(event());
    expect(only.onRemove).toHaveBeenCalledOnce();
    expect(only.context.select).not.toHaveBeenCalled();
    for (const blocked of [{ disabled: true }, { softDisabled: true }]) {
      const { chip, context } = inSet({ value: 'b', ...blocked });
      chip.handleClick(event());
      expect(pressed(chip)).toBe('true');
      expect(context.select).not.toHaveBeenCalled();
    }
  });
});

describe('the chip set', () => {
  const setup = (props: ChipSetProps = {}, tabStop?: string) => {
    const onChange = vi.fn();
    return {
      set: createChipSet({ props: () => props, tabStop: () => tabStop, onChange }),
      onChange,
    };
  };

  test('a toolbar, wrapping by default', () => {
    expect(setup().set.parts.root()).toEqual({
      class: 'rio-chip-set',
      role: 'toolbar',
      'data-scroll': undefined,
    });
    expect(setup({ scroll: true }).set.parts.root()['data-scroll']).toBe('');
  });

  test('without a selection, every chip keeps its own', () => {
    const { set, onChange } = setup({ selected: ['a'] });
    expect(set.selection()).toBe('none');
    expect(set.isSelected('a')).toBe(false);
    set.select('a', true);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('single: selecting one turns the other off; turning it off leaves none', () => {
    const { set, onChange } = setup({ selection: 'single', selected: 'a' });
    expect([set.isSelected('a'), set.isSelected('b')]).toEqual([true, false]);
    set.select('b', true);
    expect(onChange).toHaveBeenLastCalledWith('b');
    set.select('a', false);
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });

  test('multiple: chips add and leave; required keeps the last one', () => {
    const { set, onChange } = setup({ selection: 'multiple', selected: ['a'], required: true });
    set.select('b', true);
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
    set.select('a', false);
    expect(onChange).toHaveBeenCalledTimes(1);
    set.select('a', true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('the tab stop is the chip the adapter keeps, once there is one', () => {
    expect(setup().set.isTabStop('k')).toBeUndefined();
    const { set } = setup({}, 'k');
    expect([set.isTabStop('k'), set.isTabStop('j')]).toEqual([true, false]);
  });
});

describe('props an adapter passes as undefined take the defaults', () => {
  test('a filter chip is a toggle, off', () => {
    const chip = createFilterChip({
      key: 'k',
      props: () => ({ selected: undefined, menu: undefined, elevated: undefined, open: undefined }),
      onClick: vi.fn(),
      onChange: vi.fn(),
      onOpenChange: vi.fn(),
    });
    expect(chip.parts.root()).toMatchObject({
      'aria-pressed': 'false',
      'aria-haspopup': undefined,
      'aria-expanded': undefined,
      'data-selected': undefined,
      'data-elevated': undefined,
    });
  });

  test('a chip set keeps no selection', () => {
    const onChange = vi.fn();
    const set = createChipSet({
      props: () => ({ selection: undefined, required: undefined, scroll: undefined }),
      tabStop: () => undefined,
      onChange,
    });
    expect(set.selection()).toBe('none');
    set.select('a', true);
    expect(onChange).not.toHaveBeenCalled();
    expect(set.parts.root()['data-scroll']).toBeUndefined();
  });

  test('an input chip has its action', () => {
    const chip = createInputChip({
      key: 'k',
      props: () => ({ removeOnly: undefined, disabled: undefined, toggle: undefined }),
      messages: () => messagesFor('en').chip,
      id: 'c',
      onClick: vi.fn(),
      onRemove: vi.fn(),
    });
    expect(chip.isAction()).toBe(true);
    expect(chip.parts.action()['aria-pressed']).toBeUndefined();
  });
});

test('the defaults are of the chips’ props’ own types, and only theirs', () => {
  expectTypeOf(chipDefaults).toMatchTypeOf<
    Partial<AssistChipProps & FilterChipProps & InputChipProps>
  >();
});
