---
machineTranslatedFrom: ko
---

<script setup>
import Variants from '/demos/components/select/Variants.vue';
import Options from '/demos/components/select/Options.vue';
import Multiple from '/demos/components/select/Multiple.vue';
import Supporting from '/demos/components/select/Supporting.vue';
import Disabled from '/demos/components/select/Disabled.vue';
import Form from '/demos/components/select/Form.vue';
</script>

# Select

A select is a button shaped like a text field that opens a menu to choose one or more values.

## Basic usage

Put `RioSelectOption`s in a `RioSelect`.  
On each option, `value` is its value, and `label` the text to show. Bind the selected value with the select's `v-model`.  
`variant` sets the field's look. The default is `filled`.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/select/Variants.vue
:::

::: info
Register the dropdown arrow as the app's [icon alias](../intro/customization.md#icons-options) `dropdown`, or put it in the `dropdown-icon` slot.
:::

The field's width fits the longest option. For another width, set it with `class` or `style`.

## Adding content to options {#options}

With the `icon`, `supporting-text`, `trailing-text`, and `trailing-icon` slots, an option can hold the same content as a [menu](./menu.md)'s item.

<Demo><Options /></Demo>

::: details
<<< @/demos/components/select/Options.vue
:::

To put an icon at the start of the field, use `RioSelect`'s `leading-icon` slot.

## Multiple selection {#multiple}

With `multiple`, several options can be selected, and `v-model`'s value is an array. Selecting an option doesn't close the menu then.  
The field shows the selected options' text, separated by commas.

<Demo><Multiple /></Demo>

::: details
<<< @/demos/components/select/Multiple.vue
:::

To change what the field shows, use the `value` slot.

```vue
<RioSelect v-model="toppings" label="Toppings" multiple>
  <template #value="{ labels }">{{ labels.length }} selected</template>
  ...
</RioSelect>
```

## Supporting text and errors {#supporting-text}

`supporting-text` adds a description under the field.  
With `error`, the field changes to the error colors and shows `error-text` in place of the supporting text.

<Demo><Supporting /></Demo>

::: details
<<< @/demos/components/select/Supporting.vue
:::

In a field without supporting text, what is below moves down when the error text appears. `reserve-space` prevents this by keeping one line of space for the supporting text under the field from the start.

```vue
<RioSelect label="Size" :error="!size" error-text="Choose a size" reserve-space>...</RioSelect>
```

## Baseline field {#baseline}

For the field's look from before Expressive, set `baseline-field`.

```vue
<RioSelect v-model="size" label="Size" baseline-field>...</RioSelect>
```

## Color

`color` changes the field's color while focused, and `menu-variant` the menu's colors. `menu-variant` takes the same values as a [menu](./menu.md)'s `variant`.

```vue
<RioSelect color="tertiary" menu-variant="vibrant" label="Size">...</RioSelect>
```

## Disabling

There are two ways to disable a select.

- `disabled`: it doesn't take focus, and doesn't submit its value with a form.
- `soft-disabled`: its menu can't be opened, but it takes focus and submits its value with a form. Use it, for example, to explain in a tooltip why the select is disabled.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/select/Disabled.vue
:::

## In a form

