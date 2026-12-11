import { describe, expect, test } from 'vitest';
import { badgeAnchorSkeleton, badgeSkeleton, createBadge, type BadgeProps } from './badge';

const setup = (props: BadgeProps = {}) =>
  createBadge({ props: () => ({ locale: 'en', ...props }) });

describe('createBadge', () => {
  test('a small badge without a value: a dot, hidden from assistive technology', () => {
    const badge = setup();
    expect(badge.large()).toBe(false);
    expect(badge.label()).toBeUndefined();
    expect(badge.parts.root()).toEqual({
      class: 'rio-badge',
      'aria-hidden': 'true',
      'data-size': 'small',
      'data-variant': 'filled',
      style: undefined,
    });
    expect(badge.parts.anchor()).toEqual({ class: 'rio-badge-anchor' });
  });

  test('a large badge with a count, up to `max`, then `max` and a plus', () => {
    expect(setup({ value: 3 }).label()).toBe('3');
    expect(setup({ value: 3 }).parts.root()['data-size']).toBe('large');
    expect(setup({ value: 999 }).label()).toBe('999');
    expect(setup({ value: 1000 }).label()).toBe('999+');
    expect(setup({ value: 120, max: 99 }).label()).toBe('99+');
    // No grouping, so it stays short
    expect(setup({ value: 5000, max: 9999 }).label()).toBe('5000');
  });

  test('a count in the language’s digits; a label as the app gives it', () => {
    expect(setup({ value: 12, locale: 'ar-EG' }).label()).toBe('١٢');
    expect(setup({ value: 'New' }).label()).toBe('New');
    expect(setup({ value: '' }).large()).toBe(false);
  });

  test('its own color variables, from the color’s main role and its on-color', () => {
    expect(setup({ color: 'tertiary' }).parts.root().style).toBe(
      '--rio-badge-color: var(--rio-color-tertiary); --rio-badge-on-color: var(--rio-color-on-tertiary)',
    );
    expect(setup({ color: 'bad name' }).parts.root().style).toBeUndefined();
  });

  test('tonal: its own color variables from the color’s container and its on-container color', () => {
    const tonal = setup({ color: 'primary', variant: 'tonal' }).parts.root();
    expect(tonal['data-variant']).toBe('tonal');
    expect(tonal.style).toBe(
      '--rio-badge-color: var(--rio-color-primary-container); --rio-badge-on-color: var(--rio-color-on-primary-container)',
    );
    // Without a color, the stylesheet's error container
    expect(setup({ variant: 'tonal' }).parts.root().style).toBeUndefined();
  });
});

test('in an anchor while it marks an element of the app’s, else on its own', () => {
  const anchored = createBadge({ props: () => ({}), content: () => ({ anchor: true }) });
  expect([anchored.showsAnchor(), anchored.skeleton()]).toEqual([true, badgeAnchorSkeleton]);
  const lone = createBadge({ props: () => ({}) });
  expect([lone.showsAnchor(), lone.skeleton()]).toEqual([false, badgeSkeleton]);
});
