/// <reference types="@vitest/browser-playwright" />
import { mdiChevronDown, mdiPlus } from '@mdi/js';
import { BUTTON_SIZES, BUTTON_VARIANTS, ICON_BUTTON_VARIANTS } from '@rio-m3e/core';
import { describe, expect, onTestFinished, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import IconButton from '../icon-button/IconButton.vue';
import SplitButton from '../split-button/SplitButton.vue';
import Button from './Button.vue';

// Text buttons can't toggle.
const TOGGLE_VARIANTS = BUTTON_VARIANTS.filter((variant) => variant !== 'text');

describe('RioButton', () => {
  // A row per size keeps the gallery inside the 720px-high test frame; anything past it is cut off.
  test.each(SCHEMES)('variants and sizes, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () =>
      BUTTON_SIZES.map((size) =>
        BUTTON_VARIANTS.map((variant) => h(Button, { variant, size }, () => 'Label')),
      ),
    );
    await expect.element(gallery).toMatchScreenshot(`variants-${scheme}`);
  });

  test.each(SCHEMES)('icons, shapes, toggles, and disabled, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      BUTTON_VARIANTS.map((variant) =>
        h(Button, { variant }, { default: () => 'Add', icon: () => icon(mdiPlus) }),
      ),
      BUTTON_VARIANTS.map((variant) => h(Button, { variant, shape: 'square' }, () => 'Square')),
      TOGGLE_VARIANTS.map((variant) => h(Button, { variant, toggle: true }, () => 'Off')),
      TOGGLE_VARIANTS.map((variant) =>
        h(Button, { variant, toggle: true, modelValue: true }, () => 'On'),
      ),
      BUTTON_VARIANTS.map((variant) => h(Button, { variant, disabled: true }, () => 'Disabled')),
    ]);
    await expect.element(gallery).toMatchScreenshot(`states-${scheme}`);
  });

  // Error and tertiary in place of the spec's colors; the disabled row looks as it does without.
  test.each(SCHEMES)('colors, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      ...(['error', 'tertiary'] as const).map((color) =>
        BUTTON_VARIANTS.map((variant) => h(Button, { variant, color }, () => 'Label')),
      ),
      TOGGLE_VARIANTS.map((variant) =>
        h(Button, { variant, color: 'error', toggle: true }, () => 'Off'),
      ),
      TOGGLE_VARIANTS.map((variant) =>
        h(Button, { variant, color: 'error', toggle: true, modelValue: true }, () => 'On'),
      ),
      BUTTON_VARIANTS.map((variant) =>
        h(Button, { variant, color: 'error', disabled: true }, () => 'Disabled'),
      ),
    ]);
    await expect.element(gallery).toMatchScreenshot(`colors-${scheme}`);
  });

  // The indicators over the icon and the label, in the icon's place, in every size, and in the
  // disabled colors; an icon button's and a split button's too. They are held 600ms into their turn.
  test.each(SCHEMES)('loading, %s', async (scheme) => {
    const style = document.head.appendChild(document.createElement('style'));
    onTestFinished(() => style.remove());
    style.textContent = `.rio-button__loading * {
      animation-play-state: paused !important;
      animation-delay: -600ms !important;
    }`;
    const add = { default: () => 'Add', icon: () => icon(mdiPlus) };
    const gallery = await renderGallery(scheme, () => [
      BUTTON_VARIANTS.map((variant) => h(Button, { variant, loading: true }, add)),
      BUTTON_VARIANTS.map((variant) => h(Button, { variant, loading: 'leading' }, add)),
      BUTTON_VARIANTS.map((variant) =>
        h(Button, { variant, loading: 'leading', disabled: true }, add),
      ),
      (['xsmall', 'medium', 'large'] as const).flatMap((size) => [
        h(Button, { size, loading: true }, add),
        h(Button, { size, loading: 'leading' }, add),
      ]),
      [
        ...ICON_BUTTON_VARIANTS.map((variant) =>
          h(IconButton, { label: 'Add', variant, loading: true }, () => icon(mdiPlus)),
        ),
        ...([true, 'leading'] as const).map((loading) =>
          h(
            SplitButton,
            { menuLabel: 'More', loading },
            { ...add, 'menu-icon': () => icon(mdiChevronDown) },
          ),
        ),
      ],
    ]);
    // The screenshot would otherwise reset the indicators' endless animations.
    await expect
      .element(gallery)
      .toMatchScreenshot(`loading-${scheme}`, { screenshotOptions: { animations: 'allow' } });
  });

  // A link looks like the button it stands in for: no underline, no link color.
  test('links', async () => {
    const gallery = await renderGallery('light', () => [
      BUTTON_VARIANTS.map((variant) => h(Button, { variant, href: '#link' }, () => 'Link')),
      BUTTON_VARIANTS.map((variant) =>
        h(Button, { variant, href: '#link', disabled: true }, () => 'Disabled'),
      ),
    ]);
    await expect.element(gallery).toMatchScreenshot('links');
  });

  test('keyboard focus and hover', async () => {
    const gallery = await renderGallery('light', () => [
      [h(Button, { variant: 'outlined' }, () => 'Focused'), h(Button, () => 'Hovered')],
    ]);
    const [focused, hovered] = gallery.getByRole('button').elements() as HTMLElement[];
    await keyboardFocus(focused!);
    expect(focused!.matches(':focus-visible')).toBe(true);
    await userEvent.hover(hovered!);
    await expect.element(gallery).toMatchScreenshot('interaction');
  });
});
