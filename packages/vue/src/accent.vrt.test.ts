// A component's `color`, in tertiary and error, beside the spec's: the components that take it
// besides the buttons, which have their own (`button/Button.vrt.test.ts`).
import { mdiShareVariant } from '@mdi/js';
import { describe, expect, test, vi } from 'vitest';
import { h, type VNode } from 'vue';
import Checkbox from './checkbox/Checkbox.vue';
import BaselineAssistChip from './chip/BaselineAssistChip.vue';
import BaselineFilterChip from './chip/BaselineFilterChip.vue';
import List from './list/List.vue';
import ListItem from './list/ListItem.vue';
import LoadingIndicator from './loading-indicator/LoadingIndicator.vue';
import CircularProgress from './progress/CircularProgress.vue';
import LinearProgress from './progress/LinearProgress.vue';
import Radio from './radio/Radio.vue';
import Slider from './slider/Slider.vue';
import Switch from './switch/Switch.vue';
import { icon, renderGallery, SCHEMES } from './test/vrt';

/** One row of components, in `color`, or the spec's without one */
const row = (color?: string): VNode[] => [
  h(Checkbox, { modelValue: true, color, 'aria-label': 'Checked' }),
  h(Radio, { selected: true, color, 'aria-label': 'Selected' }),
  h(Switch, { modelValue: true, color, 'aria-label': 'On' }),
  h(Slider, { modelValue: 60, color, 'aria-label': 'Volume', style: { inlineSize: '120px' } }),
  h(LinearProgress, { value: 0.6, color, 'aria-label': 'Upload', style: { inlineSize: '80px' } }),
  h(CircularProgress, { value: 0.6, color, 'aria-label': 'Upload' }),
  h(LoadingIndicator, { value: 0.6, contained: true, color, 'aria-label': 'Loading' }),
  h(BaselineFilterChip, { modelValue: true, color }, () => 'Shoes'),
  h(BaselineAssistChip, { color }, { default: () => 'Share', icon: () => icon(mdiShareVariant) }),
  h(
    List,
    { selection: 'single', modelValue: 'a', label: 'Size', style: { inlineSize: '136px' } },
    () => [h(ListItem, { value: 'a', color }, () => 'Small')],
  ),
];

describe('a color of the theme', () => {
  test.each(SCHEMES)('the spec, tertiary, and error, %s', async (scheme) => {
    const gallery = await renderGallery(scheme, () => [row(), row('tertiary'), row('error')]);
    // The determinate loading indicator and the springs settle.
    await vi.waitFor(() => expect(document.getAnimations()).toHaveLength(0));
    await expect.element(gallery).toMatchScreenshot(`colors-${scheme}`);
  });
});
