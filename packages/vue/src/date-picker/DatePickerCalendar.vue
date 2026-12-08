<script setup lang="ts">
// The calendar `RioDatePicker` and `RioDatePickerDialog` share. Not exported: the pickers own its
// state and pass it in.
import {
  attachCalendar,
  attachMonthPages,
  createCalendar,
  type CalendarDomHandle,
  type CalendarView,
  type DatePickerMessages,
  type DatePickerVariant,
  type MonthPagesDomHandle,
  type CalendarProps,
} from '@rio-m3e/core';
import { onBeforeUnmount, onMounted, onUpdated, ref, useTemplateRef, watch } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import { vRipple } from '../ripple/ripple';
import RioIcon from '../icon/Icon.vue';

const { selected, min, max, locale, firstDayOfWeek, variant, messages, isDateDisabled } =
  defineProps<{
    variant: DatePickerVariant;
    selected?: string;
    min?: string;
    max?: string;
    locale: string;
    firstDayOfWeek?: number;
    isDateDisabled?: (date: string) => boolean;
    messages: DatePickerMessages;
  }>();
const month = defineModel<string>('month', { required: true });
const focused = defineModel<string>('focused', { required: true });
const view = defineModel<CalendarView>('view', { required: true });
const emit = defineEmits<{
  /** A date was chosen; with `confirm`, by Enter, which also confirms it. */
  select: [date: string, confirm: boolean];
}>();
defineSlots<{
  /** Without one, the `previous` icon registered with `createRio`. */
  'previous-icon'?: () => unknown;
  /** Without one, the `next` icon registered with `createRio`. */
  'next-icon'?: () => unknown;
  /** Without one, the `dropdown` icon registered with `createRio`. */
  'dropdown-icon'?: () => unknown;
}>();

/** The month most in view while the modal's months move, as `attachMonthPages` reports it */
const inView = ref<string>();
const calendar = createCalendar({
  // `satisfies` fails the build if a prop added to CalendarProps is missing here.
  props: () =>
    ({
      inView: inView.value,
      selected,
      month: month.value,
      focused: focused.value,
      view: view.value,
      min,
      max,
      locale,
      firstDayOfWeek,
      variant,
    }) satisfies Record<keyof CalendarProps, unknown>,
  messages: () => messages,
  isDateDisabled: (date) => !!isDateDisabled?.(date),
  onSelect: (date, confirm) => emit('select', date, confirm),
  onMonthChange: (next) => (month.value = next),
  onFocusedChange: (next) => (focused.value = next),
  onViewChange: (next) => (view.value = next),
});

/** An arrow button's label and whether it can be used, from its part */
const nav = (part: Record<string, string | undefined>) => ({
  label: part['aria-label']!,
  disabled: part.disabled !== undefined,
  class: part.class,
});

const root = useTemplateRef<HTMLElement>('root');
let handle: CalendarDomHandle | undefined;
onMounted(() => {
  handle = attachCalendar(root.value!, {
    calendar: () => calendar,
    focused: () => focused.value,
    onConfirm: (date) => emit('select', date, true),
  });
});

// The modal's months, side by side, while it shows the days
const pages = useTemplateRef<HTMLElement>('pages');
let pagesHandle: MonthPagesDomHandle | undefined;
watch(
  pages,
  (element) => {
    pagesHandle?.detach();
    inView.value = undefined;
    pagesHandle = element
      ? attachMonthPages(element, {
          onInViewChange: (offset) => (inView.value = calendar.inViewAt(offset)),
          onTurn: (months) => {
            inView.value = undefined;
            calendar.goMonths(months);
          },
        })
      : undefined;
  },
  { flush: 'post' },
);
/** An arrow: the months slide over, where they lie side by side. */
const turn = (months: -1 | 1) =>
  pagesHandle ? pagesHandle.turn(months) : calendar.goMonths(months);

// The focus first, before the months measure themselves: a day that kept it in a month gone out
// of reach still has it.
onUpdated(() => {
  handle?.sync();
  pagesHandle?.sync();
});
onBeforeUnmount(() => {
  pagesHandle?.detach();
  handle?.detach();
});
</script>

