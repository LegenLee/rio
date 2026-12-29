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
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import RioIcon from '../icon/Icon.vue';
import TimePickerBody from './TimePickerBody.vue';
import { useTimePicker, type TimePickerVueProps } from './time-picker';

const props =
  defineProps<
    Pick<TimePickerVueProps, 'locale' | 'hourCycle' | 'messages' | 'color' | 'disabled'>
  >();
/** The time, `HH:MM` on a 24-hour clock, with `v-model`. */
const model = defineModel<string | undefined>();
defineSlots<{
  /**
   * The mode button's icon on the scroll fields, which switches to the text input. Without one, the
   * `keyboard` icon registered with `createRio`.
   */
  'keyboard-icon'?: () => unknown;
  /**
   * The mode button's icon in the text input, which switches back to the scroll fields. Without
   * one, the `swipe` icon registered with `createRio`.
   */
  'swipe-icon'?: () => unknown;
}>();

const { picker } = useTimePicker('scroll', {
  props: () => props,
  model,
  root: useTemplateRef<HTMLElement>('root'),
});
</script>

<template>
  <div ref="root" v-bind="picker.parts.root()">
    <TimePickerBody :picker>
      <template #toggle>
        <IconButton v-bind="innerButtonProps(picker.modeButton())" @click="picker.switchMode()">
          <slot v-if="picker.modeButtonIcon() === 'keyboard'" name="keyboard-icon"
            ><RioIcon :alias="picker.modeButton().icon"
          /></slot>
          <slot v-else name="swipe-icon"><RioIcon :alias="picker.modeButton().icon" /></slot>
        </IconButton>
      </template>
    </TimePickerBody>
    <div v-if="picker.showsError()" v-bind="picker.parts.error()">{{ picker.error() }}</div>
  </div>
</template>
