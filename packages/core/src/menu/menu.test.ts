import { describe, expect, test, vi } from 'vitest';
import {
  createMenu,
  createMenuDivider,
  createMenuGroup,
  createMenuItem,
  createSubMenu,
  type MenuItemContent,
  type MenuItemProps,
  type MenuProps,
  type SubMenuProps,
} from './menu';

const setupMenu = (props: MenuProps = {}) => {
  const onChange = vi.fn();
  const onOpenChange = vi.fn();
  const menu = createMenu({ props: () => props, onChange, onOpenChange });
  return { menu, onChange, onOpenChange };
};

const setupItem = (props: MenuItemProps = {}, menuProps?: MenuProps, content?: MenuItemContent) => {
  const owner = menuProps ? setupMenu(menuProps) : undefined;
  const onClick = vi.fn();
  const item = createMenuItem({
    props: () => props,
    content: content && (() => content),
    menu: () => owner?.menu,
    onClick,
  });
  return { item, onClick, owner };
};

const click = () =>
  ({ preventDefault: vi.fn() }) as unknown as MouseEvent & {
    preventDefault: ReturnType<typeof vi.fn>;
  };

describe('createMenu', () => {
  test('the root is a standard menu, named by label', () => {
    expect(setupMenu({ label: 'Edit' }).menu.parts.root()).toEqual({
      class: 'rio-menu',
      role: 'menu',
      'aria-label': 'Edit',
      'data-variant': 'standard',
      'data-layout': 'standard',
      'data-instant': undefined,
    });
    expect(setupMenu({ variant: 'vibrant', instant: true }).menu.parts.root()).toMatchObject({
      'data-variant': 'vibrant',
      'data-instant': '',
    });
  });

  test('grouped, and its own density, which it keeps from the density around it', () => {
    const { menu } = setupMenu({ layout: 'grouped', density: -2 });
    expect(menu.parts.root()).toMatchObject({
      'data-layout': 'grouped',
      style: '--rio-density: -2',
    });
    expect(menu.density()).toBe(-2);
    expect(setupMenu().menu.density()).toBeUndefined();
  });

  test('choosing in a menu without a selection only closes it', () => {
    const { menu, onChange, onOpenChange } = setupMenu();
    menu.choose('copy');
    expect(onChange).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('single: choosing selects the value and closes', () => {
    const { menu, onChange, onOpenChange } = setupMenu({ selection: 'single', selected: 'a' });
    menu.choose('b');
    expect(onChange).toHaveBeenCalledWith('b');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('single: choosing the selected value keeps it and closes', () => {
    const { menu, onChange, onOpenChange } = setupMenu({ selection: 'single', selected: 'a' });
    menu.choose('a');
    expect(onChange).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('multiple: choosing toggles the value and the menu stays open', () => {
    const { menu, onChange, onOpenChange } = setupMenu({ selection: 'multiple', selected: ['a'] });
    menu.choose('b');
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
    menu.choose('a');
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test('an item without a value in a selecting menu acts and closes', () => {
    const { menu, onChange, onOpenChange } = setupMenu({ selection: 'multiple', selected: [] });
    menu.choose(undefined);
    expect(onChange).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('createMenuItem', () => {
  test('a plain item is a menuitem button, out of the Tab order', () => {
    expect(setupItem().item.parts.root()).toEqual({
      class: 'rio-menu-item rio-state-layer rio-focus-ring',
      type: 'button',
      role: 'menuitem',
      tabindex: '-1',
      'aria-checked': undefined,
      'aria-disabled': undefined,
      'data-selected': undefined,
      'data-focus-ring': 'inner',
    });
  });

  test.each([
    ['single', 'menuitemradio'],
    ['multiple', 'menuitemcheckbox'],
  ] as const)('with a value in a %s menu, it is a %s', (selection, role) => {
    const selected = setupItem({ value: 'a' }, { selection, selected: ['a'] }).item;
    const unselected = setupItem({ value: 'b' }, { selection, selected: ['a'] }).item;
    expect(selected.parts.root()).toMatchObject({
      role,
      'aria-checked': 'true',
      'data-selected': 'true',
    });
    expect(unselected.parts.root()).toMatchObject({
      role,
      'aria-checked': 'false',
      'data-selected': 'false',
    });
  });

  test('without a value, an item in a selecting menu stays a menuitem', () => {
    const { item } = setupItem({}, { selection: 'single' });
    expect(item.parts.root()).toMatchObject({ role: 'menuitem', 'aria-checked': undefined });
  });

  test('a click runs the action, then tells the menu', () => {
    const { item, onClick, owner } = setupItem({ value: 'b' }, { selection: 'single' });
    item.handleClick(click());
    expect(onClick).toHaveBeenCalledOnce();
    expect(owner!.onChange).toHaveBeenCalledWith('b');
    expect(owner!.onOpenChange).toHaveBeenCalledWith(false);
  });

  test('disabled stays focusable but does nothing', () => {
    const { item, onClick, owner } = setupItem({ disabled: true }, {});
    expect(item.parts.root()).toMatchObject({ 'aria-disabled': 'true', tabindex: '-1' });
    expect(item.parts.root()).not.toHaveProperty('disabled');
    const event = click();
    item.handleClick(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(owner!.onOpenChange).not.toHaveBeenCalled();
  });

  test('shows the parts the adapter has content for', () => {
    const { item } = setupItem({}, undefined, {
      icon: true,
      supportingText: false,
      trailingText: true,
      trailingIcon: false,
    });
    expect([
      item.showsIcon(),
      item.showsSupportingText(),
      item.showsTrailingText(),
      item.showsTrailingIcon(),
    ]).toEqual([true, false, true, false]);
  });
});

describe('createMenuItem, a badge', () => {
  const messages = () => ({ newNotification: 'New notification' });
  const setupBadged = (props: MenuItemProps, content?: MenuItemContent, id?: string) =>
    createMenuItem({
      props: () => props,
      content: content && (() => content),
      onClick: vi.fn(),
      messages,
      id,
    });

  test('a count: shown after the text, its text read after the item’s own', () => {
    const item = setupBadged({ badge: 3 }, undefined, 'm');
    expect(item.showsBadge()).toBe(true);
    expect(item.badgeProps()).toEqual({ value: 3 });
    expect(item.badgeText()).toBe('3');
    expect(item.parts.root()['aria-labelledby']).toBe('m-text m-badge-text');
    expect(item.parts.text().id).toBe('m-text');
    expect(item.parts.badge()).toEqual({ class: 'rio-menu-item__badge' });
    expect(item.parts.badgeText()).toEqual({
      class: 'rio-menu-item__badge-text',
      id: 'm-badge-text',
      hidden: '',
    });
  });

  test('a small one says the messages’ words, read before the trailing text, as shown', () => {
    const content = { icon: false, supportingText: true, trailingText: true, trailingIcon: false };
    const item = setupBadged({ badge: true }, content, 'm');
    expect(item.badgeProps()).toEqual({});
    expect(item.badgeText()).toBe('New notification');
    expect(item.parts.root()['aria-labelledby']).toBe('m-text m-badge-text m-trailing-text');
    expect(item.parts.trailingText().id).toBe('m-trailing-text');
  });

  test('the badge’s own props, its count in the item’s language', () => {
    const item = setupBadged({
      badge: { value: 1200, max: 999, variant: 'tonal' },
      locale: 'ar-EG',
    });
    expect(item.badgeProps()).toEqual({ value: 1200, max: 999, variant: 'tonal' });
    expect(item.badgeText()).toBe('٩٩٩+');
  });

  test('without a badge, or without an id, the item is named by its content', () => {
    for (const item of [
      setupBadged({}, undefined, 'm'),
      setupBadged({ badge: false }, undefined, 'm'),
      setupBadged({ badge: 3 }),
    ]) {
      expect(item.parts.root()['aria-labelledby']).toBeUndefined();
      expect(item.parts.text().id).toBeUndefined();
      expect(item.parts.trailingText().id).toBeUndefined();
      expect(item.parts.badgeText().id).toBeUndefined();
    }
    expect(setupBadged({ badge: false }).showsBadge()).toBe(false);
    expect(setupBadged({ badge: false }).badgeText()).toBeUndefined();
  });
});

describe('createSubMenu', () => {
  const setupSub = (props: SubMenuProps = {}, parentProps: MenuProps = {}, open = false) => {
    const parent = setupMenu(parentProps);
    const onChange = vi.fn();
    const onOpenChange = vi.fn();
    const sub = createSubMenu({
      props: () => props,
      menu: () => parent.menu,
      open: () => open,
      onChange,
      onOpenChange,
      id: 'the-sub',
    });
    return { sub, parent, onChange, onOpenChange };
  };

  test('its item is a menuitem that says it opens a menu, and whether it is open', () => {
    expect(setupSub({ label: 'Share' }).sub.item.parts.root()).toMatchObject({
      class: 'rio-menu-item rio-state-layer rio-focus-ring',
      role: 'menuitem',
      'aria-haspopup': 'menu',
      'aria-expanded': 'false',
      'aria-checked': undefined,
      'data-selected': undefined,
    });
    expect(setupSub({}, {}, true).sub.item.parts.root()).toMatchObject({ 'aria-expanded': 'true' });
  });

  test("the submenu is a menu named by the item's label, in the parent's style", () => {
    const { sub } = setupSub({ label: 'Share' }, { variant: 'vibrant', instant: true });
    expect(sub.menu.parts.root()).toEqual({
      class: 'rio-menu',
      role: 'menu',
      id: 'the-sub-menu',
      'aria-label': 'Share',
      'data-variant': 'vibrant',
      'data-layout': 'standard',
      'data-instant': '',
      'data-inactive': undefined,
    });
  });

  test("it takes the parent's density, and its layout is its own", () => {
    const { sub } = setupSub({ layout: 'grouped' }, { density: -3, layout: 'standard' });
    expect(sub.menu.parts.root()).toMatchObject({
      'data-layout': 'grouped',
      style: '--rio-density: -3',
    });
    expect(setupSub({}, { layout: 'grouped' }).sub.menu.parts.root()).toMatchObject({
      'data-layout': 'standard',
      style: undefined,
    });
  });

  test('its item invokes it as a popover; its shape is the adapter’s to keep', () => {
    expect(setupSub().sub.item.parts.root()).toMatchObject({
      popovertarget: 'the-sub-menu',
      popovertargetaction: 'show',
    });
    const parent = setupMenu();
    let inactive = true;
    const sub = createSubMenu({
      props: () => ({}),
      menu: () => parent.menu,
      open: () => true,
      onChange: vi.fn(),
      onOpenChange: vi.fn(),
      id: 'the-sub',
      inactive: () => inactive,
    });
    expect(sub.menu.parts.root()['data-inactive']).toBe('');
    inactive = false;
    expect(sub.menu.parts.root()['data-inactive']).toBeUndefined();
  });

  test('a click on the item opens the submenu rather than choosing', () => {
    const { sub, parent, onOpenChange } = setupSub({}, { selection: 'single' });
    sub.item.handleClick(click());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(parent.onChange).not.toHaveBeenCalled();
    expect(parent.onOpenChange).not.toHaveBeenCalled();
  });

  test('its item carries a badge, its ids made from the submenu’s', () => {
    const parent = setupMenu();
    const sub = createSubMenu({
      props: () => ({ label: 'Share', badge: true }),
      menu: () => parent.menu,
      open: () => false,
      onChange: vi.fn(),
      onOpenChange: vi.fn(),
      id: 'the-sub',
      messages: () => ({ newNotification: 'New notification' }),
    });
    expect(sub.item.showsBadge()).toBe(true);
    expect(sub.item.badgeText()).toBe('New notification');
    expect(sub.item.parts.root()['aria-labelledby']).toBe('the-sub-text the-sub-badge-text');
    expect(sub.menu.parts.root().id).toBe('the-sub-menu');
  });

  test('a disabled item does not open it', () => {
    const { sub, onOpenChange } = setupSub({ disabled: true });
    sub.item.handleClick(click());
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test('a choice in the submenu keeps its own selection and closes the whole menu', () => {
    const { sub, parent, onChange, onOpenChange } = setupSub({
      selection: 'single',
      selected: 'name',
    });
    sub.menu.choose('date');
    expect(onChange).toHaveBeenCalledWith('date');
    expect(parent.onChange).not.toHaveBeenCalled();
    expect(parent.onOpenChange).toHaveBeenCalledWith(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  test('multiple: a choice toggles the value and everything stays open', () => {
    const { sub, parent, onChange } = setupSub({ selection: 'multiple', selected: ['a'] });
    sub.menu.choose('a');
    expect(onChange).toHaveBeenCalledWith([]);
    expect(parent.onOpenChange).not.toHaveBeenCalled();
  });
});

describe('groups and dividers', () => {
  test('a group is named by its label, which is hidden from assistive technology', () => {
    const group = createMenuGroup({ props: () => ({ label: 'Share' }) });
    expect(group.parts.root()).toEqual({
      class: 'rio-menu-group',
      role: 'group',
      'aria-label': 'Share',
    });
    expect(group.parts.label()).toMatchObject({ 'aria-hidden': 'true' });
    expect(group.showsLabel()).toBe(true);
    expect(createMenuGroup({ props: () => ({}) }).showsLabel()).toBe(false);
  });

  test('a divider is a separator', () => {
    expect(createMenuDivider().parts.root()).toEqual({
      class: 'rio-divider rio-menu-divider',
      role: 'separator',
    });
  });
});
