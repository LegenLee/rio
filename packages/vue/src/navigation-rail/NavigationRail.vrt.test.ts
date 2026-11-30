import {
  mdiEmail,
  mdiEmailOutline,
  mdiFileDocument,
  mdiFileDocumentOutline,
  mdiLabelOutline,
  mdiMenu,
  mdiMenuOpen,
  mdiPencil,
  mdiSend,
  mdiSendOutline,
  mdiStar,
  mdiStarOutline,
} from '@mdi/js';
import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-vue';
import { defineComponent, h, type VNode } from 'vue';
import Fab from '../fab/Fab.vue';
import { icon, keyboardFocus, renderGallery, SCHEMES, type Scheme } from '../test/vrt';
import NavigationRail from './NavigationRail.vue';
import NavigationRailItem from './NavigationRailItem.vue';
import NavigationRailSection from './NavigationRailSection.vue';

const destination = (
  value: string,
  label: string,
  [outlined, filled]: [string, string],
  props: Record<string, unknown> = {},
) =>
  h(
    NavigationRailItem,
    { value, label, ...props },
    { default: () => icon(outlined), 'active-icon': () => icon(filled) },
  );

const destinations = () => [
  destination('inbox', 'Inbox', [mdiEmailOutline, mdiEmail]),
  destination('sent', 'Sent', [mdiSendOutline, mdiSend], { badge: true }),
  destination('drafts', 'Drafts', [mdiFileDocumentOutline, mdiFileDocument], { badge: 3 }),
  destination('starred', 'Starred', [mdiStarOutline, mdiStar], { badge: 1200 }),
];

const labels = () =>
  h(NavigationRailSection, { label: 'Labels' }, () => [
    destination('work', 'Work', [mdiLabelOutline, mdiLabelOutline]),
    destination('travel', 'Travel', [mdiLabelOutline, mdiLabelOutline]),
  ]);

/** A rail with a menu button and a FAB */
const rail = (props: Record<string, unknown>, content: () => VNode[] = destinations) =>
  h(
    NavigationRail,
    { modelValue: 'inbox', menu: true, ...props },
    {
      default: content,
      fab: ({ expanded }: { expanded: boolean }) =>
        h(Fab, { label: 'Compose', extended: expanded }, () => icon(mdiPencil)),
      'expand-icon': () => icon(mdiMenu),
      'collapse-icon': () => icon(mdiMenuOpen),
    },
  );

/** Its place in the layout, outlined, as the rail's container is the surface too */
const cell = (content: VNode, dir = 'ltr') =>
  h(
    'div',
    {
      dir,
      style: {
        display: 'flex',
        blockSize: '600px',
        outline: '1px solid var(--rio-color-outline-variant)',
      },
    },
    [content],
  );

describe('RioNavigationRail', () => {
  test.each(SCHEMES)(
    'collapsed, expanded with a section, right to left, and centered in a color, %s',
    async (scheme) => {
      const gallery = await renderGallery(scheme, () => [
        [
          cell(rail({})),
          cell(rail({ expanded: true }, () => [...destinations(), labels()])),
          cell(rail({}), 'rtl'),
          cell(
            h(NavigationRail, { modelValue: 'sent', align: 'center', color: 'tertiary' }, () =>
              destinations(),
            ),
          ),
        ],
      ]);
      const rails = gallery.element().querySelectorAll<HTMLElement>('.rio-navigation-rail');
      await vi.waitFor(() =>
        expect([...rails].flatMap((each) => each.getAnimations())).toHaveLength(0),
      );
      // The focus ring and the state layer, in the indicator's place
      const focused = rails[3]!.querySelector<HTMLElement>('.rio-navigation-rail__action')!;
      await keyboardFocus(focused);
      expect(focused.matches(':focus-visible')).toBe(true);
      await expect.element(gallery).toMatchScreenshot(`navigation-rails-${scheme}`);
    },
  );

  const modal = async (scheme: Scheme, props: Record<string, unknown>) => {
    document.documentElement.style.colorScheme = scheme;
    await render(
      defineComponent(
        () => () =>
          h(
            'div',
            {
              'data-testid': 'page',
              style: {
                display: 'flex',
                inlineSize: '640px',
                blockSize: '480px',
                background: 'var(--rio-color-surface)',
                color: 'var(--rio-color-on-surface)',
              },
            },
            [
              rail({ modal: true, expanded: true, ...props }),
              h(
                'p',
                { style: { margin: '44px 24px', font: 'var(--rio-typescale-body-large)' } },
                'Content',
              ),
            ],
          ),
      ),
    );
    const dialog = document.querySelector<HTMLDialogElement>('.rio-navigation-rail__modal')!;
    await vi.waitFor(() => expect(dialog.matches(':modal')).toBe(true));
    await vi.waitFor(() => expect(dialog.getAnimations()).toHaveLength(0));
    return page.getByTestId('page');
  };

  test.each(SCHEMES)('modal, over the collapsed rail, %s', async (scheme) => {
    await page.viewport(640, 480);
    const area = await modal(scheme, {});
    await expect.element(area).toMatchScreenshot(`navigation-rail-modal-${scheme}`);
    await page.viewport(1280, 720);
  });
});
