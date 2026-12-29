import { accentVars, type AccentColor } from '../accent/accent';
import type { DialogVariant } from '../dialog/dialog';
import { showsFullScreen } from '../dialog/variant';
import { resolveProps } from '../utils/object';
import type { TextFieldVariant } from '../text-field/text-field';
import { partStyle } from '../utils/style';
import { firstDayOfWeek } from '../locale/locale';
import { formatMessage, type DatePickerMessages } from '../locale/messages';
import type { InnerButton, PartAttrs, PartNode } from '../parts';
import {
  calendarKeyTarget,
  dayPart,
  isUnavailable,
  monthYearName,
  monthBounds,
  monthsAround,
  shiftMonth,
  touchPart,
  weekdayName,
  weekdaysFrom,
} from './calendar-shared';
import {
  addDays,
  addMonths,
  clampDate,
  dateFormat,
  firstOfMonth,
  formatDate,
  isIsoDate,
  monthGrid,
  monthOf,
  readDate,
  today as personsToday,
  writeDate,
  writePattern,
} from './date';
import { formatNumber } from '../utils/intl';
import { zeroPad } from '../utils/number';
import type { IconAlias } from '../icon/icon';

/** M3 date pickers: a field with a calendar below it, or a calendar in a modal dialog. */
export const DATE_PICKER_VARIANTS = ['docked', 'modal'] as const;
export type DatePickerVariant = (typeof DATE_PICKER_VARIANTS)[number];

/** What a modal picker shows: the calendar, or the text input */
export const DATE_PICKER_MODES = ['calendar', 'input'] as const;
export type DatePickerMode = (typeof DATE_PICKER_MODES)[number];

/** What a calendar shows: the days of a month, the list of months (docked), or the years */
export type CalendarView = 'days' | 'months' | 'years';

// The calendar, which the docked picker and the modal one share

export interface CalendarProps {
  /** The selected date, `YYYY-MM-DD` */
  selected?: string;
  /** The month shown, `YYYY-MM` */
  month: string;
  /** The date the keys move from, which takes the focus in the grid, `YYYY-MM-DD` */
  focused: string;
  /** Defaults to `'days'`. */
  view?: CalendarView;
  /** The earliest date that can be chosen */
  min?: string;
  /** The latest date that can be chosen */
  max?: string;
  /** The language, already resolved: it names the months and days and starts the week. */
  locale: string;
  /** Overrides the language's first day of the week: 1 (Monday) to 7 (Sunday). */
  firstDayOfWeek?: number;
  /**
   * `'docked'` has a month menu and a year menu, each with its arrows, and shows the days of the
   * months around. `'modal'` has one button for the month and year, which opens a grid of years,
   * and lays the months around beside the one shown, to swipe to.
   */
  variant?: DatePickerVariant;
  /**
   * While the modal's months move, the month most in view, `YYYY-MM`, as `attachMonthPages`
   * reports it: the header names it. Defaults to `month`.
   */
  inView?: string;
}

export interface CalendarOptions {
  props: () => CalendarProps;
  messages: () => DatePickerMessages;
  /** Makes dates unavailable, besides those outside `min` and `max`. */
  isDateDisabled?: (date: string) => boolean;
  // A function, so tests can fix it.
  /** Today, where the person is */
  today?: () => string;
  /** A date was chosen. With `confirm`, the choice also closes the picker, as Enter does. */
  onSelect: (date: string, confirm: boolean) => void;
  /** Asks to show another month, `YYYY-MM`. */
  onMonthChange: (month: string) => void;
  /** Asks to move the focus to another date. */
  onFocusedChange: (date: string) => void;
  /** Asks to show the days, the months, or the years. */
  onViewChange: (view: CalendarView) => void;
}

/**
 * The classes the calendars' DOM behaviors select on (`interaction.ts`), as their parts write them:
 * one place for both.
 */
export const DATE_PICKER_CLASS = {
  calendar: 'rio-date-picker__calendar',
  menuButton: 'rio-date-picker__menu-button',
  months: 'rio-date-picker__months',
} as const;

export interface CalendarParts {
  root: () => PartAttrs;
  header: () => PartAttrs;
  /** Holds a menu button between its arrows, or the arrows alone */
  menuGroup: () => PartAttrs;
  /** Docked: the month menu's button, holding `monthLabel`, the dropdown icon, and `touch` */
  monthButton: () => PartAttrs;
  /**
   * Docked: a `<span>` in the month menu's button, holding `monthText()`. It is as wide as the
   * language's longest short month, so the header's buttons stay where they are as the months turn.
   */
  monthLabel: () => PartAttrs;
  /**
   * Docked: the year menu's button, holding `yearText()`; modal: the month-and-year button. It
   * holds the dropdown icon and `touch` too.
   */
  yearButton: () => PartAttrs;
  previousMonth: () => PartAttrs;
  nextMonth: () => PartAttrs;
  /** Docked only */
  previousYear: () => PartAttrs;
  /** Docked only */
  nextYear: () => PartAttrs;
  /** Holds the dropdown icon in a menu button. It turns over while its list is shown. */
  dropdownIcon: () => PartAttrs;
  /**
   * The press target, an empty `<span>` in a menu button, a day's button, and a year: presses 48px
   * around the button's middle reach it.
   */
  touch: () => PartAttrs;
  /**
   * A month's days: a `<table role="grid">`, the month shown's by default. Modal: the months beside
   * it are out of reach (`inert`) until they are the one shown.
   */
  grid: (month?: string) => PartAttrs;
  /** Docked: a weekday's heading in the grid, its narrow name, with the full one in `abbr` */
  weekday: (day: number) => PartAttrs;
  /** Modal: the weekdays, above the months, hidden from assistive technology */
  weekdays: () => PartAttrs;
  /** Modal: a weekday's narrow name in `weekdays` */
  weekdayLabel: () => PartAttrs;
  /** Modal: the months side by side, `pages()`'s grids, which scroll one at a time */
  pages: () => PartAttrs;
  /**
   * A day's cell in a month's grid, a `<td>`. Docked shows the days of the months around; modal
   * leaves them empty.
   */
  cell: (date: string, month?: string) => PartAttrs;
  /** The `<button>` in a day's cell, holding `dayText(date)` and `touch` */
  day: (date: string, month?: string) => PartAttrs;
  /** Docked: the list of months; modal: the grid of years */
  list: () => PartAttrs;
  /** A month in the docked list, 1 to 12 */
  monthOption: (month: number) => PartAttrs;
  /** A year in the list, holding `yearOptionText(year)` and `touch` */
  yearOption: (year: number) => PartAttrs;
}

