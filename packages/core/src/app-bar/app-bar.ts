import type { PartAttrs, PartNode } from '../parts';
import type { OverflowProps, OverflowSettings } from '../overflow/overflow';
import { resolveProps } from '../utils/object';

/**
 * M3E app bars: small, one row; medium flexible and large flexible, with a larger headline in a
 * row of its own under the buttons; and search, one row with a search in place of the text.
 */
export const APP_BAR_VARIANTS = ['small', 'medium-flexible', 'large-flexible', 'search'] as const;
export type AppBarVariant = (typeof APP_BAR_VARIANTS)[number];

/** Where the headline and subtitle sit: at the start, or in the middle. */
export const APP_BAR_ALIGNS = ['start', 'center'] as const;
export type AppBarAlign = (typeof APP_BAR_ALIGNS)[number];

/**
 * What the bar does as the content scrolls under it: stays (`'pinned'`); hides as the content
 * scrolls down and comes back as it scrolls up (`'hide'`); or, for a flexible bar, collapses into a
 * small one and stays so until the content is back at its top (`'collapse'`).
 */
export const APP_BAR_SCROLL_BEHAVIORS = ['pinned', 'hide', 'collapse'] as const;
export type AppBarScrollBehavior = (typeof APP_BAR_SCROLL_BEHAVIORS)[number];

/** The level of the headline's heading element, `h1` to `h6` */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** `overflow` and `maxItems` apply to the trailing buttons. */
export interface AppBarProps extends OverflowProps {
  /** Defaults to `'small'`. */
  variant?: AppBarVariant;
  /**
   * Where the headline and subtitle sit, or a search app bar's text in its search. Defaults to
   * `'start'`, and to `'center'` for a search app bar.
   */
  align?: AppBarAlign;
  /** The headline's heading level. Defaults to 1. */
  headingLevel?: HeadingLevel;
  // Without it, `attachAppBar` follows the scroll target.
  /**
   * Whether content is scrolled under the bar, which fills its container. Without it, the bar
   * follows its scroll target.
   */
  scrolled?: boolean;
  /**
   * What the bar does as the content scrolls: `'pinned'`, `'hide'`, or `'collapse'`, which a small
   * or a search app bar takes as `'pinned'`. Defaults to `'pinned'`. Put a hiding or collapsing
   * bar first in what scrolls, sticky at its top, or above it, as a row of the app's layout, where
   * it gives its room to the content as it goes.
   */
  scrollBehavior?: AppBarScrollBehavior;
}

export const appBarDefaults = {
  variant: 'small',
  align: 'start',
  headingLevel: 1,
  scrollBehavior: 'pinned',
  overflow: false,
} satisfies Omit<Required<AppBarProps>, 'scrolled' | 'maxItems'>;

/** What the app puts in the bar */
export interface AppBarContent {
  /** A leading button, such as Back or a menu */
  leading: boolean;
  headline: boolean;
  subtitle: boolean;
  /** Trailing buttons or an avatar */
  trailing: boolean;
  /** A search, as `RioSearch`, which a search app bar shows in place of the text */
  search?: boolean;
}

export interface AppBarOptions {
  /** Returns the current prop values. The adapter owns the state. */
  props: () => AppBarProps;
  /** What the app puts in it. Defaults to nothing. */
  content?: () => AppBarContent;
  /**
   * Whether the scroll target is scrolled, as `attachAppBar` reports it and the adapter keeps it
   */
  scrolled?: () => boolean;
  /**
   * Whether any items have gone into the overflow menu, as `attachOverflow` reports them and the
   * adapter keeps it: the container shows the menu's button then.
   */
  overflowing?: () => boolean;
}

/**
 * The classes the bar's DOM behavior selects on (`interaction.ts`), as its parts write them: one
 * place for both.
 */
export const APP_BAR_CLASS = {
  leading: 'rio-app-bar__leading',
  text: 'rio-app-bar__text',
  search: 'rio-app-bar__search',
  collapsedHeadline: 'rio-app-bar__collapsed-headline',
} as const;

export interface AppBarParts {
  root: () => PartAttrs;
  leading: () => PartAttrs;
  /** The headline and the subtitle */
  text: () => PartAttrs;
  headline: () => PartAttrs;
  subtitle: () => PartAttrs;
  trailing: () => PartAttrs;
  /** A search app bar's search, between the buttons */
  search: () => PartAttrs;
  /**
   * A collapsing bar's headline again, beside the buttons, which shows as the bar collapses. A
   * copy, hidden from assistive technology, which reads the headline itself.
   */
  collapsedHeadline: () => PartAttrs;
}

