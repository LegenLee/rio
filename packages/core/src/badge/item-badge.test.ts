import { describe, expect, test } from 'vitest';
import {
  createBadgedName,
  createItemBadge,
  itemBadgeProps,
  type BadgedNameProps,
} from './item-badge';

const named = (props: Omit<BadgedNameProps, 'label'>) =>
  createBadgedName(
    () => ({ label: 'Inbox', ...props }),
    () => 'New notification',
  );

describe('createBadgedName', () => {
  test('without a badge, no name of its own: the label names it', () => {
    for (const badge of [undefined, false, ''] as const) {
      const name = named({ badge });
      expect(name.showsBadge()).toBe(false);
      expect(name.badgeProps()).toBeUndefined();
      expect(name.badgeText()).toBeUndefined();
      expect(name.name()).toBeUndefined();
    }
  });

  test('a small badge reads as the messages say', () => {
    const name = named({ badge: true });
    expect(name.showsBadge()).toBe(true);
    expect(name.badgeProps()).toEqual({});
    expect(name.badgeText()).toBe('New notification');
    expect(name.name()).toBe('Inbox, New notification');
  });

  test('a large badge reads its count, up to its max, or its label', () => {
    expect(named({ badge: 3 }).name()).toBe('Inbox, 3');
    expect(named({ badge: 3 }).badgeProps()).toEqual({ value: 3 });
    expect(named({ badge: 1200 }).name()).toBe('Inbox, 999+');
    expect(named({ badge: 'New' }).name()).toBe('Inbox, New');
  });

  test('a count in the language’s digits', () => {
    expect(named({ badge: 3, locale: 'ar-EG' }).name()).toBe('Inbox, ٣');
  });

  test('the badge’s own props: drawn as given, and read with its `max`', () => {
    const props = { value: 120, max: 99, color: 'primary', variant: 'tonal' } as const;
    const name = named({ badge: props });
    expect(name.badgeProps()).toEqual(props);
    expect(name.name()).toBe('Inbox, 99+');
    // Without a value, a small one
    expect(named({ badge: { color: 'tertiary' } }).name()).toBe('Inbox, New notification');
  });
});

test('itemBadgeProps: none, a small badge, a large one, or the props as given', () => {
  expect([undefined, false, ''].map((badge) => itemBadgeProps(badge))).toEqual([
    undefined,
    undefined,
    undefined,
  ]);
  expect(itemBadgeProps(true)).toEqual({});
  expect(itemBadgeProps(0)).toEqual({ value: 0 });
  expect(itemBadgeProps({ value: 'New', variant: 'tonal' })).toEqual({
    value: 'New',
    variant: 'tonal',
  });
});

test('createItemBadge: what the badge says, for an element named by its own text', () => {
  const badge = (value: BadgedNameProps['badge']) =>
    createItemBadge(
      () => ({ badge: value, locale: 'en' }),
      () => 'New notification',
    ).badgeText();
  expect([badge(3), badge(true), badge({ value: 1200 }), badge(false)]).toEqual([
    '3',
    'New notification',
    '999+',
    undefined,
  ]);
});
