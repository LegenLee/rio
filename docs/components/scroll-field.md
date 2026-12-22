---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/scroll-field/Basic.vue';
import Options from '/demos/components/scroll-field/Options.vue';
import Loop from '/demos/components/scroll-field/Loop.vue';
import Editing from '/demos/components/scroll-field/Editing.vue';
</script>

# Scroll field

A scroll field chooses a number, such as a weight or a distance, by scrolling up and down. To choose a time, use a [time picker](./time-picker.md).

## Basic usage

`min` and `max` set the range of numbers, and `step` the interval. The value in the middle is `v-model`'s value.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/scroll-field/Basic.vue
:::

## Your own values {#options}

Instead of a range of numbers, you can pass `options` an array of the values to choose from. They can be numbers and text.

<Demo><Options /></Demo>

::: details
<<< @/demos/components/scroll-field/Options.vue
:::

To change only the text that shows, pass `format` a function that turns a value into text.

```vue
<RioScrollField v-model="distance" :max="50" :format="(value) => `${value}km`" label="Distance" />
```

## Looping

With `loop`, the first value comes after the last.

<Demo><Loop /></Demo>

::: details
<<< @/demos/components/scroll-field/Loop.vue
:::

## Typing {#editing}

With the focus on the field, press Space or Enter to type a value.  
So that people who don't use a keyboard can type too, put a button next to the field that changes `v-model:editing`.

<Demo><Editing /></Demo>

::: details
<<< @/demos/components/scroll-field/Editing.vue
:::

When the typed text is one of the values, it goes to `v-model` right away. If the user presses Enter or leaves the field with text that isn't one of them, `v-model:invalid` becomes `true`. Show the error text yourself under the field, as in the example.

## Size

The field's width follows the number of characters in its longest value. You can also choose it with `size`.

| `size`   | Characters | Width |
| -------- | ---------- | ----- |
| `small`  | 1 to 2     | 100px |
| `medium` | 3          | 120px |
| `large`  | 4 or more  | 186px |

To show more values, make the field taller with CSS's `block-size`.

## Color and disabling

`color` changes the color of the outline, the text, and the text cursor while typing.  
`disabled` and `soft-disabled` differ as they do on a [button](./button.md#disabled).

## Accessibility {#accessibility}

`label` is the field's name, which screen readers read, so set it. With several fields side by side, show their names on the screen too, as in the example.  
Screen readers read the field as a list box, and its values as the options in it (Rio's choice).

Material 3 requires that a scroll field always come with a way to enter its value with a keyboard. Provide a button that starts [typing](#editing), or a separate text field.

### Keyboard

| Key          | Action                           |
| ------------ | -------------------------------- |
| Tab          | Moves to the field               |
| ↑ ↓          | Selects the value above or below |
| Space, Enter | Starts typing                    |

Rio's own choices, besides these, are below.

- Home and End select the first and last values.
- While typing, Enter finishes, and Escape puts back the value from before.

## Specs

These are Material 3's specs for scroll fields.

### Dimensions

| Element                            | Size                |
| ---------------------------------- | ------------------- |
| Minimum height                     | 120px               |
| Minimum width (2, 3, and 4 digits) | 100px, 120px, 186px |
| Corners                            | 16px                |
| Between values                     | 16px                |
| Outline (typing)                   | 2px                 |

The selected value is display-large in its emphasized style, and the other values are display-medium.

### Colors

| Element                                      | Color                      |
| -------------------------------------------- | -------------------------- |
| Background                                   | `surface-container-lowest` |
| Selected value                               | `on-surface`               |
| Other values                                 | `outline`                  |
| Outline, value, and text cursor while typing | `primary`                  |

A disabled field is drawn at 38% opacity.

## Recommendations

This is the usage that Material 3's [scroll field guidelines](https://m3.material.io/components/scroll-fields/guidelines) recommend.

- Use it for values of up to four digits. If the list is very long, widen the interval or use a [text field](./text-field.md).
- Place it with the content of the screen rather than in a dialog, where you can.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Numbers**: they are written in the digits of the app's language, with at least two digits. For example, 5 shows as `05`.
- **Scrolling**: touch and trackpads scroll freely, and one notch of a mouse wheel moves one value. Values go to `v-model` as they pass the middle.
- **Errors**: the spec has no error color, so it uses `error`.
- **Long lists**: it draws every value at once, so thousands of values can be slow.
- **Motion**: the selected value grows on `fast-spatial`. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the size and the scroll change at once.

## API

### `RioScrollField`

Other attributes, such as `class`, go to the field's root element.

#### Props

| Name           | Type                             | Default                | Description                                                                                                             |
| -------------- | -------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `modelValue`   | `number \| string`               | The first value        | The selected value. If not bound with `v-model`, the field keeps the value itself.                                      |
| `label`        | `string`                         | -                      | The field's name, which screen readers read                                                                             |
| `min`, `max`   | `number`                         | `0`, `100`             | The range of numbers                                                                                                    |
| `step`         | `number`                         | `1`                    | The interval between numbers                                                                                            |
| `options`      | `(number \| string)[]`           | -                      | The values to use instead of a range of numbers                                                                         |
| `format`       | `(value) => string`              | -                      | A function that turns a value into the text to show                                                                     |
| `loop`         | `boolean`                        | `false`                | Repeats endlessly                                                                                                       |
| `size`         | `'small' \| 'medium' \| 'large'` | Fits the longest value | Size                                                                                                                    |
| `editing`      | `boolean`                        | `false`                | Whether the value is being typed. Bind it with `v-model:editing`.                                                       |
| `invalid`      | `boolean`                        | `false`                | Whether to show it as an error. Bind it with `v-model:invalid`.                                                         |
| `name`         | `string`                         | -                      | The name to submit under with a form                                                                                    |
| `color`        | `AccentColor`                    | `'primary'`            | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |
| `locale`       | `string`                         | The app's language     | The language to write numbers in                                                                                        |
| `disabled`     | `boolean`                        | `false`                | Disables it                                                                                                             |
| `softDisabled` | `boolean`                        | `false`                | Disables it, but it can still take focus                                                                                |

#### Events

| Name                | Value              | Description                                  |
| ------------------- | ------------------ | -------------------------------------------- |
| `update:modelValue` | `number \| string` | When the user changes the value              |
| `update:editing`    | `boolean`          | When typing starts or ends                   |
| `update:invalid`    | `boolean`          | When the typed text becomes invalid or valid |

#### CSS variables

| Name                             | Default | Description                    |
| -------------------------------- | ------- | ------------------------------ |
| `--rio-scroll-field-item-height` | `52px`  | The height each value takes up |

## Sources

- Material 3 scroll fields: [Specs](https://m3.material.io/components/scroll-fields/specs), [Guidelines](https://m3.material.io/components/scroll-fields/guidelines), [Accessibility](https://m3.material.io/components/scroll-fields/accessibility)
- The height and the gap between values: [Compose `ScrollField.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ScrollField.kt)
- Keyboard behavior: [WAI-ARIA listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
