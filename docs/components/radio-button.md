---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/radio-button/Basic.vue';
import Colors from '/demos/components/radio-button/Colors.vue';
import Disabled from '/demos/components/radio-button/Disabled.vue';
</script>

# Radio button

Radio buttons choose one of several options.

## Basic usage

Put `RioRadio`s in a `RioRadioGroup`, and give each radio button a `value`. Bind the selected value with the group's `v-model`.  
Wrap a radio button and its text in a `<label>` element, and pressing the text selects it too.

<Demo column><Basic /></Demo>

::: details
<<< @/demos/components/radio-button/Basic.vue
:::

Once selected, a radio button can't be cleared. If you need that, add a "None" option, or use checkboxes or a button group instead.

## Color

`color` changes the color of the selected radio button. Set on the group, it applies to every radio button, and a color set on a radio button itself comes before the group's.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/radio-button/Colors.vue
:::

:::info
The `success` in the example is a color added to the theme just for these docs. To add colors, see [Customization](../intro/customization.md#adding-custom-colors).
:::

## Disabling

There are two ways to disable a radio button.

- `disabled`: it doesn't take focus, and doesn't submit its value with a form. Set on the group, it disables every radio button.
- `soft-disabled`: it can't be selected, but takes focus. Use it, for example, to explain in a tooltip why the option is disabled.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/radio-button/Disabled.vue
:::

## In a form

With a `name` on the group, the selected `value` is submitted with the form under that name.

```vue
<RioRadioGroup v-model="size" label="Size" name="size">...</RioRadioGroup>
```

::: info
Resetting the form doesn't change the selection. Restore the value bound with `v-model` yourself, in the form's `reset` event.
:::

## Density {#density}

The circle is 20px, but the radio button takes up its touch target of 48px.  
Where content is packed closely, lower `density` on the group or a radio button to reduce the touch target. The size of the circle doesn't change.

| `density` | Touch target | State layer diameter |
| --------- | ------------ | -------------------- |
| `0`       | 48px         | 40px                 |
| `-1`      | 44px         | 36px                 |
| `-2`      | 40px         | 32px                 |
| `-3`      | 36px         | 28px                 |

## Accessibility {#accessibility}

The group's `label` is its name, which screen readers read. If the group has a title on the screen, you can point to it with `aria-labelledby` instead of `label`.  
Each radio button's name is the text of the `<label>` around it.

For the accessibility of `soft-disabled`, see [Button](./button.md#accessibility).

### Keyboard

| Key         | Action                                                                                 |
| ----------- | -------------------------------------------------------------------------------------- |
| Tab         | Moves to the selected radio button, or to the first if none is selected                |
| Shift + Tab | Moves to the selected radio button, or to the last if none is selected                 |
| Arrow keys  | Moves to the previous or next radio button and selects it, wrapping around at the ends |
| Space       | Selects the focused radio button                                                       |

Browsers differ in what Shift + Tab does and in what happens at the ends, but Rio follows the spec in all of them.

## Specs

These are Material 3's specs for radio buttons.

### Dimensions

| Element      | Size |
| ------------ | ---- |
| Circle       | 20px |
| State layer  | 40px |
| Touch target | 48px |

### Colors

| Element                            | Off                  | On               |
| ---------------------------------- | -------------------- | ---------------- |
| Circle                             | `on-surface-variant` | `primary`        |
| Circle (hovered, focused, pressed) | `on-surface`         | `primary`        |
| State layer                        | `on-surface`         | `primary`        |
| State layer (pressed)              | `primary`            | `on-surface`     |
| Disabled                           | `on-surface` 38%     | `on-surface` 38% |

## Recommendations

This is the usage that Material 3's [radio button guidelines](https://m3.material.io/components/radio-button/guidelines) recommend.

- Use them for five options or fewer. Where space is tight, consider a [menu](./menu.md) or a [select](./select.md).
- List the options vertically, with one selected from the start.
- If choosing nothing is fine, add an option such as "Not applicable".
- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Layout**: it lays out at the size of its touch target, not of its circle, so that the touch targets of radio buttons stacked directly on each other don't overlap.
- **Radio buttons outside a group**: a `RioRadio` without a group only shows the value of `selected`, and pressing it doesn't change it.
- **Motion**: the dot in the middle grows in on the `fast-spatial` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, its size changes at once.

## API

### `RioRadioGroup`

Other attributes, such as `aria-labelledby`, go to the group's root element.

#### Props

| Name         | Type                  | Default       | Description                                                                                                             |
| ------------ | --------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string \| number`    | -             | The selected radio button's `value`. If not bound with `v-model`, the group keeps the value itself.                     |
| `label`      | `string`              | -             | The group's name, which screen readers read                                                                             |
| `name`       | `string`              | A unique name | The name to submit under with a form                                                                                    |
| `color`      | `AccentColor`         | `'primary'`   | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |
| `density`    | `0 \| -1 \| -2 \| -3` | -             | Density. Without it, follows its parent element's `--rio-density`.                                                      |
| `disabled`   | `boolean`             | `false`       | Disables every radio button                                                                                             |

#### Events

| Name                | Value              | Description                         |
| ------------------- | ------------------ | ----------------------------------- |
| `update:modelValue` | `string \| number` | When the user changes the selection |

#### Slots

| Name      | Description                                            |
| --------- | ------------------------------------------------------ |
| `default` | `RioRadio`s, each wrapped in a `<label>` with its text |

### `RioRadio`

`class` and `style` go to the radio button's root element, and other attributes, such as `id` and `aria-label`, and event listeners go to the `<input>` inside.

#### Props

| Name           | Type                  | Default | Description                                                       |
| -------------- | --------------------- | ------- | ----------------------------------------------------------------- |
| `value`        | `string \| number`    | -       | The value when it is selected. Required in a group.               |
| `selected`     | `boolean`             | `false` | Shows it as selected, outside a group                             |
| `color`        | `AccentColor`         | -       | Color. Without it, follows the group's.                           |
| `density`      | `0 \| -1 \| -2 \| -3` | -       | Density. Without it, follows the group's or its parent element's. |
| `disabled`     | `boolean`             | `false` | Disables it                                                       |
| `softDisabled` | `boolean`             | `false` | Disables it, but it can still take focus                          |

#### CSS variables

| Name                | Default | Description                                                          |
| ------------------- | ------- | -------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The size of the touch target. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                      |

## Sources

- Material 3 radio buttons: [Specs](https://m3.material.io/components/radio-button/specs), [Guidelines](https://m3.material.io/components/radio-button/guidelines), [Accessibility](https://m3.material.io/components/radio-button/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-radio-button.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass/_md-comp-radio-button.scss)
