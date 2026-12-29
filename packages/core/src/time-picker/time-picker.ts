import { accentVars, type AccentColor } from '../accent/accent';
import { resolveProps } from '../utils/object';
import { partStyle } from '../utils/style';
import { formatNumber } from '../utils/intl';
import { formatMessage, type TimePickerMessages } from '../locale/messages';
import type { InnerButton, KeyEvent, PartAttrs, PartNode } from '../parts';
import type { ScrollFieldProps, ScrollFieldValue } from '../scroll-field/scroll-field';
import {
  dayPeriods,
  hour12,
  hour24,
  hourCycleOf,
  isPm,
  parseTime,
  writeTime,
  type HourCycle,
  type Time,
} from './time';
import { zeroPad } from '../utils/number';

/** Which way the dial picker lays out: on its own from the window, or fixed */
export const TIME_PICKER_LAYOUTS = ['auto', 'vertical', 'horizontal'] as const;
export type TimePickerLayout = (typeof TIME_PICKER_LAYOUTS)[number];

/** The pickers a dialog can show beside the text input: the dial, or the scroll fields */
export const TIME_PICKER_KINDS = ['dial', 'scroll'] as const;
export type TimePickerKind = (typeof TIME_PICKER_KINDS)[number];

/** What a time picker shows: its dial or scroll fields, or the text input */
export type TimePickerMode = 'picker' | 'input';

/** The field the dial sets */
export type TimeSelection = 'hour' | 'minute';

/** The state an adapter keeps for a time picker, which it asks to change with `onStateChange` */
export interface TimePickerState {
  /** The time chosen so far, `HH:MM`; the dialog's value changes on OK. */
  draft?: string;
  /** The half of the day, on a 12-hour clock without a time yet */
  pm: boolean;
  /** What the text fields hold, as typed */
  hourText: string;
  minuteText: string;
  /** The field whose text isn't a time; the error under the fields says why. */
  invalid?: TimeSelection;
  /** Which field the dial sets */
  selection: TimeSelection;
  /** The picker, or the text input */
  mode: TimePickerMode;
  /** The number nearest a pointer that hovers over the dial, which shows its hover state */
  hovered?: number;
}

export interface TimePickerProps {
  // The adapter owns it.
  /** The time, `HH:MM` on a 24-hour clock */
  value?: string;
  /**
   * The theme color it takes in place of primary and primary container: `'secondary'`,
   * `'tertiary'`, `'error'`, or a static color of the theme. Without it, the spec's. Its buttons
   * take it too.
   */
  color?: AccentColor;
  /**
   * On the page: not focusable, and its time doesn't change. The dialog has none, as what opens it
   * does. Defaults to false.
   */
  disabled?: boolean;
  // The adapter owns it.
  /** The dialog's `open` */
  open?: boolean;
  // The adapter resolves it.
  /** The language the picker is written in, which also sets the clock */
  locale: string;
  /** Overrides the language's clock: 12 hours with AM and PM, or 24. */
  hourCycle?: HourCycle;
  /**
   * The dialog's: the dial beside the fields, or below them. Defaults to `'auto'`, from the
   * window's height.
   */
  layout?: TimePickerLayout;
  /**
   * The dialog's picker, which switches to the text input: the dial, or scroll fields. Defaults to
   * `'dial'`.
   */
  picker?: TimePickerKind;
  /**
   * What each opening of the dialog starts in: the picker, or the text input. Defaults to
   * `'picker'`.
   */
  initialMode?: TimePickerMode;
}

export interface TimePickerOptions {
  props: () => TimePickerProps;
  /**
   * `'inline'` is the text input on the page; `'scroll'`, the scroll fields on the page, which
   * switch to the text input; `'dialog'`, the modal, with the dial or the scroll fields.
   */
  variant: 'inline' | 'scroll' | 'dialog';
  messages: () => TimePickerMessages;
  state: () => TimePickerState;
  /** An id unique in the document, from which the ids of its parts are made */
  id: string;
  /** Called with the requested time. */
  onChange: (value: string | undefined) => void;
  /** Called with the requested `open` (the dialog). */
  onOpenChange?: (open: boolean) => void;
  onStateChange: (state: Partial<TimePickerState>) => void;
  /**
   * The dialog's: whether its content still shows, closed, until the closing motion ends
   * (`onClosed`), as the adapter keeps it. Without it, the content shows while `open`.
   */
  shown?: () => boolean;
}

