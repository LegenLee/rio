// The badge: a dot, or a count or a short label, at the upper trailing corner of the element it
// marks, as a navigation item's icon. Props, parts, and the text it shows.

import { accentVars, type AccentColor } from '../accent/accent';
import type { PartAttrs, PartNode } from '../parts';
import { numberFormat } from '../utils/intl';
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
  /** The language counts are written in. The adapter resolves it. */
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

export interface BadgeOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => BadgeProps;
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
  /** Whether it is a large badge, with `label()`, rather than a dot. */
  large: () => boolean;
  /** The text a large badge shows: the count in the language's digits, or the app's label. */
  label: () => string | undefined;
}

export function createBadge(options: BadgeOptions): BadgeApi {
  const props = () => resolveProps(badgeDefaults, options.props());
  const label = () => {
    const { value, max, locale } = props();
    if (value === undefined || value === '') return undefined;
    if (typeof value === 'string') return value;
    const format = numberFormat(locale, { useGrouping: false });
    return value > max ? `${format.format(max)}+` : format.format(value);
  };
  const large = () => label() !== undefined;

  return {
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
