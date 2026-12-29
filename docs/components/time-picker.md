---
machineTranslatedFrom: ko
---

<script setup>
import Input from '/demos/components/time-picker/Input.vue';
import Scroll from '/demos/components/time-picker/Scroll.vue';
import Dialog from '/demos/components/time-picker/Dialog.vue';
import HourCycle from '/demos/components/time-picker/HourCycle.vue';
import Disabled from '/demos/components/time-picker/Disabled.vue';
</script>

# Time picker

A time picker sets the hour and minute with a dial, by scrolling, or by typing.

## Basic usage

Bind the selected time with `v-model`.  
The bound value is a string in the 24-hour format `HH:MM`, such as `19:05`.  
To place it right on the page, use one of the two components below.

### Typing {#input}

`RioTimeInput` takes the hour and minute from the keyboard.

<Demo><Input /></Demo>

::: details
<<< @/demos/components/time-picker/Input.vue
:::

### Scrolling {#scroll}

`RioTimeScroll` chooses the hour and minute by scrolling up and down. Its keyboard button switches to typing.

<Demo><Scroll /></Demo>

::: details
<<< @/demos/components/time-picker/Scroll.vue
:::

::: info
Register the buttons' icons as the app's [icon aliases](../intro/customization.md#icons-options) `keyboard`, `swipe`, and `clock`, or put them in their slots.
:::

## Opening in a dialog {#dialog}

To choose the time in a dialog, use `RioTimePickerDialog`.  
Bind whether the dialog is open with `v-model:open`. The chosen time is applied when the OK button is pressed.  
`picker` sets how the time is chosen. The default is a dial (`dial`), and `scroll` chooses it by scrolling.

<Demo><Dialog /></Demo>

::: details
<<< @/demos/components/time-picker/Dialog.vue
:::

To open it on the screen for typing, set `initial-mode="input"`.

The dial is below the hour and minute by default, and beside them where the window is less than 560px high. Set `layout` to `vertical` or `horizontal` to fix its place.

## 12-hour and 24-hour clocks {#hour-cycle}

Whether the clock has 12 or 24 hours follows the app's language. You can also set it by passing `hour-cycle` `12` or `24`. On a 24-hour clock, the AM and PM buttons go away.

<Demo><HourCycle /></Demo>

::: details
<<< @/demos/components/time-picker/HourCycle.vue
:::

`locale` can also change the language of a single picker. To set the whole app's language, see [Localization](../intro/localization.md).

## Color

`color` changes the color of the selected time, the dial's hand, the AM and PM buttons, and so on.

```vue
<RioTimeInput v-model="time" color="tertiary" />
```

## Disabling {#disabled}

With `disabled`, a `RioTimeInput` or `RioTimeScroll` doesn't take focus, and its value can't be changed.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/time-picker/Disabled.vue
:::

`RioTimePickerDialog` has no `disabled`. Disable the button that opens the dialog instead.

## Accessibility {#accessibility}

Screen readers read the hour, the minute, and AM and PM in the app's language. You can change what they read with `messages`.  
Give a `RioTimeInput` or `RioTimeScroll` `role="group"` and an `aria-label`, so that it is clear what the time is for.

```vue
<RioTimeInput v-model="time" role="group" aria-label="Start time" />
```

Material 3 requires that a dial or scroll picker always come with a way to type the time. Rio's pickers always include a button that switches to it.

### Keyboard

| Key                    | Action                                                                    |
| ---------------------- | ------------------------------------------------------------------------- |
| Tab                    | Moves through the hour, the minute, and AM and PM                         |
| Arrow keys (AM and PM) | Switch between AM and PM                                                  |
| Space, Enter (dial)    | Move from the hour or minute to the dial, and select a number on the dial |
| → ↓, ← ↑ (dial)        | Move clockwise or counterclockwise                                        |
| ↑ ↓ (scroll)           | Select the value above or below                                           |

Rio's own choices, besides these, are below.

- In the scroll picker, Space or Enter switches to typing.
- When typing, the time is applied on Enter or when the focus leaves the field. In the dialog, Enter confirms the time.
- Choosing an hour on the dial with a mouse or touch moves on to the minutes, but choosing it with the keyboard stays on the hours.

## Specs

These are Material 3's specs for time pickers.

### Dimensions

| Element                | On the page                  | In a dialog |
| ---------------------- | ---------------------------- | ----------- |
| Hour and minute width  | 100px                        | 100px       |
| Hour and minute height | 120px (136px when scrolling) | 120px       |
| AM and PM buttons      | 40 × 40px                    | 56 × 56px   |
| Dial                   | -                            | 256px       |
| Dial's handle          | -                            | 48px        |

- On a 24-hour clock with a vertical dial, the hour and minute are 132px wide.
- With a horizontal dial, the AM and PM buttons are below the hour and minute, at 100 × 40px.

### Colors

| Element                                          | Color                                             |
| ------------------------------------------------ | ------------------------------------------------- |
| Dialog background                                | `surface-container`                               |
| Background of the hour, the minute, and the dial | `surface-container-lowest`                        |
| Text of the hour and minute                      | `on-surface`                                      |
| Text of the hour or minute being chosen or typed | `primary`                                         |
| Outline of the hour or minute being typed        | `primary` 2px                                     |
| Dial's handle and hand                           | `primary`                                         |
| Number on the handle                             | `on-primary`                                      |
| AM and PM buttons                                | `surface-container-lowest` / `on-surface-variant` |
| Selected AM or PM button                         | `primary-container` / `on-primary-container`      |

An hour or minute that isn't valid has a background of `error-container`, text of `on-error-container`, and an outline of `error`.  
A disabled hour and minute have text of `on-surface` at 38% and a background of `surface-container-lowest` at 38%.

## Recommendations

This is the usage that Material 3's [time picker guidelines](https://m3.material.io/components/time-pickers/guidelines) recommend.

- Place it on the page rather than in a dialog where you can, so that what is around it stays visible.
- Use it only where any time can be chosen, down to the minute. To choose from set times, use a [button group](./button-group.md) or a [select](./select.md).
- Don't use the dial for fine-grained times, as on a stopwatch.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **No value**: without a time, the scroll picker and the dialog show 12:00 AM. `v-model`'s value doesn't change until the user chooses one.
- **Reading what was typed**: an empty minute counts as 00, and leaving both the hour and minute empty clears the time. A time that isn't valid shows an error under the fields and isn't applied.
- **Right-to-left languages**: the order of the hour and minute and the direction of the dial don't change.
- **Disabled AM and PM buttons**: the spec has no disabled look for them, so Rio chose its own. The text is `on-surface` at 38% and the background is `surface-container-lowest` at 38%, and the selected button's background is `on-surface` at 10%.
- **Density**: there is no `density`, since the spec has none for time pickers, and the parent elements' `--rio-density` isn't followed either.
- **Not supported**: seconds, limits on the times that can be chosen, and minute intervals.
- **Motion**: the corners of the AM and PM buttons move on a spring, and change at once with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on.

## API

### Common props {#common-props}

These are the props that all three components take. Other attributes go to the picker's root element.

| Name         | Type                          | Default              | Description                                                                                                                                                     |
| ------------ | ----------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string`                      | -                    | The time. `HH:MM` on a 24-hour clock. Bind it with `v-model`.                                                                                                   |
| `hourCycle`  | `12 \| 24`                    | Follows the language | Fixes it to a 12-hour or 24-hour clock                                                                                                                          |
| `color`      | `AccentColor`                 | -                    | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `locale`     | `string`                      | The app's language   | Language                                                                                                                                                        |
| `messages`   | `Partial<TimePickerMessages>` | -                    | The picker's [messages](../intro/localization.md#messages)                                                                                                      |

### `RioTimeInput`, `RioTimeScroll`

#### Props

| Name       | Type      | Default | Description |
| ---------- | --------- | ------- | ----------- |
| `disabled` | `boolean` | `false` | Disables it |

### `RioTimePickerDialog`

#### Props

| Name          | Type                                   | Default    | Description                                              |
| ------------- | -------------------------------------- | ---------- | -------------------------------------------------------- |
| `open`        | `boolean`                              | `false`    | Whether the dialog is open. Bind it with `v-model:open`. |
| `picker`      | `'dial' \| 'scroll'`                   | `'dial'`   | How the time is chosen                                   |
| `initialMode` | `'picker' \| 'input'`                  | `'picker'` | The screen the dialog opens on                           |
| `layout`      | `'auto' \| 'vertical' \| 'horizontal'` | `'auto'`   | Where the dial is                                        |

### Events {#events}

| Name                | Value                 | Description                                                                  |
| ------------------- | --------------------- | ---------------------------------------------------------------------------- |
| `update:modelValue` | `string \| undefined` | When the user changes or clears the time. In the dialog, when OK is pressed. |
| `update:open`       | `boolean`             | When the dialog opens or closes. `RioTimePickerDialog` only.                 |

### Slots {#slots}

A slot left empty uses the icon registered as its [alias](../intro/customization.md#icons-options). `RioTimeInput` has no slots.

| Name            | Alias      | Description                                                                   |
| --------------- | ---------- | ----------------------------------------------------------------------------- |
| `keyboard-icon` | `keyboard` | The icon of the button that switches to typing                                |
| `swipe-icon`    | `swipe`    | The icon of the button that switches to scrolling                             |
| `clock-icon`    | `clock`    | The icon of the button that switches to the dial. `RioTimePickerDialog` only. |

### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |

## Sources

- Material 3 time pickers: [Specs](https://m3.material.io/components/time-pickers/specs), [Guidelines](https://m3.material.io/components/time-pickers/guidelines), [Accessibility](https://m3.material.io/components/time-pickers/accessibility)
- The scroll picker's interval and height: [Compose `TimePicker.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/TimePicker.kt)
