// The density scale, 0 to -3, one row a step: the components that take it, each with the state or
// the label that shows what shrinks.
import { mdiClose, mdiDrag, mdiHeart, mdiMenuDown, mdiShareVariant } from '@mdi/js';
import type { Density } from '@rio-m3e/core';
import { describe, expect, test } from 'vitest';
import { h, type VNode } from 'vue';
import Button from './button/Button.vue';
import ButtonGroup from './button-group/ButtonGroup.vue';
import Checkbox from './checkbox/Checkbox.vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import BaselineInputChip from './chip/BaselineInputChip.vue';
import IconButton from './icon-button/IconButton.vue';
import List from './list/List.vue';
import ListItem from './list/ListItem.vue';
import Radio from './radio/Radio.vue';
import RadioGroup from './radio/RadioGroup.vue';
import SplitButton from './split-button/SplitButton.vue';
import Switch from './switch/Switch.vue';
import Tab from './tabs/Tab.vue';
import Tabs from './tabs/Tabs.vue';
import BaselineTextField from './text-field/BaselineTextField.vue';
import TextField from './text-field/TextField.vue';
import { icon, renderGallery } from './test/vrt';

/** The buttons at one step of the scale: the small sizes, whose corners give way, and a medium one */
const buttons = (density: Density): VNode[] => [
  h('span', { style: { inlineSize: '20px', font: 'var(--rio-typescale-label-large)' } }, density),
  h(Button, { density, size: 'xsmall' }, () => 'Send'),
  h(Button, { density, size: 'xsmall', shape: 'square', variant: 'tonal' }, () => 'Send'),
  h(Button, { density }, { default: () => 'Like', icon: () => icon(mdiHeart) }),
  h(Button, { density, shape: 'square', variant: 'outlined' }, () => 'Send'),
  h(Button, { density, size: 'medium', variant: 'tonal' }, () => 'Send'),
  h(
    SplitButton,
    { density, menuLabel: 'More' },
    { default: () => 'Save', 'menu-icon': () => icon(mdiMenuDown) },
  ),
  h(ButtonGroup, { density, variant: 'connected', selection: 'single', modelValue: 'a' }, () => [
    h(Button, { value: 'a', variant: 'tonal' }, () => 'Day'),
    h(Button, { value: 'b', variant: 'tonal' }, () => 'Week'),
    h(IconButton, { value: 'c', variant: 'tonal', label: 'Like' }, () => icon(mdiHeart)),
  ]),
];

/** Lists at one step of the scale: one, two, and three lines, a button and a handle, and options */
const lists = (density: Density): VNode =>
  h('div', { style: { display: 'grid', gap: '12px', inlineSize: '220px', alignSelf: 'start' } }, [
    h(List, { density, variant: 'segmented', reorderable: true }, () => [
      h(
        ListItem,
        {},
        {
          default: () => `Density ${density}`,
          trailing: () =>
            h(IconButton, { label: 'Like', variant: 'standard' }, () => icon(mdiHeart)),
          handle: () => icon(mdiDrag),
        },
      ),
      h(
        ListItem,
        {},
        {
          default: () => 'Two lines',
          supporting: () => 'Supporting text',
          leading: () =>
            h('span', {
              style: {
                inlineSize: '40px',
                blockSize: '40px',
                borderRadius: '50%',
                background: 'var(--rio-color-primary-container)',
              },
            }),
        },
      ),
      h(
        ListItem,
        {},
        {
          default: () => 'Three lines',
          overline: () => 'Overline',
          supporting: () => 'Supporting text',
        },
      ),
    ]),
    h(List, { density, selection: 'multiple', modelValue: ['a'], label: 'Tags' }, () => [
      h(ListItem, { value: 'a' }, () => 'Work'),
      h(ListItem, { value: 'b' }, () => 'Home'),
    ]),
  ]);

/** The components at one step of the scale, after the step's number */
const row = (density: Density): VNode[] => [
  h('span', { style: { inlineSize: '20px', font: 'var(--rio-typescale-label-large)' } }, density),
  h(Checkbox, { density, modelValue: true, 'aria-label': 'Done' }),
  h(RadioGroup, { label: 'Size', density, modelValue: 's' }, () =>
    h(Radio, { value: 's', 'aria-label': 'S' }),
  ),
  h(Switch, { density, modelValue: true, 'aria-label': 'Wi-Fi' }),
  h(BaselineAssistChip, { density }, { default: () => 'Share', icon: () => icon(mdiShareVariant) }),
  h(BaselineInputChip, { density }, { default: () => 'Ada', 'remove-icon': () => icon(mdiClose) }),
  h(IconButton, { density, variant: 'filled', label: 'Like' }, () => icon(mdiHeart)),
  h(BaselineTextField, {
    density,
    variant: 'outlined',
    label: 'Name',
    modelValue: 'Ada',
    style: { inlineSize: '140px' },
  }),
  h(TextField, {
    density,
    variant: 'filled',
    label: 'City',
    modelValue: 'Seoul',
    style: { inlineSize: '140px' },
  }),
  h(Tabs, { density, label: 'Travel', modelValue: 'a', style: { inlineSize: '180px' } }, () => [
    h(Tab, { value: 'a', label: 'Flights' }),
    h(Tab, { value: 'b', label: 'Trips' }),
  ]),
];

describe('density', () => {
  test('0, -1, -2, and -3', async () => {
    const gallery = await renderGallery('light', () => [row(0), row(-1), row(-2), row(-3)]);
    await expect.element(gallery).toMatchScreenshot('density');
  });

  test('buttons, 0, -1, -2, and -3', async () => {
    const gallery = await renderGallery('light', () => [
      buttons(0),
      buttons(-1),
      buttons(-2),
      buttons(-3),
    ]);
    await expect.element(gallery).toMatchScreenshot('density-buttons');
  });

  test('lists, 0, -1, -2, and -3', async () => {
    const gallery = await renderGallery('light', () => [
      [lists(0), lists(-1), lists(-2), lists(-3)],
    ]);
    await expect.element(gallery).toMatchScreenshot('density-lists');
  });
});
