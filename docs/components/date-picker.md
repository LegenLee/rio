# Date picker

`RioDatePicker`, `RioDatePickerDialog`, and `RioDateRangePickerDialog` from `@rio-m3e/vue`, built on `createCalendar`, `createDatePicker`, `createDatePickerDialog`, `createRangeCalendar`, `createDateRangePickerDialog`, `attachCalendar`, `attachRangeCalendar`, `attachDatePickerDialog`, and `attachDatePickerMenu` from `@rio-m3e/core`, and `@rio-m3e/styles/date-picker.css`, with the text field, the icon button, the button, and the dialog's stylesheet. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-11-30.

## Examples

<script setup>
import Dialog from './demos/date-picker/Dialog.vue';
import Docked from './demos/date-picker/Docked.vue';
import FullScreen from './demos/date-picker/FullScreen.vue';
import Language from './demos/date-picker/Language.vue';
import Limits from './demos/date-picker/Limits.vue';
import Modal from './demos/date-picker/Modal.vue';
import Range from './demos/date-picker/Range.vue';
</script>

### Docked

Type a date, or press the field or its calendar button.

<Demo><Docked /></Demo>

::: details Code
<<< ./demos/date-picker/Docked.vue
:::

### Modal

<Demo><Modal /></Demo>

::: details Code
<<< ./demos/date-picker/Modal.vue
:::

### A dialog the app opens

<Demo><Dialog /></Demo>

::: details Code
<<< ./demos/date-picker/Dialog.vue
:::

### Full-screen

<Demo><FullScreen /></Demo>

::: details Code
<<< ./demos/date-picker/FullScreen.vue
:::

### A range of dates

<Demo><Range /></Demo>

::: details Code
<<< ./demos/date-picker/Range.vue
:::

### Limits and unavailable dates

<Demo><Limits /></Demo>

::: details Code
<<< ./demos/date-picker/Limits.vue
:::

### Languages

<Demo><Language /></Demo>

::: details Code
<<< ./demos/date-picker/Language.vue
:::

## Spec

### Variants

- **Docked**: "The docked date picker displays a date input field by default, and a dropdown calendar appears when the user taps on the input field. Either form of date entry can be interacted with." Its anatomy: an outlined text field, menu buttons for the month and the year, each with its arrows, the weekdays, the days (the days of the months around included), and text buttons. The year and month menus replace the calendar. "Month selection can be navigated with the corresponding back and next arrows or by tapping the dropdown menu"; the spec gives the docked picker no swipe.
- **Modal**: a dialog with a title, the selected date as its headline, an icon button to the text input, the month and year with arrows, and the days. Tapping the year opens a grid of years. "Modal date pickers navigate across dates in several ways: To navigate across months, swipe horizontally / To navigate across years, scroll vertically / To access the year picker, tap the year". "Don't use a modal date picker to prompt for dates in the distant past or future, such as a date of birth. In these cases, use a modal input picker or a docked date picker instead."
- **Modal input**: the dialog with a text field instead of the calendar. "You can swap between the modal date picker and modal date input using the edit or calendar icon."
- **Date range selection** (modal): "Date range selection provides a start and end date. Common use cases include: Booking a flight, Reserving a hotel." "To select a range of dates, tap the start and end dates on the calendar." "To navigate across months, scroll vertically." Its anatomy: a headline, supporting text, a close icon button, the container, a text button (Save), an icon button to the text input, a divider, the weekdays, today, the selected range with its start, unselected dates, the month labels, and text buttons. "Modal date inputs allow the manual entry of dates using the numbers on a keyboard. People can input a date or a range of dates in a dialog": a range takes two text fields side by side, the start and the end.
- **The range picker is full-screen**: its container is `corner-none` at elevation level 0 (`md.comp.date-picker.modal.range-selection.container.*`), the modal picker's `surface-container-high`, with a 128dp header and a title-large headline. The measurement drawing puts the close button in a 48dp place at the start, 12dp from the top, Save 12dp from the end, the title and the headline 16dp after the close button's place and 8dp apart, 12dp above the divider, the mode button in a 48dp place 12dp from the end, and Cancel and OK under the months.
- "On compact breakpoints, such as mobile, a full-screen modal date picker is recommended to increase readability and touch target size. It can cover the entire screen." "Mobile full-screen pickers also have an additional close affordance (x) icon button and Save confirmation."
- "Selection is indicated through color, drawing visual attention. In date ranges, start and end dates are selected, while dates in-between appear connected with a subtle highlight."
- Date pickers "can be embedded into":
  - "Dialogs on compact breakpoints like mobile"
  - "Text field drop-downs on medium and expanded breakpoints like tablet and desktop"
