// The text Rio's components show or give assistive technology, one table per language
// (`messages/<language>.ts`). A component takes its table by the language's first subtag, with
// English for a language without one, and the app can replace any of it with a component's
// `messages`. Placeholders in braces, such as `{format}`, are filled in with `formatMessage`.

import { en } from './messages/en';
import { ko } from './messages/ko';
import { languageOf } from './locale';

/** The date picker's text */
export interface DatePickerMessages {
  /** Above the modal picker's headline */
  title: string;
  /** The modal picker's headline while nothing is selected, in the calendar */
  noDateSelected: string;
  /** The modal picker's headline while nothing is entered, in the text input */
  noDateEntered: string;
  /** The label of the modal picker's text field */
  fieldLabel: string;
  cancel: string;
  ok: string;
  clear: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  /** Names the button that lists the months; `{month}` is the month shown */
  chooseMonth: string;
  /** Names the button that lists the years; `{year}` is the year shown */
  chooseYear: string;
  switchToInput: string;
  switchToCalendar: string;
  /** Names the button that opens the calendar from a field */
  openCalendar: string;
  /** The letters a date format is written with, such as MM/DD/YYYY */
  formatYear: string;
  formatMonth: string;
  formatDay: string;
  /** Typed text that isn't a date; `{format}` is the format, such as MM/DD/YYYY */
  invalidFormat: string;
  /** A date before `min`; `{min}` is written as the field writes dates */
  beforeMin: string;
  /** A date after `max` */
  afterMax: string;
  /** A date the app made unavailable */
  unavailable: string;
  /** Above the range picker's headline */
  rangeTitle: string;
  /** The range picker's headline, `{start}` and `{end}` the dates or the words below */
  rangeHeadline: string;
  /** The range's ends: the headline's words while there is none, and the text fields' labels */
  startDate: string;
  endDate: string;
  /** A typed end date before the start date */
  invalidRange: string;
  /** A typed end date without a start date */
  startRequired: string;
  /** The full-screen range picker's close button, which leaves without saving */
  close: string;
  /** The full-screen range picker's button that saves the range, as OK does */
  save: string;
}

/** The time picker's text */
export interface TimePickerMessages {
  /** The dialog's name on the dial or the scroll fields */
  selectTime: string;
  /** The dialog's name in the text input */
  enterTime: string;
  /** The hour field's name, and its supporting text in the text input */
  hour: string;
  minute: string;
  /** The dial's hour toggle, with the hour it holds; `{hour}` is the hour as the clock shows it */
  hourToggle: string;
  /** The dial's minute toggle; `{minute}` is the minute */
  minuteToggle: string;
  /** A dial's hour on a 12-hour clock; `{hour}` is the hour */
  dialHour12: string;
  /** A dial's hour on a 24-hour clock */
  dialHour24: string;
  /** A dial's minute; `{minute}` is the minute */
  dialMinute: string;
  /** Names the AM and PM buttons together */
  period: string;
  /** The mode button on the dial or the scroll fields, and in the text input, back to either */
  switchToInput: string;
  switchToDial: string;
  switchToScroll: string;
  cancel: string;
  ok: string;
  /** Typed hours outside 1 to 12, or 0 to 23 */
  invalidHour12: string;
  invalidHour24: string;
  invalidMinute: string;
}

/**
 * An input chip's or a removable filter chip's remove button. `{label}` stands for the chip's
 * label.
 */
export interface ChipMessages {
  remove: string;
}

/** The dismissing button of a full-screen or adaptive dialog: the close button, or Cancel. */
export interface DialogMessages {
  close: string;
  cancel: string;
}

/** What a small badge on a navigation bar's destination says */
export interface NavigationBarMessages {
  /** Read after a destination's name when its badge is a small one, a dot */
  newNotification: string;
}

/** What a small badge on a menu's item says */
export interface MenuMessages {
  /** Read after an item's name when its badge is a small one, a dot */
  newNotification: string;
}

/** The navigation rail's menu button, its modal's name, and what a small badge says. */
export interface NavigationRailMessages {
  /** The menu button, which expands and collapses the rail */
  menu: string;
  /** Names a modal rail's dialog, when the app gives the rail no `label` */
  navigation: string;
  /** Read after a destination's name when its badge is a small one, a dot */
  newNotification: string;
}

/** The snackbar's close button */
export interface SnackbarMessages {
  dismiss: string;
}

/** The button that opens an overflow menu, in an app bar, a toolbar, or a button group */
export interface OverflowMessages {
  more: string;
}

/** The search's hinted text, its buttons, and what it announces as suggestions or results show */
export interface SearchMessages {
  /** The hinted search text, which names the search, when the app gives none */
  search: string;
  back: string;
  clear: string;
  /** Announced as suggestions or results show below the input */
  suggestions: string;
  /** Names the suggestions or results, a region the focus goes to after a search */
  results: string;
}

/**
 * The sheets' names and buttons: a bottom sheet's drag handle and collapse button, a side sheet's
 * back and close
 */
