import { mdiEmailOutline } from '@mdi/js';
import { describe, expect, test } from 'vitest';
import { h, type VNode } from 'vue';
import { renderGallery, SCHEMES } from '../test/vrt';
import Badge from './Badge.vue';

/** A 24px icon, as the badge marks */
const mail = () =>
  h('svg', { viewBox: '0 0 24 24', width: 24, height: 24 }, [
    h('path', { d: mdiEmailOutline, fill: 'currentColor' }),
  ]);

/** Room around a badge, which reaches past what it marks */
const cell = (content: VNode) =>
  h('span', { style: { display: 'inline-block', padding: '4px 28px 0 28px' } }, [content]);
const values = [undefined, 3, 42, 1200] as const;

describe('RioBadge', () => {
  test.each(SCHEMES)(
    'small and large, right to left, in colors, tonal, and on its own, %s',
    async (scheme) => {
      const gallery = await renderGallery(scheme, () => [
        values.map((value) => cell(h(Badge, { value }, mail))),
        values.map((value) => cell(h('span', { dir: 'rtl' }, [h(Badge, { value }, mail)]))),
        (['primary', 'tertiary'] as const).flatMap((color) => [
          cell(h(Badge, { color }, mail)),
          cell(h(Badge, { value: 3, color }, mail)),
        ]),
        [undefined, 'primary'].flatMap((color) => [
          cell(h(Badge, { variant: 'tonal', color }, mail)),
          cell(h(Badge, { value: 'New', variant: 'tonal', color }, mail)),
        ]),
        [cell(h(Badge)), cell(h(Badge, { value: 'New' }))],
      ]);
      await expect.element(gallery).toMatchScreenshot(`badges-${scheme}`);
    },
  );
});