- "To exit a date picker, the input can either be confirmed (OK) or dismissed (Cancel). Interacting outside of the dialog will also dismiss" it. "Docked date pickers appear just below the input field."
- "The sizing of the docked and modal date picker components don't scale responsively to different breakpoints."

### Accessibility

- People should be able to "Enter dates manually by inputting text, without using the picker". "The calendar icon is the exclusive entry point for the date picker. This improves efficiency for a screen reader and other keyboard users."
- "Automatically format the date after the user hits 'Enter' or navigates out of the text field. Don't automatically format the date by adding slashes or other special characters while the user is typing (also known as input masks)." "Accept a range of formats including dashes, spaces, slashes, dots, and 0 to the left of a single digit month/day."
- "The helper text (below the text field) should specify the date format (for example, MM/DD/YYYY or YYYY/MM/DD) and act as a description for the text field."
- The month grid is a grid; the previous and next month and year buttons and the month and year dropdowns are buttons. Screen readers read the full date, as "Monday, August 17", not just the number.
- If the Clear button isn't needed, "remove the Clear button from the screen to reduce the number of tab stops for keyboard users".
- "Interactive targets for all elements meet Material's 48x48dp minimum touch target requirement." Its figure "Touch targets are 48x48dp" draws a day of a range in a 48dp box; the specs page's drawing of the modal picker, "Modal date picker padding and size measurements", draws a day in a 48dp box, and the two arrows as 48dp boxes side by side. Dates have 4.5:1 contrast with the background.

| Keys                   | Actions                                            |
| ---------------------- | -------------------------------------------------- |
| Enter                  | Closes the calendar and saves the selected date    |
| Page Up / Page Down    | Move to the same date on the previous / next month |
| Home / End             | Move to the first day of the month                 |
| Shift + Page Up / Down | Moves to the same date in the previous / next year |
| Shift + M              | Moves to the month list dropdown                   |
| Shift + Y              | Moves to the year list dropdown                    |

## Recommendations

- Use the docked picker on medium and expanded windows, and the modal one, or a full-screen one, on compact windows.
- Use a range for a start and an end, such as a flight or a hotel stay.
- For dates far away, start in the text input, or use the docked picker.
- Show keyboard shortcuts in the arrow buttons' tooltips.

## In Rio

### API

```vue
<RioDatePicker v-model="date" label="Departure" min="2026-01-01">
  <template #calendar-icon><RioIcon :icon="{ type: 'svg', path: mdiCalendar }" /></template>
  <template #previous-icon><RioIcon :icon="{ type: 'svg', path: mdiChevronLeft }" /></template>
  <template #next-icon><RioIcon :icon="{ type: 'svg', path: mdiChevronRight }" /></template>
  <template #dropdown-icon><RioIcon :icon="{ type: 'svg', path: mdiMenuDown }" /></template>
</RioDatePicker>

<RioDatePickerDialog v-model="date" v-model:open="open" />
```

`RioDatePicker`:

