import {
  mdiArchiveArrowDownOutline,
  mdiBookmarkOutline,
  mdiChevronRight,
  mdiDragHorizontalVariant,
  mdiFlagOutline,
  mdiPinOutline,
  mdiStar,
  mdiStarOutline,
} from '@mdi/js';
import { describe, expect, test, vi } from 'vitest';
import type { ListItemProps } from '@rio-m3e/core';
import { h } from 'vue';
import Checkbox from '../checkbox/Checkbox.vue';
import IconButton from '../icon-button/IconButton.vue';
import Switch from '../switch/Switch.vue';
import { swipe } from '../test/swipe';
import { icon, renderGallery, SCHEMES } from '../test/vrt';
import List from './List.vue';
import ListItem from './ListItem.vue';

const column = (children: ReturnType<typeof h>[]) =>
  h(
    'div',
    {
      style: {
        inlineSize: '320px',
        background: 'var(--rio-color-surface-container)',
        padding: '8px',
      },
    },
    children,
  );

describe('RioList', () => {
  test.each(SCHEMES)('standard and segmented, static and selected, %s', async (scheme) => {
    const items = (selection?: 'single') =>
      [
        h(
          ListItem,
          { value: 'a' },
          { default: () => 'One line', leading: () => icon(mdiStarOutline) },
        ),
        h(
          ListItem,
          { value: 'b' },
          {
            default: () => 'Two lines',
            supporting: () => 'Supporting text',
            leading: ({ selected }: { selected: boolean }) =>
              icon(selected ? mdiStar : mdiStarOutline),
            trailing: () => '100+',
          },
        ),
        h(
          ListItem,
          { value: 'c' },
          {
            default: () => 'Three lines',
            overline: () => 'Overline',
            supporting: () => 'Supporting text',
            trailing: () => icon(mdiChevronRight),
          },
        ),
        h(ListItem, { value: 'd', disabled: true }, { default: () => 'Disabled' }),
      ].map((node) => (selection ? node : node));
    const gallery = await renderGallery(scheme, () => [
      [
        column([h(List, {}, () => items())]),
        column([
          h(
            List,
            // The stars show the selection, in place of a control.
            {
              variant: 'segmented',
              selection: 'single',
              control: 'none',
              modelValue: 'b',
              label: 'Pick one',
            },
            () => items('single'),
          ),
        ]),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`list-${scheme}`);
  });

  test.each(SCHEMES)(
    'dividers: inset, from the text, from the text to 24px, and full, %s',
    async (scheme) => {
      const row = (
        label: string,
        divider: ListItemProps['divider'],
        leadingIcon = mdiStarOutline,
      ) =>
        h(
          ListItem,
          { value: label, divider },
          { default: () => label, leading: () => icon(leadingIcon) },
        );
      const gallery = await renderGallery(scheme, () => [
        [
          column([
            h(List, {}, () => [
              row('inset', 'inset'),
              row('text', 'text'),
              row('text-inset', 'text-inset'),
              row('full', 'full'),
              h(ListItem, { divider: 'text' }, { default: () => 'text, no leading element' }),
              h(ListItem, null, { default: () => 'Last' }),
            ]),
          ]),
          column([
            // A selected item's round corners leave the line straight.
            h(
              List,
              { selection: 'single', control: 'none', modelValue: 'b', label: 'Pick one' },
              () => [
                h(
                  ListItem,
                  { value: 'a', divider: 'text' },
                  { default: () => 'Inbox', leading: () => icon(mdiStarOutline) },
                ),
                h(
                  ListItem,
                  { value: 'b', divider: 'text' },
                  {
                    default: () => 'Saved, selected',
                    supporting: () => 'Two lines',
                    leading: () => icon(mdiBookmarkOutline),
                  },
                ),
                h(
                  ListItem,
                  { value: 'c', divider: 'full' },
                  { default: () => 'Settings', leading: () => icon(mdiStarOutline) },
                ),
                h(ListItem, { value: 'd' }, { default: () => 'Last' }),
              ],
            ),
          ]),
        ],
      ]);
      await expect.element(gallery).toMatchScreenshot(`list-dividers-${scheme}`);
    },
  );

  test.each(SCHEMES)('an active item among links and buttons, %s', async (scheme) => {
    const people = (active: string, variant: 'standard' | 'tonal') =>
      ['Ada', 'Grace', 'Joan'].map((name) =>
        h(
          ListItem,
          { href: `#${name}`, active: name === active },
          {
            default: () => name,
            supporting: () => 'Supporting text',
            leading: ({ selected }: { selected: boolean }) =>
              icon(selected ? mdiStar : mdiStarOutline),
            trailing: () =>
              h(IconButton, { label: 'Save', variant }, () => icon(mdiBookmarkOutline)),
          },
        ),
      );
    const gallery = await renderGallery(scheme, () => [
      [
        column([h(List, {}, () => people('Grace', 'standard'))]),
        // A tonal button is in the spec's color of the item: only its icon shows.
        column([h(List, { variant: 'segmented' }, () => people('Ada', 'tonal'))]),
        column([
          h(List, { color: 'tertiary' }, () => [
            ...people('Joan', 'standard'),
            h(ListItem, { onClick: () => {}, active: true, disabled: true }, () => 'Disabled'),
          ]),
        ]),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`list-active-${scheme}`);
  });

  test('selection controls, the list’s and in slots, and secondary actions', async () => {
    const control =
      (kind: 'checkbox' | 'switch') =>
      ({ selected }: { selected: boolean }) =>
        kind === 'checkbox'
          ? h(Checkbox, { modelValue: selected })
          : h(Switch, { modelValue: selected });
    const gallery = await renderGallery('light', () => [
      [
        column([
          // The list's radio buttons
          h(
            List,
            { selection: 'single', controlPosition: 'leading', modelValue: 'small', label: 'Size' },
            () => [
              h(ListItem, { value: 'small' }, () => 'Small'),
              h(ListItem, { value: 'large' }, () => 'Large'),
            ],
          ),
          h(
            List,
            {
              selection: 'multiple',
              // The controls in the slots
              control: 'none',
              modelValue: ['cheese'],
              label: 'Toppings',
              variant: 'segmented',
            },
            () => [
              h(
                ListItem,
                { value: 'cheese' },
                { default: () => 'Cheese', leading: control('checkbox') },
              ),
              h(
                ListItem,
                { value: 'olive' },
                { default: () => 'Olive', leading: control('checkbox') },
              ),
              h(
                ListItem,
                { value: 'basil' },
                { default: () => 'Basil', trailing: control('switch') },
              ),
            ],
          ),
        ]),
        column([
          h(List, {}, () => [
            h(
              ListItem,
              { onClick: () => {} },
              {
                default: () => 'Inbox',
                supporting: () => 'Two new messages',
                trailing: () =>
                  h(IconButton, { label: 'Save', variant: 'standard' }, () =>
                    icon(mdiBookmarkOutline),
                  ),
              },
            ),
            h(
              ListItem,
              { href: '#sent' },
              { default: () => 'Sent', trailing: () => icon(mdiChevronRight) },
            ),
          ]),
        ]),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot('list-controls');
  });

  test.each(SCHEMES)(
    'swiped: the actions open at either side, and swiped on past them, %s',
    async (scheme) => {
      const actions = {
        'swipe-start': () =>
          h(IconButton, { label: 'Pin', size: 'medium', variant: 'tonal' }, () =>
            icon(mdiPinOutline),
          ),
        'swipe-end': () => [
          h(IconButton, { label: 'Flag', size: 'medium', variant: 'tonal' }, () =>
            icon(mdiFlagOutline),
          ),
          h(IconButton, { label: 'Archive', size: 'medium' }, () =>
            icon(mdiArchiveArrowDownOutline),
          ),
        ],
      };
      const item = (label: string, props: Record<string, unknown>) =>
        h(
          ListItem,
          { swipe: 'reveal-dismiss', ...props },
          {
            default: () => label,
            leading: () => icon(mdiStarOutline),
            ...actions,
          },
        );
      // Clipped at its edges, as a window's are
      const screen = (children: ReturnType<typeof h>[]) =>
        h('div', { style: { overflow: 'clip' } }, [column(children)]);
      const gallery = await renderGallery(scheme, () => [
        [
          screen([
            h(List, { variant: 'segmented' }, () => [
              item('Ends open', { revealed: 'end' }),
              item('Start open', { revealed: 'start', divider: 'text' }),
              item('On its way', {}),
              item('At rest', { onClick: () => {} }),
            ]),
          ]),
        ],
      ]);
      const items = gallery.element().querySelectorAll<HTMLElement>('.rio-list-item');
      await vi.waitFor(() =>
        expect(items[1]!.style.getPropertyValue('--rio-swipe-rest')).not.toBe(''),
      );
      // Held past its actions, 240px of the way toward the start: the outermost grows into the room
      await swipe(items[2]!, -240, { release: false });
      await expect.element(gallery).toMatchScreenshot(`list-swiped-${scheme}`);
    },
  );

  test.each(SCHEMES)(
    'reorderable: the handles, and an item picked up part way, %s',
    async (scheme) => {
      const item = (label: string) =>
        h(
          ListItem,
          { key: label, onClick: () => {} },
          {
            default: () => label,
            leading: () => icon(mdiStarOutline),
            handle: () => icon(mdiDragHorizontalVariant),
          },
        );
      const gallery = await renderGallery(scheme, () => [
        [
          column([
            h(List, { reorderable: true, variant: 'segmented' }, () =>
              ['Bakery', 'Market', 'Post office', 'Library'].map(item),
            ),
          ]),
        ],
      ]);
      const market = gallery.element().querySelectorAll<HTMLElement>('.rio-list-item')[1]!;
      const handle = market.querySelector('.rio-list-item__handle')!;
      const box = market.getBoundingClientRect();
      const press = (type: string, clientY: number) =>
        handle.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            isPrimary: true,
            pointerId: 31,
            pointerType: 'touch',
            clientX: box.right - 20,
            clientY,
          }),
        );
      // Held 70px down, past the next one's middle: that one has moved up into its place.
      press('pointerdown', box.top + box.height / 2);
      press('pointermove', box.top + box.height / 2 + 70);
      await expect.element(gallery).toMatchScreenshot(`list-reorder-${scheme}`);
    },
  );
});