/** A number on the dial */
export interface DialItem {
  /** The hour (0 to 23) or minute (0 to 59) it sets */
  value: number;
  /** What it shows, or nothing for a minute between the fives */
  label: string;
  /** Where it sits, clockwise from the top, in degrees */
  angle: number;
  /** The inner ring holds 12 to 23 on a 24-hour clock. */
  inner: boolean;
}

/**
 * The classes the picker's DOM behavior selects on (`interaction.ts`), as its parts write them: one
 * place for both.
 */
export const TIME_PICKER_CLASS = {
  input: 'rio-time-picker__input',
  scroll: 'rio-time-picker__scroll',
  periodButton: 'rio-time-picker__period-button',
  dial: 'rio-time-picker__dial',
  number: 'rio-time-picker__number',
} as const;

export interface TimePickerParts {
  /** Inline: the picker. Dialog: a `<dialog>` with a basic dialog's container and motion. */
  root: () => PartAttrs;
  /** The fields and the period, and in the dialog's dial mode, the dial beside or below them */
  body: () => PartAttrs;
  /** The hour field, the separator, and the minute field */
  fields: () => PartAttrs;
  /**
   * On the dial, a toggle button; on the scroll fields, a scroll field's root, with the props of
   * `scrollField`; in the text input, an `<input>`.
   */
  hourField: () => PartAttrs;
  separator: () => PartAttrs;
  minuteField: () => PartAttrs;
  /** In the text input, a field over its supporting text */
  unit: () => PartAttrs;
  /** In the text input, the supporting text under each field */
  hourLabel: () => PartAttrs;
  minuteLabel: () => PartAttrs;
  /** The AM and PM buttons, a radio group, on a 12-hour clock */
  period: () => PartAttrs;
  am: () => PartAttrs;
  pm: () => PartAttrs;
  /** Inside AM and PM, a target that reaches 48px past the 40px buttons */
  periodTouch: () => PartAttrs;
  /** On the page, the scroll fields' mode button (`iconButtonSkeleton`), under AM and PM */
  toggle: () => PartAttrs;
  /** The dial: a group of the numbers, over its face, with the selector's track and handle */
  dial: () => PartAttrs;
  dialTrack: () => PartAttrs;
  dialHandle: () => PartAttrs;
  dialCenter: () => PartAttrs;
  /** A number on the dial, a button, pressed when selected */
  dialItem: (item: DialItem) => PartAttrs;
  /** Holds `error()`, announced as it appears */
  error: () => PartAttrs;
  /** The mode button (`iconButtonSkeleton`), Cancel, and OK */
  actions: () => PartAttrs;
}

type TimePickerWhen =
  | 'showsPeriod'
  | 'showsDial'
  | 'showsScroll'
  | 'textInput'
  | 'showsToggle'
  | 'showsError'
  | 'showsContent';

/** A field of the text input: its `<input>`, and its supporting text */
const unitSkeleton = (
  field: 'hourField' | 'minuteField',
  label: 'hourLabel' | 'minuteLabel',
): PartNode<TimePickerPart, TimePickerWhen> => ({
  part: 'unit',
  tag: 'span',
  children: [
    { part: field, tag: 'input' },
    { part: label, tag: 'span', content: true },
  ],
});

const separatorSkeleton: PartNode<TimePickerPart, TimePickerWhen> = {
  part: 'separator',
  tag: 'span',
  content: true,
};

/** An AM or PM button, holding its text and the press target (`periodTouch`) */
const periodSkeleton = (part: 'am' | 'pm'): PartNode<TimePickerPart, TimePickerWhen> => ({
  part,
  tag: 'button',
  content: true,
});

