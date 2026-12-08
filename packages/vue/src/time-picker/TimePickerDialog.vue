<script setup lang="ts">
import {
  type AccentColor,
  attachTimePicker,
  attachTimePickerDialog,
  createTimePicker,
  initialTimePickerState,
  timePickerDefaults,
  type DialogDomHandle,
  type HourCycle,
  type TimePickerDomHandle,
  type TimePickerKind,
  type TimePickerLayout,
  type TimePickerMessages,
  type TimePickerMode,
  type TimePickerProps,
  type TimePickerState,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/direction.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/dialog.css';
import '@rio-m3e/styles/time-picker.css';
import { onBeforeUnmount, onMounted, reactive, useId, useTemplateRef, watch } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import TimePickerBody from './TimePickerBody.vue';
import RioIcon from '../icon/Icon.vue';
import { useShownWhileOpen } from '../overlay/shown';

const {
  locale,
  messages,
  hourCycle,
  layout,
  picker: pickerKind,
  initialMode,
  color,
} = defineProps<{
  /** A language tag. Without it, the one provided, or the document's, or the browser's. */
  locale?: string;
  /** Overrides the language's clock: 12 hours with AM and PM, or 24. */
  hourCycle?: HourCycle;
  /** The dial beside the fields, or below them. Defaults to `'auto'`, from the window's height. */
  layout?: TimePickerLayout;
  /** The picker, which switches to the text input: the dial, or scroll fields. Defaults to `'dial'`. */
  picker?: TimePickerKind;
  /** What each opening starts in: the picker, or the text input. Defaults to `'picker'`. */
  initialMode?: TimePickerMode;
  /** Replaces any of the text the dialog shows. */
  messages?: Partial<TimePickerMessages>;
  /**
   * The theme color it takes in place of the spec's accents: `'secondary'`, `'tertiary'`,
   * `'error'`, or a static color of the theme. Its buttons take it too.
   */
  color?: AccentColor;
}>();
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

const resolvedLocale = useLocale(() => locale);
const text = useMessages('timePicker', resolvedLocale, () => messages);
const state = reactive<TimePickerState>(initialTimePickerState(model.value));
// The content renders from opening until the closing motion ends.
const content = useShownWhileOpen(() => open.value);
const id = useId();
const picker = createTimePicker({
  variant: 'dialog',
  // `satisfies` fails the build if a prop added to TimePickerProps is missing here.
  props: () =>
    ({
      value: model.value,
      open: open.value,
      locale: resolvedLocale.value,
      hourCycle,
      layout,
      picker: pickerKind,
      initialMode,
      color,
    }) satisfies Record<keyof TimePickerProps, unknown>,
  messages: () => text.value,
  state: () => state,
  id,
  onChange: (next) => (model.value = next),
  onOpenChange: (next) => (open.value = next),
  onStateChange: (next) => Object.assign(state, next),
  shown: content.shown,
});
if (open.value) picker.opened();
watch(open, (next) => {
  if (!next) return;
  picker.opened();
});

const root = useTemplateRef<HTMLDialogElement>('root');
let dialogHandle: DialogDomHandle | undefined;
let handle: TimePickerDomHandle | undefined;
onMounted(() => {
  dialogHandle = attachTimePickerDialog(root.value!, {
    onOpenChange: (next) => (open.value = next),
    onClosed: content.closed,
  });
  dialogHandle.sync(open.value);
  handle = attachTimePicker(root.value!, {
    selection: () => state.selection,
    hourCycle: picker.hourCycle,
    onPick: picker.dialPick,
    onPeriod: picker.selectPeriod,
    onHoveredChange: picker.hover,
  });
});
watch(open, (next) => dialogHandle?.sync(next), { flush: 'post' });
// The dial renders in TimePickerBody, so this follows the state, not this component's updates.
watch(state, () => handle?.sync(), { flush: 'post' });
onBeforeUnmount(() => {
  dialogHandle?.detach();
  handle?.detach();
});
</script>

<template>
  <dialog ref="root" v-bind="picker.parts.root()" v-on="keepPresses">
    <template v-if="picker.showsContent()">
      <TimePickerBody :picker />
      <div v-if="picker.showsError()" v-bind="picker.parts.error()">{{ picker.error() }}</div>
      <div v-bind="picker.parts.actions()">
        <IconButton
          :label="picker.modeButton().label"
          :variant="picker.modeButton().variant"
          @click="picker.switchMode()"
        >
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
