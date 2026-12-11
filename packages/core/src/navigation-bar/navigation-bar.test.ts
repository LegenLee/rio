import { describe, expect, test, vi } from 'vitest';
import { messagesFor } from '../locale/messages';
import {
  createNavigationBar,
  createNavigationBarItem,
  navigationBarItemSkeleton,
  navigationBarSkeleton,
  type NavigationBarContext,
  type NavigationBarItemProps,
  type NavigationBarProps,
} from './navigation-bar';

const messages = () => messagesFor('en').navigationBar;

const setup = (props: NavigationBarProps = {}) => {
  const onChange = vi.fn();
  const bar = createNavigationBar({ props: () => props, onChange });
  return { bar, onChange };
};

describe('createNavigationBar', () => {
  test('hides on scroll only when asked', () => {
    expect(setup().bar.hidesOnScroll()).toBe(false);
    expect(setup({ hideOnScroll: true }).bar.hidesOnScroll()).toBe(true);
  });

  test('a navigation landmark around a list, laid out by the window by default', () => {
    const { bar } = setup();
    expect(bar.parts.root()).toEqual({
      class: 'rio-navigation-bar',
      'aria-label': undefined,
      'data-layout': 'auto',
      style: undefined,
    });
    expect(bar.parts.items()).toEqual({ class: 'rio-navigation-bar__items', role: 'list' });
    expect(navigationBarSkeleton).toMatchObject({ part: 'root', tag: 'nav' });
  });

  test('its name, its layout, and its color', () => {
    const { bar } = setup({ label: 'Main', layout: 'horizontal', color: 'tertiary' });
    expect(bar.parts.root()).toMatchObject({ 'aria-label': 'Main', 'data-layout': 'horizontal' });
    expect(bar.parts.root().style).toContain('--rio-accent: var(--rio-color-tertiary)');
  });

  test('the active destination is the one whose value is `active`', () => {
    const { bar } = setup({ active: 'inbox' });
    expect([bar.isActive('inbox'), bar.isActive('sent'), bar.isActive(undefined)]).toEqual([
      true,
      false,
      false,
    ]);
  });

  test('a press asks for another destination, and not for the active one', () => {
    const { bar, onChange } = setup({ active: 'inbox' });
    bar.choose('sent');
    bar.choose('inbox');
    bar.choose(undefined);
    expect(onChange.mock.calls).toEqual([['sent']]);
  });
});

describe('createNavigationBarItem', () => {
  const item = (
    props: Partial<NavigationBarItemProps> = {},
    bar: Partial<NavigationBarContext> = {},
    activeIcon = false,
    onClick?: (event: MouseEvent) => void,
  ) =>
    createNavigationBarItem({
      props: () => ({ label: 'Inbox', value: 'inbox', ...props }),
      bar: () => ({ isActive: () => false, choose: () => {}, ...bar }),
      content: () => ({ activeIcon }),
      messages,
      onClick,
    });

  test('a button, by default', () => {
    const { parts, isLink } = item();
    expect(isLink()).toBe(false);
    expect(parts.root()).toEqual({ class: 'rio-navigation-bar__item', style: undefined });
    expect(parts.action()).toEqual({
      class: 'rio-navigation-bar__action',
      type: 'button',
      'aria-label': undefined,
      'aria-current': undefined,
      'data-active': undefined,
    });
    expect(parts.state()).toEqual({
      class: 'rio-navigation-bar__state rio-focus-ring-target',
      'data-focus-ring': 'inner',
    });
    expect(parts.icon()).toEqual({ class: 'rio-navigation-bar__icon', 'aria-hidden': 'true' });
    expect(parts.label()).toEqual({ class: 'rio-navigation-bar__label' });
    expect(navigationBarItemSkeleton('button')).toMatchObject({ part: 'root', tag: 'li' });
  });

  test('a link, with `href`', () => {
    const { parts, isLink, skeleton } = item({ href: '/inbox' });
    expect(isLink()).toBe(true);
    expect(skeleton()).toBe(skeleton());
    expect(skeleton().children?.[0]).toMatchObject({ part: 'action', tag: 'a' });
    expect(item({}).skeleton().children?.[0]).toMatchObject({ part: 'action', tag: 'button' });
    expect(parts.action()).toMatchObject({ href: '/inbox' });
    expect(parts.action()).not.toHaveProperty('type');
  });

  test('the active destination: the current page, with its own icon when there is one', () => {
    const active = item({}, { isActive: (value) => value === 'inbox' }, true);
    expect(active.active()).toBe(true);
    expect(active.parts.action()).toMatchObject({ 'aria-current': 'page', 'data-active': '' });
    expect(active.showsActiveIcon()).toBe(true);
    expect(item({}, { isActive: () => true }, false).showsActiveIcon()).toBe(false);
    expect(item({}, {}, true).showsActiveIcon()).toBe(false);
  });

  test("a badge's text is read after the destination's name", () => {
    const name = (badge: NavigationBarItemProps['badge'], locale?: string) =>
      item({ badge, locale }).parts.action()['aria-label'];
    expect(name(true)).toBe('Inbox, New notification');
    expect(name(3)).toBe('Inbox, 3');
    expect(name(1200)).toBe('Inbox, 999+');
    expect(name(12, 'ar-EG')).toBe('Inbox, ١٢');
    expect([name(false), name(undefined), name('')]).toEqual([undefined, undefined, undefined]);
  });

  test('the badge: a small one for `true`, a large one with a count or a label', () => {
    const badge = (value: NavigationBarItemProps['badge']) => {
      const api = item({ badge: value });
      return [api.showsBadge(), api.badgeProps()];
    };
    expect(badge(true)).toEqual([true, {}]);
    expect(badge(3)).toEqual([true, { value: 3 }]);
    expect(badge('New')).toEqual([true, { value: 'New' }]);
    expect(badge({ value: 3, color: 'tertiary' })).toEqual([true, { value: 3, color: 'tertiary' }]);
    expect(badge(false)).toEqual([false, undefined]);
  });

  test('a press chooses its destination, then reports the click to the app', () => {
    const choose = vi.fn();
    const onClick = vi.fn(() => expect(choose).toHaveBeenCalledWith('inbox'));
    const event = { preventDefault: () => {} } as unknown as MouseEvent;
    item({}, { choose }, false, onClick).handleClick(event);
    expect(onClick).toHaveBeenCalledWith(event);
  });

  test('its own color', () => {
    expect(item({ color: 'error' }).parts.root().style).toContain(
      '--rio-accent: var(--rio-color-error)',
    );
  });
});

test('an item outside a bar is never active, and its click chooses nothing', () => {
  const onClick = vi.fn();
  const item = createNavigationBarItem({
    props: () => ({ label: 'Inbox', value: 'inbox' }),
    messages,
    onClick,
  });
  expect(item.active()).toBe(false);
  item.handleClick({ preventDefault: () => {} } as unknown as MouseEvent);
  expect(onClick).toHaveBeenCalledOnce();
});