const bodySkeleton: PartNode<TimePickerPart, TimePickerWhen> = {
  part: 'body',
  tag: 'div',
  when: 'showsContent',
  children: [
    // The fields, as the mode has them: the text input's...
    {
      part: 'fields',
      tag: 'div',
      when: 'textInput',
      children: [
        unitSkeleton('hourField', 'hourLabel'),
        separatorSkeleton,
        unitSkeleton('minuteField', 'minuteLabel'),
      ],
    },
    // ...the scroll fields (`scrollFieldSkeleton`, as `scrollField` gives their props), with
    // the separator between...
    { part: 'fields', tag: 'div', when: 'showsScroll', content: true },
    // ...or the dial's buttons, which choose what it sets.
    {
      part: 'fields',
      tag: 'div',
      when: 'showsDial',
      children: [
        { part: 'hourField', tag: 'button', content: true },
        separatorSkeleton,
        { part: 'minuteField', tag: 'button', content: true },
      ],
    },
    {
      part: 'period',
      tag: 'div',
      when: 'showsPeriod',
      children: [periodSkeleton('am'), periodSkeleton('pm')],
    },
    // The mode button
    { part: 'toggle', tag: 'div', when: 'showsToggle', content: true },
    // The track, the handle, the center, and the numbers
    { part: 'dial', tag: 'div', when: 'showsDial', content: true },
  ],
};

type TimePickerPart =
  | 'root'
  | 'body'
  | 'fields'
  | 'unit'
  | 'hourField'
  | 'hourLabel'
  | 'separator'
  | 'minuteField'
  | 'minuteLabel'
  | 'period'
  | 'am'
  | 'pm'
  | 'toggle'
  | 'dial'
  | 'error'
  | 'actions';

/** The time picker on the page: the text input, or the scroll fields */
export const timePickerSkeleton: PartNode<TimePickerPart, TimePickerWhen> = {
  part: 'root',
  tag: 'div',
  children: [bodySkeleton, { part: 'error', tag: 'div', when: 'showsError', content: true }],
};

/** The dialog; its content renders from opening until the closing motion ends. */
export const timePickerDialogSkeleton: PartNode<TimePickerPart, TimePickerWhen> = {
  part: 'root',
  tag: 'dialog',
  children: [
    bodySkeleton,
    { part: 'error', tag: 'div', when: 'showsError', content: true },
    // The mode button (`iconButtonSkeleton`), Cancel, and OK
    { part: 'actions', tag: 'div', when: 'showsContent', content: true },
  ],
};

export interface TimePickerApi extends Record<TimePickerWhen, () => boolean> {
  parts: TimePickerParts;
  /** The clock in use: the app's, or the language's */
  hourCycle: () => HourCycle;
  /** The hour field's text: the time's hour, as the clock counts it, or what was typed */
  hourText: () => string;
  minuteText: () => string;
  periodNames: () => [am: string, pm: string];
  /** The fields' names, for their labels in the text input */
  fieldNames: () => [hour: string, minute: string];
  /** The separator's text, between the hour and the minute */
  separatorText: () => string;
  /** The numbers on the dial for the field it sets */
  dialItems: () => DialItem[];
  /**
   * The hour's or the minute's scroll field: its value, its range, its name, and whether it is
   * disabled. It doesn't take typed text (`handleScrollEditing`).
   */
  scrollField: (field: TimeSelection) => ScrollFieldProps;
  /** The text of the error under the fields, or nothing */
  error: () => string;
  /** The label of the button that switches modes */
  modeButtonLabel: () => string;
  /**
   * The mode button's icon: a keyboard on the picker; in the text input, a clock back to the dial,
   * or a swipe back to the scroll fields.
   */
  modeButtonIcon: () => 'keyboard' | 'clock' | 'swipe';
  /** The button that switches modes (`modeButtonLabel`, `modeButtonIcon`) */
  modeButton: () => InnerButton<'standard'> & { disabled: boolean };
  /** The dialog's Cancel button */
  cancelButton: () => InnerButton<'text'>;
  /** The dialog's OK button */
  confirmButton: () => InnerButton<'text'>;
  /** The dial mode's hour and minute toggles */
  selectField: (selection: TimeSelection) => void;
  /** AM or PM chosen */
  selectPeriod: (pm: boolean) => void;
  /**
   * A number chosen on the dial. With `release`, by the pointer's release on an hour, the dial goes
   * on to the minutes.
   */
  dialPick: (value: number, release?: boolean) => void;
  /**
   * Attach to a number's `click`. A click without a pointer, as Enter, Space, and assistive
   * technology make, picks it; the pointer picks through the dial (`attachTimePicker`).
   */
  handleNumberClick: (event: { detail: number }, value: number) => void;
  /** A value the hour's or the minute's scroll field moved to */
  scrollPick: (field: TimeSelection, value: ScrollFieldValue) => void;
  /**
   * The number a pointer hovers nearest on the dial, or none (`attachTimePicker`'s
   * `onHoveredChange`)
   */
  hover: (value: number | undefined) => void;
  hourInput: (text: string) => void;
  minuteInput: (text: string) => void;
  /** Reads the text fields: call it on their `change`. */
  commitText: () => void;
  /**
   * Attach to the text fields' `keydown`. Enter reads them, and in the dialog confirms, as OK does.
   */
  handleFieldKeydown: (event: KeyEvent) => void;
  /** The mode button: the picker switches to the text input, or back. */
  switchMode: () => void;
  /**
   * Attach to the scroll fields' request to take typed text (their `onEditingChange`): they don't
   * take it, and the picker switches to the text input in their place.
   */
  handleScrollEditing: (editing: boolean) => void;
  /** The dialog opened: it starts from the value, in the initial mode, on the hour. */
  opened: () => void;
  /** The value or the language changed: the inline fields show it afresh. */
  valueChanged: () => void;
  confirm: () => void;
  cancel: () => void;
}

