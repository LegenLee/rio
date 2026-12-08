<script setup lang="ts">
import {
  attachDatePickerMenu,
  createDatePicker,
  datePickerDefaults,
  initialDatePickerState,
  type AccentColor,
  type DatePickerMenuDomHandle,
  type DatePickerMessages,
  type DatePickerMode,
  type DatePickerProps,
  type DatePickerState,
  type DatePickerVariant,
  type DialogVariant,
  type TextFieldVariant,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/anchored-position.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/date-picker.css';
import { computed, mergeProps, onBeforeUnmount, reactive, useTemplateRef, watch } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import TextField from '../text-field/TextField.vue';
import DatePickerCalendar from './DatePickerCalendar.vue';
import DatePickerDialog from './DatePickerDialog.vue';
import RioIcon from '../icon/Icon.vue';
import type { FieldAttrs } from '../attrs/attrs';

// `class` and `style` dress the whole picker; every other attribute, such as `id` or
// `autocomplete`, and every listener belongs to the field's input.
defineOptions({ inheritAttrs: false });

const {
  locale,
  messages,
  variant,
  fieldVariant,
  name,
  disabled,
  supportingText,
  error,
  errorText,
  min,
  max,
  clearable,
  color,
  isDateDisabled,
} = defineProps<
  {
    /**
     * `'docked'` shows the calendar below the field; `'modal'`, in a dialog. Defaults to docked.
     */
    variant?: DatePickerVariant;
    /** The field's look. Defaults to `'outlined'`, as the docked picker's spec has it. */
    fieldVariant?: TextFieldVariant;
    label?: string;
    /** Text below the field. Defaults to the date format, such as MM/DD/YYYY. */
    supportingText?: string;
    error?: boolean;
    errorText?: string;
    required?: boolean;
    disabled?: boolean;
    /** Submits the date with a form under this name, as `YYYY-MM-DD`. */
    name?: string;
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
    /** Replaces any of the text the picker shows. */
    messages?: Partial<DatePickerMessages>;
    /** A Clear button at the start of Cancel and OK */
    clearable?: boolean;
    /**
     * The theme color it takes in place of the spec's accents: `'secondary'`, `'tertiary'`,
     * `'error'`, or a static color of the theme. Its buttons take it too.
     */
    color?: AccentColor;
    /** Modal: what the dialog starts in, the calendar or the text input. */
    initialMode?: DatePickerMode;
    /**
     * Modal: the dialog's look, as `RioDatePickerDialog`'s `variant`: `'basic'`, `'full-screen'`,
     * or `'adaptive'`, full-screen in a compact window. Defaults to `'basic'`.
     */
    dialogVariant?: DialogVariant;
  } & /* @vue-ignore */ FieldAttrs
>();
/** The date, `YYYY-MM-DD`, with `v-model`. */
const model = defineModel<string | undefined>();
/** Whether the calendar is shown, with `v-model:open`. The picker keeps it when not bound. */
const open = defineModel<boolean>('open', { default: datePickerDefaults.open });
defineSlots<{
  /**
   * The field's button that opens the calendar, and the dialog's switch back to it. Without one,
   * the `calendar` icon registered with `createRio`.
   */
  'calendar-icon'?: () => unknown;
  /** Without one, the `previous` icon registered with `createRio`. */
  'previous-icon'?: () => unknown;
  /** Without one, the `next` icon registered with `createRio`. */
  'next-icon'?: () => unknown;
  /**
   * The month and year buttons' arrow. Without one, the `dropdown` icon registered with
   * `createRio`.
   */
  'dropdown-icon'?: () => unknown;
  /**
   * Modal: the switch to the text input. Without one, the `edit` icon registered with `createRio`.
   */
  'edit-icon'?: () => unknown;
  /** Modal, full-screen: the close icon, in place of the one the app registered (`close`) */
  'close-icon'?: () => unknown;
}>();

const resolvedLocale = useLocale(() => locale);
const text = useMessages('datePicker', resolvedLocale, () => messages);
const state = reactive<DatePickerState>(
  initialDatePickerState(model.value, resolvedLocale.value, { min, max }),
);
const picker = createDatePicker({
  // `satisfies` fails the build if a prop added to DatePickerProps is missing here.
  props: () =>
    ({
      variant,
      fieldVariant,
      name,
      disabled,
      supportingText,
      error,
      errorText,
      value: model.value,
      open: open.value,
      min,
      max,
      locale: resolvedLocale.value,
      clearable,
      color,
    }) satisfies Record<keyof DatePickerProps, unknown>,
  isDateDisabled: (date) => !!isDateDisabled?.(date),
  messages: () => text.value,
  state: () => state,
  onChange: (next) => (model.value = next),
  onOpenChange: (next) => (open.value = next),
  onStateChange: (next) => Object.assign(state, next),
});
watch([model, resolvedLocale], () => picker.valueChanged());

const root = useTemplateRef<HTMLElement>('root');
const menu = useTemplateRef<HTMLElement>('menu');
let handle: DatePickerMenuDomHandle | undefined;
// The menu is there only while the picker is docked, so it comes and goes with `variant`.
watch(
  menu,
  (element) => {
    handle?.detach();
    handle = element
      ? attachDatePickerMenu(root.value!, element, {
          focusOnOpen: picker.focusOnOpen,
          // Closing on its own cancels, as Cancel does.
          onOpenChange: (next) => {
            if (!next) picker.cancel();
          },
        })
      : undefined;
    handle?.sync(open.value);
  },
  { flush: 'post' },
);
watch(open, (next) => {
  if (next) picker.opened();
});
// After the render, so the calendar is there to take the focus.
watch(open, (next) => handle?.sync(next), { flush: 'post' });
onBeforeUnmount(() => handle?.detach());

/**
 * What the field's input takes besides the text field's props: no autofill, and the picker's commit
 * and keys, after the app's own listeners
 */
const fieldInput = {
  autocomplete: 'off',
  onChange: picker.commitText,
  onKeydown: picker.handleFieldKeydown,
};
</script>

<template>
  <div ref="root" v-bind="picker.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <div v-bind="picker.parts.field()" @click="picker.handleFieldClick">
      <TextField
        v-bind="
          mergeProps(
            { ...$attrs, class: undefined, style: undefined },
            { ...picker.field() },
            fieldInput,
          )
        "
        :model-value="state.text"
        :variant="picker.fieldVariant()"
        :label
        :required
        :disabled
        @update:model-value="(text: string | number) => picker.textInput(String(text))"
      >
        <template #trailing-icon>
          <IconButton
            v-bind="picker.parts.calendarButton()"
            :label="picker.calendarButton().label"
            :variant="picker.calendarButton().variant"
            :disabled
            @click="picker.toggle"
          >
            <slot name="calendar-icon"><RioIcon :alias="picker.calendarButton().icon" /></slot>
          </IconButton>
        </template>
      </TextField>
    </div>
    <input v-if="picker.submits()" v-bind="picker.parts.formValue()" />
    <div v-if="picker.docked()" ref="menu" v-bind="picker.parts.menu()" v-on="keepPresses">
      <template v-if="open">
        <DatePickerCalendar
          v-model:month="state.month"
          v-model:focused="state.focused"
          v-model:view="state.view"
          variant="docked"
          :selected="state.draft"
          :min
          :max
          :locale="resolvedLocale"
          :first-day-of-week="firstDayOfWeek"
          :is-date-disabled="isDateDisabled"
          :messages="text"
          @select="picker.select"
        >
          <template #previous-icon><slot name="previous-icon" /></template>
          <template #next-icon><slot name="next-icon" /></template>
          <template #dropdown-icon><slot name="dropdown-icon" /></template>
        </DatePickerCalendar>
        <div v-if="picker.showsActions()" v-bind="picker.parts.actions()">
          <Button
            v-if="picker.showsClear()"
            :variant="picker.clearButton().variant"
            @click="picker.clear"
          >
            {{ picker.clearButton().label }}
          </Button>
          <Button :variant="picker.cancelButton().variant" @click="picker.cancel">{{
            picker.cancelButton().label
          }}</Button>
          <Button :variant="picker.confirmButton().variant" @click="picker.confirm">{{
            picker.confirmButton().label
          }}</Button>
        </div>
      </template>
    </div>
    <div v-else v-bind="picker.parts.modal()">
      <DatePickerDialog
        v-model="model"
        v-model:open="open"
        :min
        :max
        :is-date-disabled="isDateDisabled"
        :locale="resolvedLocale"
        :first-day-of-week="firstDayOfWeek"
        :messages="text"
        :initial-mode="initialMode"
        :variant="dialogVariant"
        :clearable
        :color
      >
        <template #previous-icon><slot name="previous-icon" /></template>
        <template #next-icon><slot name="next-icon" /></template>
        <template #dropdown-icon><slot name="dropdown-icon" /></template>
        <template #edit-icon><slot name="edit-icon" /></template>
        <template #calendar-icon><slot name="calendar-icon" /></template>
        <template #close-icon><slot name="close-icon" /></template>
      </DatePickerDialog>
    </div>
  </div>
</template>
