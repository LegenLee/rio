// The density scale, 0 to -3, one row a step: the components that take it, each with the state or
// the label that shows what shrinks.
import { mdiClose, mdiHeart, mdiShareVariant } from '@mdi/js';
import type { Density } from '@rio-m3e/core';
import { describe, expect, test } from 'vitest';
import { h, type VNode } from 'vue';
import Checkbox from './checkbox/Checkbox.vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import BaselineInputChip from './chip/BaselineInputChip.vue';
import IconButton from './icon-button/IconButton.vue';
import Radio from './radio/Radio.vue';
import RadioGroup from './radio/RadioGroup.vue';
import Switch from './switch/Switch.vue';
import Tab from './tabs/Tab.vue';
import Tabs from './tabs/Tabs.vue';
import TextField from './text-field/TextField.vue';
import { icon, renderGallery } from './test/vrt';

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
  h(TextField, {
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
});
