<script setup lang="ts">
import {
  attachDatePickerMenu,
  createDatePicker,
  datePickerDefaults,
  initialDatePickerState,
  type DatePickerMode,
  type DatePickerProps,
  type DatePickerState,
  type Density,
  type DialogVariant,
} from '@rio-m3e/core';
import '@rio-m3e/styles/base/accent.css';
import '@rio-m3e/styles/base/anchored-position.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/target-size.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/date-picker.css';
import { mergeProps, reactive, useTemplateRef, watch } from 'vue';
import Button from '../button/Button.vue';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import { useLocale, useMessages } from '../locale/locale';
import { keepPresses } from '../overlay/presses';
import TextFieldBase from '../text-field/TextFieldBase.vue';
import DatePickerCalendar from './DatePickerCalendar.vue';
import DatePickerDialog from './DatePickerDialog.vue';
import RioIcon from '../icon/Icon.vue';
import { useRestAttrs, type FieldAttrs } from '../attrs/attrs';
import type { DatePickerAppProps } from './props';
import { useAttached } from '../attach/attach';
import { useFieldset } from '../fieldset/fieldset';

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
  baselineField,
  reserveSpace,
  density,
} = defineProps<
  Omit<DatePickerProps, 'value' | 'open' | 'locale'> &
    DatePickerAppProps & {
      /** The field's label, which names it */
      label?: string;
      /** Asks for a date; the label ends with an asterisk. */
      required?: boolean;
      /**
       * Keeps the line below the field while it is empty, as with `supporting-text=""`, so an
       * error that comes doesn't move what is below, as on the text field. Defaults to false.
       */
      reserveSpace?: boolean;
      /**
       * The field's density, 0 to -3, as the text field's: each step takes 4px off its height, and
       * one with a label stops at -1, but not a baseline outlined one. Without it, the density
       * around it (`--rio-density`). The calendar, whose dates are targets, keeps its size.
       */
      density?: Density;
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
const root = useTemplateRef<HTMLElement>('root');
const fieldset = useFieldset(root);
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
  fieldsetDisabled: fieldset.disabled,
  messages: () => text.value,
  state: () => state,
  onChange: (next) => (model.value = next),
  onOpenChange: (next) => (open.value = next),
  onStateChange: (next) => Object.assign(state, next),
});
watch([model, resolvedLocale], () => picker.valueChanged());
watch(
  () => disabled,
  () => picker.disabledChanged(),
);
// After the render, and read again, as an app may enable the `<fieldset>` as it opens the picker.
watch(
  [open, fieldset.disabled],
  () => {
    fieldset.update();
    picker.fieldsetChanged();
  },
  { flush: 'post' },
);

const menu = useTemplateRef<HTMLElement>('menu');
// The menu is there only while the picker is docked, so it comes and goes with `variant`.
const handle = useAttached(menu, (element) => {
  const dom = attachDatePickerMenu(root.value!, element, {
    focusOnOpen: picker.focusOnOpen,
    // Closing on its own cancels, as Cancel does.
    onOpenChange: (next) => {
      if (!next) picker.cancel();
    },
  });
  dom.sync(open.value);
  return dom;
});
watch(open, (next) => {
  if (next) picker.opened();
});
// After the render, so the calendar is there to take the focus.
watch(open, (next) => handle()?.sync(next), { flush: 'post' });

/** The picker's commit and keys on the field's input, after the app's own listeners */
const fieldInput = { onChange: picker.commitText, onKeydown: picker.handleFieldKeydown };
const rest = useRestAttrs();
</script>

<template>
  <div ref="root" v-bind="picker.parts.root()" :class="$attrs.class" :style="$attrs.style">
    <div v-bind="picker.parts.field()" @click="picker.handleFieldClick">
      <TextFieldBase
        v-bind="mergeProps(picker.fieldInput(), rest, { ...picker.field() }, fieldInput)"
        :baseline="baselineField"
        :model-value="state.text"
        :variant="picker.fieldVariant()"
        :label
        :required
        :disabled
        :reserve-space
        :density
        @update:model-value="(text: string | number) => picker.textInput(String(text))"
      >
        <template #trailing-icon>
          <IconButton
            v-bind="innerButtonProps(picker.calendarButton())"
            :disabled
            @click="picker.toggle"
          >
            <slot name="calendar-icon"><RioIcon :alias="picker.calendarButton().icon" /></slot>
          </IconButton>
        </template>
      </TextFieldBase>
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
        :baseline-field="baselineField"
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
