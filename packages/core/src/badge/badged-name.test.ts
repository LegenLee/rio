import { describe, expect, test } from 'vitest';
import { createBadgedName, type BadgedNameProps } from './badged-name';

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
      expect(name.badgeValue()).toBeUndefined();
      expect(name.name()).toBeUndefined();
    }
  });

  test('a small badge reads as the messages say', () => {
    const name = named({ badge: true });
    expect(name.showsBadge()).toBe(true);
    expect(name.badgeValue()).toBeUndefined();
    expect(name.name()).toBe('Inbox, New notification');
  });

  test('a large badge reads its count, up to its max, or its label', () => {
    expect(named({ badge: 3 }).name()).toBe('Inbox, 3');
    expect(named({ badge: 3 }).badgeValue()).toBe(3);
    expect(named({ badge: 1200 }).name()).toBe('Inbox, 999+');
    expect(named({ badge: 'New' }).name()).toBe('Inbox, New');
  });

  test('a count in the language’s digits', () => {
    expect(named({ badge: 3, locale: 'ar-EG' }).name()).toBe('Inbox, ٣');
  });
});
