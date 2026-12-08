// The badge: a dot, or a count or a short label, at the upper trailing corner of the element it
// marks, as a navigation item's icon. Props, parts, and the text it shows.

import { accentVars, type AccentColor } from '../accent/accent';
import type { PartAttrs, PartNode } from '../parts';
import { formatNumber } from '../utils/intl';
import { resolveProps } from '../utils/object';
import { partStyle } from '../utils/style';

export interface BadgeProps {
  /**
   * What a large badge shows: a count, or a short label of up to four characters. Without it, a
   * small badge, a dot.
   */
  value?: number | string;
  /** The highest count shown; a higher one shows as `max` and a plus, as 999+. Defaults to 999. */
  max?: number;
  // The adapter resolves it.
  /** The language counts are written in */
  locale?: string;
  /**
   * The theme color it takes in place of error: `'primary'`, `'tertiary'`, or a static color of the
   * theme. Without it, error. Only its own: a color of a component around it doesn't reach it.
   */
  color?: AccentColor;
}

export const badgeDefaults = {
  max: 999,
} satisfies Required<Pick<BadgeProps, 'max'>>;

/** What the adapter has to put around the badge, which only the adapter can see */
export interface BadgeContent {
  /** Whether it marks an element of the app's, as an icon, which the anchor holds first */
  anchor: boolean;
}

export interface BadgeOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => BadgeProps;
  /** Without it, the badge stands on its own. */
  content?: () => BadgeContent;
}

export interface BadgeParts {
  /**
   * Holds the element the badge marks, then the badge, which sits at its upper trailing corner.
   * Only when there is one: a badge on its own is just its root.
   */
  anchor: () => PartAttrs;
  /** The badge, holding `label()`. Hidden from assistive technology: the app names the element. */
  root: () => PartAttrs;
}

/** The anchor holds the app's element first, then the badge (`badgeSkeleton`). */
export const badgeAnchorSkeleton: PartNode<'anchor'> = {
  part: 'anchor',
  tag: 'span',
  content: true,
};

/** The badge, which holds its text, `label()` */
export const badgeSkeleton: PartNode<'root'> = {
  part: 'root',
  tag: 'span',
  content: true,
};

export interface BadgeApi {
  parts: BadgeParts;
  /** Whether the badge sits in the anchor, at the corner of the element it marks */
  showsAnchor: () => boolean;
  /** `badgeAnchorSkeleton` while `showsAnchor()`, else `badgeSkeleton` */
  skeleton: () => PartNode<'anchor'> | PartNode<'root'>;
  /** Whether it is a large badge, with `label()`, rather than a dot. */
  large: () => boolean;
  /** The text a large badge shows: the count in the language's digits, or the app's label. */
  label: () => string | undefined;
}

/** A badge: its parts, whether it is large, and the text it shows */
export function createBadge(options: BadgeOptions): BadgeApi {
  const props = () => resolveProps(badgeDefaults, options.props());
  const label = () => {
    const { value, max, locale } = props();
    if (value === undefined || value === '') return undefined;
    if (typeof value === 'string') return value;
    return value > max ? `${formatNumber(max, locale)}+` : formatNumber(value, locale);
  };
  const large = () => label() !== undefined;

  return {
    showsAnchor: () => !!options.content?.().anchor,
    skeleton: () => (options.content?.().anchor ? badgeAnchorSkeleton : badgeSkeleton),
    parts: {
      anchor: () => ({ class: 'rio-badge-anchor' }),
      root() {
        const accent = accentVars(props().color);
        return {
          class: 'rio-badge',
          'aria-hidden': 'true',
          'data-size': large() ? 'large' : 'small',
          // Its own variables, on the badge itself: not the accent, which the elements inside a
          // colored component inherit.
          style: partStyle({
            '--rio-badge-color': accent['--rio-accent'],
            '--rio-badge-on-color': accent['--rio-on-accent'],
          }),
        };
      },
    },
    large,
    label,
  };
}