| Prop                      | Type                                                                | Default        |
| ------------------------- | ------------------------------------------------------------------- | -------------- |
| `modelValue`              | `string`, `YYYY-MM-DD`, with `v-model`                              | —              |
| `open`                    | `boolean`, with `v-model:open`                                      | `false`        |
| `variant`                 | `'docked' \| 'modal'`                                               | `'docked'`     |
| `fieldVariant`            | `'filled' \| 'outlined'`: the text field's look                     | `'outlined'`   |
| `label`, `supportingText` | `string`; the supporting text defaults to the format, as MM/DD/YYYY | —              |
| `error`, `errorText`      | as on the text field                                                | —              |
| `required`, `disabled`    | `boolean`                                                           | `false`        |
| `name`                    | `string`: submits the date with a form, as `YYYY-MM-DD`             | —              |
| `min`, `max`              | `string`, `YYYY-MM-DD`                                              | —              |
| `isDateDisabled`          | `(date: string) => boolean`: more dates that can't be chosen        | —              |
| `locale`                  | `string`: the language, for this picker only (see Languages)        | —              |
| `firstDayOfWeek`          | `number`, 1 (Monday) to 7 (Sunday)                                  | the language's |
| `messages`                | replaces any of the picker's text                                   | —              |
| `clearable`               | `boolean`: a Clear button at the start of Cancel and OK             | `false`        |
| `color`                   | `AccentColor`: a color of the theme, below                          | —              |
| `initialMode`             | `'calendar' \| 'input'`: modal, what the dialog starts in           | `'calendar'`   |
| `dialogVariant`           | `'basic' \| 'full-screen' \| 'adaptive'`: modal, the dialog's       | `'basic'`      |

- **`color` takes a color of the theme in place of primary and secondary container: today's ring, the selected day, month, and year, a range between its ends, and the buttons inside, Cancel and OK among them** (Rio's choice; section 7 of [foundations.md](../foundations.md)): `'secondary'`, `'tertiary'`, `'error'`, or the name of a static color the theme adds, as `'success'`. A name the theme doesn't have leaves the spec's colors. A docked calendar takes it too, though it opens in the top layer.

`RioDatePickerDialog` takes `v-model`, `v-model:open`, `min`, `max`, `isDateDisabled`, `locale`, `firstDayOfWeek`, `messages`, `initialMode`, `clearable`, `color`, and `variant`, which `RioDatePicker` calls `dialogVariant`.

