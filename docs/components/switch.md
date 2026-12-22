---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/switch/Basic.vue';
import Icons from '/demos/components/switch/Icons.vue';
import Colors from '/demos/components/switch/Colors.vue';
import Disabled from '/demos/components/switch/Disabled.vue';
import Form from '/demos/components/switch/Form.vue';
</script>

# Switch

A switch toggles a single setting that takes effect right away, such as Wi-Fi or notifications.

## Basic usage

Bind whether it is on with `v-model`.  
Wrap the switch and its text in a `<label>` element, and pressing the text changes the switch too.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/switch/Basic.vue
:::

## Icons

The `selected-icon` slot holds the icon in the handle while the switch is on, and the `unselected-icon` slot the one while it is off.  
If you fill only one of them, the icon shows only in that state.

<Demo><Icons /></Demo>

::: details
<<< @/demos/components/switch/Icons.vue
:::

To set up the icons your app uses, see [Customization](../intro/customization.md#icons).

## Color

`color` changes the color of a switch that is on.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/switch/Colors.vue
:::

:::info
The `success` in the example is a color added to the theme just for these docs. To add colors, see [Customization](../intro/customization.md#adding-custom-colors).
:::

## Disabling

There are two ways to disable a switch.

- `disabled`: it doesn't take focus, and doesn't submit its value with a form.
- `soft-disabled`: it can't be changed, but takes focus, and submits its value with a form if it is on. Use it, for example, to explain in a tooltip why the switch is disabled.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/switch/Disabled.vue
:::

## In a form

A switch is submitted with a form as an HTML checkbox is.  
While on, it submits its `value` (`on` by default) under its `name`, and while off, it submits nothing. With `required`, the switch must be on to submit the form.

<Demo><Form /></Demo>

::: details
<<< @/demos/components/switch/Form.vue
:::

::: info
Resetting the form doesn't change the switch's value. Restore the value bound with `v-model` yourself, in the form's `reset` event.
:::

## Size and density {#size-and-density}

The track is 52px wide and 32px high, but the switch takes up the 48px height of its touch target.  
Where content is packed closely, such as on a desktop settings screen, lower `density` to reduce the touch target's height.

| `density`  | Height | State layer diameter |
| ---------- | ------ | -------------------- |
| `0`        | 48px   | 40px                 |
| `-1`       | 44px   | 36px                 |
| `-2`, `-3` | 40px   | 32px                 |

If the element around the switch takes the presses instead, set `--rio-target-size` to `0px` to lay the switch out at the size of its track. A `RioList` that selects items does this automatically.

## Accessibility {#accessibility}

Screen readers read the text of the `<label>` around the switch as its name. For a switch without text, name it with `aria-label`.

```vue
<RioSwitch v-model="wifi" aria-label="Wi-Fi" />
```

> **Differs from the spec.** Material 3 says that disabled components don't take focus. `soft-disabled` does take it, so that keyboard and screen reader users can also find out that there is a switch they can't use. To follow the spec, use `disabled`.

### Keyboard

| Key          | Action                        |
| ------------ | ----------------------------- |
| Tab          | Moves the focus to the switch |
| Space, Enter | Changes the switch            |

In a form, Enter doesn't submit the form, and only changes the switch (Rio's choice).

## Specs

These are Material 3's specs for switches.

### Dimensions

| Element       | State                     | Size      |
| ------------- | ------------------------- | --------- |
| Track         | -                         | 52 × 32px |
| Track outline | -                         | 2px       |
| Handle        | Off                       | 16px      |
|               | On, or with an icon       | 24px      |
|               | Pressed or dragged        | 28px      |
| Icon          | -                         | 16px      |
| State layer   | Hovered, focused, pressed | 40px      |
| Touch target  | -                         | 48px      |

### Colors

| Element                            | Off                         | On                  |
| ---------------------------------- | --------------------------- | ------------------- |
| Track                              | `surface-container-highest` | `primary`           |
| Track outline                      | `outline`                   | -                   |
| Handle                             | `outline`                   | `on-primary`        |
| Handle (hovered, focused, pressed) | `on-surface-variant`        | `primary-container` |
| Icon                               | `surface-container-highest` | `primary`           |
| State layer                        | `on-surface`                | `primary`           |

The colors of a disabled switch are below.

| Element       | Off                             | On               |
| ------------- | ------------------------------- | ---------------- |
| Track         | `surface-container-highest` 12% | `on-surface` 12% |
| Track outline | `on-surface` 12%                | -                |
| Handle        | `on-surface` 38%                | `surface`        |
| Icon          | `surface-container-highest` 38% | `on-surface` 38% |

### Interaction

| Input | Action                                   |
| ----- | ---------------------------------------- |
| Touch | Press it or drag the handle to change it |
| Mouse | Click to change it                       |

## Recommendations

This is the usage that Material 3's [switch guidelines](https://m3.material.io/components/switch/guidelines) recommend.

- For choices that take effect only after a save button is pressed, use checkboxes, and to choose one of several options, use radio buttons.
- Put text next to the switch that says what it does while on. Don't put text inside the switch.
- Use icons that make on and off clear, such as a check and an X.
- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Layout**: it lays out at the height of its touch target, not of its track, so that the touch targets of switches stacked directly on each other don't overlap. Checkboxes and radio buttons do the same.
- **Density**: it stops at `-2`, since at `-3` the pressed handle (28px) would cover the state layer.
- **Dragging**: let go of, the handle moves to the nearer side, and flicked, to the side it was flicked toward. A pen can drag it as touch can.
- **Motion**: the handle moves on the `fast-spatial` spring, and changes at once with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on.

## API

### `RioSwitch`

`class` and `style` go to the switch's root element, and other attributes, such as `id`, `name`, and `aria-label`, and event listeners go to the `<input>` inside.

#### Props

| Name           | Type                  | Default     | Description                                                                                                                          |
| -------------- | --------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `modelValue`   | `boolean`             | `false`     | Whether it is on. If not bound with `v-model`, the switch keeps the value itself.                                                    |
| `color`        | `AccentColor`         | `'primary'` | The color while on. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |
| `density`      | `0 \| -1 \| -2 \| -3` | -           | Density. Without it, follows its parent element's `--rio-density`.                                                                   |
| `disabled`     | `boolean`             | `false`     | Disables it                                                                                                                          |
| `softDisabled` | `boolean`             | `false`     | Disables it, but it can still take focus                                                                                             |

#### Events

| Name                | Value     | Description                      |
| ------------------- | --------- | -------------------------------- |
| `update:modelValue` | `boolean` | When the user changes the switch |

#### Slots

| Name              | Description                                       |
| ----------------- | ------------------------------------------------- |
| `selected-icon`   | The icon while on. Screen readers don't read it.  |
| `unselected-icon` | The icon while off. Screen readers don't read it. |

#### CSS variables

| Name                | Default | Description                                                          |
| ------------------- | ------- | -------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The size of the touch target. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                      |

## Sources

- Material 3 switch: [Specs](https://m3.material.io/components/switch/specs), [Guidelines](https://m3.material.io/components/switch/guidelines), [Accessibility](https://m3.material.io/components/switch/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-switch.scss`](https://github.com/material-components/material-web/blob/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass/_md-comp-switch.scss)