type CalendarWhen =
  | 'showsDays'
  | 'showsGrid'
  | 'showsPages'
  | 'showsList'
  | 'showsDockedHeader'
  | 'showsModalHeader';

/** An arrow of the calendar's header: one month or one year back or on */
export type CalendarArrow = 'previousMonth' | 'nextMonth' | 'previousYear' | 'nextYear';

/** An arrow's icon button, which turns the calendar by its `months` (`goMonths`) */
export interface CalendarArrowButton extends InnerButton<'standard'> {
  icon: 'previous' | 'next';
  /** Whether it can't be used: the month it turns to is out of reach, or a list is shown */
  disabled: boolean;
  /** How far a press turns the calendar, in months: one back or on, or twelve */
  months: -12 | -1 | 1 | 12;
  /** Its part's class */
  attrs: { class: string };
}

const ARROWS: Record<CalendarArrow, Pick<CalendarArrowButton, 'icon' | 'months'>> = {
  previousMonth: { icon: 'previous', months: -1 },
  nextMonth: { icon: 'next', months: 1 },
  previousYear: { icon: 'previous', months: -12 },
  nextYear: { icon: 'next', months: 12 },
};

type CalendarPart =
  | 'root'
  | 'header'
  | 'menuGroup'
  | 'monthButton'
  | 'yearButton'
  | CalendarArrow
  | 'grid'
  | 'weekdays'
  | 'pages'
  | 'list';

/** The months of a year, 1 to 12 */
const MONTHS: readonly number[] = Array.from({ length: 12 }, (_, index) => index + 1);

/** An arrow: an icon button (`iconButtonSkeleton`) */
const arrowNode = (part: CalendarArrow): PartNode<CalendarPart, CalendarWhen> => ({
  part,
  tag: 'button',
  content: true,
});

/** The icons the calendar's slots show by default, by slot, named without `-icon` */
export const CALENDAR_ICON = { dropdown: 'dropdown' } as const satisfies Record<string, IconAlias>;

/**
 * The calendar's markup. Docked, the header holds the month's and the year's menu buttons, each
 * between its arrows; modal, the month-and-year button, and the months' arrows. Docked, the grid
 * holds a `<thead>` row of `weekday` cells and six `<tr>` of `cell`s, each with a `day` button
 * where `showsDay`. Modal, the weekdays hold a `weekdayLabel` for each day, and the pages a grid
 * for each of `pages()`, six `<tr>` of its `cell`s in a `<tbody>`. The list holds `monthOption`s
 * or `yearOption`s. The menu buttons, the days, and the years each hold a `touch`, and the docked
 * month button a `monthLabel`.
 */
export const calendarSkeleton: PartNode<CalendarPart, CalendarWhen> = {
  part: 'root',
  tag: 'div',
  children: [
    {
      part: 'header',
      tag: 'div',
      children: [
        {
          part: 'menuGroup',
          tag: 'span',
          when: 'showsDockedHeader',
          children: [
            arrowNode('previousMonth'),
            { part: 'monthButton', tag: 'button', content: true },
            arrowNode('nextMonth'),
          ],
        },
        {
          part: 'menuGroup',
          tag: 'span',
          when: 'showsDockedHeader',
          children: [
            arrowNode('previousYear'),
            { part: 'yearButton', tag: 'button', content: true },
            arrowNode('nextYear'),
          ],
        },
        { part: 'yearButton', tag: 'button', when: 'showsModalHeader', content: true },
        {
          part: 'menuGroup',
          tag: 'span',
          when: 'showsModalHeader',
          children: [arrowNode('previousMonth'), arrowNode('nextMonth')],
        },
      ],
    },
    { part: 'grid', tag: 'table', when: 'showsGrid', content: true },
    { part: 'weekdays', tag: 'div', when: 'showsPages', content: true },
    { part: 'pages', tag: 'div', when: 'showsPages', content: true },
    { part: 'list', tag: 'div', when: 'showsList', content: true },
  ],
};

export interface CalendarApi extends Record<CalendarWhen, () => boolean> {
  parts: CalendarParts;
  /** An arrow's icon button, as its part says, with its icon and how far it turns the calendar */
  arrow: (name: CalendarArrow) => CalendarArrowButton;
  view: () => CalendarView;
  /** The weekdays in the order shown, 1 (Monday) to 7 (Sunday) */
  weekdays: () => number[];
  weekdayText: (day: number) => string;
  /**
   * The months the modal lays side by side, `YYYY-MM`: the one shown, and the one before and after
   * it that can be reached. Docked, the one shown.
   */
  pages: () => string[];
  /**
   * The month `offset` months from the one shown, for `inView` as `attachMonthPages` reports it,
   * or none for the one shown
   */
  inViewAt: (offset: number) => string | undefined;
  /** Six weeks of dates, from the week a month starts in, the month shown's by default */
  weeks: (month?: string) => string[][];
  /**
   * Whether a day's cell in a month's grid shows its date: docked shows the months around, modal
   * doesn't.
   */
  showsDay: (date: string, month?: string) => boolean;
  /** The day's number, as the language writes numbers: 27, not 27일 */
  dayText: (date: string) => string;
  /** Docked: the short month, such as Nov */
  monthText: () => string;
  /**
   * Docked: the year, as a number; modal: the month and year, such as November 2026, of the month
   * most in view while the months move
   */
  yearText: () => string;
  /** A year in the list, as a number */
  yearOptionText: (year: number) => string;
  /** The months offered in the docked list, 1 to 12 */
  months: () => number[];
  monthName: (month: number) => string;
  /** The years offered: from `min` and `max`, or 1900 to 2100 and the years of the dates shown */
  years: () => number[];
  isDisabled: (date: string) => boolean;
  /** Arrow buttons: move by months. */
  goMonths: (months: number) => void;
  /** The month or year button: shows its list, or back the days from it. */
  toggleView: (view: Exclude<CalendarView, 'days'>) => void;
  chooseMonth: (month: number) => void;
  chooseYear: (year: number) => void;
  /** Attach to a day's `click`. */
  handleDayClick: (date: string) => void;
  /**
   * The date a key moves the focus to from `from`, or nothing for a key the grid doesn't take.
   * Arrows move by a day or a week (left and right swap in right-to-left text), Home and End to the
   * month's first and last day, Page Up and Page Down by a month, and with Shift, by a year. The
   * result stays within `min` and `max`.
   */
  keyTarget: (key: string, shift: boolean, from: string, rtl: boolean) => string | undefined;
  /** Moves the focus, showing the date's month when it is another. */
  focusDate: (date: string) => void;
}

