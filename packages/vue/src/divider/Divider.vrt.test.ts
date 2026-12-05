import { describe, expect, test } from 'vitest';
import { h } from 'vue';
import { renderGallery, SCHEMES } from '../test/vrt';
import Divider from './Divider.vue';

const line = (text: string) => h('div', { style: { padding: '8px 16px' } }, text);

describe('RioDivider', () => {
  test.each(SCHEMES)('full width, inset, middle inset, and vertical, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [
        h('div', { style: { inlineSize: '240px' } }, [
          line('Full width'),
          h(Divider),
          line('Inset'),
          h(Divider, { inset: 'start' }),
          line('Middle inset'),
          h(Divider, { inset: 'middle' }),
          line('End'),
        ]),
        h('div', { style: { display: 'flex', blockSize: '120px' } }, [
          line('Text'),
          h(Divider, { orientation: 'vertical' }),
          line('Media'),
          h(Divider, { orientation: 'vertical', inset: 'middle' }),
          line('More'),
        ]),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`dividers-${scheme}`);
  });
});
