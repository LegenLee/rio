// The divider: a thin line that groups content, in a list, a card, or on the page. It is
// decorative: assistive technology passes over it. An app that wants it announced gives it
// `role="separator"`, and for a vertical one `aria-orientation="vertical"`.
//
// - Horizontal, across what holds it, or vertical, down it (`orientation`).
// - Full width, inset 16px at the start (`inset="start"`), or at both ends (`inset="middle"`).

import type { PartAttrs, PartNode } from '../parts';
import { resolveProps } from '../utils/object';

export const DIVIDER_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export type DividerOrientation = (typeof DIVIDER_ORIENTATIONS)[number];

/** Full width, or 16px in at the start, or at both ends */
export const DIVIDER_INSETS = ['none', 'start', 'middle'] as const;
export type DividerInset = (typeof DIVIDER_INSETS)[number];

export interface DividerProps {
  /** Defaults to `'horizontal'`. */
  orientation?: DividerOrientation;
  /** Defaults to `'none'`: full width. */
  inset?: DividerInset;
}

export const dividerDefaults = {
  orientation: 'horizontal',
  inset: 'none',
} satisfies Required<DividerProps>;

export interface DividerParts {
  root: () => PartAttrs;
}

/** The divider's markup: one `<div>` */
export const dividerSkeleton: PartNode<keyof DividerParts> = { part: 'root', tag: 'div' };

/** A divider: its one part */
export function createDivider(options: { props: () => DividerProps }): { parts: DividerParts } {
  const props = () => resolveProps(dividerDefaults, options.props());
  return {
    parts: {
      root() {
        const { orientation, inset } = props();
        return {
          class: 'rio-divider',
          'data-orientation': orientation,
          'data-inset': inset === 'none' ? undefined : inset,
        };
      },
    },
  };
}
