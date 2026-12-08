<script setup lang="ts">
// The dialog a date picker's dialog and a range picker's share: the `<dialog>` and its behavior,
// the full-screen bar, the header, and the buttons. Each puts its calendar and its text fields in.
// Not exported.
import { attachDatePickerDialog, type DialogDomHandle, type PickerDialogApi } from '@rio-m3e/core';
import { onBeforeUnmount, onMounted, onUpdated, useTemplateRef, watch } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import RioIcon from '../icon/Icon.vue';
import { keepPresses } from '../overlay/presses';

const { dialog } = defineProps<{
  dialog: PickerDialogApi;
  /** The title message, which names the dialog */
  title: string;
}>();
/** Whether the dialog is shown */
const open = defineModel<boolean>('open', { required: true });
/** Whether the window is compact, as `attachDatePickerDialog` reports it */
const compact = defineModel<boolean>('compact', { required: true });
const emit = defineEmits<{
  /** The closing motion ended. */
  closed: [];
}>();
defineSlots<{
  /** The calendar, in the calendar mode */
  calendar?: () => unknown;
  /** The text field or fields, in the text input mode */
  input?: () => unknown;
  'close-icon'?: () => unknown;
  'edit-icon'?: () => unknown;
  'calendar-icon'?: () => unknown;
}>();

const root = useTemplateRef<HTMLDialogElement>('root');
let handle: DialogDomHandle | undefined;
onMounted(() => {
  handle = attachDatePickerDialog(root.value!, {
    onOpenChange: (next) => (open.value = next),
    onClosed: () => emit('closed'),
    onCompactChange: (next) => (compact.value = next),
  });
  handle.sync(open.value);
});
watch(open, (next) => handle?.sync(next), { flush: 'post' });
// The calendar and the fields render in this component, through the slots.
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());
</script>

<template>
  <dialog ref="root" v-bind="dialog.parts.root()" v-on="keepPresses">
    <template v-if="dialog.showsContent()">
      <div v-if="dialog.showsBar()" v-bind="dialog.parts.bar()">
        <IconButton
          :label="dialog.closeButton().label"
          :variant="dialog.closeButton().variant"
          @click="dialog.cancel"
        >
          <slot name="close-icon"><RioIcon :alias="dialog.closeButton().icon" /></slot>
        </IconButton>
        <Button :variant="dialog.saveButton().variant" @click="dialog.confirm">{{
          dialog.saveButton().label
        }}</Button>
      </div>
      <div v-bind="dialog.parts.header()">
        <span v-bind="dialog.parts.title()">{{ title }}</span>
        <span v-bind="dialog.parts.headline()">{{ dialog.headline() }}</span>
        <IconButton
          :label="dialog.modeButton().label"
          :variant="dialog.modeButton().variant"
          @click="dialog.switchMode"
        >
          <slot v-if="dialog.showsEditIcon()" name="edit-icon"
            ><RioIcon :alias="dialog.modeButton().icon"
          /></slot>
          <slot v-else name="calendar-icon"><RioIcon :alias="dialog.modeButton().icon" /></slot>
        </IconButton>
      </div>
      <div v-bind="dialog.parts.divider()" />
      <div v-if="dialog.calendarMode()" v-bind="dialog.parts.calendar()">
        <slot name="calendar" />
      </div>
      <div v-if="dialog.inputMode()" v-bind="dialog.parts.input()"><slot name="input" /></div>
      <div v-bind="dialog.parts.actions()">
        <Button
          v-if="dialog.showsClear()"
          :variant="dialog.clearButton().variant"
          @click="dialog.clear"
        >
          {{ dialog.clearButton().label }}
        </Button>
        <Button :variant="dialog.cancelButton().variant" @click="dialog.cancel">{{
          dialog.cancelButton().label
        }}</Button>
        <Button :variant="dialog.confirmButton().variant" @click="dialog.confirm">{{
          dialog.confirmButton().label
        }}</Button>
      </div>
    </template>
  </dialog>
</template>