<template>
  <div ref="root" v-bind="calendar.parts.root()">
    <div v-bind="calendar.parts.header()">
      <template v-if="variant === 'docked'">
        <span class="rio-date-picker__menu-group">
          <IconButton
            v-bind="nav(calendar.parts.previousMonth())"
            variant="standard"
            @click="calendar.goMonths(-1)"
          >
            <slot name="previous-icon"><RioIcon alias="previous" /></slot>
          </IconButton>
          <button
            v-ripple
            v-bind="calendar.parts.monthButton()"
            @click="calendar.toggleView('months')"
          >
            {{ calendar.monthText() }}
            <span v-bind="calendar.parts.dropdownIcon()"
              ><slot name="dropdown-icon"><RioIcon alias="dropdown" /></slot
            ></span>
          </button>
          <IconButton
            v-bind="nav(calendar.parts.nextMonth())"
            variant="standard"
            @click="calendar.goMonths(1)"
          >
            <slot name="next-icon"><RioIcon alias="next" /></slot>
          </IconButton>
        </span>
        <span class="rio-date-picker__menu-group">
          <IconButton
            v-bind="nav(calendar.parts.previousYear())"
            variant="standard"
            @click="calendar.goMonths(-12)"
          >
            <slot name="previous-icon"><RioIcon alias="previous" /></slot>
          </IconButton>
          <button
            v-ripple
            v-bind="calendar.parts.yearButton()"
            @click="calendar.toggleView('years')"
          >
            {{ calendar.yearText() }}
            <span v-bind="calendar.parts.dropdownIcon()"
              ><slot name="dropdown-icon"><RioIcon alias="dropdown" /></slot
            ></span>
          </button>
          <IconButton
            v-bind="nav(calendar.parts.nextYear())"
            variant="standard"
            @click="calendar.goMonths(12)"
          >
            <slot name="next-icon"><RioIcon alias="next" /></slot>
          </IconButton>
        </span>
      </template>
      <template v-else>
        <button v-ripple v-bind="calendar.parts.yearButton()" @click="calendar.toggleView('years')">
          {{ calendar.yearText() }}
          <span v-bind="calendar.parts.dropdownIcon()"
            ><slot name="dropdown-icon"><RioIcon alias="dropdown" /></slot
          ></span>
        </button>
        <span class="rio-date-picker__menu-group">
          <IconButton
            v-bind="nav(calendar.parts.previousMonth())"
            variant="standard"
            @click="turn(-1)"
          >
            <slot name="previous-icon"><RioIcon alias="previous" /></slot>
          </IconButton>
          <IconButton v-bind="nav(calendar.parts.nextMonth())" variant="standard" @click="turn(1)">
            <slot name="next-icon"><RioIcon alias="next" /></slot>
          </IconButton>
        </span>
      </template>
    </div>
    <table v-if="calendar.showsGrid()" v-bind="calendar.parts.grid()">
      <thead>
        <tr>
          <th v-for="day in calendar.weekdays()" :key="day" v-bind="calendar.parts.weekday(day)">
            {{ calendar.weekdayText(day) }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="week in calendar.weeks()" :key="week[0]">
          <td v-for="date in week" :key="date" v-bind="calendar.parts.cell(date)">
            <button
              v-if="calendar.showsDay(date)"
              v-ripple
              v-bind="calendar.parts.day(date)"
              @click="calendar.handleDayClick(date)"
            >
              {{ calendar.dayText(date) }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
    <template v-else-if="calendar.showsPages()">
      <div v-bind="calendar.parts.weekdays()">
        <span v-for="day in calendar.weekdays()" :key="day" v-bind="calendar.parts.weekdayLabel()">
          {{ calendar.weekdayText(day) }}
        </span>
      </div>
      <div ref="pages" v-bind="calendar.parts.pages()">
        <table v-for="page in calendar.pages()" :key="page" v-bind="calendar.parts.grid(page)">
          <tbody>
            <tr v-for="week in calendar.weeks(page)" :key="week[0]">
              <td v-for="date in week" :key="date" v-bind="calendar.parts.cell(date, page)">
                <button
                  v-if="calendar.showsDay(date, page)"
                  v-ripple
                  v-bind="calendar.parts.day(date, page)"
                  @click="calendar.handleDayClick(date)"
                >
                  {{ calendar.dayText(date) }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <div v-else v-bind="calendar.parts.list()">
      <template v-if="calendar.view() === 'months'">
        <button
          v-for="option in calendar.months()"
          :key="option"
          v-ripple
          v-bind="calendar.parts.monthOption(option)"
          @click="calendar.chooseMonth(option)"
        >
          {{ calendar.monthName(option) }}
        </button>
      </template>
      <template v-else>
        <button
          v-for="option in calendar.years()"
          :key="option"
          v-ripple
          v-bind="calendar.parts.yearOption(option)"
          @click="calendar.chooseYear(option)"
        >
          {{ calendar.yearOptionText(option) }}
        </button>
      </template>
    </div>
  </div>
</template>
