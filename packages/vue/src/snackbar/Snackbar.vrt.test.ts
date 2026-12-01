import { mdiClose } from '@mdi/js';
import { describe, expect, test } from 'vitest';
import { h } from 'vue';
import { icon, renderGallery, SCHEMES } from '../test/vrt';
import Snackbar from './Snackbar.vue';

/** The spec's configurations, then the close button, beside an action and under a long one */
const SNACKBARS: [message: string, props: Record<string, unknown>][] = [
  ['Single-line snackbar', {}],
  ['Single-line snackbar with action', { action: 'Action' }],
  ['Two-line snackbar without action, its text running on', {}],
  ['Two-line snackbar with action, its text running on', { action: 'Action' }],
  ['Two-line snackbar with longer action', { action: 'Longer action', actionOnNewLine: true }],
  ['Single-line snackbar with icon', { action: 'Action', dismissible: true }],
  [
    'Two-line snackbar with longer action and icon',
    { action: 'Longer action', actionOnNewLine: true, dismissible: true },
  ],
];

describe('RioSnackbar', () => {
  test.each(SCHEMES)('%s', async (scheme) => {
    const gallery = await renderGallery(scheme, () =>
      SNACKBARS.map(([message, props]) => [
        h('div', { style: { width: '344px' } }, [
          h(Snackbar, { message, ...props }, { 'close-icon': () => icon(mdiClose) }),
        ]),
      ]),
    );
    await expect.element(gallery).toMatchScreenshot(`snackbars-${scheme}`);
  });
});