export const calendarDefaults = {
  variant: 'docked',
  view: 'days',
} satisfies Pick<Required<CalendarProps>, 'variant' | 'view'>;

/** A date picker's calendar, docked or modal: its parts, its text, and its presses and keys */
export function createCalendar(options: CalendarOptions): CalendarApi {
  const props = () => resolveProps(calendarDefaults, options.props());
  const variant = () => props().variant;
  const view = () => props().view;
  const messages = () => options.messages();
  const today = () => options.today?.() ?? personsToday();
  const locale = () => props().locale;

  const isDisabled = (date: string) => isUnavailable(date, props(), options.isDateDisabled);
  /** A grid's month: the one given, or the month shown */
  const pageMonth = (month?: string) => month ?? props().month;
  const inMonth = (date: string, month?: string) => monthOf(date) === pageMonth(month);
  const isShown = (month?: string) => pageMonth(month) === props().month;
  const paged = () => variant() === 'modal' && view() === 'days';
  const yearRange = (): [number, number] => {
    const { min, max, selected, focused, month } = props();
    const [first, last] = monthBounds(min, max, [selected, focused, firstOfMonth(month)]);
    return [Number(first.slice(0, 4)), Number(last.slice(0, 4))];
  };
  /** Whether a day of the month can be reached: it ends on or after `min`, and starts by `max` */
  const monthReachable = (month: string) => {
    const { min, max } = props();
    const first = firstOfMonth(month);
    return !(min && addDays(addMonths(first, 1), -1) < min) && !(max && first > max);
  };
  const focusDate = (date: string) => {
    if (monthOf(date) !== props().month) options.onMonthChange(monthOf(date));
    options.onFocusedChange(date);
  };
  const goMonths = (months: number) => {
    const month = shiftMonth(props().month, months);
    if (!monthReachable(month)) return;
    options.onMonthChange(month);
    options.onFocusedChange(
      clampDate(addMonths(props().focused, months), props().min, props().max),
    );
  };
  const showMonth = (month: string) => {
    options.onMonthChange(month);
    const day = props().focused.slice(7);
    const target = `${month}${day}`;
    options.onFocusedChange(
      clampDate(
        isIsoDate(target) ? target : addDays(addMonths(firstOfMonth(month), 1), -1),
        props().min,
        props().max,
      ),
    );
    options.onViewChange('days');
  };
  const navButton = (label: string, months: number): PartAttrs => {
    const month = shiftMonth(props().month, months);
    return {
      class: 'rio-date-picker__nav',
      'aria-label': label,
      disabled: view() === 'days' && monthReachable(month) ? undefined : '',
    };
  };
  const arrowPart = (name: CalendarArrow) => () => navButton(messages()[name], ARROWS[name].months);
  const arrowParts: Record<CalendarArrow, () => PartAttrs> = {
    previousMonth: arrowPart('previousMonth'),
    nextMonth: arrowPart('nextMonth'),
    previousYear: arrowPart('previousYear'),
    nextYear: arrowPart('nextYear'),
  };
  const shortMonth = (month: string) =>
    formatDate(firstOfMonth(month), locale(), { month: 'short' });
  const listButton = (list: Exclude<CalendarView, 'days'>, label: string): PartAttrs => ({
    class: DATE_PICKER_CLASS.menuButton,
    type: 'button',
    'aria-label': label,
    'aria-expanded': String(view() === list),
    // Docked: the other list's button can't be used while one is shown.
    disabled: variant() === 'docked' && view() !== 'days' && view() !== list ? '' : undefined,
  });

  return {
    parts: {
      root: () => ({
        class: DATE_PICKER_CLASS.calendar,
        'data-view': view(),
        'data-variant': variant(),
      }),
      header: () => ({ class: 'rio-date-picker__header' }),
      menuGroup: () => ({ class: 'rio-date-picker__menu-group' }),
      monthButton: () =>
        listButton('months', formatMessage(messages().chooseMonth, { month: formatMonthLong() })),
      monthLabel: () => ({
        class: 'rio-date-picker__month-label',
        // One to a line, which the stylesheet lays out unseen, for the longest one's width
        'data-months': MONTHS.map((month) => shortMonth(`2026-${zeroPad(month)}`)).join('\n'),
      }),
      yearButton: () =>
        listButton(
          'years',
          formatMessage(messages().chooseYear, {
            year: variant() === 'docked' ? props().month.slice(0, 4) : formatMonthYear(),
          }),
        ),
      ...arrowParts,
      dropdownIcon: () => ({ class: 'rio-date-picker__dropdown-icon', 'aria-hidden': 'true' }),
      touch: touchPart,
      grid: (month) => ({
        class: 'rio-date-picker__grid',
        role: 'grid',
        'aria-label': monthYearName(pageMonth(month), locale()),
        // The months beside the one shown come into view under a swipe; out of reach till shown.
        inert: isShown(month) ? undefined : '',
        'data-current': paged() && isShown(month) ? '' : undefined,
      }),
      weekday: (day) => ({
        class: 'rio-date-picker__weekday',
        scope: 'col',
        abbr: weekdayName(day, 'long', locale()),
      }),
      weekdays: () => ({ class: 'rio-date-picker__weekdays', 'aria-hidden': 'true' }),
      weekdayLabel: () => ({ class: 'rio-date-picker__weekday' }),
      pages: () => ({ class: 'rio-date-picker__pages' }),
      cell: (date, month) => ({
        class: 'rio-date-picker__cell',
        'aria-selected': date === props().selected && inMonth(date, month) ? 'true' : undefined,
      }),
      day: (date, month) => {
        const p = props();
        const shown = inMonth(date, month);
        return {
          ...dayPart(date, {
            locale: locale(),
            today: today(),
            // The focused date, in the month shown; the arrow keys move it.
            focusable: date === p.focused && shown && isShown(month),
            disabled: isDisabled(date),
            selected: date === p.selected,
          }),
          'data-outside': shown ? undefined : '',
        };
      },
      list: () => ({
        class: 'rio-date-picker__list',
        'data-list': view(),
      }),
      monthOption: (month) => {
        const shown = Number(props().month.slice(5));
        const target = `${props().month.slice(0, 4)}-${zeroPad(month)}`;
        return {
          class: 'rio-date-picker__option rio-state-layer rio-focus-ring',
          type: 'button',
          tabindex: month === shown ? '0' : '-1',
          'aria-current': month === shown ? 'true' : undefined,
          'aria-disabled': monthReachable(target) ? undefined : 'true',
          'data-month': String(month),
          'data-selected': month === shown ? '' : undefined,
        };
      },
      yearOption: (year) => {
        const shown = Number(props().month.slice(0, 4));
        return {
          class: 'rio-date-picker__option rio-state-layer rio-focus-ring',
          type: 'button',
          tabindex: year === shown ? '0' : '-1',
          'aria-current': year === shown ? 'true' : undefined,
          'data-year': String(year),
          'data-selected': year === shown ? '' : undefined,
        };
      },
    },
    view,
    showsDays: () => view() === 'days',
    showsDockedHeader: () => variant() === 'docked',
    showsModalHeader: () => variant() !== 'docked',
    arrow(name) {
      const part = arrowParts[name]();
      return {
        label: part['aria-label']!,
        variant: 'standard',
        ...ARROWS[name],
        disabled: part.disabled !== undefined,
        attrs: { class: part.class! },
      };
    },
    showsGrid: () => view() === 'days' && !paged(),
    showsPages: paged,
    showsList: () => view() !== 'days',
    pages() {
      const { month } = props();
      if (!paged()) return [month];
      const around = [-1, 1].map((by) => shiftMonth(month, by));
      return [
        ...(monthReachable(around[0]!) ? [around[0]!] : []),
        month,
        ...(monthReachable(around[1]!) ? [around[1]!] : []),
      ];
    },
    weekdays: () => weekdaysFrom(props().firstDayOfWeek ?? firstDayOfWeek(locale())),
    weekdayText: (day) => weekdayName(day, 'narrow', locale()),
    inViewAt: (offset) => (offset ? shiftMonth(props().month, offset) : undefined),
    weeks: (month) =>
      monthGrid(pageMonth(month), props().firstDayOfWeek ?? firstDayOfWeek(locale())),
    showsDay: (date, month) => variant() === 'docked' || inMonth(date, month),
    dayText: (date) => formatNumber(Number(date.slice(8)), locale()),
    monthText: () => shortMonth(props().month),
    yearText: () =>
      variant() === 'docked'
        ? formatNumber(Number(props().month.slice(0, 4)), locale())
        : formatMonthYear(),
    yearOptionText: (year) => formatNumber(year, locale()),
    months: () => [...MONTHS],
    monthName: (month) => formatDate(`2026-${zeroPad(month)}-01`, locale(), { month: 'long' }),
    years: () => {
      const [from, to] = yearRange();
      return Array.from({ length: to - from + 1 }, (_, index) => from + index);
    },
    isDisabled,
    goMonths,
    toggleView: (list) => options.onViewChange(view() === list ? 'days' : list),
    chooseMonth: (month) => {
      const target = `${props().month.slice(0, 4)}-${zeroPad(month)}`;
      if (monthReachable(target)) showMonth(target);
    },
    chooseYear: (year) => {
      const month = `${zeroPad(year, 4)}${props().month.slice(4)}`;
      const { min, max } = props();
      // The same month in that year, or the nearest one that can be reached
      showMonth(
        min && month < monthOf(min)
          ? monthOf(min)
          : max && month > monthOf(max)
            ? monthOf(max)
            : month,
      );
    },
    handleDayClick(date) {
      if (isDisabled(date)) return;
      focusDate(date);
      options.onSelect(date, false);
    },
    keyTarget: (key, shift, from, rtl) =>
      calendarKeyTarget(key, shift, from, rtl, props().min, props().max),
    focusDate,
  };

  /** The month and year in the header: of the month most in view, while the months move */
  function formatMonthYear() {
    return monthYearName(props().inView ?? props().month, locale());
  }
  function formatMonthLong() {
    return formatDate(firstOfMonth(props().month), locale(), { month: 'long' });
  }
}

