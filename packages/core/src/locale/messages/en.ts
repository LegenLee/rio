import type { RioMessages } from '../messages';

/** What a small badge says, after the name of what it marks: one text for every component */
const newNotification = 'New notification';

export const en: RioMessages = {
  chip: {
    remove: 'Remove {label}',
  },
  datePicker: {
    title: 'Select date',
    noDateSelected: 'Selected date',
    noDateEntered: 'Entered date',
    fieldLabel: 'Date',
    cancel: 'Cancel',
    ok: 'OK',
    clear: 'Clear',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    previousYear: 'Previous year',
    nextYear: 'Next year',
    chooseMonth: 'Choose month, {month}',
    chooseYear: 'Choose year, {year}',
    switchToInput: 'Switch to text input',
    switchToCalendar: 'Switch to calendar',
    openCalendar: 'Choose date',
    formatYear: 'YYYY',
    formatMonth: 'MM',
    formatDay: 'DD',
    invalidFormat: 'Enter a date as {format}',
    beforeMin: 'Choose {min} or later',
    afterMax: 'Choose {max} or earlier',
    unavailable: 'This date isn’t available',
    rangeTitle: 'Select dates',
    rangeHeadline: '{start} – {end}',
    startDate: 'Start date',
    endDate: 'End date',
    invalidRange: 'Choose an end date after the start date',
    startRequired: 'Enter a start date',
    close: 'Close',
    save: 'Save',
  },
  dialog: {
    close: 'Close',
    cancel: 'Cancel',
  },
  list: {
    moved: 'Moved to position {position} of {count}',
  },
  menu: {
    newNotification,
  },
  navigationBar: {
    newNotification,
  },
  navigationRail: {
    menu: 'Navigation menu',
    navigation: 'Navigation',
    newNotification,
  },
  overflow: {
    more: 'More options',
  },
  sheet: {
    bottomSheet: 'Bottom sheet',
    sideSheet: 'Side sheet',
    expand: 'Expand bottom sheet',
    dismiss: 'Dismiss bottom sheet',
    collapse: 'Collapse bottom sheet',
    back: 'Back',
    close: 'Close',
  },
  slider: {
    rangeStart: 'Minimum',
    rangeEnd: 'Maximum',
  },
  search: {
    search: 'Search',
    back: 'Back',
    clear: 'Clear',
    suggestions: 'Suggestions below',
    results: 'Search results',
  },
  snackbar: {
    dismiss: 'Dismiss',
  },
  tabs: {
    newNotification,
  },
  textField: {
    counter: 'Character count: {count} of {max}',
  },
  timePicker: {
    selectTime: 'Select time',
    enterTime: 'Enter time',
    hour: 'Hour',
    minute: 'Minute',
    hourToggle: 'Hour {hour}',
    minuteToggle: 'Minute {minute}',
    dialHour12: 'Hour {hour} of 12',
    dialHour24: 'Hour {hour}',
    dialMinute: 'Minute {minute} of 60',
    period: 'Select AM or PM',
    switchToInput: 'Toggle input picker',
    switchToDial: 'Toggle dial picker',
    switchToScroll: 'Toggle scroll picker',
    cancel: 'Cancel',
    ok: 'OK',
    invalidHour12: 'Hour must be 1–12',
    invalidHour24: 'Hour must be 0–23',
    invalidMinute: 'Minute must be 0–59',
  },
};
