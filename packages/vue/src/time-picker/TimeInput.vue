<script setup lang="ts">
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/target-size.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/time-picker.css';
import { useTemplateRef } from 'vue';
import TimePickerBody from './TimePickerBody.vue';
import { useTimePicker, type TimePickerVueProps } from './time-picker';

const props =
  defineProps<
    Pick<TimePickerVueProps, 'locale' | 'hourCycle' | 'messages' | 'color' | 'disabled'>
  >();
/** The time, `HH:MM` on a 24-hour clock, with `v-model`. */
const model = defineModel<string | undefined>();

const { picker } = useTimePicker('inline', {
  props: () => props,
  model,
  root: useTemplateRef<HTMLElement>('root'),
});
</script>

<template>
  <div ref="root" v-bind="picker.parts.root()">
    <TimePickerBody :picker />
    <div v-if="picker.showsError()" v-bind="picker.parts.error()">{{ picker.error() }}</div>
  </div>
</template>
