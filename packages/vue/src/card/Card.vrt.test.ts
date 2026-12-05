import { mdiDotsVertical } from '@mdi/js';
import { CARD_VARIANTS } from '@rio-m3e/core';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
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
});
