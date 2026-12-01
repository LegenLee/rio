// A navigation destination, as the navigation rail's and the navigation bar's items have it: the
// active one or not, a link or a button, and a badge whose text is read after its name.

import { createBadge } from '../badge/badge';
import type { PartAttrs } from '../parts';
import { linkAttrs } from './link';

/** Identifies a destination: the active one's is its navigation's `active`. */
export type DestinationValue = string | number;

export interface DestinationProps {
  value?: DestinationValue;
  /** The destination's name */
  label: string;
  /** Makes it a link to this address. */
  href?: string;
  /** `true` for a small badge, or a count or a short label for a large one */
  badge?: boolean | number | string;
  /** The language a badge's count is written in */
  locale?: string;
}

export interface DestinationOptions {
  props: () => DestinationProps;
  /** Whether the destination with this value is the active one */
  isActive: (value: DestinationValue | undefined) => boolean;
  /** What a small badge says, read after the destination's name */
  newNotification: () => string;
  /** Whether the adapter has an icon for the active destination */
  activeIcon: () => boolean;
}

export interface Destination {
  active: () => boolean;
  /** Whether the action is a link, an `<a>` */
  isLink: () => boolean;
  /** Whether the icon is the one for the active destination */
  showsActiveIcon: () => boolean;
  showsBadge: () => boolean;
  /** What a large badge shows, or `undefined` for a small one */
  badgeValue: () => number | string | undefined;
  /** The action's attributes, with its class: a link or a button, and the current page */
  action: (className: string) => PartAttrs;
}

export function createDestination(options: DestinationOptions): Destination {
  const props = () => options.props();
  const active = () => options.isActive(props().value);
  const isLink = () => props().href !== undefined;
  const showsBadge = () => {
    const { badge } = props();
    return badge !== undefined && badge !== false && badge !== '';
  };
  const badgeValue = () => {
    const { badge } = props();
    return typeof badge === 'number' || typeof badge === 'string' ? badge : undefined;
  };
  // The badge's text as it shows, a count in the language's digits up to its max
  const badge = createBadge({ props: () => ({ value: badgeValue(), locale: props().locale }) });
  /** The destination's name, with the badge's text after it */
  const name = () => {
    if (!showsBadge()) return undefined;
    return `${props().label}, ${badge.label() ?? options.newNotification()}`;
  };

  return {
    active,
    isLink,
    showsActiveIcon: () => active() && options.activeIcon(),
    showsBadge,
    badgeValue,
    action: (className) => ({
      class: className,
      ...(isLink() ? linkAttrs({ href: props().href }) : { type: 'button' }),
      'aria-label': name(),
      'aria-current': active() ? 'page' : undefined,
      'data-active': active() ? '' : undefined,
    }),
  };
}
