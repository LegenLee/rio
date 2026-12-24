import { mdiCheck, mdiMenuDown, mdiRuler } from '@mdi/js';
import { describe, expect, test, vi } from 'vitest';
import { defineComponent, h, reactive } from 'vue';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import Select from './Select.vue';
import SelectOption from './SelectOption.vue';

/** Waits out the labels' motion. */
const settled = () => vi.waitFor(() => expect(document.getAnimations()).toHaveLength(0));

const SIZES = ['Small', 'Medium', 'Large', 'Extra large'];
const options = () =>
  SIZES.map((size) =>
    h(
      SelectOption,
      { value: size, disabled: size === 'Large' },
      {
        default: () => size,
        icon: ({ selected }: { selected: boolean }) => (selected ? icon(mdiCheck) : null),
      },
    ),
  );

const slots = { default: options, 'dropdown-icon': () => icon(mdiMenuDown) };

const row = (baselineField: boolean, variant: 'filled' | 'outlined') => [
  h(Select, { baselineField, variant, label: 'Empty' }, slots),
  h(Select, { baselineField, variant, label: 'Size', modelValue: 'Medium' }, slots),
  h(
    Select,
    {
      baselineField,
      variant,
      label: 'Sizes',
      multiple: true,
      modelValue: ['Small', 'Medium', 'Extra large'],
    },
    { ...slots, 'leading-icon': () => icon(mdiRuler) },
  ),
  h(
    Select,
    {
      baselineField,
      variant,
      label: 'Size',
      required: true,
      error: true,
      errorText: 'Choose a size',
    },
    slots,
  ),
  h(
    Select,
    {
      baselineField,
      variant,
      label: 'Disabled',
      modelValue: 'Small',
      supportingText: 'Fixed',
      disabled: true,
    },
    slots,
  ),
];

describe('RioSelect', () => {
  test.each(
    SCHEMES.flatMap((scheme) => [
      [scheme, false, `states-${scheme}`] as const,
      [scheme, true, `baseline-states-${scheme}`] as const,
    ]),
  )('variants and states, %s, baselineField %s', async (scheme, baselineField, name) => {
    const gallery = await renderGallery(scheme, () =>
      (['filled', 'outlined'] as const).flatMap((variant) => {
        const selects = row(baselineField, variant);
        return [selects.slice(0, 3), selects.slice(3)];
      }),
    );
    await settled();
    await expect.element(gallery).toMatchScreenshot(name);
  });

  // Keyboard focus: the disabled look stays, an empty field's label rests, and the ring shows. The
  // filled one is focused while empty, the outlined one with its label at the top.
  test.each(
    (['filled', 'outlined'] as const).flatMap((variant) =>
      SCHEMES.map((scheme) => [variant, scheme] as const),
    ),
  )('soft-disabled, %s, focused from the keyboard, %s', async (variant, scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [
        h(Select, { variant, label: 'Empty', softDisabled: true }, slots),
        h(Select, { variant, label: 'Size', modelValue: 'Medium', softDisabled: true }, slots),
      ],
    ]);
    const field =
      document.querySelectorAll<HTMLElement>('[role="combobox"]')[variant === 'filled' ? 0 : 1]!;
    await keyboardFocus(field);
    expect(field.matches(':focus-visible')).toBe(true);
    await settled();
    await expect.element(gallery).toMatchScreenshot(`soft-disabled-${variant}-${scheme}`);
  });

  test.each(SCHEMES)('open, %s', async (scheme) => {
    const open = reactive({ value: false });
    const Open = defineComponent(
      () => () =>
        h('div', { style: { blockSize: '320px' } }, [
          h(
            Select,
            {
              label: 'Size',
              modelValue: 'Medium',
              instant: true,
              open: open.value,
              'onUpdate:open': (next: boolean) => (open.value = next),
            },
            slots,
          ),
        ]),
    );
    const gallery = await renderGallery(scheme, () => [[h(Open)]]);
    open.value = true;
    const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]')!;
    await vi.waitFor(() =>
      expect(listbox().matches(':popover-open') && listbox().dataset.side).toBeTruthy(),
    );
    (document.activeElement as HTMLElement | null)?.blur();
    await settled();
    await expect.element(gallery).toMatchScreenshot(`open-${scheme}`);
  });
});
