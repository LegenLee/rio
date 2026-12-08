import { describe, expect, test } from 'vitest';
import { createDestination, type DestinationProps } from './destination';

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
    // No badge: the name is the label's, the action's text.
    expect([name(false), name(undefined), name('')]).toEqual([undefined, undefined, undefined]);
  });

  test('which badge: a small one for `true`, a large one with a count or a label', () => {
    const badge = (value: DestinationProps['badge']) => {
      const d = destination({ badge: value });
      return [d.showsBadge(), d.badgeValue()];
    };
    expect(badge(true)).toEqual([true, undefined]);
    expect(badge(0)).toEqual([true, 0]);
    expect(badge('New')).toEqual([true, 'New']);
    expect(badge(false)).toEqual([false, undefined]);
    expect(badge('')).toEqual([false, undefined]);
  });
});
