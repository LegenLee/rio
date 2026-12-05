import {
  mdiClose,
  mdiEmailOutline,
  mdiLinkVariant,
  mdiMessageTextOutline,
  mdiShareVariantOutline,
} from '@mdi/js';
import type { FabMenuProps } from '@rio-m3e/core';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import FabMenu from './FabMenu.vue';
import FabMenuItem from './FabMenuItem.vue';

const ways = [
  ['Copy link', mdiLinkVariant],
  ['Email', mdiEmailOutline],
  ['Message', mdiMessageTextOutline],
] as const;

const menu = (props: Partial<FabMenuProps>, style?: Record<string, string>) =>
  h(
    FabMenu,
    { label: 'Share', ...props, style },
    {
      icon: () => icon(mdiShareVariantOutline),
      'close-icon': () => icon(mdiClose),
      default: () =>
        ways.map(([label, path]) => h(FabMenuItem, { label }, { icon: () => icon(path) })),
    },
  );

/** An open menu, in the lower end corner of a box with room for its items above it */
const opened = (props: Partial<FabMenuProps>, dir = 'ltr') =>
  h('div', { dir, style: { position: 'relative', inlineSize: '200px', blockSize: '320px' } }, [
    menu(
      { ...props, open: true },
      { position: 'absolute', insetInlineEnd: '16px', insetBlockEnd: '16px' },
    ),
  ]);

/** The spec's color sets, each with a size of FAB */
const SETS: Partial<FabMenuProps>[] = [
  { size: 'small' },
  { size: 'medium', color: 'secondary' },
  { size: 'large', variant: 'filled', color: 'tertiary' },
];

describe('RioFabMenu', () => {
  test.each(SCHEMES)('closed and open, in each color set and size, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      SETS.map((props) => menu(props)),
      SETS.map((props) => opened(props)),
    ]);
    await expect.element(gallery).toMatchScreenshot(`variants-${scheme}`);
  });

  test('right to left, an item hovered, and one focused from the keyboard', async () => {
    const gallery = await renderGallery('light', () => [[opened({}, 'rtl'), opened({})]]);
    // In the left-to-right menu: the top item hovered, the bottom one focused
    const items = gallery
      .element()
      .querySelectorAll<HTMLElement>('[dir="ltr"] .rio-fab-menu__item');
    const [hovered, , focused] = items;
    await userEvent.hover(hovered!);
    await keyboardFocus(focused!);
    expect(focused!.matches(':focus-visible')).toBe(true);
    await expect.element(gallery).toMatchScreenshot('interaction');
  });
});