- **Values are ISO dates**, `YYYY-MM-DD`, as `<input type="date">` takes them, with no time and no time zone (Rio's choice). `Temporal.PlainDate.from(date)` reads one.
- **Slots are icons, which the app brings**: Rio ships no icons. `calendar-icon` is the field's button, and the dialog's switch back to the calendar; `edit-icon`, the dialog's switch to the text input; `previous-icon` and `next-icon`, the arrows; `dropdown-icon`, the month and year buttons' arrow, which turns over while its list shows; and `close-icon`, the full-screen dialog's close button. A slot left empty takes the icon the app registered for it with `createRio`, by its alias (`calendar`, `edit`, `previous`, `next`, `dropdown`, `close`; see [Icons](../intro/icons.md)); without that, its button shows no icon, and its name for assistive technology stays.
- `class` and `style` go to the root; every other attribute and listener goes to the field's input.

### The field

- It is a text field (`RioTextField`), outlined by default as the docked picker's spec has it, with the calendar button as its trailing icon. Its placeholder and, by default, its supporting text are the format, such as MM/DD/YYYY or YYYY. MM. DD.
- **What was typed is read on Enter, and when the field loses the focus after a change**, then written back in the format. There is no input mask. Any separators and leading zeros are fine, and a four-digit year first reads as year, month, day in any language, as in 2026-11-27.
- Text that isn't a date that can be chosen shows an error under the field and leaves the date as it was: the format, the limit it passes, or that the date is unavailable.
- The Enter that reads a date also submits the form around it, with the new date, as Enter in a native date field does.

### Opening and closing

- **A press on the field opens the calendar, and the focus stays in the field**, so the person can type (Rio's choice: the guidelines open it on a tap, and the accessibility page keeps the calendar button as the only way in from the keyboard). **From the keyboard, the calendar button or Alt+Down opens it with the focus on the selected date**, or else today. Tab into the field doesn't open it.
- Docked: the calendar shows below the field, or above it without room there, 360px wide. A press outside, the focus leaving the field and the calendar, and Escape close it. The modal picker opens a dialog for either way in.
- **Clicks and presses in the calendar stay in it** (Rio's choice), in the docked calendar as in the dialog: choosing a day doesn't reach a card or a row around the picker with its own click. Keys go on. Code that listens for clicks on the document doesn't get them either, unless it listens while capturing, as VueUse's `onClickOutside` does.
- **Choosing a day doesn't change the date until OK** (the spec's text buttons); Cancel, Escape, and a press outside leave it. **Enter on a day chooses it and confirms**, as the keyboard table has it. Closing gives the focus back to the field.
- `clearable` adds Clear at the start of the buttons, where the M3 Design Kit's modal picker has it, in either picker. It empties the date and closes. It is off by default, as the accessibility page suggests when it isn't needed.

### The calendar

- **Keys**: arrows move by a day or a week, into the months around; Home and End go to the month's first and last day, as the spec's table has it (the WAI-ARIA practices' example goes to the week's); Page Up and Page Down by a month, and with Shift, by a year; Shift+M and Shift+Y move to the month and year buttons. One date at a time is in the tab order, the selected one or today.
- The grid is a `<table role="grid">` named by the month and year. Docked, each weekday's full name is in its heading's `abbr`; modal, the weekdays sit in a row above the months, hidden from assistive technology, as in the range picker, since each day's name says its weekday. Each day is a button named by its full date, as "Friday, November 27, 2026", with `aria-current="date"` on today and `aria-selected` on the selected day's cell. Days outside `min` and `max` or made unavailable take the focus but can't be chosen.
- **Days and years are numbers** in the language's digits, without the words a date format adds: 27, not 27일. The month button keeps the language's short month name, such as Nov or 11월.
- The docked calendar shows the days of the months around at 38%, as the spec's anatomy has it; they can be chosen. The modal one leaves their cells empty.
- **In the modal picker, a swipe turns the months**, as the spec asks ("To navigate across months, swipe horizontally"). The month shown lies between the months before and after it, which are out of reach (`inert`) until shown; a swipe or a trackpad scrolls them one month at a time, snapping, and the calendar turns to the month they come to rest on, its date taking the focus where a day had it. The header and the weekdays stay where they are, as Compose's do, and the header names the month more than half in view (Rio's choice: Compose names the first of the months in view, so the next month only once the month shown has left, and the month before as soon as it shows). The arrows slide the months over the same way, as Compose's do, and an arrow pressed while they slide ends that turn at once and slides on, so every press counts; the keys move into another month at once, so they keep up with a held key. The docked picker turns with its arrows and menus only, as the spec has it.
- **The months slide on the browser's own snapping and smooth scrolling**, as the scroll fields do (Rio's choice: the spec's video slides them over about 650ms, slowing to a stop, and Compose's arrows on a spring of about 170ms). Under reduced motion, the arrows turn at once.
- The month and year lists replace the days, scrolled to the one shown; the arrow keys move in them. Months and years outside `min` and `max` can't be chosen; without them, the years run from 1900 to 2100, as in Compose, and further to take in the date chosen or shown, such as one typed before 1900 (Rio's choice: the field takes any date without `min` and `max`).
- The modal headline is the date chosen so far, such as "Fri, Nov 27", announced as it changes, or "Selected date" while there is none.
- **Each day, year, and month or year button takes presses 48px across, around its middle**, as the accessibility page asks, through its `touch` part, as a button does (section 6 of [foundations.md](../foundations.md)): a day shows a 40px circle, and a year a 72 × 36px pill. The days' targets meet, as their 48px cells do. So do Compose's, in code that isn't public: a day and a year are a selectable [`Surface`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Surface.kt#L359), which takes presses 48dp across, while a year lays out at 72 × 36dp.
- **The arrows take 48px places**, their 40px buttons in the middle, so their targets meet without reaching over what is beside them: modal, the two side by side, as the specs page's drawing has them; docked, each menu button between its arrows, the two groups reaching the container's edges, as the M3 Design Kit lays them out (the spec's docked drawing shows no targets). **Where a long month name would push the docked header past 360px**, as Vietnamese "Tháng 10" or Tamil "ஜூலை", the arrows' places shrink toward the arrows' 40px, and the menu buttons keep the presses on themselves (Rio's choice). Of the 81 languages and regions measured, six need it, and only with Vietnamese's longest name does an arrow's target reach over the arrow beside it, by under 1px.
- **A density set around the calendar stays outside it**, docked or in a dialog (Rio's choice, as the spec's accessibility page says "Increasing density would negatively impact accessibility by limiting tappable/clickable targets"; section 9 of [foundations.md](../foundations.md)): its buttons and its text fields keep their sizes. The field a docked picker opens from takes the density around it, as a text field.

