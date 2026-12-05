import { describe, expect, test, vi } from 'vitest';
import {
  createFabMenu,
  createFabMenuItem,
  type FabMenuContext,
  type FabMenuProps,
} from './fab-menu';

const click = () =>
  ({ preventDefault: () => {}, defaultPrevented: false }) as unknown as MouseEvent;

const setup = (props: Partial<FabMenuProps> = {}) => {
  const onOpenChange = vi.fn();
  const menu = createFabMenu({
    props: () => ({ label: 'Share', ...props }),
    onOpenChange,
    id: 'share-items',
  });
  return { menu, onOpenChange };
};

describe('createFabMenu', () => {
  test('defaults to a small tonal FAB in primary, closed: a button that shows the items', () => {
    const { menu } = setup();
    expect(menu.parts.root()).toEqual({
      class: 'rio-fab-menu',
      'data-size': 'small',
      'data-variant': 'tonal',
      'data-open': undefined,
      style: undefined,
    });
    expect(menu.parts.button()).toEqual({
      class: 'rio-fab-menu__button rio-state-layer rio-focus-ring',
      type: 'button',
      'aria-label': 'Share',
      'aria-expanded': 'false',
      'aria-controls': 'share-items',
    });
    // Closed, the items are out of reach.
    expect(menu.parts.list()).toEqual({
      class: 'rio-fab-menu__list',
      id: 'share-items',
      role: 'group',
      'aria-label': 'Share',
      inert: '',
    });
    expect(menu.open()).toBe(false);
  });

  test('open, the button says so, and the items are in reach', () => {
    const { menu } = setup({ open: true, size: 'large', variant: 'filled', color: 'tertiary' });
    expect(menu.parts.root()).toMatchObject({
      'data-size': 'large',
      'data-variant': 'filled',
      'data-open': '',
    });
    expect(menu.parts.root().style).toContain('--rio-accent: var(--rio-color-tertiary)');
    expect(menu.parts.button()['aria-expanded']).toBe('true');
    expect(menu.parts.list().inert).toBeUndefined();
    expect(menu.open()).toBe(true);
  });

  test('the items’ room, as measured, for the list to scroll in', () => {
    let room: number | undefined;
    const menu = createFabMenu({
      props: () => ({ label: 'Share', open: true }),
      onOpenChange: () => {},
      id: 'share-items',
      room: () => room,
    });
    expect(menu.parts.list().style).toBeUndefined();
    room = 480;
    expect(menu.parts.list().style).toBe('--rio-fab-menu-room: 480px');
  });

  test('the button opens a closed menu and closes an open one', () => {
    const closed = setup();
    closed.menu.handleButtonClick(click());
    expect(closed.onOpenChange).toHaveBeenCalledWith(true);
    const open = setup({ open: true });
    open.menu.handleButtonClick(click());
    expect(open.onOpenChange).toHaveBeenCalledWith(false);
  });

  test('close asks to close an open menu only', () => {
    const closed = setup();
    closed.menu.close();
    expect(closed.onOpenChange).not.toHaveBeenCalled();
    const open = setup({ open: true });
    open.menu.close();
    expect(open.onOpenChange).toHaveBeenCalledWith(false);
  });

  test('the icons only decorate: the label names the button', () => {
    const { menu } = setup();
    expect(menu.parts.icon()['aria-hidden']).toBe('true');
    expect(menu.parts.closeIcon()['aria-hidden']).toBe('true');
  });
});

describe('createFabMenuItem', () => {
  test('a plain button, its label its name, its icon hidden', () => {
    const item = createFabMenuItem({
      props: () => ({ label: 'Email' }),
      content: () => ({ icon: true }),
      onClick: () => {},
    });
    expect(item.parts.root()).toEqual({
      class: 'rio-fab-menu__item rio-state-layer rio-focus-ring',
      type: 'button',
    });
    expect(item.parts.icon()['aria-hidden']).toBe('true');
    expect(item.showsIcon()).toBe(true);
    const bare = createFabMenuItem({ props: () => ({ label: 'Email' }), onClick: () => {} });
    expect(bare.showsIcon()).toBe(false);
  });

  test('choosing it tells the app, then closes the menu', () => {
    const calls: string[] = [];
    const menu: FabMenuContext = { close: () => calls.push('close') };
    const item = createFabMenuItem({
      props: () => ({ label: 'Email' }),
      menu: () => menu,
      onClick: () => calls.push('click'),
    });
    item.handleClick(click());
    expect(calls).toEqual(['click', 'close']);
  });
});
