<script setup lang="ts">
import { attachTimePickerDialog, timePickerDefaults } from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/target-size.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/dialog.css';
import '@rio-m3e/styles/time-picker.css';
import { useTemplateRef, watch } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import { keepPresses } from '../overlay/presses';
import TimePickerBody from './TimePickerBody.vue';
import RioIcon from '../icon/Icon.vue';
import { useShownWhileOpen } from '../overlay/shown';
import { useTimePicker, type TimePickerVueProps } from './time-picker';
import { useAttached } from '../attach/attach';

const props = defineProps<Omit<TimePickerVueProps, 'disabled'>>();
/** The time, `HH:MM` on a 24-hour clock, with `v-model`. It changes on OK. */
const model = defineModel<string | undefined>();
/** Whether the dialog is shown, with `v-model:open`. */
const open = defineModel<boolean>('open', { default: timePickerDefaults.open });
defineSlots<{
  /**
   * The mode button's icon on the dial or the scroll fields, which switches to the text input.
   * Without one, the `keyboard` icon registered with `createRio`.
   */
  'keyboard-icon'?: () => unknown;
  /**
   * The mode button's icon in the text input, which switches back to the dial. Without one, the
   * `clock` icon registered with `createRio`.
   */
  'clock-icon'?: () => unknown;
  /**
   * The mode button's icon in the text input, which switches back to the scroll fields. Without
   * one, the `swipe` icon registered with `createRio`.
   */
  'swipe-icon'?: () => unknown;
}>();

/** The content renders from opening until the closing motion ends. */
const content = useShownWhileOpen(() => open.value);
const root = useTemplateRef<HTMLDialogElement>('root');
// The dialog first, so it is shown before the picker's behavior attaches.
const dialog = useAttached(
  root,
  (element) => {
    const dom = attachTimePickerDialog(element, {
      onOpenChange: (next) => (open.value = next),
      onClosed: content.closed,
    });
    dom.sync(open.value);
    return dom;
  },
  // The content may have changed, and with it whether it scrolls.
  { afterRender: (dom) => dom.update() },
);
// After the render, so the content is there when the dialog opens.
watch(open, (next) => dialog()?.sync(next), { flush: 'post' });

const { picker } = useTimePicker('dialog', {
  props: () => props,
  model,
  open,
  shown: content.shown,
  root,
});
</script>

<template>
  <dialog ref="root" v-bind="picker.parts.root()" v-on="keepPresses">
    <template v-if="picker.showsContent()">
      <TimePickerBody :picker />
      <div v-if="picker.showsError()" v-bind="picker.parts.error()">{{ picker.error() }}</div>
      <div v-bind="picker.parts.actions()">
        <IconButton v-bind="innerButtonProps(picker.modeButton())" @click="picker.switchMode()">
          <slot v-if="picker.modeButtonIcon() === 'keyboard'" name="keyboard-icon"
            ><RioIcon :alias="picker.modeButton().icon"
          /></slot>
          <slot v-else-if="picker.modeButtonIcon() === 'clock'" name="clock-icon"
            ><RioIcon :alias="picker.modeButton().icon"
          /></slot>
          <slot v-else name="swipe-icon"><RioIcon :alias="picker.modeButton().icon" /></slot>
        </IconButton>
        <Button :variant="picker.cancelButton().variant" @click="picker.cancel">{{
          picker.cancelButton().label
        }}</Button>
        <Button :variant="picker.confirmButton().variant" @click="picker.confirm">{{
          picker.confirmButton().label
        }}</Button>
      </div>
    </template>
  </dialog>
</template>