### Full-screen

- **`variant` (`dialogVariant` on `RioDatePicker`): `'basic'`, the default, as the spec's modal picker; `'full-screen'`; or `'adaptive'`, full-screen in a compact window, narrower than 600px, and basic in a wider one** (Rio's choice). The guidelines recommend full-screen in a compact window ("On compact breakpoints, such as mobile, a full-screen modal date picker is recommended to increase readability and touch target size"), which `'adaptive'` follows. The range picker is adaptive by default, as the spec gives it only full-screen; this one's full-screen is only recommended. It switches as the window does, while open too, as the [dialog](dialog.md)'s adaptive variant.
- **Laid out as the full-screen range picker, choosing one date** (Rio's choice: the spec's full-screen drawings, and the M3 Design Kit's, show only the range picker): the window covered, under the bar with the close button and Save, the 128px header with the title and the headline, title large, and the months one under another, under the weekdays, as in [Date ranges](#date-ranges) below. Cancel and OK stay under the months; the close button leaves without saving, and Save saves.
- **A press chooses a day**, as in the month calendar, and the headline says it. Each month that renders its days is a grid named by the month, as "August 2026", with the chosen day's cell selected; the months far from those in view are no grids until the months scroll near them, as in the range picker.
- **Keys** work as in the month calendar's, from month to month; Enter chooses the day and confirms it. There are no month and year buttons, so Shift+M and Shift+Y do nothing: for a date far away, the mode button switches to the text input, as the spec suggests for the modal picker ("Don't use a modal date picker to prompt for dates in the distant past or future").
- **Switching between basic and full-screen while open, the calendar shown in the other's place opens on the date that had the focus.** When the element with the focus goes away, the other calendar or the full-screen bar, the focus goes to that date.

### Date ranges

```vue
<RioDateRangePickerDialog v-model:start="depart" v-model:end="back" v-model:open="open">
  <template #edit-icon><RioIcon :icon="{ type: 'svg', path: mdiPencil }" /></template>
  <template #calendar-icon><RioIcon :icon="{ type: 'svg', path: mdiCalendar }" /></template>
  <template #close-icon><RioIcon :icon="{ type: 'svg', path: mdiClose }" /></template>
</RioDateRangePickerDialog>
```

| Prop          | Type                                                           | Default      |
| ------------- | -------------------------------------------------------------- | ------------ |
| `start`       | `string`, `YYYY-MM-DD`, with `v-model:start`; it changes on OK | —            |
| `end`         | `string`, `YYYY-MM-DD`, with `v-model:end`; it changes on OK   | —            |
| `open`        | `boolean`, with `v-model:open`                                 | `false`      |
| `initialMode` | `'calendar' \| 'input'`: what each opening starts in           | `'calendar'` |
| `clearable`   | `boolean`: a Clear button at the start of Cancel and OK        | `false`      |
| `variant`     | `'basic' \| 'full-screen' \| 'adaptive'`                       | `'adaptive'` |
| `color`       | `AccentColor`: a color of the theme, below                     | —            |

It takes `min`, `max`, `isDateDisabled`, `locale`, `firstDayOfWeek`, and `messages` as the date picker's dialog does. `edit-icon` and `calendar-icon` are the mode button's icons, as in `RioDatePickerDialog`; `close-icon` is the full-screen picker's close button's, in place of the registered `close`.

- **A dialog the app opens with its own button** (Rio's choice), as the spec's range picker is modal; there is no field and no docked range picker. The app shows the range wherever it likes.
- **Two values, each a date as the date picker's** (Rio's choice): `v-model:start` and `v-model:end`, which change together on OK. OK with only a start sets it, and leaves the end empty.
- **Choosing a range** (Rio's choice, as Compose's `DateRangePicker` does): a press starts the range; the next, on that day or a later one, ends it, and on an earlier one starts it there instead. With both ends chosen, a press starts a new range. The same day twice is a range of one day.
- **Full-screen in a compact window, narrower than 600px, and a basic dialog, 360 × 568px, in a wider one** (`variant="adaptive"`, the default; Rio's choice: the spec gives the range picker only as full-screen, its container `corner-none` at elevation level 0, and nothing for a wider window; the 568px is Compose's height for the modal date picker). `'full-screen'` and `'basic'` keep one whatever the window. It switches as the window does, while open too, as the [dialog](dialog.md)'s adaptive variant.
- **Full-screen**, as the spec's drawing has it: the window covered, on `surface-container-high`, under a bar with the close button in a 48dp place at the start, 12dp from the top, and Save, 12dp from the end. The title and the headline sit 16dp after the close button's place, 8dp apart and 12dp above the divider, which makes the 128dp header; the mode button sits in a 48dp place, 12dp from the end. Cancel and OK stay under the months, as in the drawing, which has both: "Mobile full-screen pickers also have an additional close affordance (x) icon button and Save confirmation." The close button, named "Close" in the picker's language (`messages.close`), leaves without saving, as Cancel does; Save (`messages.save`) saves, as OK does. It opens and closes with the full-screen dialog's motion.
- **Basic**: the header is the date picker dialog's, with the title, the headline, and the mode button; Cancel and OK sit below the months.
- **The months lie one under another**, each under its name, and scroll; the weekdays stay above them. The dialog opens with the start's month at the top, or today's. It renders the three months before and the year after, and a year more as the months scroll near either end, as far as `min` and `max`, or 1900 to 2100 and further to take in the range (Rio's choice). Months added above leave those in view where they were. **Only the months within two of those in view render their days**, and the month with the date that takes the focus; the others keep their name and an empty place as tall as their weeks, so a long scroll leaves no days behind and nothing moves as the days come and go (Rio's choice).
- **Keys** work as in the date picker's calendar, from month to month: Page Up and Page Down go to the same date a month away, rendering more months on the way. **Enter chooses the day, and confirms the range when the day ends it** (Rio's choice: the spec's table has Enter close the calendar and save the date).
- Each month that renders its days is a grid named by the month, as "August 2026", that takes more than one selection; the others, far from those in view, aren't exposed to assistive technology until the months scroll near them, and the keys reach any of them, rendering it on the way. In a grid, the range's ends and the days between them are its selected cells (`aria-selected`; Rio's choice). The weekdays above are hidden from assistive technology, as each day's name says its weekday. The headline, announced as it changes, says the range so far, as "Aug 17 – Aug 23", with "Start date" or "End date" for an end not chosen yet, as Compose's headline does; the message table writes the range as each language does, such as 8월 17일 ~ 8월 23일.
- **The text input** has two text fields side by side, Start date and End date, each with the format under it. OK and Enter read both: each shows its own error, as in the date picker's dialog, and an end date before the start date, or without one, is an error too. Switching back, what doesn't read as a range is left behind.
- The range's ends are selected days, and the days between them sit on a band of `secondary-container` with `on-secondary-container` numbers, from the middle of the start to the middle of the end, and out to the container's edges where a row ends, as the spec's drawing has it.

### Languages

Every text, the format, the names of months and days, and the first day of the week come from the language: the picker's `locale`, or a `RioLocaleProvider` or `createRio`, or the document's `lang`, or the browser's language (see [Languages](../intro/languages.md)). Dates are always Gregorian, and the field reads and writes Latin digits.

### Values and their sources

- Sizes, shapes, colors, and type come from Material Web's component tokens (`_md-comp-date-picker-docked.scss`, `_md-comp-date-picker-modal.scss`, `_md-comp-date-input-modal.scss`, Material 3 v34.0.21), which the spec page's tables match: docked 360 × 456 with 16px corners, modal 360 wide with 28px corners, `surface-container-high`, 40px days.
- **Sources disagree on the modal height**: Compose's tokens have 568dp and Material Web's 524px. The date picker's dialog is as tall as its content; the range picker's is 568px, as its months scroll.
- The range picker's values come from the same tokens: its header 128px tall, its headline title large, and the band 40px tall. Each month's name is title small, `on-surface-variant`, 20px below the month before, 8px above its days, and 24px in from the grid (Rio's choice, from Compose's `DateRangePicker.kt`, not its public API; the spec's drawing puts the first one 16px below the weekdays and 12px above its days). A divider sits above the buttons, where the months scroll under them, as in the spec's drawing.
- The paddings come from the M3 Design Kit, as the tokens have none: 12px at the calendar's sides and none at the sides of the docked header; the modal title 16px from the top and 24px from the start, in a header at least 120px tall, and the headline 12px from the bottom and the end; the month and year row 56px tall in the modal picker and 64px in the docked one; and the buttons 12px from the sides, 8px apart, 4px below the calendar, and 8px (modal) or 4px (docked) from the bottom.

### Not yet

- A range picker on the page, as a field or docked: the spec has none.
- Tooltips with the keyboard shortcuts on the arrow buttons.
- Calendars other than the Gregorian one, and typing digits other than Latin ones.

## Sources

- [M3 Date pickers – Overview](https://m3.material.io/components/date-pickers/overview)
- [M3 Date pickers – Specs](https://m3.material.io/components/date-pickers/specs), and its drawing of the modal picker's measurements: a day's and the arrows' 48dp boxes
- [M3 Date pickers – Guidelines](https://m3.material.io/components/date-pickers/guidelines), and its videos of the modal picker swiped between months and the docked one's arrows, measured frame by frame
- [M3 Date pickers – Accessibility](https://m3.material.io/components/date-pickers/accessibility)
- [Material Web component tokens @ 37aa14b](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass) (`_md-comp-date-picker-docked.scss`, `_md-comp-date-picker-modal.scss`, `_md-comp-date-input-modal.scss`)
- Implementation references, not spec: [Compose Material3 `DatePicker.kt` @ 807cd48](https://github.com/androidx/androidx/blob/807cd489d33d48421b3cb1f8469d93e72ab0ea81/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/DatePicker.kt) (`DatePicker`, `DatePickerDefaults.YearRange`; public interface only), and [`DatePickerModalTokens.kt`](https://github.com/androidx/androidx/blob/807cd489d33d48421b3cb1f8469d93e72ab0ea81/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/DatePickerModalTokens.kt)
- Compose Material3 @ 807cd48: [`DateRangePicker.kt`](https://github.com/androidx/androidx/blob/807cd489d33d48421b3cb1f8469d93e72ab0ea81/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/DateRangePicker.kt) (`DateRangePicker` and `DateRangePickerDefaults`' title and headline; under In Rio, how presses choose a range and the months' names' padding, from its implementation)
- Compose Material3 @ androidx `079e2e3`: [`DatePicker.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/DatePicker.kt) (`HorizontalMonthsList`: the months in a row, snapping one at a time, the header naming the first in view, and the arrows' spring)
- The spec page's images of the modal date range picker (Specs: anatomy, measurements) and of the modal date input's configurations, and the token data it loads (`/_dsm/data/dsdb-m3/2026-11-19_06-20-01/TOKEN_TABLE.01c5310367774eb8.json`, `md.comp.date-picker.modal.range-selection.*`: the container's `corner-none` and level 0, the 128dp header)
- [M3 Design Kit (Figma)](https://www.figma.com/design/KUbK7eyq8eGvywjORqcJbt/Material-3-Design-Kit--Community-) (Date & time pickers page): the paddings, and the arrows' 48px places
- Compose Material3 @ androidx `079e2e3`: [`Surface.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Surface.kt#L359) (a selectable `Surface` takes presses 48dp across) and `DatePicker.kt` (`Day` and `Year`, in code that isn't public)
- [WAI-ARIA Authoring Practices: Date Picker Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)
