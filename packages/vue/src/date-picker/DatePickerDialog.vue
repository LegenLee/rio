<script setup lang="ts">
import {
  attachDatePickerDialog,
  createDatePickerDialog,
  datePickerDialogDefaults,
  initialDatePickerState,
  type AccentColor,
  type DatePickerDialogProps,
  type DatePickerMessages,
  type DatePickerMode,
  type DatePickerState,
  type DialogDomHandle,
  type DialogVariant,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/date-picker.css';
import '@rio-m3e/styles/dialog.css';
import {
  onBeforeUnmount,
  onMounted,
  onUpdated,
  reactive,
  ref,
  useId,
  useTemplateRef,
  watch,
} from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import TextField from '../text-field/TextField.vue';
import DatePickerCalendar from './DatePickerCalendar.vue';
import DateRangeCalendar from './DateRangeCalendar.vue';
import RioIcon from '../icon/Icon.vue';
import { useShownWhileOpen } from '../overlay/shown';

const { locale, messages, min, max, clearable, color, initialMode, variant, isDateDisabled } =
  defineProps<{
    /** The earliest date that can be chosen, `YYYY-MM-DD` */
    min?: string;
    /** The latest date that can be chosen, `YYYY-MM-DD` */
    max?: string;
    /** Makes dates unavailable, besides those outside `min` and `max`. */
    isDateDisabled?: (date: string) => boolean;
    /** A language tag. Without it, the one provided, or the document's, or the browser's. */
    locale?: string;
    /** Overrides the language's first day of the week: 1 (Monday) to 7 (Sunday). */
    firstDayOfWeek?: number;
    /** Replaces any of the text the dialog shows. */
    messages?: Partial<DatePickerMessages>;
    /**
     * What each opening starts in: the calendar, or the text input, for dates far away, such as a
     * date of birth. Defaults to `'calendar'`.
     */
    initialMode?: DatePickerMode;
    /** A Clear button at the start of Cancel and OK */
    clearable?: boolean;
    /**
     * The theme color it takes in place of the spec's accents: `'secondary'`, `'tertiary'`,
     * `'error'`, or a static color of the theme. Its buttons take it too.
     */
    color?: AccentColor;
    /**
     * `'basic'`, a basic dialog; `'full-screen'`, covering the window under a bar with a close
     * button and Save, its months one under another; or `'adaptive'`, full-screen in a compact
     * window, narrower than 600px, and basic in a wider one. Defaults to `'basic'`.
     */
    variant?: DialogVariant;
  }>();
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
// The content renders from opening until the closing motion ends.
const content = useShownWhileOpen(() => open.value);
// Whether the window is compact, as `attachDialog` reports it
const compact = ref(false);

const id = useId();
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
  id,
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

const root = useTemplateRef<HTMLDialogElement>('root');
let handle: DialogDomHandle | undefined;
onMounted(() => {
  handle = attachDatePickerDialog(root.value!, {
    onOpenChange: (next) => (open.value = next),
    onClosed: content.closed,
    onCompactChange: (next) => (compact.value = next),
  });
  handle.sync(open.value);
});
watch(open, (next) => handle?.sync(next), { flush: 'post' });
// While the dialog renders, the calendar shown in the other's place opens on the date that had the
// focus. Opening starts afresh anyway.
watch(
  () => dialog.fullScreen(),
  () => {
    if (dialog.showsContent()) dialog.fullScreenChanged();
  },
);
onUpdated(() => handle?.update());
onBeforeUnmount(() => handle?.detach());

/**
 * What the field's input takes besides the text field's props: no autofill, and the dialog's keys
 */
const fieldInput = { autocomplete: 'off', onKeydown: dialog.handleFieldKeydown };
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
        <span v-bind="dialog.parts.title()">{{ text.title }}</span>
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
      </div>
      <div v-if="dialog.inputMode()" v-bind="dialog.parts.input()">
        <TextField
          v-bind="{ ...dialog.field(), ...fieldInput }"
          :model-value="state.text"
          variant="outlined"
          :label="text.fieldLabel"
          @update:model-value="(text: string | number) => dialog.textInput(String(text))"
        />
      </div>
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
