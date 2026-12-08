<script setup lang="ts">
import {
  createDatePickerDialog,
  datePickerDialogDefaults,
  initialDatePickerState,
  type DatePickerDialogProps,
  type DatePickerState,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/date-picker.css';
import '@rio-m3e/styles/dialog.css';
import { reactive, ref, useId, watch } from 'vue';
import { useLocale, useMessages } from '../locale/locale';
import TextField from '../text-field/TextField.vue';
import DatePickerCalendar from './DatePickerCalendar.vue';
import DateRangeCalendar from './DateRangeCalendar.vue';
import PickerDialog from './PickerDialog.vue';
import type { DatePickerAppProps } from './props';
import type { ElementAttrs } from '../attrs/attrs';
import { useShownWhileOpen } from '../overlay/shown';

const { locale, messages, min, max, clearable, color, initialMode, variant, isDateDisabled } =
  defineProps<
    Omit<DatePickerDialogProps, 'value' | 'open' | 'locale'> &
      DatePickerAppProps &
      /* @vue-ignore */ ElementAttrs
  >();
/** The chosen date, `YYYY-MM-DD`, with `v-model`. It changes on OK. */
const model = defineModel<string | undefined>();
/** Whether the dialog is shown, with `v-model:open`. */
const open = defineModel<boolean>('open', { default: datePickerDialogDefaults.open });
defineSlots<{
  /** Without one, the `previous` icon registered with `createRio`. */
  'previous-icon'?: () => unknown;
  /** Without one, the `next` icon registered with `createRio`. */
  'next-icon'?: () => unknown;
  /** Without one, the `dropdown` icon registered with `createRio`. */
  'dropdown-icon'?: () => unknown;
  /**
   * The mode button's icon in the calendar, which switches to the text input. Without one, the
   * `edit` icon registered with `createRio`.
   */
  'edit-icon'?: () => unknown;
  /**
   * The mode button's icon in the text input, which switches to the calendar. Without one, the
   * `calendar` icon registered with `createRio`.
   */
  'calendar-icon'?: () => unknown;
  /** The full-screen picker's close icon, in place of the one the app registered (`close`) */
  'close-icon'?: () => unknown;
}>();

const resolvedLocale = useLocale(() => locale);
const text = useMessages('datePicker', resolvedLocale, () => messages);
const state = reactive<DatePickerState>(
  initialDatePickerState(model.value, resolvedLocale.value, { min, max }),
);
/** The content renders from opening until the closing motion ends. */
const content = useShownWhileOpen(() => open.value);
/** Whether the window is compact, as `attachDatePickerDialog` reports it */
const compact = ref(false);

const dialog = createDatePickerDialog({
  // `satisfies` fails the build if a prop added to DatePickerDialogProps is missing here.
  props: () =>
    ({
      value: model.value,
      open: open.value,
      min,
      max,
      locale: resolvedLocale.value,
      clearable,
      color,
      initialMode,
      variant,
    }) satisfies Record<keyof DatePickerDialogProps, unknown>,
  isDateDisabled: (date) => !!isDateDisabled?.(date),
  messages: () => text.value,
  state: () => state,
  compact: () => compact.value,
  id: useId(),
  onChange: (next) => (model.value = next),
  onOpenChange: (next) => (open.value = next),
  onStateChange: (next) => Object.assign(state, next),
  shown: content.shown,
});
if (open.value) dialog.opened();
watch(open, (next) => {
  if (!next) return;
  dialog.opened();
});
// While the dialog renders, the calendar shown in the other's place opens on the date that had the
// focus. Opening starts afresh anyway.
watch(
  () => dialog.fullScreen(),
  () => {
    if (dialog.showsContent()) dialog.fullScreenChanged();
  },
);

/**
 * What the field's input takes besides the text field's props: no autofill, and the dialog's keys
 */
const fieldInput = { autocomplete: 'off', onKeydown: dialog.handleFieldKeydown };
</script>

<template>
  <PickerDialog
    v-model:open="open"
    v-model:compact="compact"
    :dialog
    :title="text.title"
    @closed="content.closed"
  >
    <template #calendar>
      <DateRangeCalendar
        v-if="dialog.fullScreen()"
        v-model:focused="state.focused"
        v-model:first-month="state.firstMonth"
        v-model:last-month="state.lastMonth"
        selection="single"
        :start="state.draft"
        :min
        :max
        :locale="resolvedLocale"
        :first-day-of-week="firstDayOfWeek"
        :is-date-disabled="isDateDisabled"
        @select="dialog.select"
      />
      <DatePickerCalendar
        v-else
        v-model:month="state.month"
        v-model:focused="state.focused"
        v-model:view="state.view"
        variant="modal"
        :selected="state.draft"
        :min
        :max
        :locale="resolvedLocale"
        :first-day-of-week="firstDayOfWeek"
        :is-date-disabled="isDateDisabled"
        :messages="text"
        @select="dialog.select"
      >
        <template #previous-icon><slot name="previous-icon" /></template>
        <template #next-icon><slot name="next-icon" /></template>
        <template #dropdown-icon><slot name="dropdown-icon" /></template>
      </DatePickerCalendar>
    </template>
    <template #input>
      <TextField
        v-bind="{ ...dialog.field(), ...fieldInput }"
        :model-value="state.text"
        variant="outlined"
        :label="text.fieldLabel"
        @update:model-value="(text: string | number) => dialog.textInput(String(text))"
      />
    </template>
    <template #close-icon><slot name="close-icon" /></template>
    <template #edit-icon><slot name="edit-icon" /></template>
    <template #calendar-icon><slot name="calendar-icon" /></template>
  </PickerDialog>
</template>