// The field, and what it reads

/** What `readDateInput` makes of typed text */
export type DateInputResult =
  | { value: string | undefined; error?: undefined }
  | { value?: undefined; error: string };

export interface DateInputRules {
  locale: string;
  messages: DatePickerMessages;
  min?: string;
  max?: string;
  isDateDisabled?: (date: string) => boolean;
}

/** The numeric format a language writes dates in, as a hint such as MM/DD/YYYY */
export const dateInputPattern = (locale: string, messages: DatePickerMessages) =>
  writePattern(dateFormat(locale), {
    year: messages.formatYear,
    month: messages.formatMonth,
    day: messages.formatDay,
  });

/** Writes a date as the field shows it, such as 11/27/2026. */
export const writeDateInput = (date: string | undefined, locale: string) =>
  date && isIsoDate(date) ? writeDate(date, dateFormat(locale)) : '';

/**
 * Reads what was typed in a date field: no text is no date, and text that isn't a date that can be
 * chosen comes back with the error to show.
 */
export function readDateInput(text: string, rules: DateInputRules): DateInputResult {
  if (!text.trim()) return { value: undefined };
  const date = readDate(text, dateFormat(rules.locale));
  const { messages, min, max } = rules;
  if (!date) {
    return {
      error: formatMessage(messages.invalidFormat, {
        format: dateInputPattern(rules.locale, messages),
      }),
    };
  }
  if (min && date < min) {
    return { error: formatMessage(messages.beforeMin, { min: writeDateInput(min, rules.locale) }) };
  }
  if (max && date > max) {
    return { error: formatMessage(messages.afterMax, { max: writeDateInput(max, rules.locale) }) };
  }
  if (rules.isDateDisabled?.(date)) return { error: messages.unavailable };
  return { value: date };
}

/**
 * The modal picker's headline: the date chosen so far, such as Fri, Nov 27, or what stands for none
 */
export const dateHeadline = (
  date: string | undefined,
  locale: string,
  messages: DatePickerMessages,
  mode: DatePickerMode,
) =>
  date && isIsoDate(date)
    ? formatDate(date, locale, { weekday: 'short', month: 'short', day: 'numeric' })
    : mode === 'calendar'
      ? messages.noDateSelected
      : messages.noDateEntered;

/**
 * The date a calendar opens on: the selected one, or else today, kept within `min` and `max`.
 */
export const initialFocus = (
  selected: string | undefined,
  min?: string,
  max?: string,
  today = personsToday(),
) => clampDate(selected && isIsoDate(selected) ? selected : today, min, max);

// What a picker keeps while it is used

