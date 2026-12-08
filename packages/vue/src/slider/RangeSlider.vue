<script setup lang="ts">
import {
  attachSlider,
  createRangeSlider,
  type RangeSliderProps,
  type SliderDomHandle,
  type SliderMessages,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/slider.css';
import { nextTick, onBeforeUnmount, onMounted, onUpdated, useTemplateRef } from 'vue';
import { useLocale, useMessages } from '../locale/locale';
import { type ModelModifiers, useValueModel } from '../model/model';

// The app's attributes, such as `aria-label` or `aria-labelledby`, which name the group, go to the
// root, as Vue passes them on.
const {
  modelValue,
  locale,
  messages,
  min,
  max,
  step,
  stops,
  size,
  vertical,
  valueIndicator,
  format,
  disabled,
  softDisabled,
  color,
  name,
} = defineProps<
  Omit<RangeSliderProps, 'value'> & {
    /** The start and the end of the range, with `v-model`. */
    modelValue?: [number, number];
    /** Replaces the inputs' names for assistive technology. */
    messages?: Partial<SliderMessages>;
    /** The modifiers given to `v-model` */
    modelModifiers?: ModelModifiers;
  }
>();
defineEmits<{ 'update:modelValue': [value: [number, number]] }>();
const model = useValueModel(() => modelValue);

const resolvedLocale = useLocale(() => locale);
const text = useMessages('slider', resolvedLocale, () => messages);
const slider = createRangeSlider({
  // `satisfies` fails the build if a prop added to RangeSliderProps is missing here.
  props: () =>
    ({
      value: model.value,
      min,
      max,
      step,
      stops,
      size,
      vertical,
      valueIndicator,
      format,
      locale: resolvedLocale.value,
      disabled,
      softDisabled,
      color,
      name,
    }) satisfies Record<keyof RangeSliderProps, unknown>,
  messages: () => text.value,
  onChange(next) {
    model.value = next;
    // The inputs show the app's values again, whether or not it followed.
    void nextTick(() => handle?.sync());
  },
});

const root = useTemplateRef<HTMLSpanElement>('root');
const start = useTemplateRef<HTMLInputElement>('start');
const end = useTemplateRef<HTMLInputElement>('end');
let handle: SliderDomHandle | undefined;

onMounted(() => {
  handle = attachSlider(root.value!, {
    inputs: [start.value!, end.value!],
    values: slider.value,
    range: slider.range,
    vertical: slider.vertical,
    blocked: slider.blocked,
    onMove: slider.moveHandle,
  });
});
onUpdated(() => handle?.sync());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <span ref="root" v-bind="slider.parts.root()">
    <span v-bind="slider.parts.trackLower()" />
    <span v-bind="slider.parts.trackActive()" />
    <span v-bind="slider.parts.trackUpper()" />
    <input ref="start" v-bind="slider.parts.startInput()" />
    <input ref="end" v-bind="slider.parts.endInput()" />
    <span v-bind="slider.parts.startHandle()">
      <span v-if="slider.showsValueIndicator()" v-bind="slider.parts.startValueIndicator()">{{
        slider.valueText(0)
      }}</span>
    </span>
    <span v-bind="slider.parts.endHandle()">
      <span v-if="slider.showsValueIndicator()" v-bind="slider.parts.endValueIndicator()">{{
        slider.valueText(1)
      }}</span>
    </span>
  </span>
</template>