With a `name`, the selected value is submitted with the form under that name. With `required`, a value must be selected to submit the form.  
Unlike in a [text field](./text-field.md#validation), the browser's error appears in its own bubble. To show it under the field, use `error` and `error-text`.

<Demo><Form /></Demo>

::: details
<<< @/demos/components/select/Form.vue
:::

::: info
Resetting the form doesn't change the select's value. Restore the value bound with `v-model` yourself, in the form's `reset` event.
:::

## Density {#density}

Where content is packed closely, lower `density` to reduce the field's height. The menu's size doesn't change.

| `density` | With a `label` | Without a `label` |
| --------- | -------------- | ----------------- |
| `0`       | 56px           | 56px              |
| `-1`      | 52px           | 52px              |
| `-2`      | 52px           | 48px              |
| `-3`      | 52px           | 44px              |

With a `label`, every field but the baseline `outlined` one applies `density` only down to `-1`.

## Accessibility {#accessibility}

`label` is both the field's name on the screen and the one screen readers read. If you don't use `label`, name the select with `aria-label`.  
Screen readers read a select with `error` as having an invalid value.

For the accessibility of `soft-disabled`, see [Button](./button.md#accessibility).

### Keyboard

| Key          | Action                                        |
| ------------ | --------------------------------------------- |
| Tab          | Moves to the field                            |
| Space, Enter | Opens the menu, or selects the focused option |
| ↑ ↓          | Opens the menu, or moves between the options  |
| A character  | Moves to an option that starts with it        |
| Escape       | Closes the menu                               |

Rio's own choices, besides these, are below.

- When the menu opens, the focus goes to the selected option, or to the first if there is none. When a character opens it, the focus goes to an option that starts with that character.
- Unlike in a [menu](./menu.md), the up and down arrow keys stop at the ends of the list.
- Home and End move to the first and last options, and Page Up and Page Down move by 10.
- Tab closes the menu without changing the selection, and moves to the element after the field.

## Specs

Material 3 has no separate component called a select, and describes it as a menu opened from a text field. The field follows the specs of the [text field](./text-field.md), and the menu those of the [menu](./menu.md).

The dropdown arrow is `on-surface-variant`. In a baseline field, it is `primary` while focused.

## Recommendations

This is the usage that Material 3's [menu guidelines](https://m3.material.io/components/menus/guidelines) recommend.

- On selected options, show something besides color, such as a check mark.
- Don't mix `filled` and `outlined` in the same area.
- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **The menu's width**: the menu is never narrower than the field, and grows up to 280px for long options.
- **Click events**: clicks in the menu don't reach the app's elements around the select. With a select inside a card or a list item, the card isn't pressed along with it.
- **Why not `<select>`**: HTML's `<select>` can't be restyled in every browser yet, so Rio draws the menu itself. It submits the value to forms through a hidden `<select>`.
- **Server rendering**: with a `label` on the options, the selected value also shows in the HTML rendered on the server.

## API

### `RioSelect`

`class` and `style` go to the select's root element, and other attributes, such as `id` and `aria-label`, and event listeners go to the field.

#### Props

| Name             | Type                                    | Default      | Description                                                                                                             |
| ---------------- | --------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `modelValue`     | `string \| number`, or an array of them | -            | The selected value. An array with `multiple`. If not bound with `v-model`, the select keeps the value itself.           |
| `open`           | `boolean`                               | `false`      | Whether the menu is open. If not bound with `v-model:open`, the select keeps the value itself.                          |
| `label`          | `string`                                | -            | The field's name                                                                                                        |
| `variant`        | `'filled' \| 'outlined'`                | `'filled'`   | The field's look                                                                                                        |
| `baselineField`  | `boolean`                               | `false`      | Draws the field in the look from before Expressive                                                                      |
| `multiple`       | `boolean`                               | `false`      | Selects several options                                                                                                 |
| `supportingText` | `string`                                | -            | The description under the field                                                                                         |
| `error`          | `boolean`                               | `false`      | Shows it as an error                                                                                                    |
| `errorText`      | `string`                                | -            | The text to show in place of the description while `error` is set                                                       |
| `reserveSpace`   | `boolean`                               | `false`      | Keeps the line for the description or the error even while it is empty                                                  |
| `color`          | `AccentColor`                           | `'primary'`  | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |
| `density`        | `0 \| -1 \| -2 \| -3`                   | -            | Density. Without it, follows its parent element's `--rio-density`.                                                      |
| `menuVariant`    | `'standard' \| 'vibrant'`               | `'standard'` | The menu's colors                                                                                                       |
| `instant`        | `boolean`                               | `false`      | Opens and closes at once, without the expanding motion.                                                                 |
| `required`       | `boolean`                               | `false`      | Required. Shows an asterisk after the name.                                                                             |
| `disabled`       | `boolean`                               | `false`      | Disables it                                                                                                             |
| `softDisabled`   | `boolean`                               | `false`      | Disables it, but it can still take focus                                                                                |
| `name`           | `string`                                | -            | The name to submit under with a form                                                                                    |
| `autocomplete`   | `string`                                | -            | The kind of value for the browser to fill in                                                                            |

#### Events

| Name                | Value                                   | Description                         |
| ------------------- | --------------------------------------- | ----------------------------------- |
| `update:modelValue` | The selected value, or an array of them | When the user changes the selection |
| `update:open`       | `boolean`                               | When the menu opens or closes       |

#### Slots

| Name            | Value                  | Description                                                                                                                        |
| --------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | -                      | `RioSelectOption`s                                                                                                                 |
| `leading-icon`  | -                      | The icon at the start of the field                                                                                                 |
| `dropdown-icon` | -                      | The dropdown arrow. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `dropdown` is used. |
| `value`         | `{ selected, labels }` | What the field shows. Gets arrays of the selected values and their text.                                                           |

### `RioSelectOption`

#### Props

| Name       | Type               | Default    | Description                                  |
| ---------- | ------------------ | ---------- | -------------------------------------------- |
| `value`    | `string \| number` | (required) | The option's value                           |
| `label`    | `string`           | -          | The option's text, which the field shows too |
| `disabled` | `boolean`          | `false`    | Disables it. It still takes focus.           |

#### Slots

| Name              | Value                   | Description                                      |
| ----------------- | ----------------------- | ------------------------------------------------ |
| `default`         | -                       | The text to show in the menu instead of `label`  |
| `icon`            | `{ selected: boolean }` | The leading icon. Screen readers don't read it.  |
| `supporting-text` | -                       | The description under the text                   |
| `trailing-text`   | -                       | The trailing text                                |
| `trailing-icon`   | -                       | The trailing icon. Screen readers don't read it. |

### CSS variables

| Name            | Default | Description                                     |
| --------------- | ------- | ----------------------------------------------- |
| `--rio-density` | `0`     | Density. Also applies to the components inside. |

## Sources

- Material 3 menus: [Specs](https://m3.material.io/components/menus/specs), [Guidelines](https://m3.material.io/components/menus/guidelines), [Accessibility](https://m3.material.io/components/menus/accessibility)
- Material 3 text fields: [Specs](https://m3.material.io/components/text-fields/specs), [Guidelines](https://m3.material.io/components/text-fields/guidelines), [Accessibility](https://m3.material.io/components/text-fields/accessibility)
- Color tokens: [Material Web `_md-comp-*-select.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass)
- Keyboard behavior: [WAI-ARIA combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/)
