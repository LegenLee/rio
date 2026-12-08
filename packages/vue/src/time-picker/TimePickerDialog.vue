<script setup lang="ts">
import {
  type AccentColor,
  attachDialog,
  attachTimePicker,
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
import { onBeforeUnmount, onMounted, reactive, ref, useId, useTemplateRef, watch } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import TimePickerBody from './TimePickerBody.vue';
import RioIcon from '../icon/Icon.vue';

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
const rendered = ref(open.value);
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
      rendered: rendered.value,
      color,
    }) satisfies Record<keyof TimePickerProps, unknown>,
  messages: () => text.value,
  state: () => state,
  ids: { error: `${id}-error` },
  onChange: (next) => (model.value = next),
  onOpenChange: (next) => (open.value = next),
  onStateChange: (next) => Object.assign(state, next),
});
if (open.value) picker.opened();
watch(open, (next) => {
  if (!next) return;
  picker.opened();
  rendered.value = true;
});

const root = useTemplateRef<HTMLDialogElement>('root');
let dialogHandle: DialogDomHandle | undefined;
let handle: TimePickerDomHandle | undefined;
onMounted(() => {
  dialogHandle = attachDialog(root.value!, {
    onOpenChange: (next) => (open.value = next),
    onClosed: () => {
      if (!open.value) rendered.value = false;
    },
    // The hour field: its toggle, its scroll field, or its text input
    initialFocus: () => root.value?.querySelector<HTMLElement>('[data-field="hour"]'),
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

// Enter in the text input confirms, as OK does.
const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Enter' || state.mode !== 'input') return;
  if (!(event.target as Element).matches('input')) return;
  event.preventDefault();
  picker.confirm();
};
</script>

<template>
  <dialog ref="root" v-bind="picker.parts.root()" @keydown="onKeydown" v-on="keepPresses">
    <template v-if="rendered">
      <TimePickerBody :picker />
      <div v-if="picker.showsError()" v-bind="picker.parts.error()">{{ picker.error() }}</div>
      <div v-bind="picker.parts.actions()">
        <IconButton
          variant="standard"
          :label="picker.modeButtonLabel()"
          @click="picker.switchMode()"
        >
          <slot v-if="picker.modeButtonIcon() === 'keyboard'" name="keyboard-icon"
            ><RioIcon alias="keyboard"
          /></slot>
          <slot v-else-if="picker.modeButtonIcon() === 'clock'" name="clock-icon"
            ><RioIcon alias="clock"
          /></slot>
          <slot v-else name="swipe-icon"><RioIcon alias="swipe" /></slot>
        </IconButton>
        <Button variant="text" @click="picker.cancel">{{ text.cancel }}</Button>
        <Button variant="text" @click="picker.confirm">{{ text.ok }}</Button>
      </div>
    </template>
  </dialog>
</template>
