import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { defineComponent, h, reactive } from 'vue';
import { renderGallery, SCHEMES } from '../test/vrt';
import BottomSheet from './BottomSheet.vue';

/** A bottom sheet of `lines` rows of 48px */
const SHEETS: [string, number][] = [
  // As high as its rows, expanded
  ['expanded', 3],
  // Taller than half the window, partly expanded
  ['partial', 16],
];

/**
 * A page the size of the window, under the sheet and its scrim. The sheet opens after the render:
 * the test renderer moves what it renders into place, which would close it.
 */
const showcase = (lines: number, open: { value: boolean }) =>
  defineComponent(
    () => () =>
      h('div', { style: { width: '380px', height: '608px' } }, [
        h('p', { style: { margin: 0 } }, 'The page behind the sheet'),
        h(BottomSheet, { label: 'Share', open: open.value }, () =>
          Array.from({ length: lines }, (_, index) =>
            h(
              'p',
              { style: { margin: 0, paddingInline: '16px', lineHeight: '48px' } },
              `Row ${index + 1}`,
            ),
          ),
        ),
      ]),
  );

describe('RioBottomSheet', () => {
  describe.each(SCHEMES)('%s', (scheme) => {
    test.each(SHEETS)('%s', async (name, lines) => {
      await page.viewport(412, 640);
      const open = reactive({ value: false });
      const gallery = await renderGallery(scheme, () => [[h(showcase(lines, open))]]);
      open.value = true;
      await vi.waitFor(() => expect(document.querySelector('dialog:modal')).not.toBeNull());
      await vi.waitFor(() => expect(document.getAnimations()).toHaveLength(0), { timeout: 3000 });
      (document.activeElement as HTMLElement | null)?.blur();
      await expect.element(gallery).toMatchScreenshot(`${name}-${scheme}`);
    });
  });
});