/** The state an adapter keeps for a picker, which the picker asks to change with `onStateChange` */
export interface DatePickerState {
  /** The date chosen in the calendar so far; the value changes on OK. */
  draft?: string;
  /** The month the calendar shows, `YYYY-MM` */
  month: string;
  /** The months the full-screen dialog's calendar renders, one under another, `YYYY-MM` */
  firstMonth: string;
  lastMonth: string;
  /** The date that takes the focus in the calendar */
  focused: string;
  view: CalendarView;
  /** The text in the date field */
  text: string;
  /** Why the text in the field isn't a date that can be chosen, shown as its error */
  textError?: string;
  /** The modal dialog's mode */
  mode: DatePickerMode;
  /**
   * Whether the picker's last opening came from the keyboard, so the focus goes into the calendar.
   * Opening starts the rest of the state afresh, and leaves this.
   */
  focusOnOpen?: boolean;
}

/** What every picker takes, of a date or of a range */
export interface PickerBase {
  // The adapter owns it.
  /** Whether the calendar or the dialog is shown */
  open?: boolean;
  /** The earliest date that can be chosen, `YYYY-MM-DD` */
  min?: string;
  /** The latest date that can be chosen, `YYYY-MM-DD` */
  max?: string;
  // The adapter resolves it.
  /** The language the picker is written in, which also starts the week */
  locale: string;
  /** A Clear button at the start of the buttons, which empties the date or the range */
  clearable?: boolean;
  /**
   * The theme color it takes in place of primary and secondary container: `'secondary'`,
   * `'tertiary'`, `'error'`, or a static color of the theme. Without it, the spec's. Its buttons
   * take it too.
   */
  color?: AccentColor;
}

/** What a picker of one date takes */
interface DatePickerBase extends PickerBase {
  // The adapter owns it.
  /** The date, `YYYY-MM-DD` */
  value?: string;
}

/** What a picker's dialog takes, of a date or of a range */
export interface PickerDialogBase extends PickerBase {
  /**
   * What each opening starts in: the calendar, or the text input, for dates far away, such as a
   * date of birth. Defaults to `'calendar'`.
   */
  initialMode?: DatePickerMode;
}

interface PickerCallbacks {
  /** Makes dates unavailable, besides those outside `min` and `max`. */
  isDateDisabled?: (date: string) => boolean;
  messages: () => DatePickerMessages;
  /** The state the adapter keeps for the picker */
  state: () => DatePickerState;
  /** Called with the requested date. */
  onChange: (value: string | undefined) => void;
  /** Called with the requested `open`. */
  onOpenChange: (open: boolean) => void;
  /** Asks to change part of the state. */
  onStateChange: (state: Partial<DatePickerState>) => void;
}

/** The state a picker starts from, and goes back to as it opens */
export const initialDatePickerState = (
  value: string | undefined,
  locale: string,
  limits: { min?: string; max?: string } = {},
): DatePickerState => {
  const focused = initialFocus(value, limits.min, limits.max);
  return {
    draft: value,
    month: monthOf(focused),
    ...monthsAround(focused, limits.min, limits.max),
    focused,
    view: 'days',
    text: writeDateInput(value, locale),
    textError: undefined,
    mode: 'calendar',
  };
};

/** Reads a picker's typed date, within its `min` and `max` and the dates it makes unavailable */
export const readPickerDate = (
  text: string,
  props: PickerBase,
  messages: DatePickerMessages,
  isDateDisabled?: (date: string) => boolean,
) =>
  readDateInput(text, {
    locale: props.locale,
    messages,
    min: props.min,
    max: props.max,
    isDateDisabled,
  });

/** No autofill on a date field's input */
const NO_AUTOFILL = { autocomplete: 'off' } as const;

/**
 * A dialog's text field: its label, outlined, the format as its placeholder and supporting text,
 * its error, and no autofill on its input
 */
export const dateField = (
  label: string,
  locale: string,
  messages: DatePickerMessages,
  error: string | undefined,
): DialogDateField => {
  const pattern = dateInputPattern(locale, messages);
  return {
    label,
    variant: 'outlined',
    placeholder: pattern,
    supportingText: pattern,
    error: error !== undefined,
    errorText: error,
    ...NO_AUTOFILL,
  };
};

/** What the actions of a picker do, which the docked one and the dialog share */
const pickerActions = (props: () => DatePickerBase, options: PickerCallbacks) => {
  const read = (text: string) =>
    readPickerDate(text, props(), options.messages(), options.isDateDisabled);
  const close = () => options.onOpenChange(false);
  const confirm = () => {
    const draft = options.state().draft;
    if (draft !== props().value) options.onChange(draft);
    close();
  };
  return {
    read,
    close,
    confirm,
    clear() {
      if (props().value !== undefined) options.onChange(undefined);
      options.onStateChange({ draft: undefined, text: '', textError: undefined });
      close();
    },
    /** A date chosen in the calendar, which `confirm` also confirms, as Enter does */
    select(date: string, andConfirm: boolean) {
      options.onStateChange({ draft: date });
      if (andConfirm) {
        if (date !== props().value) options.onChange(date);
        close();
      }
    },
    /** Starts afresh from the value: call it when the picker opens. */
    opened(state: Partial<DatePickerState> = {}) {
      options.onStateChange({
        ...initialDatePickerState(props().value, props().locale, props()),
        ...state,
      });
    },
  };
};

// The field, with the docked calendar or the dialog

export interface DatePickerProps extends DatePickerBase {
  /** `'docked'` shows the calendar below the field; `'modal'`, in a dialog. Defaults to docked. */
  variant?: DatePickerVariant;
  /** The field's look. Defaults to `'outlined'`, as the docked picker's spec has it. */
  fieldVariant?: TextFieldVariant;
  /** Submits the date with a form under this name, as `YYYY-MM-DD`. */
  name?: string;
  disabled?: boolean;
  /** Text below the field, in place of the date format, such as MM/DD/YYYY */
  supportingText?: string;
  /** The app's own error */
  error?: boolean;
  errorText?: string;
}

export interface DatePickerOptions extends PickerCallbacks {
  props: () => DatePickerProps;
  /**
   * Whether a disabled `<fieldset>` around it disables it, as `attachFieldset` reports it. The
   * browser disables its field and its buttons by itself.
   */
  fieldsetDisabled?: () => boolean;
}

export interface DatePickerParts {
  /** Holds the field, the hidden input for forms, and the docked calendar or the dialog */
  root: () => PartAttrs;
  /**
   * Holds the text field (`textFieldSkeleton`), with the calendar button in its trailing icon. A
   * press on it opens the calendar (`handleFieldClick`).
   */
  field: () => PartAttrs;
  /** A hidden `<input>` that submits the date with a form, as `YYYY-MM-DD` */
  formValue: () => PartAttrs;
  /** Docked: the calendar below the field, shown in the top layer */
  menu: () => PartAttrs;
  /** Modal: holds the dialog (`datePickerDialogSkeleton`) */
  modal: () => PartAttrs;
  /** The text buttons under a calendar: Clear, when `showsClear`, then Cancel and OK */
  actions: () => PartAttrs;
}

