import { mdiDeleteOutline, mdiDotsVertical, mdiHeartOutline } from '@mdi/js';
import { CARD_VARIANTS } from '@rio-m3e/core';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { swipe } from '../test/swipe';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import Card from './Card.vue';
import CardActions from './CardActions.vue';
import CardContent from './CardContent.vue';
import CardHeader from './CardHeader.vue';
import CardMedia from './CardMedia.vue';

const WIDTH = { inlineSize: '200px' };

/** A card of the common blocks: media, a header, supporting text, and an action */
const full = (variant: (typeof CARD_VARIANTS)[number]) =>
  h(Card, { variant, style: WIDTH }, () => [
    h(CardMedia, null, () =>
      h('div', { style: { blockSize: '72px', background: 'var(--rio-color-tertiary-container)' } }),
    ),
    h(
      CardHeader,
      { headline: 'Glacier hike', subhead: 'Iceland' },
      {
        trailing: () =>
          h(IconButton, { label: 'More', variant: 'standard' }, () => icon(mdiDotsVertical)),
      },
    ),
    h(CardContent, null, () => 'A day on the ice.'),
    h(CardActions, null, () => h(Button, { variant: 'text' }, () => 'Book')),
  ]);

/** An actionable card of a header alone */
const actionable = (variant: (typeof CARD_VARIANTS)[number], label: string, props = {}) =>
  h(Card, { variant, onClick: () => {}, style: WIDTH, ...props }, () =>
    h(CardHeader, { headline: label, subhead: variant }),
  );

describe('RioCard', () => {
  test.each(SCHEMES)('the variants, with the common blocks, and disabled, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      CARD_VARIANTS.map(full),
      CARD_VARIANTS.map((variant) => actionable(variant, 'Disabled', { disabled: true })),
    ]);
    await expect.element(gallery).toMatchScreenshot(`variants-${scheme}`);
  });

  test('actionable: hovered, a level up, and focused from the keyboard', async () => {
    const gallery = await renderGallery('light', () => [
      CARD_VARIANTS.map((variant) => actionable(variant, 'Hovered')),
      CARD_VARIANTS.map((variant) => actionable(variant, 'Focused')),
    ]);
    const cards = gallery.element().querySelectorAll<HTMLElement>('.rio-card');
    // One hovered card at a time shows; the last stays.
    await userEvent.hover(cards[1]!);
    await keyboardFocus(cards[5]!);
    expect(cards[5]!.matches(':focus-visible')).toBe(true);
    await expect.element(gallery).toMatchScreenshot('interaction');
  });

  test.each(SCHEMES)(
    'swiped: its action revealed at either side, and on its way away, %s',
    async (scheme) => {
      // Each card in room to move: 64px on either side, or 160px before one swiped away
      const cell = (card: ReturnType<typeof h>, room = '0 64px') =>
        h('div', { style: { padding: room } }, card);
      const heart = () =>
        h(IconButton, { label: 'Favorite', variant: 'standard' }, () => icon(mdiHeartOutline));
      // An icon of 24px, as `RioIcon` draws one
      const trash = () =>
        h('svg', { viewBox: '0 0 24 24', style: { inlineSize: '24px', blockSize: '24px' } }, [
          h('path', { d: mdiDeleteOutline, fill: 'currentColor' }),
        ]);
      const swiped = (variant: (typeof CARD_VARIANTS)[number], props: Record<string, unknown>) =>
        h(
          Card,
          { variant, style: WIDTH, ...props },
          {
            default: () => h(CardHeader, { headline: 'Glacier hike', subhead: variant }),
            'swipe-start': heart,
            'swipe-end': trash,
          },
        );
      const gallery = await renderGallery(scheme, () => [
        [
          cell(swiped('outlined', { revealed: 'start' })),
          cell(swiped('filled', { revealed: 'end' })),
        ],
        [
          cell(swiped('elevated', { revealed: 'start' })),
          cell(swiped('filled', { swipe: 'dismiss' }), '0 0 0 160px'),
        ],
      ]);
      const roots = gallery.element().querySelectorAll<HTMLElement>('.rio-card-swipe');
      await vi.waitFor(() =>
        expect(roots[2]!.style.getPropertyValue('--rio-swipe-rest')).not.toBe(''),
      );
      // Held 150px of the way toward the start: fading over the second half of it
      await swipe(roots[3]!.querySelector('.rio-card')!, -150, { release: false });
      await expect.element(gallery).toMatchScreenshot(`swiped-${scheme}`);
    },
  );
});
