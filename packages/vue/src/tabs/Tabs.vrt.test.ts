import {
  mdiBarley,
  mdiCarrot,
  mdiFileDocumentOutline,
  mdiFruitCherries,
  mdiHistory,
} from '@mdi/js';
import type { TabsProps, TabValue } from '@rio-m3e/core';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import Tab from './Tab.vue';
import TabGroup from './TabGroup.vue';
import TabPanel from './TabPanel.vue';
import TabPanels from './TabPanels.vue';
import Tabs from './Tabs.vue';

/** Three tabs, a large badge on the first and a small one on the last */
const SHELVES = [
  ['vegetables', 'Vegetables', mdiCarrot, 3],
  ['fruits', 'Fruits', mdiFruitCherries, undefined],
  ['grains', 'Grains', mdiBarley, true],
] as const;

const tabs = (
  props: TabsProps,
  icons: boolean,
  selected: TabValue = 'vegetables',
  own: Record<string, Record<string, unknown>> = {},
) =>
  h(Tabs, { label: 'Pantry', modelValue: selected, ...props, style: { inlineSize: '360px' } }, () =>
    SHELVES.map(([value, label, path, badge]) =>
      h(Tab, { value, label, badge, ...own[value] }, icons ? () => icon(path) : undefined),
    ),
  );

const HOURS = ['Dawn', 'Morning', 'Noon', 'Afternoon', 'Dusk'];

describe('RioTabs', () => {
  test.each(SCHEMES)('primary and secondary, with icons and badges, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [tabs({}, false), tabs({}, true)],
      [tabs({ iconOnly: true }, true), tabs({ variant: 'secondary' }, false, 'fruits')],
      [
        h(
          Tabs,
          {
            label: 'Notes',
            variant: 'secondary',
            modelValue: 'recent',
            style: { inlineSize: '360px' },
          },
          () => [
            h(Tab, { value: 'recent', label: 'Recent', badge: 2 }, () => icon(mdiHistory)),
            h(Tab, { value: 'all', label: 'All notes' }, () => icon(mdiFileDocumentOutline)),
          ],
        ),
        tabs({ align: 'center' }, false, 'grains'),
      ],
      [
        // The first tab selected, so the row stays at its start.
        h(
          Tabs,
          {
            label: 'The sky',
            scrollable: true,
            modelValue: 'Dawn',
            style: { inlineSize: '360px' },
          },
          () => HOURS.map((hour) => h(Tab, { value: hour, label: hour })),
        ),
        h(Tabs, { label: 'Long', modelValue: 'a', style: { inlineSize: '360px' } }, () => [
          h(Tab, { value: 'a', label: 'A label long enough for a second line' }),
          h(Tab, { value: 'b', label: 'Short' }),
        ]),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`variants-${scheme}`);
  });

  test.each(SCHEMES)('a color, and disabled tabs, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [tabs({ color: 'tertiary' }, true), tabs({ color: 'tertiary', variant: 'secondary' }, false)],
      [
        // The selected tab disabled, and another soft-disabled
        tabs({}, true, 'vegetables', {
          vegetables: { disabled: true },
          grains: { softDisabled: true },
        }),
        tabs({ variant: 'secondary' }, false, 'fruits', { fruits: { softDisabled: true } }),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`colors-disabled-${scheme}`);
  });

  test('hovered, and focused from the keyboard', async () => {
    const gallery = await renderGallery('light', () => [
      [tabs({}, false), tabs({ variant: 'secondary' }, false)],
    ]);
    const all = gallery.element().querySelectorAll<HTMLElement>('[role="tab"]');
    // Primary: the second tab focused, not selected; secondary: the last hovered
    await keyboardFocus(all[1]!);
    expect(all[1]!.matches(':focus-visible')).toBe(true);
    await userEvent.hover(all[5]!);
    await expect.element(gallery).toMatchScreenshot('interaction');
  });

  test.each(SCHEMES)('a swipe across the panels, part way, %s', async (scheme) => {
    const panel = (value: string, label: string, color: string) =>
      h(TabPanel, { value }, () =>
        h(
          'div',
          {
            style: {
              blockSize: '96px',
              padding: '16px',
              background: `var(--rio-color-${color})`,
              font: 'var(--rio-typescale-body-large)',
            },
          },
          `${label} panel`,
        ),
      );
    const gallery = await renderGallery(scheme, () => [
      [
        h('div', { style: { inlineSize: '360px' } }, [
          h(TabGroup, { modelValue: 'vegetables' }, () => [
            tabs({}, true),
            h(TabPanels, null, () => [
              panel('vegetables', 'Vegetables', 'primary-container'),
              panel('fruits', 'Fruits', 'secondary-container'),
              panel('grains', 'Grains', 'tertiary-container'),
            ]),
          ]),
        ]),
      ],
    ]);
    const box = gallery.element().querySelector<HTMLElement>('.rio-tab-panels')!;
    await vi.waitFor(() =>
      expect(box.style.getPropertyValue('--rio-tab-panels-height')).not.toBe(''),
    );
    // A finger holds the panels 60% of the way to the second: past halfway, its tab shows as
    // selected, and the indicator stretches toward it.
    box.style.scrollSnapType = 'none';
    box.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, isPrimary: true, pointerType: 'touch' }),
    );
    box.dispatchEvent(new Event('touchstart'));
    box.scrollLeft = 0.6 * box.clientWidth;
    const fruits = gallery.element().querySelectorAll<HTMLElement>('[role="tab"]')[1]!;
    await vi.waitFor(() => expect(fruits.hasAttribute('data-selected')).toBe(true));
    await expect.element(gallery).toMatchScreenshot(`panels-swiped-${scheme}`);
  });
});
