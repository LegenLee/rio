---
machineTranslatedFrom: ko
---

<script setup>
import Variants from '/demos/components/text-field/Variants.vue';
import Icons from '/demos/components/text-field/Icons.vue';
import Supporting from '/demos/components/text-field/Supporting.vue';
import Validation from '/demos/components/text-field/Validation.vue';
import TextArea from '/demos/components/text-field/TextArea.vue';
import Baseline from '/demos/components/text-field/Baseline.vue';
import Disabled from '/demos/components/text-field/Disabled.vue';
</script>

# Text field

A text field takes text that the user types, such as a name or an email address.

## Basic usage

Set the field's name with `label`, and bind the typed text with `v-model`.  
`variant` sets the field's look. The default is `filled`.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/text-field/Variants.vue
:::

Attributes that an HTML `<input>` takes, such as `type`, `placeholder`, and `autocomplete`, work as they are. With `type="number"`, `v-model`'s value is a number.

Set the width with `class` or `style`.

## Icons, prefix, and suffix {#icons}

The `leading-icon` and `trailing-icon` slots can hold an icon or an [icon button](./icon-button.md).  
`prefix` and `suffix` add text before and after the typed text, such as a currency symbol or a unit. They don't affect `v-model`.

<Demo><Icons /></Demo>

::: details
<<< @/demos/components/text-field/Icons.vue
:::

## Supporting text and errors {#supporting-text}

`supporting-text` adds a description under the field.  
With `error`, the field changes to the error colors and shows `error-text` in place of the supporting text.  
Put the error icon in the `trailing-icon` slot yourself.

<Demo><Supporting /></Demo>

::: details
<<< @/demos/components/text-field/Supporting.vue
:::

`maxlength` limits the number of characters that can be typed, and shows how many have been typed under the field.

In a field without supporting text, what is below moves down when the error text appears. `reserve-space` prevents this by keeping one line of space for the supporting text under the field from the start.

```vue
<RioTextField v-model="email" label="Email" type="email" required reserve-space />
```

## Form validation {#validation}

When the text breaks a rule that the browser checks, such as `required`, `type="email"`, or `pattern`, the error shows under the field instead of in the browser's bubble.  
It appears when the user has finished typing and leaves the field, or submits the form.

<Demo><Validation /></Demo>

::: details
<<< @/demos/components/text-field/Validation.vue
:::

With both `error` and `error-text` set, they come before the browser's error. To keep the browser's bubble, set `:validation-messages="false"`.

## Multiple lines {#multiline}

With `multiline`, the field takes several lines. It is as high as the number of lines set with `rows`, and scrolls inside when there is more text.  
With `grow` too, it gets taller as text is typed. `max-rows` sets the most lines it grows to.

<Demo><TextArea /></Demo>

::: details
<<< @/demos/components/text-field/TextArea.vue
:::

## Baseline text fields {#baseline}

For the look from before Expressive, use `RioBaselineTextField`. It is used in the same way as `RioTextField`.

<Demo><Baseline /></Demo>

::: details
<<< @/demos/components/text-field/Baseline.vue
:::

