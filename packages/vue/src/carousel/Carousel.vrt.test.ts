import { CAROUSEL_LAYOUTS } from '@rio-m3e/core';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import { keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import Carousel from './Carousel.vue';
import CarouselItem from './CarouselItem.vue';

/** A block of a theme color with a label, as an image and its caption */
const COLORS = ['primary', 'secondary', 'tertiary', 'primary-container', 'tertiary-container'];
const items = () =>
  COLORS.map((color, i) =>
    h(CarouselItem, { key: color, onClick: () => {} }, () => [
      h('div', { style: { flex: '1', background: `var(--rio-color-${color})` } }),
      h(
        'span',
        {
          style: {
            position: 'absolute',
            insetBlockEnd: '12px',
            insetInline: '0',
            textAlign: 'center',
            color: 'var(--rio-color-on-surface)',
            font: 'var(--rio-typescale-label-large)',
            opacity: 'calc((var(--rio-carousel-open, 1) - 0.85) * 6.67)',
          },
        },
        `Item ${i + 1}`,
      ),
    ]),
  );
const carousel = (layout: (typeof CAROUSEL_LAYOUTS)[number]) =>
  h(
    'div',
    { style: { inlineSize: '412px', outline: '1px dashed var(--rio-color-outline-variant)' } },
    [h(Carousel, { layout, label: layout, style: { blockSize: '160px' } }, items)],
  );

describe('RioCarousel', () => {
  test.each(SCHEMES)('the four layouts at rest, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () =>
      CAROUSEL_LAYOUTS.map((layout) => [carousel(layout)]),
    );
    const roots = gallery.element().querySelectorAll<HTMLElement>('.rio-carousel');
    await vi.waitFor(() => {
      for (const root of roots)
        expect(root.style.getPropertyValue('--rio-carousel-item-size')).not.toBe('');
    });
    await expect.element(gallery).toMatchScreenshot(`layouts-${scheme}`);
  });

  test('hovered, and focused from the keyboard', async () => {
    const gallery = await renderGallery('light', () => [
      [carousel('multi-browse')],
      [carousel('multi-browse')],
    ]);
    const actions = gallery.element().querySelectorAll<HTMLElement>('.rio-carousel-item');
    await vi.waitFor(() => expect(actions[0]!.getBoundingClientRect().width).toBeGreaterThan(100));
    await userEvent.hover(actions[0]!);
    await keyboardFocus(actions[5]!);
    expect(actions[5]!.matches(':focus-visible')).toBe(true);
    await expect.element(gallery).toMatchScreenshot('interaction');
  });
});
