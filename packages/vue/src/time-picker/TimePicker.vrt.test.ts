import { mdiClockOutline, mdiGestureSwipeVertical, mdiKeyboardOutline } from '@mdi/js';
import { describe, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { defineComponent, h, reactive } from 'vue';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import TimeInput from './TimeInput.vue';
import TimePickerDialog from './TimePickerDialog.vue';
import TimeScroll from './TimeScroll.vue';

/** Waits out the motion. */
const settled = () => vi.waitFor(() => expect(document.getAnimations()).toHaveLength(0));

const icons = {
  'keyboard-icon': () => icon(mdiKeyboardOutline),
  'clock-icon': () => icon(mdiClockOutline),
  'swipe-icon': () => icon(mdiGestureSwipeVertical),
};

/** Opens the dialog in place, and returns it. */
const openDialog = async (scheme: (typeof SCHEMES)[number], props: Record<string, unknown>) => {
  const state = reactive({ open: false });
  const Dialog = defineComponent(
    () => () =>
      h(
        TimePickerDialog,
        {
          locale: 'en-US',
          modelValue: '07:30',
          ...props,
          open: state.open,
          'onUpdate:open': (next: boolean) => (state.open = next),
        },
        icons,
      ),
  );
  await renderGallery(scheme, () => [[h(Dialog)]]);
  state.open = true;
  const dialog = () => document.querySelector<HTMLDialogElement>('dialog')!;
  await vi.waitFor(() => expect(dialog().open).toBe(true));
  (document.activeElement as HTMLElement | null)?.blur();
  await settled();
  return dialog();
};

describe('RioTimeInput', () => {
  test.each(SCHEMES)('12 and 24 hours, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [
        h(TimeInput, { locale: 'en-US', modelValue: '19:05' }),
        h(TimeInput, { locale: 'de-DE', modelValue: '19:05' }),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`input-${scheme}`);
  });

  test.each(SCHEMES)('an hour that isn’t one, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [h(TimeInput, { locale: 'en-US', modelValue: '19:05' })],
    ]);
    const hour = gallery.element().querySelector<HTMLInputElement>('[data-field="hour"]')!;
    await userEvent.fill(hour, '99');
    hour.blur();
    await expect.element(hour).toHaveAttribute('aria-invalid', 'true');
    await settled();
    await expect.element(gallery).toMatchScreenshot(`input-error-${scheme}`);
  });
});

describe('RioTimeScroll', () => {
  test.each(SCHEMES)('12 and 24 hours, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [
        h(TimeScroll, { locale: 'en-US', modelValue: '07:00' }, icons),
        h(TimeScroll, { locale: 'de-DE', modelValue: '19:05' }, icons),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`scroll-${scheme}`);
  });

  test('switched to the text input by Enter on the hours', async () => {
    const gallery = await renderGallery('light', () => [
      [h(TimeScroll, { locale: 'en-US', modelValue: '07:00' }, icons)],
    ]);
    await keyboardFocus(gallery.element().querySelector<HTMLElement>('[data-field="hour"]')!);
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(document.activeElement?.matches('input')).toBe(true));
    await settled();
    await expect.element(gallery).toMatchScreenshot('scroll-input');
  });
});

describe('in a disabled fieldset', () => {
  test.each(SCHEMES)('the text input, in error too, and the scroll fields, %s', async (scheme) => {
    const state = reactive({ disabled: false });
    // One child that renders again on its own, so the fieldset is disabled with the error shown
    const Inputs = defineComponent(
      () => () =>
        h(
          'fieldset',
          {
            disabled: state.disabled,
            style: { display: 'flex', gap: '24px', margin: '0', border: '0', padding: '0' },
          },
          [
            h(TimeInput, { locale: 'en-US', modelValue: '19:05' }),
            h(TimeInput, { locale: 'en-US', modelValue: '07:05' }),
            h(TimeScroll, { locale: 'en-US', modelValue: '07:00' }, icons),
          ],
        ),
    );
    const gallery = await renderGallery(scheme, () => [[h(Inputs)]]);
    const hour = gallery.element().querySelectorAll<HTMLInputElement>('[data-field="hour"]')[1]!;
    await userEvent.fill(hour, '99');
    hour.blur();
    await expect.element(hour).toHaveAttribute('aria-invalid', 'true');
    state.disabled = true;
    await vi.waitFor(() => expect(hour.matches(':disabled')).toBe(true));
    await settled();
    await expect.element(gallery).toMatchScreenshot(`disabled-${scheme}`);
  });
});

describe('RioTimePickerDialog', () => {
  test.each(SCHEMES)('dial, vertical, %s', async (scheme) => {
    const dialog = await openDialog(scheme, { layout: 'vertical' });
    await expect.element(dialog).toMatchScreenshot(`dial-vertical-${scheme}`);
  });

  test('dial, horizontal, 24 hours', async () => {
    const dialog = await openDialog('light', { layout: 'horizontal', hourCycle: 24 });
    await expect.element(dialog).toMatchScreenshot('dial-horizontal');
  });

  test('text input', async () => {
    const dialog = await openDialog('light', { initialMode: 'input' });
    await expect.element(dialog).toMatchScreenshot('input-mode');
  });

  test.each(SCHEMES)('scroll fields, %s', async (scheme) => {
    const dialog = await openDialog(scheme, { picker: 'scroll' });
    await expect.element(dialog).toMatchScreenshot(`scroll-dialog-${scheme}`);
  });
});
