---
machineTranslatedFrom: ko
---

<script setup>
import Docked from '/demos/components/date-picker/Docked.vue';
import Modal from '/demos/components/date-picker/Modal.vue';
import Dialog from '/demos/components/date-picker/Dialog.vue';
import Range from '/demos/components/date-picker/Range.vue';
import Limits from '/demos/components/date-picker/Limits.vue';
import Language from '/demos/components/date-picker/Language.vue';
import Disabled from '/demos/components/date-picker/Disabled.vue';
</script>

# Date picker

A date picker sets a date or a range of dates, chosen on a calendar or typed.

## Basic usage

`RioDatePicker` provides a field to type a date in, and a calendar that opens below it.  
Bind the date with `v-model`: a string in the format `YYYY-MM-DD`, such as `2026-12-24`. A date chosen on the calendar is applied when the OK button is pressed.

<Demo><Docked /></Demo>

::: details
<<< @/demos/components/date-picker/Docked.vue
:::

::: info
Register the buttons' icons as the app's [icon aliases](../intro/customization.md#icons-options) `calendar`, `edit`, `previous`, `next`, `dropdown`, and `close`, or put them in their slots.
:::

`clearable` adds a button to the calendar that clears the date.

## Opening in a dialog {#modal}

To open the calendar in a dialog, set `variant="modal"`.  
For dates far away, such as a date of birth, `initial-mode="input"` opens it on the screen for typing.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/date-picker/Modal.vue
:::

### Without a field {#dialog}

If you don't need the field, use `RioDatePickerDialog`.  
Bind whether the dialog is open with `v-model:open`.

<Demo><Dialog /></Demo>

::: details
<<< @/demos/components/date-picker/Dialog.vue
:::

### Full-screen {#full-screen}

To have the dialog fill the whole screen on phones, set `variant` on `RioDatePickerDialog`, or `dialog-variant` on `RioDatePicker`.

- `basic` (default): always opens as a regular dialog.
- `full-screen`: always fills the whole screen.
- `adaptive`: opens full-screen where the screen is narrower than 600px, and as a regular dialog where it is wider.

```vue
<RioDatePickerDialog v-model="date" v-model:open="open" variant="adaptive" />
```

## Choosing a range {#range}

`RioDateRangePickerDialog` is a dialog for choosing a start date and an end date. Bind them with `v-model:start` and `v-model:end`.

<Demo><Range /></Demo>

::: details
<<< @/demos/components/date-picker/Range.vue
:::

Its `variant` is `adaptive` by default. The user can also press OK with only a start date chosen.

## Limiting the dates {#limits}

`min` and `max` set the range of dates.  
To leave out certain dates, such as weekends, pass `is-date-disabled` a function that takes a date and returns `true` or `false`.

<Demo><Limits /></Demo>

::: details
<<< @/demos/components/date-picker/Limits.vue
:::

## Language {#language}

The names of months and weekdays, the date format, and the first day of the week follow the app's language. Pass a language to the component's `locale` to change that component's language.  
To change only the first day of the week, pass `first-day-of-week` a number from 1 (Monday) to 7 (Sunday).

<Demo><Language /></Demo>

::: details
<<< @/demos/components/date-picker/Language.vue
:::

To set the whole app's language, see [Localization](../intro/localization.md).

## Baseline field {#baseline}

For the field's look from before Expressive, set `baseline-field`.

```vue
<RioDatePicker v-model="date" label="Departure" baseline-field />
```

## Color

`color` changes the color of the selected date, the mark on today, and the buttons.

```vue
<RioDatePicker v-model="date" label="Departure" color="tertiary" />
```

## Disabling {#disabled}

With `disabled`, it doesn't take focus, and doesn't submit its value with a form.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/date-picker/Disabled.vue
:::

## Density {#density}

Where content is packed closely, lower `RioDatePicker`'s `density` to reduce the field's height. The calendar's size doesn't change.

```vue
<RioDatePicker v-model="date" label="Departure" :density="-1" />
```

The field's heights are the same as the [text field](./text-field.md#density)'s. The parent elements' `--rio-density` also applies only to the field.

## Accessibility {#accessibility}

`label` is both the field's name on the screen and the one screen readers read.  
Screen readers read a date on the calendar in full, as in "Thursday, December 24, 2026", not just its number, and also tell which dates are today and selected.

A date can be typed without using the calendar. Any separators and leading zeros are fine, and the date is rewritten in the language's format when the user presses Enter or leaves the field.

### Keyboard

| Key                        | Action                                                |
| -------------------------- | ----------------------------------------------------- |
| Arrow keys                 | Move by a day or a week                               |
| Enter                      | Selects the date and closes the calendar              |
| Page Up, Page Down         | Move to the same date in the previous or next month   |
| Shift + Page Up, Page Down | Move to the same date in the previous or next year    |
| Home, End                  | Move to the first or last day of the month            |
| Shift + M, Shift + Y       | Move to the button that chooses the month or the year |

Rio's own choices, besides these, are below.

- Alt + ↓ in the field, or the calendar button, opens the calendar with the focus on the selected date, or on today if there is none.
- Pressing the field with a mouse opens the calendar, but the focus stays in the field so that the user can type right away.
- Closing the calendar returns the focus to the field.
- Dates that can't be chosen take focus too, but can't be selected.
- When choosing a range, selecting the end date with Enter confirms the range right away.

## Specs

These are Material 3's specs for date pickers.

### Dimensions

| Element             | Calendar below the field | Dialog | Choosing a range (full-screen) |
| ------------------- | ------------------------ | ------ | ------------------------------ |
| Width               | 360px                    | 360px  | The whole screen               |
| Corners             | 16px                     | 28px   | 0px                            |
| Header height       | -                        | 120px  | 128px                          |
| Date                | 40px                     | 40px   | 40px                           |
| Date's touch target | 48px                     | 48px   | 48px                           |

Dates are body-large, the headline of the dialog is headline-large, and the headline of the full-screen one is title-large.

### Colors

| Element                            | Color                                            |
| ---------------------------------- | ------------------------------------------------ |
| Background                         | `surface-container-high`                         |
| Dates, weekdays                    | `on-surface`                                     |
| Today                              | `primary` text and outline                       |
| Selected date                      | `primary` / `on-primary`                         |
| Between the start and end dates    | `secondary-container` / `on-secondary-container` |
| Header, and month and year buttons | `on-surface-variant`                             |

The calendar below the field also shows the dates of the previous and next months, in `on-surface` at 38%, and they can be selected. The dialog shows only the month's own dates.

## Recommendations

This is the usage that Material 3's [date picker guidelines](https://m3.material.io/components/date-pickers/guidelines) recommend.

- On wide screens, use the calendar that opens below the field, and on narrow screens, a dialog or full-screen.
- For dates in the distant past or future, start on the screen for typing, or use the calendar that opens below the field.
- If dates don't need clearing, don't set `clearable`. It leaves keyboard users one button fewer to go through.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **The field's look**: the spec draws date pickers with baseline fields, and says nothing of Expressive ones. Rio uses the same Expressive fields as the [text field](./text-field.md).
- **The order of choosing a range**: the first date pressed is the start, and a later one pressed next is the end. Pressing a date before the start makes it the new start.
- **The range of years**: without `min` and `max`, years from 1900 to 2100 can be chosen. Typed dates have no limit.
- **Disabled while open**: if it is disabled while the calendar or dialog is open, that closes as if Cancel were pressed, and the date being chosen isn't applied.
- **Click events**: clicks in the calendar don't reach the app's elements around the picker.
- **Calendar system**: only the Gregorian calendar is supported, whatever the language, and only the digits 0 to 9 can be typed in the field.
- **Motion**: the calendar in the dialog can be turned by swiping sideways or with the arrows. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the arrows change the month at once.

## API

### Common props {#common-props}

These are the props that all three components take.

| Name             | Type                          | Default              | Description                                                                                                                                                     |
| ---------------- | ----------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `min`, `max`     | `string`                      | -                    | The first and last dates that can be chosen. `YYYY-MM-DD`.                                                                                                      |
| `isDateDisabled` | `(date: string) => boolean`   | -                    | A function that decides which dates can't be chosen                                                                                                             |
| `initialMode`    | `'calendar' \| 'input'`       | `'calendar'`         | The screen the dialog opens on                                                                                                                                  |
| `clearable`      | `boolean`                     | `false`              | Shows a button that clears the date                                                                                                                             |
| `baselineField`  | `boolean`                     | `false`              | Draws the field in the look from before Expressive                                                                                                              |
| `color`          | `AccentColor`                 | -                    | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `locale`         | `string`                      | The app's language   | Language                                                                                                                                                        |
| `firstDayOfWeek` | `number`                      | Follows the language | The first day of the week. 1 (Monday) to 7 (Sunday).                                                                                                            |
| `messages`       | `Partial<DatePickerMessages>` | -                    | The picker's [messages](../intro/localization.md#messages)                                                                                                      |

### `RioDatePicker`

`class` and `style` go to the picker's root element, and other attributes and event listeners go to the field's `<input>`.

#### Props

| Name             | Type                                     | Default         | Description                                                                                        |
| ---------------- | ---------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------- |
| `modelValue`     | `string`                                 | -               | The date. If not bound with `v-model`, the picker keeps the value itself.                          |
| `open`           | `boolean`                                | `false`         | Whether the calendar is open. If not bound with `v-model:open`, the picker keeps the value itself. |
| `label`          | `string`                                 | -               | The field's name                                                                                   |
| `variant`        | `'docked' \| 'modal'`                    | `'docked'`      | Whether the calendar opens below the field or in a dialog                                          |
| `dialogVariant`  | `'basic' \| 'full-screen' \| 'adaptive'` | `'basic'`       | The dialog's look when `variant` is `'modal'`                                                      |
| `fieldVariant`   | `'filled' \| 'outlined'`                 | `'outlined'`    | The field's look                                                                                   |
| `supportingText` | `string`                                 | The date format | The description under the field                                                                    |
| `error`          | `boolean`                                | `false`         | Shows it as an error                                                                               |
| `errorText`      | `string`                                 | -               | The text to show in place of the description while `error` is set                                  |
| `reserveSpace`   | `boolean`                                | `false`         | Keeps one line under the field even with `supportingText` set to an empty string                   |
| `density`        | `0 \| -1 \| -2 \| -3`                    | -               | The field's density. Without it, follows its parent element's `--rio-density`.                     |
| `required`       | `boolean`                                | `false`         | Required. Shows an asterisk after the name.                                                        |
| `disabled`       | `boolean`                                | `false`         | Disables it                                                                                        |
| `name`           | `string`                                 | -               | The name to submit under with a form. Submitted in the format `YYYY-MM-DD`.                        |

#### Events

| Name                | Value                 | Description                              |
| ------------------- | --------------------- | ---------------------------------------- |
| `update:modelValue` | `string \| undefined` | When the user changes or clears the date |
| `update:open`       | `boolean`             | When the calendar opens or closes        |

### `RioDatePickerDialog`

#### Props

| Name         | Type                                     | Default   | Description                                              |
| ------------ | ---------------------------------------- | --------- | -------------------------------------------------------- |
| `modelValue` | `string`                                 | -         | The date. Bind it with `v-model`.                        |
| `open`       | `boolean`                                | `false`   | Whether the dialog is open. Bind it with `v-model:open`. |
| `variant`    | `'basic' \| 'full-screen' \| 'adaptive'` | `'basic'` | The dialog's look                                        |

#### Events

| Name                | Value                 | Description                              |
| ------------------- | --------------------- | ---------------------------------------- |
| `update:modelValue` | `string \| undefined` | When the user changes or clears the date |
| `update:open`       | `boolean`             | When the dialog opens or closes          |

### `RioDateRangePickerDialog`

#### Props

| Name           | Type                                     | Default      | Description                                                                |
| -------------- | ---------------------------------------- | ------------ | -------------------------------------------------------------------------- |
| `start`, `end` | `string`                                 | -            | The start and end dates. Bind them with `v-model:start` and `v-model:end`. |
| `open`         | `boolean`                                | `false`      | Whether the dialog is open. Bind it with `v-model:open`.                   |
| `variant`      | `'basic' \| 'full-screen' \| 'adaptive'` | `'adaptive'` | The dialog's look                                                          |

#### Events

| Name                         | Value                 | Description                               |
| ---------------------------- | --------------------- | ----------------------------------------- |
| `update:start`, `update:end` | `string \| undefined` | When the user changes or clears the range |
| `update:open`                | `boolean`             | When the dialog opens or closes           |

### Slots {#slots}

A slot left empty uses the icon registered as its [alias](../intro/customization.md#icons-options). `RioDateRangePickerDialog` only has `edit-icon`, `calendar-icon`, and `close-icon`.

| Name                         | Alias              | Description                                                                        |
| ---------------------------- | ------------------ | ---------------------------------------------------------------------------------- |
| `calendar-icon`              | `calendar`         | The icon of the button that opens the calendar, and of the one that switches to it |
| `edit-icon`                  | `edit`             | The icon of the button that switches to typing                                     |
| `previous-icon`, `next-icon` | `previous`, `next` | The icons of the previous and next buttons                                         |
| `dropdown-icon`              | `dropdown`         | The arrow of the buttons that choose the month and the year                        |
| `close-icon`                 | `close`            | The icon of the button that closes the full-screen picker                          |

### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |

## Sources

- Material 3 date pickers: [Specs](https://m3.material.io/components/date-pickers/specs), [Guidelines](https://m3.material.io/components/date-pickers/guidelines), [Accessibility](https://m3.material.io/components/date-pickers/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-date-*.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass)
- Reference for the calendar's behavior: [Compose `DatePicker.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/DatePicker.kt)
