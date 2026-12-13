import type { DefaultTheme } from 'vitepress';

/** The site's languages, by VitePress's locale keys: English at the root, Korean under `/ko/` */
export type Locale = 'root' | 'ko';

/** A label in each language */
export type Label = Record<Locale, string>;

export interface NavItem {
  text: Label;
  /** The English page's link, as `/intro/getting-started` */
  link: string;
  /** One page for both languages, as the changelog: Korean links to it too */
  shared?: boolean;
}

export interface SidebarGroup {
  text: Label;
  items: NavItem[];
}

/** The link in a language: the same page, under `/ko/` in Korean unless the page is shared */
const linkIn = (locale: Locale, { link, shared }: NavItem) =>
  locale === 'ko' && !shared ? `/ko${link === '/' ? '/' : link}` : link;

export function navIn(locale: Locale, nav: NavItem[]): { text: string; link: string }[] {
  return nav.map((item) => ({ text: item.text[locale], link: linkIn(locale, item) }));
}

export function sidebarIn(locale: Locale, sidebar: SidebarGroup[]): DefaultTheme.SidebarItem[] {
  return sidebar.map((group) => ({ text: group.text[locale], items: navIn(locale, group.items) }));
}
