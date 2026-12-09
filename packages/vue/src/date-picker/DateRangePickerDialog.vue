<script setup lang="ts">
import {
  createDateRangePickerDialog,
  dateRangePickerDialogDefaults,
  initialDateRangePickerState,
  type DateRangePickerDialogProps,
  type DateRangePickerState,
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
import DateRangeCalendar from './DateRangeCalendar.vue';
import PickerDialog from './PickerDialog.vue';
import type { DatePickerAppProps } from './props';
import type { ElementAttrs } from '../attrs/attrs';
import { useShownWhileOpen } from '../overlay/shown';

const { locale, messages, min, max, clearable, color, initialMode, variant, isDateDisabled } =
  defineProps<
    Omit<DateRangePickerDialogProps, 'start' | 'end' | 'open' | 'locale'> &
      DatePickerAppProps &
      /* @vue-ignore */ ElementAttrs
  >();
/** The range's start, `YYYY-MM-DD`, with `v-model:start`. It changes on OK. */
const start = defineModel<string | undefined>('start');
/** The range's end, `YYYY-MM-DD`, with `v-model:end`. It changes on OK. */
const end = defineModel<string | undefined>('end');
/** Whether the dialog is shown, with `v-model:open`. */
const open = defineModel<boolean>('open', { default: dateRangePickerDialogDefaults.open });
defineSlots<{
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
const state = reactive<DateRangePickerState>(
  initialDateRangePickerState(start.value, end.value, resolvedLocale.value, { min, max }),
);
/** The content renders from opening until the closing motion ends. */
const content = useShownWhileOpen(() => open.value);
/** Whether the window is compact, as `attachDatePickerDialog` reports it */
const compact = ref(false);

const dialog = createDateRangePickerDialog({
  // `satisfies` fails the build if a prop added to DateRangePickerDialogProps is missing here.
  props: () =>
    ({
      start: start.value,
      end: end.value,
      open: open.value,
      min,
      max,
      locale: resolvedLocale.value,
      clearable,
      color,
      initialMode,
      variant,
    }) satisfies Record<keyof DateRangePickerDialogProps, unknown>,
  isDateDisabled: (date) => !!isDateDisabled?.(date),
  messages: () => text.value,
  state: () => state,
  compact: () => compact.value,
  id: useId(),
  onChange: (nextStart, nextEnd) => {
    start.value = nextStart;
    end.value = nextEnd;
  },
  onOpenChange: (next) => (open.value = next),
  onStateChange: (next) => Object.assign(state, next),
  shown: content.shown,
});
if (open.value) dialog.opened();
watch(open, (next) => {
  if (!next) return;
  dialog.opened();
});

/**
 * What each field's input takes besides the text field's props: no autofill, and the dialog's
 * keys
 */
const fieldInput = { autocomplete: 'off', onKeydown: dialog.handleFieldKeydown };
</script>

<template>
  <PickerDialog
    v-model:open="open"
    v-model:compact="compact"
    :dialog
    :title="text.rangeTitle"
    @closed="content.closed"
  >
    <template #calendar>
      <DateRangeCalendar
        v-model:focused="state.focused"
        v-model:first-month="state.firstMonth"
        v-model:last-month="state.lastMonth"
        :start="state.start"
        :end="state.end"
        :min
        :max
        :locale="resolvedLocale"
        :first-day-of-week="firstDayOfWeek"
        :is-date-disabled="isDateDisabled"
        @select="dialog.select"
      />
    </template>
    <template #input>
      <TextField
        v-bind="{ ...dialog.startField(), ...fieldInput }"
        :model-value="state.startText"
        variant="outlined"
        :label="text.startDate"
        @update:model-value="(text: string | number) => dialog.startInput(String(text))"
      />
      <TextField
        v-bind="{ ...dialog.endField(), ...fieldInput }"
        :model-value="state.endText"
        variant="outlined"
        :label="text.endDate"
        @update:model-value="(text: string | number) => dialog.endInput(String(text))"
      />
    </template>
    <template #close-icon><slot name="close-icon" /></template>
    <template #edit-icon><slot name="edit-icon" /></template>
    <template #calendar-icon><slot name="calendar-icon" /></template>
  </PickerDialog>
</template>