type DatePickerWhen = 'submits' | 'docked' | 'modal';

/** A date picker's markup: the field, the input for forms, and the docked calendar or the dialog */
export const datePickerSkeleton: PartNode<
  'root' | 'field' | 'formValue' | 'menu' | 'modal',
  DatePickerWhen
> = {
  part: 'root',
  tag: 'div',
  children: [
    { part: 'field', tag: 'div', content: true },
    { part: 'formValue', tag: 'input', when: 'submits' },
    // While open, the calendar (`calendarSkeleton`) and the actions
    { part: 'menu', tag: 'div', when: 'docked', content: true },
    { part: 'modal', tag: 'div', when: 'modal', content: true },
  ],
};

/** The text field's props, as the picker gives them */
export interface DateFieldProps {
  placeholder: string;
  supportingText: string;
  error: boolean;
  errorText: string | undefined;
}

/** A text field in a picker's dialog: its label and look besides the text field's props */
export interface DialogDateField extends DateFieldProps {
  label: string;
  variant: TextFieldVariant;
  /** No autofill on its input */
  autocomplete: 'off';
}

export interface DatePickerApi extends Record<DatePickerWhen, () => boolean> {
  parts: DatePickerParts;
  /** Whether the docked calendar has a Clear button */
  showsClear: () => boolean;
  /** Whether the docked calendar's buttons show: with its days, not its month or year list */
  showsActions: () => boolean;
  /** The text field's placeholder, supporting text, and error */
  field: () => DateFieldProps;
  /** The attributes the field's input takes unless the app gives its own: no autofill */
  fieldInput: () => PartAttrs;
  /** The text field's variant */
  fieldVariant: () => TextFieldVariant;
  /** The field's trailing icon button, which opens the calendar and says whether it is open */
  calendarButton: () => InnerButton<'standard'>;
  /** The Clear, Cancel, and OK text buttons, among the actions */
  clearButton: () => InnerButton<'text'>;
  cancelButton: () => InnerButton<'text'>;
  confirmButton: () => InnerButton<'text'>;
  /** Whether the last opening came from the keyboard, so the focus goes into the calendar */
  focusOnOpen: () => boolean;
  /**
   * Attach to the field's `click`: a press opens the calendar, with the focus left in the field.
   */
  handleFieldClick: (event: { detail: number; target: EventTarget | null }) => void;
  /** Attach to the field input's `keydown`: Enter reads the text and closes; Alt+Down opens. */
  handleFieldKeydown: (event: { key: string; altKey: boolean; preventDefault(): void }) => void;
  /** The calendar button's click: it opens the calendar with the focus in, or closes it. */
  toggle: () => void;
  /** The field's text changed as the person typed. */
  textInput: (text: string) => void;
  /** Reads the field's text: call it on the input's `change`. */
  commitText: () => void;
  /** The value or the language changed: the field writes it afresh. */
  valueChanged: () => void;
  /** `disabled` changed: an open calendar or dialog closes as it is disabled, as Cancel does. */
  disabledChanged: () => void;
  /**
   * What `fieldsetDisabled` tells changed, or the picker opened: call it once that is rendered. A
   * disabled `<fieldset>` disables the buttons in the calendar or dialog too, so it closes,
   * whoever opened it.
   */
  fieldsetChanged: () => void;
  /** The calendar or dialog opened, by the picker or the app: it starts from the value. */
  opened: () => void;
  select: (date: string, confirm: boolean) => void;
  /** OK */
  confirm: () => void;
  /** Cancel, and Escape, a press outside, or the focus leaving */
  cancel: () => void;
  clear: () => void;
}

export const datePickerDefaults = {
  open: false,
  variant: 'docked',
  fieldVariant: 'outlined',
} satisfies Pick<Required<DatePickerProps>, 'open' | 'variant' | 'fieldVariant'>;

/** A date picker: a field, with its calendar docked below it or in a dialog */
export function createDatePicker(options: DatePickerOptions): DatePickerApi {
  const props = () => resolveProps(datePickerDefaults, options.props());
  const variant = () => props().variant;
  const actions = pickerActions(props, options);
  const disabled = () => !!props().disabled || !!options.fieldsetDisabled?.();
  const show = (fromKeyboard: boolean) => {
    if (disabled() || props().open) return;
    options.onStateChange({ focusOnOpen: fromKeyboard });
    options.onOpenChange(true);
  };
  const commitText = () => {
    const result = actions.read(options.state().text);
    if (result.error !== undefined) {
      options.onStateChange({ textError: result.error });
      return;
    }
    if (result.value !== props().value) options.onChange(result.value);
    options.onStateChange({
      text: writeDateInput(result.value, props().locale),
      textError: undefined,
    });
  };

  return {
    docked: () => variant() === 'docked',
    modal: () => variant() === 'modal',
    submits: () => !!props().name,
    showsClear: () => !!props().clearable,
    showsActions: () => options.state().view === 'days',
    parts: {
      root: () => ({
        class: 'rio-date-picker',
        'data-variant': variant(),
        style: partStyle(accentVars(props().color)),
      }),
      field: () => ({ class: 'rio-date-picker__field' }),
      formValue: () => ({
        class: 'rio-date-picker__form-value',
        type: 'hidden',
        name: props().name,
        value: props().value ?? '',
        disabled: props().disabled ? '' : undefined,
      }),
      // In the top layer, where the accent from the root starts over (`base/accent.css`)
      menu: () => ({
        class: 'rio-date-picker__menu',
        role: 'dialog',
        'aria-label': options.messages().title,
        style: partStyle(accentVars(props().color)),
      }),
      modal: () => ({ class: 'rio-date-picker__modal' }),
      actions: () => ({ class: 'rio-date-picker__actions' }),
    },
    fieldVariant: () => props().fieldVariant,
    fieldInput: () => ({ ...NO_AUTOFILL }),
    field() {
      const p = props();
      const pattern = dateInputPattern(p.locale, options.messages());
      const textError = options.state().textError;
      return {
        placeholder: pattern,
        supportingText: p.supportingText ?? pattern,
        error: !!p.error || textError !== undefined,
        errorText: textError ?? p.errorText,
      };
    },
    calendarButton: () => ({
      label: options.messages().openCalendar,
      variant: 'standard',
      icon: 'calendar',
      attrs: {
        class: 'rio-date-picker__calendar-button',
        'aria-haspopup': 'dialog',
        'aria-expanded': String(!!props().open),
      },
    }),
    clearButton: () => ({ label: options.messages().clear, variant: 'text' }),
    cancelButton: () => ({ label: options.messages().cancel, variant: 'text' }),
    confirmButton: () => ({ label: options.messages().ok, variant: 'text' }),
    focusOnOpen: () => !!options.state().focusOnOpen,
    handleFieldClick(event) {
      // A click from the keyboard or assistive technology has no pointer behind it; the calendar
      // button opens it from there.
      const target = event.target as Element | null;
      if (event.detail === 0 || target?.closest?.('.rio-icon-button')) return;
      show(false);
    },
    handleFieldKeydown(event) {
      if (event.key === 'Enter') {
        commitText();
        if (props().open) actions.close();
      } else if (event.altKey && event.key === 'ArrowDown') {
        event.preventDefault();
        show(true);
      }
    },
    toggle: () => (props().open ? actions.close() : show(true)),
    textInput: (text) => options.onStateChange({ text }),
    commitText,
    valueChanged: () =>
      options.onStateChange({
        text: writeDateInput(props().value, props().locale),
        textError: undefined,
      }),
    disabledChanged() {
      if (props().disabled && props().open) actions.close();
    },
    fieldsetChanged() {
      if (options.fieldsetDisabled?.() && props().open) actions.close();
    },
    opened: () =>
      actions.opened({ text: options.state().text, textError: options.state().textError }),
    select: actions.select,
    confirm: actions.confirm,
    cancel: actions.close,
    clear: actions.clear,
  };
}