export interface SheetMessages {
  /** Names a bottom sheet the app gives no label */
  bottomSheet: string;
  /** Names a side sheet the app gives no headline or label */
  sideSheet: string;
  /** Names the drag handle while pressing it expands the sheet */
  expand: string;
  /** Names the drag handle while pressing it closes the sheet */
  dismiss: string;
  /**
   * Names a standard bottom sheet's drag handle while pressing it lowers the sheet to its preview,
   * and the collapse button at its full height
   */
  collapse: string;
  back: string;
  close: string;
}

/** What a list tells assistive technology */
export interface ListMessages {
  /** After a move by the keys: the item's new place, `{position}`, of `{count}` */
  moved: string;
}

/** What a small badge on a tab says */
export interface TabsMessages {
  /** Read after a tab's name when its badge is a small one, a dot */
  newNotification: string;
}

/** What a text field says to assistive technology */
export interface TextFieldMessages {
  /**
   * The counter, as its input's description, which the spec calls "character count": `{count}`
   * characters used of `{max}`
   */
  counter: string;
}

/** The range slider's inputs, as assistive technology names them inside the app's group. */
export interface SliderMessages {
  rangeStart: string;
  rangeEnd: string;
}

export interface RioMessages {
  chip: ChipMessages;
  datePicker: DatePickerMessages;
  dialog: DialogMessages;
  list: ListMessages;
  menu: MenuMessages;
  navigationBar: NavigationBarMessages;
  navigationRail: NavigationRailMessages;
  overflow: OverflowMessages;
  search: SearchMessages;
  sheet: SheetMessages;
  slider: SliderMessages;
  snackbar: SnackbarMessages;
  tabs: TabsMessages;
  textField: TextFieldMessages;
  timePicker: TimePickerMessages;
}

const TABLES: Record<string, RioMessages> = { en, ko };

/** Any of the messages, as an app gives them for one language */
export type PartialMessages = { [Group in keyof RioMessages]?: Partial<RioMessages[Group]> };

export interface MessageOptions {
  /**
   * The app's tables, by language tag (`ja`, `en-GB`): languages Rio has no table for, or messages
   * that replace Rio's. A tag with a region, such as `en-GB`, goes over its language's table.
   */
  messages?: Record<string, PartialMessages>;
  /**
   * For a language Rio has no table for, the language whose messages stand in for those the app's
   * tables leave out. Defaults to the one of the options around these (`outer`), then to English.
   */
  fallbackLocale?: string;
  /**
   * The options around these, as those of the app around a provider's for a part of it. The tables
   * here go over theirs, whichever tags the two are for: one for `en` here over one for `en-GB`
   * there.
   */
  outer?: MessageOptions;
}

const canonical = (tag: string) => {
  try {
    return Intl.getCanonicalLocales(tag)[0] ?? tag;
  } catch {
    return tag;
  }
};

/** The innermost fallback language given */
const fallbackOf = ({ fallbackLocale, outer }: MessageOptions): string =>
  fallbackLocale ?? (outer ? fallbackOf(outer) : 'en');

/** The options with those around them, the outermost first */
const fromOutermost = (options: MessageOptions): MessageOptions[] => [
  ...(options.outer ? fromOutermost(options.outer) : []),
  options,
];

/**
 * The tables for a language, the later ones going over the earlier: Rio's, then the app's of each
 * of `nested`, the outermost options first, a language's before its region's
 */
function tablesFor(locale: string, nested: MessageOptions[]): PartialMessages[] {
  const tag = canonical(locale);
  const language = languageOf(tag);
  const apps = nested.flatMap(({ messages }) => {
    const app = (wanted: string) =>
      Object.entries(messages ?? {}).find(([key]) => canonical(key) === wanted)?.[1];
    return [app(language), tag === language ? undefined : app(tag)];
  });
  return [TABLES[language], ...apps].filter((table) => table !== undefined);
}

/**
 * The messages for a language: Rio's table, with the app's over it. A language Rio has no table
 * for takes what the app's tables leave out from the fallback language, then from English, so
 * every message has a text. Options inside others (`outer`) go over them, but the language's own
 * messages, wherever they are, go over the fallback's.
 */
export function messagesFor(locale: string, options: MessageOptions = {}): RioMessages {
  const nested = fromOutermost(options);
  // Rio's own tables have every message, so only a language without one needs the fallback's.
  const under = TABLES[languageOf(canonical(locale))] ? [] : tablesFor(fallbackOf(options), nested);
  const tables = [...under, ...tablesFor(locale, nested)];
  const last = tables.at(-1);
  if (!last) return en;
  if (tables.length === 1 && Object.values(TABLES).includes(last as RioMessages)) {
    return last as RioMessages;
  }
  const merged = structuredClone(en);
  for (const table of tables) {
    for (const group of Object.keys(merged) as (keyof RioMessages)[]) {
      // A message given as undefined leaves the one under it.
      const given = Object.entries(table[group] ?? {}).filter(
        ([, message]) => message !== undefined,
      );
      Object.assign(merged[group], Object.fromEntries(given));
    }
  }
  return merged;
}

/** Fills in the `{name}` placeholders of a message. */
export const formatMessage = (message: string, values: Record<string, string>) =>
  message.replace(/\{(\w+)\}/g, (all, name: string) => values[name] ?? all);
