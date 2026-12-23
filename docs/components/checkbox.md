---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/checkbox/Basic.vue';
import Indeterminate from '/demos/components/checkbox/Indeterminate.vue';
import Colors from '/demos/components/checkbox/Colors.vue';
import Error from '/demos/components/checkbox/Error.vue';
import Disabled from '/demos/components/checkbox/Disabled.vue';
</script>

# Checkbox

A checkbox selects one or more items from a list, or turns a single item on or off.

## Basic usage

Bind whether it is checked with `v-model`.  
Wrap the checkbox and its text in a `<label>` element, and pressing the text checks it too.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/checkbox/Basic.vue
:::

## Indeterminate {#indeterminate}

`indeterminate` draws a dash instead of the check mark. Use it for a parent checkbox when only some of the items under it are checked.  
`indeterminate` doesn't change with the user's input: work it out from the state of the items under it, and pass it.  
In the example below, pressing the checkbox while it is indeterminate selects every checkbox under it, and pressing it while they are all selected clears them all.

<Demo><Indeterminate /></Demo>

::: details
<<< @/demos/components/checkbox/Indeterminate.vue
:::

## Color

`color` changes the color of a checked checkbox.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/checkbox/Colors.vue
:::

:::info
The `success` in the example is a color added to the theme just for these docs. To add colors, see [Customization](../intro/customization.md#adding-custom-colors).
:::

## Errors

`error` draws the checkbox in the error colors. `color` is ignored then.

<Demo><Error /></Demo>

::: details
<<< @/demos/components/checkbox/Error.vue
:::

## Disabling

There are two ways to disable a checkbox.

- `disabled`: it doesn't take focus, and doesn't submit its value with a form.
- `soft-disabled`: it can't be changed, but takes focus, and submits its value with a form if it is checked. Use it, for example, to explain in a tooltip why the checkbox is disabled.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/checkbox/Disabled.vue
:::

## In a form

As an HTML checkbox does, it submits its `value` (`on` by default) under its `name` while checked. With `required`, it must be checked to submit the form.

```vue
<label><RioCheckbox name="terms" value="accepted" required />I accept the terms</label>
```

::: info
Resetting the form doesn't change the checkbox's value. Restore the value bound with `v-model` yourself, in the form's `reset` event.
:::

## Density {#density}

The box is 18px, but the checkbox takes up its touch target of 48px.  
Where content is packed closely, lower `density` to reduce the touch target. The size of the box doesn't change.

| `density` | Touch target | State layer diameter |
| --------- | ------------ | -------------------- |
| `0`       | 48px         | 40px                 |
| `-1`      | 44px         | 36px                 |
| `-2`      | 40px         | 32px                 |
| `-3`      | 36px         | 28px                 |

If the element around the checkbox takes the presses instead, set `--rio-target-size` to `0px` to lay the checkbox out at 24px. A `RioList` that selects items does this automatically.

## Accessibility {#accessibility}

Screen readers read the text of the `<label>` around the checkbox as its name. For a checkbox without text, name it with `aria-label`.  
They read an indeterminate checkbox as partly checked, and a checkbox with `error` as having an invalid value.

For the accessibility of `soft-disabled`, see [Button](./button.md#accessibility).

### Keyboard

| Key   | Action                          |
| ----- | ------------------------------- |
| Tab   | Moves the focus to the checkbox |
| Space | Checks or unchecks it           |

As with an HTML checkbox, Enter doesn't check it, and in a form it submits the form.

## Specs

These are Material 3's specs for checkboxes.

### Dimensions

| Element      | Size |
| ------------ | ---- |
| Box          | 18px |
| Box corners  | 2px  |
| Outline      | 2px  |
| State layer  | 40px |
| Touch target | 48px |

### Colors

| Element                             | Off                      | On, indeterminate                          |
| ----------------------------------- | ------------------------ | ------------------------------------------ |
| Outline                             | `on-surface-variant`     | -                                          |
| Outline (hovered, focused, pressed) | `on-surface`             | -                                          |
| Box                                 | -                        | `primary`                                  |
| Check mark                          | -                        | `on-primary`                               |
| State layer                         | `on-surface`             | `primary`                                  |
| State layer (pressed)               | `primary`                | `on-surface`                               |
| Error                               | `error` outline          | `error` box, `on-error` check mark         |
| Disabled                            | `on-surface` 38% outline | `on-surface` 38% box, `surface` check mark |

## Recommendations

This is the usage that Material 3's [checkbox guidelines](https://m3.material.io/components/checkbox/guidelines) recommend.

- For lists where several items can be selected, use checkboxes instead of switches. For lists where only one can, use [radio buttons](./radio-button.md).
- Keep the text next to it short, so that it is easy to scan.
- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Layout**: it lays out at the size of its touch target, not of its box, so that the touch targets of checkboxes stacked directly on each other don't overlap.
- **Motion**: the box grows and fills in on the `fast-spatial` spring, and the check mark is drawn from its lowest point. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, they only fade in.

## API

### `RioCheckbox`

`class` and `style` go to the checkbox's root element, and other attributes, such as `id`, `name`, `value`, and `aria-label`, and event listeners go to the `<input>` inside.

#### Props

| Name            | Type                  | Default     | Description                                                                                                             |
| --------------- | --------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| `modelValue`    | `boolean`             | `false`     | Whether it is checked. If not bound with `v-model`, the checkbox keeps the value itself.                                |
| `indeterminate` | `boolean`             | `false`     | Shows it as indeterminate                                                                                               |
| `error`         | `boolean`             | `false`     | Shows it as an error                                                                                                    |
| `color`         | `AccentColor`         | `'primary'` | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |
| `density`       | `0 \| -1 \| -2 \| -3` | -           | Density. Without it, follows its parent element's `--rio-density`.                                                      |
| `disabled`      | `boolean`             | `false`     | Disables it                                                                                                             |
| `softDisabled`  | `boolean`             | `false`     | Disables it, but it can still take focus                                                                                |

#### Events

| Name                | Value     | Description                        |
| ------------------- | --------- | ---------------------------------- |
| `update:modelValue` | `boolean` | When the user changes the checkbox |

#### CSS variables

| Name                | Default | Description                                                          |
| ------------------- | ------- | -------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The size of the touch target. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                      |

## Sources

- Material 3 checkbox: [Specs](https://m3.material.io/components/checkbox/specs), [Guidelines](https://m3.material.io/components/checkbox/guidelines), [Accessibility](https://m3.material.io/components/checkbox/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-checkbox.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass/_md-comp-checkbox.scss)