// The modal dialog

export interface DatePickerDialogProps extends DatePickerBase, PickerDialogBase {
  /**
   * `'basic'`, a basic dialog; `'full-screen'`, covering the window under a bar with a close
   * button and Save, its months one under another; or `'adaptive'`, full-screen in a compact
   * window, narrower than 600px, and basic in a wider one. Defaults to `'basic'`.
   */
  variant?: DialogVariant;
}

export interface DatePickerDialogOptions extends PickerCallbacks {
  props: () => DatePickerDialogProps;
  /**
   * Whether the content still shows, closed, until the closing motion ends (`onClosed`), as the
   * adapter keeps it. Without it, the content shows while `open`.
   */
  shown?: () => boolean;
  /** Whether the window is compact, as `attachDialog` reports it, for an adaptive picker */
  compact?: () => boolean;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
}

/** A date picker's dialog, or a range picker's: its markup, part by part */
export interface DatePickerDialogParts {
  /**
   * A `<dialog>`, with a dialog's container and motion (`rio-dialog`): a basic dialog's, or while
   * `fullScreen`, a full-screen one's
   */
  root: () => PartAttrs;
  /** Full-screen: holds the close icon button (`cancel`) and the Save text button (`confirm`) */
  bar: () => PartAttrs;
  /** The title, the headline, and the icon button that switches modes (`iconButtonSkeleton`) */
  header: () => PartAttrs;
  /**
   * Holds the calendar in the calendar mode: a date picker's month calendar (`calendarSkeleton`),
   * or, while `fullScreen` and in a range picker, the months one under another
   * (`rangeCalendarSkeleton`)
   */
  calendar: () => PartAttrs;
  /** Holds the title message, which names the dialog */
  title: () => PartAttrs;
  /** Holds `headline()`, announced as it changes */
  headline: () => PartAttrs;
  divider: () => PartAttrs;
  /** Holds the text field, or a range picker's start and end fields, in the text input mode */
  input: () => PartAttrs;
  /** Clear, when `showsClear`, then Cancel and OK */
  actions: () => PartAttrs;
}

type DatePickerDialogWhen = 'showsContent' | 'calendarMode' | 'inputMode' | 'showsBar';

/**
 * A date picker's dialog, or a range picker's. Its content renders from opening until the closing
 * motion ends.
 */
export const datePickerDialogSkeleton: PartNode<
  'root' | 'bar' | 'header' | 'divider' | 'calendar' | 'input' | 'actions',
  DatePickerDialogWhen
> = {
  part: 'root',
  tag: 'dialog',
  children: [
    // The close icon button and Save (`iconButtonSkeleton`, `buttonSkeleton`)
    { part: 'bar', tag: 'div', when: 'showsBar', content: true },
    { part: 'header', tag: 'div', when: 'showsContent', content: true },
    { part: 'divider', tag: 'div', when: 'showsContent' },
    { part: 'calendar', tag: 'div', when: 'calendarMode', content: true },
    // The text field or fields (`textFieldSkeleton`)
    { part: 'input', tag: 'div', when: 'inputMode', content: true },
    // The buttons
    { part: 'actions', tag: 'div', when: 'showsContent', content: true },
  ],
};

/** What a date picker's dialog and a range picker's share */
export interface PickerDialogApi extends Record<DatePickerDialogWhen, () => boolean> {
  parts: DatePickerDialogParts;
  /** Whether it shows full-screen: a full-screen picker, or an adaptive one in a compact window */
  fullScreen: () => boolean;
  showsClear: () => boolean;
  /** The title, which names the dialog (`title` part) */
  title: () => string;
  /** The label of the button that switches modes */
  modeButtonLabel: () => string;
  /** Whether the mode button shows the edit icon, to type the date, rather than the calendar one */
  showsEditIcon: () => boolean;
  /** The full-screen bar's close button, which cancels, and its Save text button */
  closeButton: () => InnerButton<'standard'>;
  saveButton: () => InnerButton<'text'>;
  /** The button that switches modes (`modeButtonLabel`, `showsEditIcon`) */
  modeButton: () => InnerButton<'standard'>;
  /** The Clear, Cancel, and OK text buttons, among the actions */
  clearButton: () => InnerButton<'text'>;
  cancelButton: () => InnerButton<'text'>;
  confirmButton: () => InnerButton<'text'>;
  /** Attach to the text fields' inputs' `keydown`: Enter confirms. */
  handleFieldKeydown: (event: { key: string; preventDefault(): void }) => void;
  /**
   * The date or the range chosen so far, such as Fri, Nov 27, or Aug 17 – Aug 23, with words for
   * what isn't chosen yet
   */
  headline: () => string;
  /** Switches between the calendar and the text input, carrying the date or the range across. */
  switchMode: () => void;
  /** The dialog opened, by the app or a field: it starts from the value, in `initialMode`. */
  opened: () => void;
  /**
   * A date chosen in the calendar. With `confirm`, a date that completes the choice, a date or the
   * end of a range, also confirms it, as Enter does.
   */
  select: (date: string, confirm: boolean) => void;
  /** OK, and Save: in the text input, reads the text first, and stays open on an error. */
  confirm: () => void;
  /** Cancel, and the close button */
  cancel: () => void;
  clear: () => void;
}

