import {
  mdiAccountCircle,
  mdiAccountCircleOutline,
  mdiBookmark,
  mdiBookmarkOutline,
  mdiCompass,
  mdiCompassOutline,
  mdiHome,
  mdiHomeOutline,
} from '@mdi/js';
import { describe, expect, test, vi } from 'vitest';
import { h, type VNode } from 'vue';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import NavigationBar from './NavigationBar.vue';
import NavigationBarItem from './NavigationBarItem.vue';

const destination = (
  value: string,
  label: string,
  [outlined, filled]: [string, string],
  props: Record<string, unknown> = {},
) =>
  h(
    NavigationBarItem,
    { value, label, ...props },
    { default: () => icon(outlined), 'active-icon': () => icon(filled) },
  );

const destinations = () => [
  destination('home', 'Home', [mdiHomeOutline, mdiHome]),
  destination('explore', 'Explore', [mdiCompassOutline, mdiCompass], { badge: true }),
  destination('saved', 'Saved', [mdiBookmarkOutline, mdiBookmark], { badge: 3 }),
  destination('profile', 'Profile', [mdiAccountCircleOutline, mdiAccountCircle]),
];

const bar = (props: Record<string, unknown>) =>
  h(NavigationBar, { modelValue: 'home', ...props }, destinations);

/** A window's width of a given size, as the bar spans the window */
const cell = (content: VNode, width: number, dir = 'ltr') =>
  h('div', { dir, style: { inlineSize: `${width}px` } }, [content]);

describe('RioNavigationBar', () => {
  test.each(SCHEMES)('vertical, horizontal, right to left, and in a color, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [cell(bar({ layout: 'vertical' }), 412)],
      [cell(bar({ layout: 'horizontal' }), 720)],
      [cell(bar({ layout: 'vertical' }), 412, 'rtl')],
      [cell(bar({ layout: 'horizontal' }), 720, 'rtl')],
      [cell(bar({ layout: 'horizontal', modelValue: 'saved', color: 'tertiary' }), 720)],
    ]);
    const bars = gallery.element().querySelectorAll<HTMLElement>('.rio-navigation-bar');
    await vi.waitFor(() =>
      expect([...bars].flatMap((each) => each.getAnimations({ subtree: true }))).toHaveLength(0),
    );
    // The focus ring and the state layer, in the indicator's place
    // On the bar in a color, the last
    const focused = bars[4]!.querySelector<HTMLElement>('.rio-navigation-bar__action')!;
    await keyboardFocus(focused);
    expect(focused.matches(':focus-visible')).toBe(true);
    await expect.element(gallery).toMatchScreenshot(`navigation-bars-${scheme}`);
  });
});