The fields of a [select](./select.md#baseline) and a [date picker](./date-picker.md#baseline) are drawn in the baseline look with `baseline-field`.

## Color

`color` changes the color of the focus ring and the text cursor. While `error` is `true` or a browser's validation error is showing, `color` is ignored.

```vue
<RioTextField v-model="name" label="Name" color="tertiary" />
```

## Disabled and read-only {#disabled}

- `disabled`: it doesn't take focus, and doesn't submit its value with a form.
- `readonly`: it can't be edited, but takes focus and submits its value with a form. Its text can be selected and copied.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/text-field/Disabled.vue
:::

Unlike other components, it has no `soft-disabled`. Use `readonly` instead.

## Density {#density}

Where content is packed closely, lower `density` to reduce the field's height. The size of the text doesn't change.

| `density` | With a `label` | Without a `label` |
| --------- | -------------- | ----------------- |
| `0`       | 56px           | 56px              |
| `-1`      | 52px           | 52px              |
| `-2`      | 52px           | 48px              |
| `-3`      | 52px           | 44px              |

With a `label`, every field but the baseline `outlined` one applies `density` only down to `-1`.  
A field with several lines loses 4px per step from the height of its lines.

## Accessibility {#accessibility}

`label` is both the field's name on the screen and the one screen readers read. If you don't use `label`, name the field with `aria-label`.  
The supporting text, `prefix`, and `suffix` are read as the field's description, and an error is read as soon as it appears. The number of characters is read as in "Character count: 3 of 6", which you can change with `messages`.

Name a button in `trailing-icon` for what it does, such as "Clear" or "Show password".

> **Differs from the spec.** Material 3 gives error text the `alert` role. So that the browser's errors aren't read at every character typed, Rio has them read only when they first appear and when the kind of error changes. `error-text` follows the spec.

### Keyboard

| Key | Action             |
| --- | ------------------ |
| Tab | Moves to the field |

## Specs

These are Material 3's specs for text fields.

### Dimensions

| Element                                   | Expressive | Baseline |
| ----------------------------------------- | ---------- | -------- |
| Height                                    | 56px       | 56px     |
| Corners                                   | 12px       | 4px      |
| Side padding                              | 16px       | 16px     |
| Side padding beside an icon               | 16px       | 12px     |
| Icon                                      | 24px       | 24px     |
| Between icon and text                     | 16px       | 16px     |
| Between the field and the supporting text | 2px        | 4px      |

The typed text is body-large, and the name at the top and the supporting text are label-small (body-small on baseline fields).

On a baseline `filled` text field, only the top corners are round.

> **Differs from the spec.** Material 3's spec gives the corners as 16dp in its text, and as 12dp in its tokens. For now, Rio's text fields follow the tokens rather than the text.

### Colors

| Element                       | Expressive            | Baseline                                  |
| ----------------------------- | --------------------- | ----------------------------------------- |
| Background (`filled`)         | `surface-container`   | `surface-container-highest`               |
| Underline (`filled`)          | -                     | `on-surface-variant` 1px                  |
| Underline (`filled`, focused) | -                     | `primary` 2px                             |
| Outline (`outlined`)          | `outline-variant` 1px | `outline` 1px                             |
| Outline (`outlined`, focused) | -                     | `primary` 3px                             |
| Focus ring                    | `primary` 3px         | -                                         |
| Name                          | `on-surface-variant`  | `on-surface-variant`                      |
| Name (focused)                | `on-surface-variant`  | `primary`                                 |
| Text cursor                   | `primary`             | `primary`                                 |
| Typed text                    | `on-surface`          | `on-surface`                              |
| Prefix and suffix             | `on-surface`          | `on-surface-variant`                      |
| Supporting text, icons        | `on-surface-variant`  | `on-surface-variant`                      |
| State layer                   | `on-surface`          | `on-surface` (only on a hovered `filled`) |

The colors in an error are as follows.

- `filled`: the background is `error-container`, the text and icons in the field, the text cursor, and the focus ring are `on-error-container`, and the error text under the field is `error`.
- `outlined`: the name, the outline, the text cursor, the focus ring, the error text, and the trailing icon are `error`.
- Baseline: the name, the underline, the outline, the text cursor, the error text, and the trailing icon are `error`.

A disabled field has text and icons of `on-surface` at 38%, a background of `on-surface` at 10% (4% on baseline fields), and an outline of `on-surface` at 12%.

> **Differs from the spec.** Material 3's tokens use `error` for the text and icons in a `filled` field with an error. In light mode, its contrast with `error-container` is about 2.4:1, below the 4.5:1 for text and the 3:1 for icons that the spec asks for. So Rio uses `on-error-container`, the color paired with `error-container`.

## Recommendations

This is the usage that Material 3's [text field guidelines](https://m3.material.io/components/text-fields/guidelines) recommend.

- Give every field a `label`, and keep it short so that it isn't cut off.
- Use `filled` by default, and `outlined` where the field's background is hard to tell from what is around it.
- Don't mix `filled` and `outlined` in the same area.
- Keep supporting text and error text short, to fit on one line where you can.
- In error text, say how to fix the problem rather than what is wrong. Show an error icon too.
- On the web, use `multiline` with a fixed height rather than a growing field (`grow`).
- On wide screens, don't let the field fill the whole width.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Composing text**: `v-model`'s value also changes while a character is being composed, as in Korean. If you only need finished text, use the `compositionend` event.
- **Resizing**: a field with several lines can be dragged by its corner to be taller than `rows`. A field with `grow` can't.
- **Required fields**: `required` adds an asterisk after the name.
- **`novalidate`**: in a form with `novalidate`, the app's own validation comes first, and the browser's errors don't show.
- **Motion**: the name moves on `fast-spatial`, and colors change on `fast-effects`. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the name moves at once.

## API

### `RioTextField`, `RioBaselineTextField`

`class` and `style` go to the field's root element, and other attributes, such as `id`, `type`, `name`, and `placeholder`, and event listeners go to the `<input>` or `<textarea>` inside.

#### Props

| Name                 | Type                         | Default            | Description                                                                                                             |
| -------------------- | ---------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `modelValue`         | `string \| number`           | `''`               | The typed text. A number with `type="number"`. If not bound with `v-model`, the field keeps the value itself.           |
| `label`              | `string`                     | -                  | The field's name                                                                                                        |
| `variant`            | `'filled' \| 'outlined'`     | `'filled'`         | The field's look                                                                                                        |
| `prefix`, `suffix`   | `string`                     | -                  | The text before and after the typed text                                                                                |
| `supportingText`     | `string`                     | -                  | The description under the field                                                                                         |
| `error`              | `boolean`                    | `false`            | Shows it as an error                                                                                                    |
| `errorText`          | `string`                     | -                  | The text to show in place of the description while `error` is set                                                       |
| `reserveSpace`       | `boolean`                    | `false`            | Keeps the line for the description, the error, or the character count even while it is empty                            |
| `validationMessages` | `boolean`                    | `true`             | Shows the browser's validation errors under the field                                                                   |
| `maxlength`          | `number`                     | -                  | The most characters. With it, the number of characters shows.                                                           |
| `multiline`          | `boolean`                    | `false`            | Takes several lines                                                                                                     |
| `rows`               | `number`                     | `3`                | The number of lines of a field with several lines. With `grow`, the fewest lines, `1` by default.                       |
| `grow`               | `boolean`                    | `false`            | Gets taller as text is typed.                                                                                           |
| `maxRows`            | `number`                     | -                  | The most lines with `grow`                                                                                              |
| `color`              | `AccentColor`                | `'primary'`        | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |
| `density`            | `0 \| -1 \| -2 \| -3`        | -                  | Density. Without it, follows its parent element's `--rio-density`.                                                      |
| `required`           | `boolean`                    | `false`            | Required. Shows an asterisk after the name.                                                                             |
| `disabled`           | `boolean`                    | `false`            | Disables it                                                                                                             |
| `readonly`           | `boolean`                    | `false`            | Read-only                                                                                                               |
| `locale`             | `string`                     | The app's language | The language the character count is read in                                                                             |
| `messages`           | `Partial<TextFieldMessages>` | -                  | The [messages](../intro/localization.md#messages) that the character count is read as                                   |

#### Events

| Name                | Value              | Description                    |
| ------------------- | ------------------ | ------------------------------ |
| `update:modelValue` | `string \| number` | When the user changes the text |

#### Slots

| Name            | Description                      |
| --------------- | -------------------------------- |
| `leading-icon`  | The leading icon or icon button  |
| `trailing-icon` | The trailing icon or icon button |

#### CSS variables

| Name            | Default | Description                                     |
| --------------- | ------- | ----------------------------------------------- |
| `--rio-density` | `0`     | Density. Also applies to the components inside. |

## Sources

- Material 3 text fields: [Specs](https://m3.material.io/components/text-fields/specs), [Guidelines](https://m3.material.io/components/text-fields/guidelines), [Accessibility](https://m3.material.io/components/text-fields/accessibility)
- The Expressive text fields' tokens: the token table in [Material 3's text field specs](https://m3.material.io/components/text-fields/specs)
- The baseline text fields' tokens: [Material Web `_md-comp-*-text-field.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass)
