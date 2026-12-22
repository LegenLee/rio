---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/slider/Basic.vue';
import Stops from '/demos/components/slider/Stops.vue';
import Centered from '/demos/components/slider/Centered.vue';
import Range from '/demos/components/slider/Range.vue';
import Sizes from '/demos/components/slider/Sizes.vue';
import Vertical from '/demos/components/slider/Vertical.vue';
import Colors from '/demos/components/slider/Colors.vue';
import Disabled from '/demos/components/slider/Disabled.vue';
</script>

# Slider

A slider chooses a value in a range, for settings that take effect right away, such as volume or brightness.

## Basic usage

Bind the value with `v-model`. It keeps changing while the handle is dragged.  
`min` and `max` set the range, and `step` the interval. The default is 0 to 100, by 1.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/slider/Basic.vue
:::

If you need the value once the interaction ends, not during a drag, use the `change` event.

## Stops and the value indicator {#stops}

`stops` draws a stop at every `step`.  
`value-indicator` shows the value while the handle is pressed or focused with the keyboard. The value is drawn as a tooltip above the handle, so it can cover the elements above.

<Demo><Stops /></Demo>

::: details
<<< @/demos/components/slider/Stops.vue
:::

Pass `format` a function to change the text that shows. Screen readers read the changed text too.

```vue
<RioSlider v-model="opacity" value-indicator :format="(value) => `${value}%`" />
```

## Starting from the middle {#centered}

With `centered`, the track is filled with color from the middle to the handle. Use it for settings whose default is in the middle, such as the balance of speakers.

<Demo><Centered /></Demo>

::: details
<<< @/demos/components/slider/Centered.vue
:::

## Choosing a range {#range}

`RioRangeSlider` chooses a minimum and a maximum with two handles. `v-model`'s value is an array of two numbers.

<Demo><Range /></Demo>

::: details
<<< @/demos/components/slider/Range.vue
:::

## Sizes and icons {#size}

`size` sets one of five sizes. The default is `xsmall`.  
Sliders of `medium` and up show the icon in the `icon` slot inside the track. It doesn't show on `xsmall`, `small`, or `centered` sliders, or on a `RioRangeSlider`.

The slider's width follows its parent element's.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/slider/Sizes.vue
:::

## Vertical sliders {#vertical}

With `vertical`, the value grows from the bottom to the top. The slider is 200px high, which you can change with CSS's `block-size`.

<Demo><Vertical /></Demo>

::: details
<<< @/demos/components/slider/Vertical.vue
:::

## Color

`color` changes the color of the handle and the track.  
In dark mode, the filled track and the rest of it are close in color with `tertiary`, and can be hard to tell apart.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/slider/Colors.vue
:::

