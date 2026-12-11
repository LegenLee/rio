// The badge a component carries, as a navigation destination, a tab, or a menu item does, and its
// name with the badge's text read after it: `true` for a small badge, which says what the messages
// give it, a count or a short label for a large one, a count in the language's digits up to its
// max, or the badge's own props.

import { createBadge, type BadgeProps } from './badge';

/** The props a component passes on to the badge it carries */
export type ItemBadgeProps = Pick<BadgeProps, 'value' | 'max' | 'color' | 'variant'>;

/**
 * A badge as a component that carries one takes it: `true` for a small one, a dot, a count or a
 * short label for a large one, or the badge's own props, for its `max`, its `color`, or its
 * `variant`. `false` and `''` show none.
 */
export type ItemBadge = boolean | number | string | ItemBadgeProps;

export interface ItemBadgeOptions {
  badge?: ItemBadge;
  /** The language a badge's count is written in */
  locale?: string;
}

export interface ItemBadgeApi {
  showsBadge: () => boolean;
  /** The props of the badge to draw, `{}` for a small one, or `undefined` without one */
  badgeProps: () => ItemBadgeProps | undefined;
  /** What the badge says: its text, the messages' for a small one, or `undefined` without one */
  badgeText: () => string | undefined;
}

/** The badge's props from what a component takes, `undefined` for none */
export function itemBadgeProps(badge: ItemBadge | undefined): ItemBadgeProps | undefined {
  if (badge === undefined || badge === false || badge === '') return undefined;
  if (badge === true) return {};
  return typeof badge === 'object' ? badge : { value: badge };
}

/** The badge a component carries: whether it shows, its props, and what it says */
export function createItemBadge(
  props: () => ItemBadgeOptions,
  newNotification: () => string,
): ItemBadgeApi {
  const badgeProps = () => itemBadgeProps(props().badge);
  const badge = createBadge({ props: () => ({ ...badgeProps(), locale: props().locale }) });
  return {
    showsBadge: () => badgeProps() !== undefined,
    badgeProps,
    badgeText: () => (badgeProps() ? (badge.label() ?? newNotification()) : undefined),
  };
}

export interface BadgedNameProps extends ItemBadgeOptions {
  label: string;
}

export interface BadgedName extends ItemBadgeApi {
  /** The label with the badge's text after it, or `undefined` without a badge */
  name: () => string | undefined;
}

/** A label with its badge's text read after it, and the badge to draw */
export function createBadgedName(
  props: () => BadgedNameProps,
  newNotification: () => string,
): BadgedName {
  const badge = createItemBadge(props, newNotification);
  return {
    ...badge,
    name: () => {
      const text = badge.badgeText();
      return text === undefined ? undefined : `${props().label}, ${text}`;
    },
  };
}
