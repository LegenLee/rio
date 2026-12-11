import { describe, expect, test, vi } from 'vitest';
import {
  createDestination,
  createDestinationItem,
  type DestinationItemProps,
  type DestinationProps,
  type DestinationValue,
} from './destination';

const destination = (props: Partial<DestinationProps> = {}, active = false, activeIcon = false) =>
  createDestination({
    props: () => ({ label: 'Inbox', value: 'inbox', ...props }),
    isActive: (value) => active && value === 'inbox',
    newNotification: () => 'New notification',
    activeIcon: () => activeIcon,
  });

describe('createDestination', () => {
  test('a button, by default, with the class it is given', () => {
    expect(destination().action('item')).toEqual({
      class: 'item',
      type: 'button',
      'aria-label': undefined,
      'aria-current': undefined,
      'data-active': undefined,
    });
    expect(destination().isLink()).toBe(false);
  });

  test('a link with `href`, without a type', () => {
    const link = destination({ href: '/inbox' });
    expect(link.isLink()).toBe(true);
    expect(link.action('item')).toMatchObject({ href: '/inbox' });
    expect(link.action('item')).not.toHaveProperty('type');
  });

  test('the active one: the current page, with its own icon when there is one', () => {
    expect(destination({}, true).action('item')).toMatchObject({
      'aria-current': 'page',
      'data-active': '',
    });
    expect(destination({}, true).active()).toBe(true);
    expect(destination({}, true, true).showsActiveIcon()).toBe(true);
    expect(destination({}, false, true).showsActiveIcon()).toBe(false);
    expect(destination({}, true, false).showsActiveIcon()).toBe(false);
  });

  test("a badge's text is read after the name: a count, a label, or what a small one says", () => {
    const name = (badge: DestinationProps['badge'], locale?: string) =>
      destination({ badge, locale }).action('item')['aria-label'];
    expect(name(3)).toBe('Inbox, 3');
    expect(name(1200)).toBe('Inbox, 999+');
    expect(name('New')).toBe('Inbox, New');
    expect(name(true)).toBe('Inbox, New notification');
    expect(name(12, 'ar-EG')).toBe('Inbox, ١٢');
    // The badge's own props: its `max` too
    expect(name({ value: 120, max: 99, variant: 'tonal' })).toBe('Inbox, 99+');
    // No badge: the name is the label's, the action's text.
    expect([name(false), name(undefined), name('')]).toEqual([undefined, undefined, undefined]);
  });

  test('which badge: a small one for `true`, a large one with a count or a label, or its props', () => {
    const badge = (value: DestinationProps['badge']) => {
      const d = destination({ badge: value });
      return [d.showsBadge(), d.badgeProps()];
    };
    expect(badge(true)).toEqual([true, {}]);
    expect(badge(0)).toEqual([true, { value: 0 }]);
    expect(badge('New')).toEqual([true, { value: 'New' }]);
    expect(badge({ value: 'New', color: 'primary', variant: 'tonal' })).toEqual([
      true,
      { value: 'New', color: 'primary', variant: 'tonal' },
    ]);
    expect(badge(false)).toEqual([false, undefined]);
    expect(badge('')).toEqual([false, undefined]);
  });
});

const CLASSES = {
  root: 'nav__item',
  action: 'nav__action',
  content: 'nav__content',
  indicator: 'nav__indicator',
  state: 'nav__state',
  icon: 'nav__icon',
  label: 'nav__label',
};

/** An item, in a navigation whose active destination is `active`, or on its own */
const item = (
  props: Partial<DestinationItemProps> = {},
  { active = 'inbox' as DestinationValue | undefined, alone = false, activeIcon = false } = {},
) => {
  const calls: string[] = [];
  const navigation = {
    isActive: (value: DestinationValue | undefined) => value === active,
    choose: vi.fn((value: DestinationValue | undefined) => calls.push(`choose ${value}`)),
  };
  const api = createDestinationItem(CLASSES, {
    props: () => ({ label: 'Inbox', value: 'inbox', ...props }),
    navigation: () => (alone ? undefined : navigation),
    content: () => ({ activeIcon }),
    newNotification: () => 'New notification',
    onClick: () => calls.push('click'),
  });
  return { api, navigation, calls };
};

describe('createDestinationItem', () => {
  test('its parts, under the classes it is given', () => {
    const { parts } = item().api;
    expect(parts.root()).toEqual({ class: 'nav__item', style: undefined });
    expect(parts.action()).toMatchObject({ class: 'nav__action', type: 'button' });
    expect(parts.content()).toEqual({ class: 'nav__content' });
    expect(parts.indicator()).toEqual({ class: 'nav__indicator' });
    expect(parts.state()).toEqual({
      class: 'nav__state rio-focus-ring-target',
      'data-focus-ring': 'inner',
    });
    expect(parts.icon()).toEqual({ class: 'nav__icon', 'aria-hidden': 'true' });
    expect(parts.label()).toEqual({ class: 'nav__label' });
  });

  test('its color, on the root for what it holds', () => {
    expect(item({ color: 'tertiary' }).api.parts.root().style).toContain(
      '--rio-accent: var(--rio-color-tertiary)',
    );
  });

  test('active as its navigation says, and never on its own', () => {
    expect(item().api.active()).toBe(true);
    expect(item().api.parts.action()['aria-current']).toBe('page');
    expect(item({}, { active: 'sent' }).api.active()).toBe(false);
    expect(item({}, { alone: true }).api.active()).toBe(false);
  });

  test('the icon for the active destination, while active, when the adapter has one', () => {
    expect(item({}, { activeIcon: true }).api.showsActiveIcon()).toBe(true);
    expect(item({}, { activeIcon: false }).api.showsActiveIcon()).toBe(false);
    expect(item({}, { active: 'sent', activeIcon: true }).api.showsActiveIcon()).toBe(false);
  });

  test('a click chooses it in its navigation, then reaches the app', () => {
    // What the item passes on to the app as it is
    const click = {} as MouseEvent;
    const { api, calls } = item({ value: 'sent' });
    api.handleClick(click);
    expect(calls).toEqual(['choose sent', 'click']);
    const alone = item({}, { alone: true });
    alone.api.handleClick(click);
    expect(alone.calls).toEqual(['click']);
  });
});
