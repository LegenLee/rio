<script setup lang="ts">
// The calendar `RioDatePicker` and `RioDatePickerDialog` share. Not exported: the pickers own its
// state and pass it in.
import {
  attachCalendar,
  attachMonthPages,
  CALENDAR_ICON,
  createCalendar,
  type CalendarArrow,
  type CalendarView,
  type DatePickerMessages,
  type DatePickerVariant,
  type CalendarProps,
} from '@rio-m3e/core';
import { ref, useTemplateRef } from 'vue';
import IconButton from '../icon-button/IconButton.vue';
import { innerButtonProps } from '../icon-button/inner-button';
import { vRipple } from '../ripple/ripple';
import RioIcon from '../icon/Icon.vue';
import { useAttached } from '../attach/attach';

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

const root = useTemplateRef<HTMLElement>('root');
// The focus first, before the months measure themselves, after each render: a day that kept it in
// a month gone out of reach still has it.
useAttached(
  root,
  (element) =>
    attachCalendar(element, {
      calendar: () => calendar,
      focused: () => focused.value,
      onConfirm: (date) => emit('select', date, true),
    }),
  { afterRender: (dom) => dom.sync() },
);

/** The modal's months, side by side, while it shows the days */
const pages = useTemplateRef<HTMLElement>('pages');
const pagesHandle = useAttached(
  pages,
  (element) =>
    attachMonthPages(element, {
      onInViewChange: (offset) => (inView.value = calendar.inViewAt(offset)),
      onTurn: (months) => {
        inView.value = undefined;
        calendar.goMonths(months);
      },
    }),
  { afterRender: (dom) => dom.sync(), onDetach: () => (inView.value = undefined) },
);
/** An arrow's press: where the months lie side by side, they slide over; elsewhere, they turn. */
const turn = (name: CalendarArrow) => {
  const { months } = calendar.arrow(name);
  const pagesDom = pagesHandle();
  if (pagesDom) pagesDom.turn(months);
  else calendar.goMonths(months);
};
</script>

<template>
  <div ref="root" v-bind="calendar.parts.root()">
    <div v-bind="calendar.parts.header()">
      <template v-if="calendar.showsDockedHeader()">
        <span v-bind="calendar.parts.menuGroup()">
          <IconButton
            v-bind="innerButtonProps(calendar.arrow('previousMonth'))"
            @click="turn('previousMonth')"
          >
            <slot name="previous-icon"
              ><RioIcon :alias="calendar.arrow('previousMonth').icon"
            /></slot>
          </IconButton>
          <button
            v-ripple
            v-bind="calendar.parts.monthButton()"
            @click="calendar.toggleView('months')"
          >
            <span v-bind="calendar.parts.touch()" />
            <span v-bind="calendar.parts.monthLabel()">{{ calendar.monthText() }}</span>
            <span v-bind="calendar.parts.dropdownIcon()"
              ><slot name="dropdown-icon"><RioIcon :alias="CALENDAR_ICON.dropdown" /></slot
            ></span>
          </button>
          <IconButton
            v-bind="innerButtonProps(calendar.arrow('nextMonth'))"
            @click="turn('nextMonth')"
          >
            <slot name="next-icon"><RioIcon :alias="calendar.arrow('nextMonth').icon" /></slot>
          </IconButton>
        </span>
        <span v-bind="calendar.parts.menuGroup()">
          <IconButton
            v-bind="innerButtonProps(calendar.arrow('previousYear'))"
            @click="turn('previousYear')"
          >
            <slot name="previous-icon"
              ><RioIcon :alias="calendar.arrow('previousYear').icon"
            /></slot>
          </IconButton>
          <button
            v-ripple
            v-bind="calendar.parts.yearButton()"
            @click="calendar.toggleView('years')"
          >
            <span v-bind="calendar.parts.touch()" />
            {{ calendar.yearText() }}
            <span v-bind="calendar.parts.dropdownIcon()"
              ><slot name="dropdown-icon"><RioIcon :alias="CALENDAR_ICON.dropdown" /></slot
            ></span>
          </button>
          <IconButton
            v-bind="innerButtonProps(calendar.arrow('nextYear'))"
            @click="turn('nextYear')"
          >
            <slot name="next-icon"><RioIcon :alias="calendar.arrow('nextYear').icon" /></slot>
          </IconButton>
        </span>
      </template>
      <template v-else>
        <button v-ripple v-bind="calendar.parts.yearButton()" @click="calendar.toggleView('years')">
          <span v-bind="calendar.parts.touch()" />
          {{ calendar.yearText() }}
          <span v-bind="calendar.parts.dropdownIcon()"
            ><slot name="dropdown-icon"><RioIcon :alias="CALENDAR_ICON.dropdown" /></slot
          ></span>
        </button>
        <span v-bind="calendar.parts.menuGroup()">
          <IconButton
            v-bind="innerButtonProps(calendar.arrow('previousMonth'))"
            @click="turn('previousMonth')"
          >
            <slot name="previous-icon"
              ><RioIcon :alias="calendar.arrow('previousMonth').icon"
            /></slot>
          </IconButton>
          <IconButton
            v-bind="innerButtonProps(calendar.arrow('nextMonth'))"
            @click="turn('nextMonth')"
          >
            <slot name="next-icon"><RioIcon :alias="calendar.arrow('nextMonth').icon" /></slot>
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
              <span v-bind="calendar.parts.touch()" />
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
                  <span v-bind="calendar.parts.touch()" />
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
          <span v-bind="calendar.parts.touch()" />
          {{ calendar.yearOptionText(option) }}
        </button>
      </template>
    </div>
  </div>
</template>