:::info
The `success` in the example is a color added to the theme just for these docs. To add colors, see [Customization](../intro/customization.md#adding-custom-colors).
:::

## Disabling

There are two ways to disable a slider.

- `disabled`: it doesn't take focus, and doesn't submit its value with a form.
- `soft-disabled`: its value can't be changed, but it takes focus and submits its value with a form. Use it, for example, to explain in a tooltip why the slider is disabled.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/slider/Disabled.vue
:::

## Accessibility {#accessibility}

Point the `for` of a `<label>` at the `RioSlider`'s `id`, or name it with `aria-label`.  
Name a `RioRangeSlider` with `aria-label` or `aria-labelledby`. Screen readers read its two handles as "Minimum" and "Maximum", which you can change with `messages`.

For the accessibility of `soft-disabled`, see [Button](./button.md#accessibility).

### Keyboard

| Key                | Action                                        |
| ------------------ | --------------------------------------------- |
| Tab                | Moves to the handle                           |
| Arrow keys         | Change the value by one `step`                |
| Home, End          | Change the value to the lowest or the highest |
| Page Up, Page Down | Change the value by a tenth of the range      |

> **Differs from the spec.** Material 3 describes pressing Space together with an arrow key to change the value by a larger step. As HTML sliders do, Rio uses Page Up and Page Down.

## Specs

These are Material 3's specs for sliders.

### Dimensions

| Element       | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| ------------- | -------- | ------- | -------- | ------- | -------- |
| Track height  | 16px     | 24px    | 40px     | 56px    | 96px     |
| Track corners | 8px      | 8px     | 12px     | 16px    | 28px     |
| Handle height | 44px     | 44px    | 52px     | 68px    | 108px    |
| Icon          | -        | -       | 24px     | 24px    | 32px     |

- The handle is 4px wide, and narrows to 2px while pressed or focused.
- The gap between the handle and the track is 6px, and the track's corners beside the handle are 2px.
- Stops are 4px across. The ends of the unfilled track have a stop even without `stops`.

### Colors

| Element                                 | Color                                    |
| --------------------------------------- | ---------------------------------------- |
| Handle, filled track                    | `primary`                                |
| Rest of the track                       | `secondary-container`                    |
| Stops and icon on the filled track      | `on-primary`                             |
| Stops and icon on the rest of the track | `on-secondary-container`                 |
| Value indicator                         | `inverse-surface` / `inverse-on-surface` |

A disabled slider has a handle and filled track of `on-surface` at 38%, and the rest of the track of `on-surface` at 12%.

## Recommendations

This is the usage that Material 3's [slider guidelines](https://m3.material.io/components/sliders/guidelines) recommend.

- Use it for settings whose result can be seen or heard as the value changes.
- Don't make range sliders vertical.
- Use `xlarge` only where the slider is the focus of the screen.
- Don't let the stops get too close together.
- Use an icon that shows what the slider controls, and consider another icon at 0, such as a mute icon.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Touch**: swiping up or down over a slider scrolls the page without changing the value.
- **Range sliders**: pressing the track moves the nearer handle. The two handles can't pass each other.
- **Where the icon goes**: when the filled track gets shorter than the icon, the icon moves to the rest of the track.
- **Values that don't fit**: a value outside the range or between the steps shows at the nearest value, and `v-model`'s value isn't changed.
- **Motion**: the handle's width changes on `fast-spatial`, and at once with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on.

## API

### Common props {#common-props}

These are the props that both `RioSlider` and `RioRangeSlider` take.

| Name             | Type                                                     | Default            | Description                                                                                                                                                     |
| ---------------- | -------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `min`, `max`     | `number`                                                 | `0`, `100`         | The range of values                                                                                                                                             |
| `step`           | `number`                                                 | `1`                | The interval between values                                                                                                                                     |
| `stops`          | `boolean`                                                | `false`            | Shows a stop at every `step`                                                                                                                                    |
| `valueIndicator` | `boolean`                                                | `false`            | Shows the value during the interaction                                                                                                                          |
| `format`         | `(value: number) => string`                              | -                  | A function that turns a value into the text to show                                                                                                             |
| `size`           | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'xsmall'`         | Size                                                                                                                                                            |
| `vertical`       | `boolean`                                                | `false`            | Shows it vertically                                                                                                                                             |
| `color`          | `AccentColor`                                            | -                  | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `locale`         | `string`                                                 | The app's language | The language to write numbers in                                                                                                                                |
| `disabled`       | `boolean`                                                | `false`            | Disables it                                                                                                                                                     |
| `softDisabled`   | `boolean`                                                | `false`            | Disables it, but it can still take focus                                                                                                                        |

### `RioSlider`

`class` and `style` go to the slider's root element, and other attributes, such as `id`, `name`, and `aria-label`, and event listeners go to the `<input>` inside.

#### Props

| Name         | Type      | Default | Description                                                                |
| ------------ | --------- | ------- | -------------------------------------------------------------------------- |
| `modelValue` | `number`  | `min`   | The value. If not bound with `v-model`, the slider keeps the value itself. |
| `centered`   | `boolean` | `false` | Fills the color from the middle.                                           |

#### Events

| Name                | Value    | Description                                                          |
| ------------------- | -------- | -------------------------------------------------------------------- |
| `update:modelValue` | `number` | When the user changes the value. Emitted continuously during a drag. |
| `change`            | `Event`  | When the user finishes the interaction                               |

#### Slots

| Name   | Description                                              |
| ------ | -------------------------------------------------------- |
| `icon` | The icon inside the track. Screen readers don't read it. |

### `RioRangeSlider`

Other attributes, such as `class` and `aria-label`, go to the slider's root element.

#### Props

| Name         | Type                      | Default      | Description                                                                                  |
| ------------ | ------------------------- | ------------ | -------------------------------------------------------------------------------------------- |
| `modelValue` | `[number, number]`        | `[min, max]` | The minimum and the maximum. If not bound with `v-model`, the slider keeps the value itself. |
| `name`       | `string`                  | -            | The name to submit under with a form. Submits the minimum, then the maximum.                 |
| `messages`   | `Partial<SliderMessages>` | -            | The [messages](../intro/localization.md#messages) that the two handles are read as           |

#### Events

| Name                | Value              | Description                                                          |
| ------------------- | ------------------ | -------------------------------------------------------------------- |
| `update:modelValue` | `[number, number]` | When the user changes the value. Emitted continuously during a drag. |
| `change`            | `Event`            | When the user finishes the interaction                               |

## Sources

- Material 3 sliders: [Specs](https://m3.material.io/components/sliders/specs), [Guidelines](https://m3.material.io/components/sliders/guidelines), [Accessibility](https://m3.material.io/components/sliders/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-slider*.scss`](https://github.com/material-components/material-web/tree/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass)
- Keyboard behavior: [WAI-ARIA slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
