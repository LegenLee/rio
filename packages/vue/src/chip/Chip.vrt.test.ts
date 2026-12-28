import { mdiAccount, mdiCalendar, mdiCheck, mdiClose, mdiMenuDown } from '@mdi/js';
import { describe, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { h } from 'vue';
import { icon, keyboardFocus, renderGallery, SCHEMES } from '../test/vrt';
import BaselineAssistChip from './BaselineAssistChip.vue';
import BaselineFilterChip from './BaselineFilterChip.vue';
import BaselineInputChip from './BaselineInputChip.vue';
import BaselineSuggestionChip from './BaselineSuggestionChip.vue';
import ChipSet from './ChipSet.vue';
import FilterChip from './FilterChip.vue';
import InputChip from './InputChip.vue';

const calendar = { icon: () => icon(mdiCalendar) };
const check = { 'selected-icon': () => icon(mdiCheck) };
const close = { 'remove-icon': () => icon(mdiClose) };
const dropdown = { 'dropdown-icon': () => icon(mdiMenuDown) };
const avatar = {
  avatar: () =>
    h('svg', { viewBox: '0 0 24 24' }, [h('rect', { width: 24, height: 24, fill: '#b0437a' })]),
};
const label = (text: string) => ({ default: () => text });

describe('chips', () => {
  test.each(SCHEMES)('every type and state, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [
        h(BaselineAssistChip, null, label('Assist')),
        h(BaselineAssistChip, null, { ...calendar, ...label('Add to calendar') }),
        h(BaselineAssistChip, { elevated: true }, { ...calendar, ...label('Elevated') }),
        h(BaselineAssistChip, { disabled: true }, { ...calendar, ...label('Disabled') }),
        h(BaselineAssistChip, { elevated: true, disabled: true }, label('Elevated, disabled')),
      ],
      [
        h(BaselineFilterChip, null, { ...check, ...label('Filter') }),
        h(BaselineFilterChip, { modelValue: true }, { ...check, ...label('Selected') }),
        h(BaselineFilterChip, { elevated: true }, { ...check, ...label('Elevated') }),
        h(
          BaselineFilterChip,
          { elevated: true, modelValue: true },
          { ...check, ...label('Elevated, on') },
        ),
        h(BaselineFilterChip, { menu: true }, { ...dropdown, ...label('Menu') }),
        h(
          BaselineFilterChip,
          { menu: true, open: true, modelValue: true },
          { ...dropdown, ...label('Open') },
        ),
        h(
          BaselineFilterChip,
          { disabled: true, modelValue: true },
          { ...check, ...label('Disabled') },
        ),
      ],
      [
        h(BaselineInputChip, null, { ...close, ...label('Input') }),
        h(BaselineInputChip, null, { ...close, ...avatar, ...label('Avatar') }),
        h(BaselineInputChip, null, { ...close, icon: () => icon(mdiAccount), ...label('Icon') }),
        h(BaselineInputChip, { removeOnly: true }, { ...close, ...label('Remove only') }),
        h(BaselineInputChip, { disabled: true }, { ...close, ...avatar, ...label('Disabled') }),
      ],
      [
        h(BaselineSuggestionChip, null, label('Suggestion')),
        h(BaselineSuggestionChip, null, { ...calendar, ...label('With an icon') }),
        h(BaselineSuggestionChip, { elevated: true }, label('Elevated')),
        h(BaselineSuggestionChip, { softDisabled: true }, label('Soft-disabled')),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`chips-${scheme}`);
  });

  test.each(SCHEMES)('removable filter chips, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [
        h(BaselineFilterChip, { removable: true }, { ...check, ...close, ...label('Vegan') }),
        h(
          BaselineFilterChip,
          { removable: true, modelValue: true },
          { ...check, ...close, ...label('Selected') },
        ),
        h(
          BaselineFilterChip,
          { removable: true, elevated: true, modelValue: true },
          { ...check, ...close, ...label('Elevated') },
        ),
        h(
          BaselineFilterChip,
          { removable: true, disabled: true },
          { ...check, ...close, ...label('Off') },
        ),
      ],
      [
        h(
          BaselineFilterChip,
          { removable: true, modelValue: true, color: 'tertiary' },
          { ...check, ...close, ...label('Tertiary') },
        ),
        h(
          BaselineFilterChip,
          { removable: true, modelValue: true, softDisabled: true },
          { ...check, ...close, ...label('Soft') },
        ),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`chips-removable-${scheme}`);
  });

  test.each(SCHEMES)('expressive filter and input chips, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [
      [
        h(FilterChip, null, label('Filter')),
        h(FilterChip, null, { ...calendar, ...check, ...label('Icon') }),
        h(FilterChip, { modelValue: true }, { ...check, ...label('Selected') }),
        h(FilterChip, { elevated: true }, { ...check, ...label('Elevated') }),
        h(FilterChip, { elevated: true, modelValue: true }, { ...check, ...label('Elevated, on') }),
      ],
      [
        h(FilterChip, { menu: true }, { ...calendar, ...dropdown, ...label('Menu') }),
        h(
          FilterChip,
          { menu: true, open: true, modelValue: true },
          { ...dropdown, ...label('Open') },
        ),
        h(FilterChip, { disabled: true }, { ...calendar, ...label('Disabled') }),
        h(FilterChip, { disabled: true, modelValue: true }, { ...check, ...label('Disabled, on') }),
      ],
      [
        h(FilterChip, { removable: true }, { ...check, ...close, ...label('Vegan') }),
        h(
          FilterChip,
          { removable: true, modelValue: true },
          { ...check, ...close, ...label('Selected') },
        ),
        h(
          FilterChip,
          { removable: true, modelValue: true, color: 'tertiary' },
          { ...check, ...close, ...label('Tertiary') },
        ),
        h(FilterChip, { color: 'tertiary' }, { ...calendar, ...label('Tertiary, off') }),
      ],
      [
        h(InputChip, null, { ...close, ...label('Input') }),
        h(InputChip, null, { ...close, ...avatar, ...label('Avatar') }),
        h(InputChip, null, { ...close, icon: () => icon(mdiAccount), ...label('Icon') }),
        h(InputChip, { removeOnly: true }, { ...close, ...label('Remove only') }),
        h(InputChip, { disabled: true }, { ...close, ...avatar, ...label('Disabled') }),
      ],
    ]);
    await expect.element(gallery).toMatchScreenshot(`chips-expressive-${scheme}`);
  });

  test.each(SCHEMES)('selected input chips, %s', async (scheme) => {
    const person = { ...close, ...check, ...avatar };
    const place = { ...close, ...check, icon: () => icon(mdiAccount) };
    const gallery = await renderGallery(scheme, () =>
      [InputChip, BaselineInputChip].flatMap((Chip) => [
        [
          h(Chip, { toggle: true }, { ...person, ...label('Off') }),
          h(Chip, { toggle: true, modelValue: true }, { ...close, ...label('Selected') }),
          h(Chip, { toggle: true, modelValue: true }, { ...person, ...label('Avatar') }),
          h(Chip, { toggle: true, modelValue: true }, { ...place, ...label('Icon') }),
          h(
            Chip,
            { toggle: true, modelValue: true },
            { ...close, icon: () => icon(mdiAccount), ...label('No check') },
          ),
        ],
        [
          h(
            Chip,
            { toggle: true, modelValue: true, color: 'tertiary' },
            { ...person, ...label('Tertiary') },
          ),
          h(
            Chip,
            { toggle: true, modelValue: true, color: 'tertiary' },
            { ...place, ...label('Tertiary') },
          ),
          h(Chip, { toggle: true, modelValue: true, density: -2 }, { ...place, ...label('Dense') }),
          h(
            Chip,
            { toggle: true, modelValue: true, disabled: true },
            { ...person, ...label('Disabled') },
          ),
          h(
            Chip,
            { toggle: true, modelValue: true, softDisabled: true },
            { ...place, ...label('Soft') },
          ),
        ],
      ]),
    );
    await expect.element(gallery).toMatchScreenshot(`chips-input-selected-${scheme}`);
  });

  test('keyboard focus on a chip and on a remove button, and hover', async () => {
    const gallery = await renderGallery('light', () => [
      [
        h(ChipSet, { 'aria-label': 'Filters' }, () => [
          h(BaselineFilterChip, { modelValue: true }, { ...check, ...label('Focused') }),
          h(BaselineFilterChip, null, { ...check, ...label('Hovered') }),
        ]),
        h(BaselineInputChip, null, { ...close, ...label('Remove focused') }),
      ],
    ]);
    const [focused, hovered] = gallery.getByRole('button').elements() as HTMLElement[];
    await keyboardFocus(focused!);
    expect(focused!.matches(':focus-visible')).toBe(true);
    await userEvent.hover(hovered!);
    await expect.element(gallery).toMatchScreenshot('interaction-chip');
    const remove = gallery.getByRole('button', { name: 'Remove Remove focused' });
    await keyboardFocus(remove.element() as HTMLElement);
    await expect.element(gallery).toMatchScreenshot('interaction-remove');
  });
});