/** The state a time picker starts from */
export const initialTimePickerState = (value: string | undefined): TimePickerState => {
  const time = parseTime(value);
  return {
    draft: value,
    pm: time ? isPm(time.hour) : false,
    hourText: '',
    minuteText: '',
    invalid: undefined,
    selection: 'hour',
    mode: 'picker',
    hovered: undefined,
  };
};

export const timePickerDefaults = {
  disabled: false,
  open: false,
  picker: 'dial',
  layout: 'auto',
  initialMode: 'picker',
} satisfies Pick<
  Required<TimePickerProps>,
  'disabled' | 'open' | 'picker' | 'layout' | 'initialMode'
>;

/** A time picker: its parts, its decisions, its texts, its buttons, and its handlers */
export function createTimePicker(options: TimePickerOptions): TimePickerApi {
  const ids = { error: `${options.id}-error` };
  const props = () => resolveProps(timePickerDefaults, options.props());
  const state = () => options.state();
  const messages = () => options.messages();
  const dialog = options.variant === 'dialog';
  const scroll = options.variant === 'scroll';
  const disabled = () => !dialog && props().disabled;
  const cycle = (): HourCycle => props().hourCycle ?? hourCycleOf(props().locale);
  const number = (value: number) => formatNumber(value, props().locale);
  const twoDigits = (value: number) => (value < 10 ? number(0) : '') + number(value);
  /** The time the fields show: the draft in the dialog, the value inline */
  const shown = (): Time | undefined => parseTime(dialog ? state().draft : props().value);
  const kind = (): TimePickerKind => (scroll ? 'scroll' : props().picker);
  /** What shows: the dial, the scroll fields, or the text input */
  const view = (): TimePickerKind | 'input' =>
    options.variant === 'inline' || state().mode === 'input' ? 'input' : kind();
  const textInput = () => view() === 'input';
  /** The dialog's, from opening until the closing motion ends; the others' always */
  const showsContent = () => !dialog || !!props().open || !!options.shown?.();

  const hourShown = (time: Time) => (cycle() === 12 ? hour12(time.hour) : time.hour);
  const fieldsFrom = (time: Time | undefined) => ({
    hourText: time ? zeroPad(hourShown(time)) : '',
    minuteText: time ? zeroPad(time.minute) : '',
  });
  /** The time the dial or the scroll fields show: 12:00 AM, or PM, until there is one */
  const shownTime = (): Time => shown() ?? { hour: state().pm ? 12 : 0, minute: 0 };
  const pmNow = () => {
    const time = shown();
    return time ? isPm(time.hour) : state().pm;
  };
  /** Sets the time: the draft in the dialog, the value inline */
  const set = (time: Time) => {
    const value = writeTime(time);
    if (dialog) options.onStateChange({ draft: value, pm: isPm(time.hour) });
    else if (value !== props().value) options.onChange(value);
  };
  /** Sets the hour, as the clock counts it, or the minute of the time shown */
  const pick = (field: TimeSelection, value: number) => {
    const time = shownTime();
    const hour = cycle() === 12 ? hour24(value, isPm(time.hour)) : value;
    set(field === 'minute' ? { hour: time.hour, minute: value } : { hour, minute: time.minute });
  };

  /** Reads the text fields into a time, or the field that isn't one */
  const read = (): { time?: Time; invalid?: TimeSelection; empty?: true } => {
    const { hourText, minuteText } = state();
    if (!hourText.trim() && !minuteText.trim()) return { empty: true };
    const hour = Number(hourText);
    const minute = minuteText.trim() ? Number(minuteText) : 0;
    const twelve = cycle() === 12;
    const hourOk =
      /^\d{1,2}$/.test(hourText.trim()) && (twelve ? hour >= 1 && hour <= 12 : hour <= 23);
    if (!hourOk) return { invalid: 'hour' };
    if (minuteText.trim() && !/^\d{1,2}$/.test(minuteText.trim())) return { invalid: 'minute' };
    if (minute > 59) return { invalid: 'minute' };
    return { time: { hour: twelve ? hour24(hour, pmNow()) : hour, minute } };
  };
  const commitText = () => {
    const result = read();
    if (result.invalid) {
      options.onStateChange({ invalid: result.invalid });
      return;
    }
    options.onStateChange({ invalid: undefined, ...fieldsFrom(result.time) });
    if (result.time) set(result.time);
    else if (!dialog && props().value !== undefined) options.onChange(undefined);
  };

  const close = () => options.onOpenChange?.(false);
  const inputField = (field: TimeSelection, label: string): PartAttrs => ({
    class: `rio-time-picker__field ${TIME_PICKER_CLASS.input} rio-focus-ring`,
    inputmode: 'numeric',
    maxlength: '2',
    autocomplete: 'off',
    disabled: disabled() ? '' : undefined,
    'aria-label': label,
    'aria-invalid': state().invalid === field ? 'true' : undefined,
    'aria-describedby': state().invalid === field ? ids.error : undefined,
    'data-field': field,
  });
  const scrollPart = (field: TimeSelection): PartAttrs => ({
    class: TIME_PICKER_CLASS.scroll,
    'data-field': field,
  });
  const toggleField = (selection: TimeSelection, label: string): PartAttrs => ({
    class: 'rio-time-picker__field rio-state-layer rio-focus-ring',
    type: 'button',
    'aria-label': label,
    'aria-pressed': String(state().selection === selection),
    'data-field': selection,
    'data-selected': state().selection === selection ? '' : undefined,
  });

  const api: TimePickerApi = {
    hourCycle: cycle,
    showsPeriod: () => showsContent() && cycle() === 12,
    showsDial: () => showsContent() && view() === 'dial',
    showsScroll: () => showsContent() && view() === 'scroll',
    textInput,
    showsToggle: () => scroll,
    showsError: () => showsContent() && !!state().invalid,
    showsContent,
    parts: {
      root: () => ({
        class: dialog ? 'rio-dialog rio-time-picker rio-time-picker-dialog' : 'rio-time-picker',
        'aria-label': dialog
          ? textInput()
            ? messages().enterTime
            : messages().selectTime
          : undefined,
        'data-mode': view(),
        'data-layout': dialog ? props().layout : undefined,
        'data-hour-cycle': String(cycle()),
        style: partStyle(accentVars(props().color)),
      }),
      body: () => ({ class: 'rio-time-picker__body' }),
      fields: () => ({ class: 'rio-time-picker__fields' }),
      hourField: () =>
        textInput()
          ? inputField('hour', messages().hour)
          : view() === 'scroll'
            ? scrollPart('hour')
            : toggleField(
                'hour',
                formatMessage(messages().hourToggle, {
                  hour: String(hourShown(shownTime())),
                }),
              ),
      separator: () => ({ class: 'rio-time-picker__separator', 'aria-hidden': 'true' }),
      minuteField: () =>
        textInput()
          ? inputField('minute', messages().minute)
          : view() === 'scroll'
            ? scrollPart('minute')
            : toggleField(
                'minute',
                formatMessage(messages().minuteToggle, { minute: String(shownTime().minute) }),
              ),
      unit: () => ({ class: 'rio-time-picker__unit' }),
      hourLabel: () => ({ class: 'rio-time-picker__label', 'aria-hidden': 'true' }),
      minuteLabel: () => ({ class: 'rio-time-picker__label', 'aria-hidden': 'true' }),
      period: () => ({
        class: 'rio-time-picker__period',
        role: 'radiogroup',
        'aria-label': messages().period,
      }),
      am: () => ({
        class: `${TIME_PICKER_CLASS.periodButton} rio-state-layer rio-focus-ring`,
        type: 'button',
        role: 'radio',
        'aria-checked': String(!pmNow()),
        disabled: disabled() ? '' : undefined,
        tabindex: pmNow() ? '-1' : '0',
        'data-selected': pmNow() ? undefined : '',
      }),
      periodTouch: () => ({
        class: 'rio-time-picker__touch rio-touch-target',
        'aria-hidden': 'true',
      }),
      pm: () => ({
        class: `${TIME_PICKER_CLASS.periodButton} rio-state-layer rio-focus-ring`,
        type: 'button',
        role: 'radio',
        'aria-checked': String(pmNow()),
        disabled: disabled() ? '' : undefined,
        tabindex: pmNow() ? '0' : '-1',
        'data-selected': pmNow() ? '' : undefined,
      }),
      toggle: () => ({ class: 'rio-time-picker__toggle' }),
      dial: () => {
        const selected = selectedItem();
        return {
          class: TIME_PICKER_CLASS.dial,
          role: 'group',
          'aria-label': state().selection === 'hour' ? messages().hour : messages().minute,
          'data-selection': state().selection,
          // The selector's angle, and its ring; without a time, no selector
          style: partStyle({
            '--rio-time-picker-angle': selected ? `${selected.angle}deg` : undefined,
          }),
          'data-inner': selected?.inner ? '' : undefined,
          'data-empty': selected ? undefined : '',
        };
      },
      dialTrack: () => ({ class: 'rio-time-picker__track', 'aria-hidden': 'true' }),
      dialHandle: () => ({ class: 'rio-time-picker__handle', 'aria-hidden': 'true' }),
      dialCenter: () => ({ class: 'rio-time-picker__center', 'aria-hidden': 'true' }),
      dialItem: (item) => {
        const selected =
          selectedItem()?.value === item.value && selectedItem()?.inner === item.inner;
        return {
          class: `${TIME_PICKER_CLASS.number} rio-state-layer rio-focus-ring`,
          type: 'button',
          // Out of the tab order: Enter on the field's toggle moves the focus onto the dial.
          tabindex: '-1',
          'aria-pressed': String(selected),
          'aria-label':
            state().selection === 'minute'
              ? formatMessage(messages().dialMinute, { minute: String(item.value) })
              : formatMessage(cycle() === 12 ? messages().dialHour12 : messages().dialHour24, {
                  hour: String(cycle() === 12 ? hour12(item.value) : item.value),
                }),
          style: partStyle({ '--rio-time-picker-angle': `${item.angle}deg` }),
          'data-value': String(item.value),
          'data-inner': item.inner ? '' : undefined,
          'data-selected': selected ? '' : undefined,
          'data-unlabeled': item.label ? undefined : '',
          'data-hovered': state().hovered === item.value ? '' : undefined,
        };
      },
      error: () => ({
        class: 'rio-time-picker__error',
        id: ids.error,
        role: 'alert',
      }),
      actions: () => ({ class: 'rio-time-picker__actions' }),
    },
    // The dial's toggles show the language's digits; the text input, what was typed.
    hourText: () => (textInput() ? state().hourText : twoDigits(hourShown(shownTime()))),
    minuteText: () => (textInput() ? state().minuteText : twoDigits(shownTime().minute)),
    periodNames: () => dayPeriods(props().locale),
    fieldNames: () => [messages().hour, messages().minute],
    separatorText: () => ':',
    dialItems,
    scrollField(field) {
      const time = shownTime();
      const common = { loop: true, editing: false, locale: props().locale, disabled: disabled() };
      if (field === 'minute') {
        return { ...common, value: time.minute, min: 0, max: 59, label: messages().minute };
      }
      const twelve = cycle() === 12;
      return {
        ...common,
        value: hourShown(time),
        min: twelve ? 1 : 0,
        max: twelve ? 12 : 23,
        label: messages().hour,
      };
    },
    error() {
      const { invalid } = state();
      if (invalid === 'minute') return messages().invalidMinute;
      if (invalid !== 'hour') return '';
      return cycle() === 12 ? messages().invalidHour12 : messages().invalidHour24;
    },
    modeButtonLabel: () =>
      !textInput()
        ? messages().switchToInput
        : kind() === 'dial'
          ? messages().switchToDial
          : messages().switchToScroll,
    modeButtonIcon: () => (!textInput() ? 'keyboard' : kind() === 'dial' ? 'clock' : 'swipe'),
    modeButton: () => ({
      label: api.modeButtonLabel(),
      variant: 'standard',
      icon: api.modeButtonIcon(),
      disabled: disabled(),
    }),
    cancelButton: () => ({ label: messages().cancel, variant: 'text' }),
    confirmButton: () => ({ label: messages().ok, variant: 'text' }),
    selectField: (selection) => options.onStateChange({ selection }),
    selectPeriod(pm) {
      // The scroll fields show a time without one: AM or PM sets it.
      if (!shown() && !scroll) {
        options.onStateChange({ pm });
        return;
      }
      const time = shownTime();
      if (isPm(time.hour) === pm) return;
      set({ hour: hour24(time.hour, pm), minute: time.minute });
    },
    dialPick(value, release = false) {
      const { selection } = state();
      pick(selection, value);
      if (release && selection === 'hour') options.onStateChange({ selection: 'minute' });
    },
    scrollPick(field, value) {
      if (typeof value === 'number') pick(field, value);
    },
    handleNumberClick(event, value) {
      if (event.detail === 0) api.dialPick(value);
    },
    hover: (hovered) => options.onStateChange({ hovered }),
    hourInput: (hourText) => options.onStateChange({ hourText }),
    minuteInput: (minuteText) => options.onStateChange({ minuteText }),
    commitText,
    handleFieldKeydown(event) {
      if (event.key !== 'Enter' || event.defaultPrevented) return;
      if (!dialog) {
        commitText();
        return;
      }
      event.preventDefault();
      api.confirm();
    },
    switchMode() {
      if (state().mode !== 'input') {
        options.onStateChange({ mode: 'input', invalid: undefined, ...fieldsFrom(shown()) });
        return;
      }
      // Back to the picker with the time typed; text that isn't one is dropped.
      const result = read();
      options.onStateChange({ mode: 'picker', invalid: undefined, selection: 'hour' });
      if (result.time) set(result.time);
      else if (result.empty && !dialog && props().value !== undefined) options.onChange(undefined);
    },
    handleScrollEditing(editing) {
      if (editing && state().mode !== 'input') api.switchMode();
    },
    opened() {
      const start = initialTimePickerState(props().value);
      const time = parseTime(props().value);
      options.onStateChange({
        ...start,
        draft: props().value ?? writeTime({ hour: 0, minute: 0 }),
        mode: props().initialMode,
        ...fieldsFrom(time),
      });
    },
    valueChanged: () =>
      options.onStateChange({ ...fieldsFrom(parseTime(props().value)), invalid: undefined }),
    confirm() {
      if (state().mode === 'input') {
        const result = read();
        if (result.invalid) {
          options.onStateChange({ invalid: result.invalid });
          return;
        }
        const value = result.time ? writeTime(result.time) : undefined;
        if (value !== props().value) options.onChange(value);
        close();
        return;
      }
      if (state().draft !== props().value) options.onChange(state().draft);
      close();
    },
    cancel: close,
  };
  return api;

  function selectedItem(): DialItem | undefined {
    const time = shown();
    if (!time) return undefined;
    if (state().selection === 'minute') return minuteItem(time.minute);
    // A 12-hour clock shows each hour once, for AM and PM alike.
    const hour = cycle() === 12 ? time.hour % 12 : time.hour;
    return dialItems().find((item) => item.value === hour);
  }

  function minuteItem(minute: number): DialItem {
    return {
      value: minute,
      label: minute % 5 ? '' : twoDigits(minute),
      angle: minute * 6,
      inner: false,
    };
  }

  function dialItems(): DialItem[] {
    if (state().selection === 'minute') {
      return Array.from({ length: 60 }, (_, minute) => minuteItem(minute));
    }
    if (cycle() === 12) {
      // 12 at the top, then 1 to 11
      return Array.from({ length: 12 }, (_, index) => {
        const hour = index === 0 ? 12 : index;
        return { value: hour % 12, label: number(hour), angle: index * 30, inner: false };
      });
    }
    // 00 to 11 outside, 12 to 23 inside
    return Array.from({ length: 24 }, (_, hour) => ({
      value: hour,
      label: hour < 12 ? twoDigits(hour) : number(hour),
      angle: (hour % 12) * 30,
      inner: hour >= 12,
    }));
  }
}
