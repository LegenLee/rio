// A name with a badge's text read after it, as a navigation destination's or a tab's: `true` for a
// small badge, which says what the messages give it, or a count or a short label for a large one,
// a count in the language's digits up to its max.

import { createBadge } from '../badge/badge';

export interface BadgedNameProps {
  label: string;
  /** `true` for a small badge, or a count or a short label for a large one */
  badge?: boolean | number | string;
  /** The language a badge's count is written in */
  locale?: string;
}

export interface BadgedName {
  showsBadge: () => boolean;
  /** What a large badge shows, or `undefined` for a small one */
  badgeValue: () => number | string | undefined;
  /** The label with the badge's text after it, or `undefined` without a badge */
  name: () => string | undefined;
}

/** A label with its badge's text read after it, and what the badge shows */
export function createBadgedName(
  props: () => BadgedNameProps,
  newNotification: () => string,
): BadgedName {
  const showsBadge = () => {
    const { badge } = props();
    return badge !== undefined && badge !== false && badge !== '';
  };
  const badgeValue = () => {
    const { badge } = props();
    return typeof badge === 'number' || (typeof badge === 'string' && badge !== '')
      ? badge
      : undefined;
  };
  const badge = createBadge({ props: () => ({ value: badgeValue(), locale: props().locale }) });
  return {
    showsBadge,
    badgeValue,
    name: () =>
      showsBadge() ? `${props().label}, ${badge.label() ?? newNotification()}` : undefined,
  };
}