/** What `pickerDialog` builds: the API but what the date's and the range's dialogs do apart */
type PickerDialogShared = Omit<
  PickerDialogApi,
  'headline' | 'switchMode' | 'opened' | 'select' | 'clear'
>;

/** What `pickerDialog` builds the shared API from */
export interface PickerDialogSetup {
  /** The props, with their defaults */
  props: () => PickerDialogBase & { variant: DialogVariant };
  mode: () => DatePickerMode;
  messages: () => DatePickerMessages;
  id: string;
  shown?: () => boolean;
  compact?: () => boolean;
  /** The root's classes */
  rootClass: string;
  /** The title, which names the dialog */
  title: () => string;
  /** OK, as the dialog reads it */
  confirm: () => void;
  onOpenChange: (open: boolean) => void;
}

/** The API a date picker's dialog and a range picker's share */
export function pickerDialog(setup: PickerDialogSetup): PickerDialogShared {
  const ids = { title: `${setup.id}-title`, headline: `${setup.id}-headline` };
  const { props, mode, messages } = setup;
  /** From opening until the closing motion ends */
  const showsContent = () => !!props().open || !!setup.shown?.();
  const fullScreen = () => showsFullScreen(props().variant, setup.compact?.());
  const modeButtonLabel = () =>
    mode() === 'calendar' ? messages().switchToInput : messages().switchToCalendar;
  return {
    showsContent,
    calendarMode: () => showsContent() && mode() === 'calendar',
    inputMode: () => showsContent() && mode() === 'input',
    showsBar: () => showsContent() && fullScreen(),
    showsClear: () => !!props().clearable,
    fullScreen,
    parts: {
      root: () => ({
        class: setup.rootClass,
        // Named by its title while the title renders
        'aria-labelledby': showsContent() ? ids.title : undefined,
        'data-mode': mode(),
        'data-full-screen': fullScreen() ? '' : undefined,
        style: partStyle(accentVars(props().color)),
      }),
      bar: () => ({ class: 'rio-date-picker-dialog__bar' }),
      header: () => ({ class: 'rio-date-picker-dialog__header' }),
      calendar: () => ({ class: 'rio-date-picker-dialog__calendar' }),
      title: () => ({ class: 'rio-date-picker-dialog__title', id: ids.title }),
      headline: () => ({
        class: 'rio-date-picker-dialog__headline',
        id: ids.headline,
        'aria-live': 'polite',
      }),
      divider: () => ({ class: 'rio-date-picker-dialog__divider', 'aria-hidden': 'true' }),
      input: () => ({ class: 'rio-date-picker-dialog__input' }),
      actions: () => ({ class: 'rio-date-picker__actions' }),
    },
    title: setup.title,
    modeButtonLabel,
    showsEditIcon: () => mode() === 'calendar',
    closeButton: () => ({ label: messages().close, variant: 'standard', icon: 'close' }),
    saveButton: () => ({ label: messages().save, variant: 'text' }),
    modeButton: () => ({
      label: modeButtonLabel(),
      variant: 'standard',
      icon: mode() === 'calendar' ? 'edit' : 'calendar',
    }),
    clearButton: () => ({ label: messages().clear, variant: 'text' }),
    cancelButton: () => ({ label: messages().cancel, variant: 'text' }),
    confirmButton: () => ({ label: messages().ok, variant: 'text' }),
    handleFieldKeydown(event) {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      setup.confirm();
    },
    confirm: setup.confirm,
    cancel: () => setup.onOpenChange(false),
  };
}

export interface DatePickerDialogApi extends PickerDialogApi {
  /** The text field, in the text input mode */
  field: () => DialogDateField;
  textInput: (text: string) => void;
  /**
   * Call it when `fullScreen` changes: the calendar shown in its place opens on the date that takes
   * the focus.
   */
  fullScreenChanged: () => void;
}

export const datePickerDialogDefaults = {
  open: false,
  variant: 'basic',
  initialMode: 'calendar',
} satisfies Pick<Required<DatePickerDialogProps>, 'open' | 'variant' | 'initialMode'>;

/** A date picker's dialog: its calendar or its text field, its headline, and its buttons */
export function createDatePickerDialog(options: DatePickerDialogOptions): DatePickerDialogApi {
  const props = () => resolveProps(datePickerDialogDefaults, options.props());
  const state = () => options.state();
  const actions = pickerActions(props, options);
  const confirm = () => {
    if (state().mode === 'input') {
      const result = actions.read(state().text);
      if (result.error !== undefined) {
        options.onStateChange({ textError: result.error });
        return;
      }
      if (result.value !== props().value) options.onChange(result.value);
      actions.close();
      return;
    }
    actions.confirm();
  };

  return {
    ...pickerDialog({
      props,
      mode: () => state().mode,
      messages: options.messages,
      id: options.id,
      shown: options.shown,
      compact: options.compact,
      rootClass: 'rio-dialog rio-date-picker-dialog',
      title: () => options.messages().title,
      confirm,
      onOpenChange: options.onOpenChange,
    }),
    headline: () => dateHeadline(state().draft, props().locale, options.messages(), state().mode),
    field: () =>
      dateField(
        options.messages().fieldLabel,
        props().locale,
        options.messages(),
        state().textError,
      ),
    switchMode() {
      if (state().mode === 'calendar') {
        options.onStateChange({
          mode: 'input',
          text: writeDateInput(state().draft, props().locale),
          textError: undefined,
        });
        return;
      }
      const result = actions.read(state().text);
      const date = result.error === undefined ? result.value : undefined;
      options.onStateChange({
        mode: 'calendar',
        ...(date
          ? { draft: date, focused: date, month: monthOf(date), view: 'days' as const }
          : {}),
      });
    },
    textInput: (text) => options.onStateChange({ text }),
    opened: () => actions.opened({ mode: props().initialMode }),
    fullScreenChanged() {
      const { focused } = state();
      options.onStateChange({
        month: monthOf(focused),
        view: 'days',
        ...monthsAround(focused, props().min, props().max),
      });
    },
    select: actions.select,
    clear: actions.clear,
  };
}