type AppBarPart = keyof AppBarParts;
type AppBarWhen =
  | 'showsLeading'
  | 'showsCollapsedHeadline'
  | 'showsText'
  | 'showsHeadline'
  | 'showsSubtitle'
  | 'showsSearch'
  | 'showsTrailing';

/** The app bar's markup, with its headline at a heading level */
export const appBarSkeleton = (level: HeadingLevel = 1): PartNode<AppBarPart, AppBarWhen> => ({
  part: 'root',
  tag: 'header',
  children: [
    { part: 'leading', tag: 'div', when: 'showsLeading', content: true },
    { part: 'collapsedHeadline', tag: 'div', when: 'showsCollapsedHeadline', content: true },
    {
      part: 'text',
      tag: 'div',
      when: 'showsText',
      children: [
        { part: 'headline', tag: `h${level}`, when: 'showsHeadline', content: true },
        { part: 'subtitle', tag: 'p', when: 'showsSubtitle', content: true },
      ],
    },
    { part: 'search', tag: 'div', when: 'showsSearch', content: true },
    { part: 'trailing', tag: 'div', when: 'showsTrailing', content: true },
  ],
});

export interface AppBarApi extends Record<AppBarWhen, () => boolean> {
  parts: AppBarParts;
  /** The headline's element, `h1` to `h6` */
  headlineTag: () => `h${HeadingLevel}`;
  /** `appBarSkeleton`'s, with the headline at `headingLevel` */
  skeleton: () => PartNode<AppBarPart, AppBarWhen>;
  /** Whether it shows scrolled: the `scrolled` prop, or else what the scroll target reports */
  scrolled: () => boolean;
  /** What it does as the content scrolls: `'collapse'` only for a flexible bar */
  scrollBehavior: () => AppBarScrollBehavior;
  /** Whether trailing buttons that don't fit go into a menu, and the most that show */
  overflow: () => OverflowSettings;
}

const NO_CONTENT: AppBarContent = {
  leading: false,
  headline: false,
  subtitle: false,
  trailing: false,
};

/** An app bar: its parts, which of them render, and its scroll behavior */
export function createAppBar(options: AppBarOptions): AppBarApi {
  const props = () => resolveProps(appBarDefaults, options.props());
  const content = () => options.content?.() ?? NO_CONTENT;
  const scrolled = () => props().scrolled ?? options.scrolled?.() ?? false;
  const scrollBehavior = (): AppBarScrollBehavior => {
    const p = props();
    const flexible = p.variant === 'medium-flexible' || p.variant === 'large-flexible';
    return p.scrollBehavior === 'collapse' && !flexible ? 'pinned' : p.scrollBehavior;
  };
  const collapses = () => scrollBehavior() === 'collapse';
  const searches = () => props().variant === 'search';
  // A search app bar centers its search's text unless told otherwise.
  const align = () => options.props().align ?? (searches() ? 'center' : props().align);

  return {
    parts: {
      root() {
        const p = props();
        return {
          class: 'rio-app-bar',
          'data-variant': p.variant,
          'data-align': align(),
          'data-scrolled': scrolled() ? '' : undefined,
          'data-scroll-behavior': scrollBehavior() === 'pinned' ? undefined : scrollBehavior(),
          'data-overflow': p.overflow ? '' : undefined,
        };
      },
      leading: () => ({ class: APP_BAR_CLASS.leading }),
      text: () => ({ class: APP_BAR_CLASS.text }),
      headline: () => ({ class: 'rio-app-bar__headline' }),
      subtitle: () => ({ class: 'rio-app-bar__subtitle' }),
      trailing: () => ({
        class: 'rio-app-bar__trailing',
        'data-overflowing': options.overflowing?.() ? '' : undefined,
      }),
      search: () => ({ class: APP_BAR_CLASS.search }),
      collapsedHeadline: () => ({
        class: APP_BAR_CLASS.collapsedHeadline,
        'aria-hidden': 'true',
        inert: '',
      }),
    },
    showsLeading: () => content().leading,
    showsCollapsedHeadline: () => collapses() && content().headline,
    // A search app bar has its search in place of the text.
    showsText: () => !searches() && (content().headline || content().subtitle),
    showsHeadline: () => content().headline,
    showsSubtitle: () => content().subtitle,
    showsSearch: () => searches() && !!content().search,
    showsTrailing: () => content().trailing,
    headlineTag: () => `h${props().headingLevel}`,
    skeleton: () => appBarSkeleton(props().headingLevel),
    scrolled,
    scrollBehavior,
    overflow: () => ({
      enabled: props().overflow,
      maxItems: props().maxItems,
      indicatorVariant: 'standard',
    }),
  };
}
