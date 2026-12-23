import { mdiArrowLeft, mdiClose } from '@mdi/js';
import type { SideSheetSide } from '@rio-m3e/core';
import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { defineComponent, h, reactive } from 'vue';
import Button from '../button/Button.vue';
import { icon, renderGallery, SCHEMES } from '../test/vrt';
import SideSheet from './SideSheet.vue';

/** A sheet with a back button, a headline, three rows, and two buttons */
const sheet = (props: Record<string, unknown>) =>
  h(
    SideSheet,
    { headline: 'Filters', backButton: true, ...props },
    {
      'back-icon': () => icon(mdiArrowLeft),
      'close-icon': () => icon(mdiClose),
      default: () =>
        ['Price', 'Rating', 'Distance'].map((label) =>
          h('p', { style: { margin: 0, lineHeight: '48px' } }, label),
        ),
      actions: () => [
        h(Button, null, () => 'Save'),
        h(Button, { variant: 'outlined' }, () => 'Cancel'),
      ],
    },
  );

/**
 * The page's content and a sheet beside it, or over it. A modal sheet opens after the render: the
 * test renderer moves what it renders into place, which would close it.
 */
const showcase = (modal: boolean, side: SideSheetSide, open: { value: boolean }) =>
  defineComponent(() => () => {
    const parts = [
      h('p', { style: { flex: 1, margin: 0 } }, 'The page’s content'),
      sheet({ modal, side, open: open.value }),
    ];
    return h(
      'div',
      { style: { display: 'flex', width: '568px', height: '448px' } },
      side === 'start' ? parts.reverse() : parts,
    );
  });

describe('RioSideSheet', () => {
  describe.each(SCHEMES)('%s', (scheme) => {
    test.each([
      ['standard', false, 'end'],
      ['modal', true, 'end'],
      ['standard-start', false, 'start'],
      ['modal-start', true, 'start'],
    ] as const)('%s', async (name, modal, side) => {
      await page.viewport(600, 480);
      const open = reactive({ value: !modal });
      const gallery = await renderGallery(scheme, () => [[h(showcase(modal, side, open))]]);
      open.value = true;
      if (modal) {
        await vi.waitFor(() => expect(document.querySelector('dialog:modal')).not.toBeNull());
      }
      await vi.waitFor(() => expect(document.getAnimations()).toHaveLength(0), { timeout: 3000 });
      (document.activeElement as HTMLElement | null)?.blur();
      await expect.element(gallery).toMatchScreenshot(`${name}-${scheme}`);
    });
  });
});
