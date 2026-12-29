---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/loading-indicator/Basic.vue';
import Sizes from '/demos/components/loading-indicator/Sizes.vue';
import Shapes from '/demos/components/loading-indicator/Shapes.vue';
import Pull from '/demos/components/loading-indicator/Pull.vue';
</script>

# Loading indicator

A loading indicator morphs through several shapes in turn, and shows a short load whose end isn't known.

## Basic usage

Use `aria-label` to say what is loading, or what the user is waiting for.  
To show it over other content, set `contained` to add a circular background.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/loading-indicator/Basic.vue
:::

::: info
For tasks whose progress is known, or that take more than 5 seconds, use a [progress indicator](./progress-indicator.md).
:::

## Size {#size}

`size` sets the size. The default is 48px, and the shape grows with it, in the same proportion.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/loading-indicator/Sizes.vue
:::

## Shapes {#shapes}

With two or more shapes in `shapes`, the indicator morphs through them in turn. They can be names from the shape library, or shapes of your own.

<Demo><Shapes /></Demo>

::: details
<<< @/demos/components/loading-indicator/Shapes.vue
:::

For the available shapes and how to make your own, see [Shape and morph](../styles/shape-and-morph.md).

::: warning
Make your own shapes only once, in `<script setup>`, as in the example. Made in the template, they are calculated again on every render.
:::

## Showing how far it is pulled {#value}

With `value`, the indicator morphs as far as the value goes instead of looping. Use it to show how far the user has pulled down to refresh.

<Demo><Pull /></Demo>

::: details
<<< @/demos/components/loading-indicator/Pull.vue
:::

The pull gesture itself isn't provided, so implement it yourself. When the refresh starts, change `value` to `undefined` to make the indicator loop.

## Color

`color` changes the color. Inside a colored element, such as a button, set `--rio-loading-indicator-color` to `currentColor` to follow the color of the text around it.

```vue
<RioLoadingIndicator color="tertiary" aria-label="Loading news" />
<RioLoadingIndicator
  style="--rio-loading-indicator-color: currentColor"
  aria-label="Loading news"
/>
```

To show loading in a button, use the button's [`loading-indicator`](./button.md#loading).

## Accessibility {#accessibility}

Screen readers read it as a progress bar. Name it with `aria-label` or `aria-labelledby`, so that the name tells what the user is waiting for, as in "Loading news".

On a screen that can be pulled to refresh, also provide a way to refresh without pulling, such as a button in an app bar or a menu.

## Specs

These are Material 3's specs for loading indicators.

### Dimensions

| Element            | Size     |
| ------------------ | -------- |
| Size               | 48px     |
| Shape              | 38px     |
| Size range         | 24–240px |
| Background corners | Circular |

### Colors

| Element    | Default   | `contained`            |
| ---------- | --------- | ---------------------- |
| Shape      | `primary` | `on-primary-container` |
| Background | -         | `primary-container`    |

## Recommendations

This is the usage that Material 3's [loading indicator guidelines](https://m3.material.io/components/loading-indicator/guidelines) recommend.

- Show nothing for loads shorter than 200ms, and use a loading indicator from 200ms to 5 seconds.
- Don't turn a loading indicator into a progress indicator. If a task's progress becomes known later, use a [progress indicator](./progress-indicator.md) from the start.
- Put it in the center of the area that is loading, or in the empty space where new items will appear, without overlapping existing content.
- The shape needs a contrast of at least 3:1 with the background behind it.
- In wide windows, make it larger to suit the space around it.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Shape order and motion**: the spec says only that seven shapes are used. The shapes, their order, and the rotation follow Compose Material 3, and the indicator morphs to the next shape every 650ms.
- **Shapes with `value`**: without `shapes`, the indicator morphs from a circle to a soft star shape.
- **Reduced motion**: with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it still moves, to show that something is in progress. Only the bounce at the end of each morph is removed.

## API

### `RioLoadingIndicator`

Other attributes, such as `aria-label` and `class`, go to the root element.

#### Props

| Name        | Type                                      | Default | Description                                                                                                                                                     |
| ----------- | ----------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contained` | `boolean`                                 | `false` | Shows a circular background                                                                                                                                     |
| `size`      | `number`                                  | `48`    | The size in px                                                                                                                                                  |
| `shapes`    | `(MaterialShapeName \| RoundedPolygon)[]` | -       | Two or more shapes to morph through in turn. Without it, the spec's shapes are used.                                                                            |
| `value`     | `number`                                  | -       | How far it has morphed, from 0 to `max`. Without it, the indicator loops.                                                                                       |
| `max`       | `number`                                  | `1`     | The highest `value`                                                                                                                                             |
| `color`     | `AccentColor`                             | -       | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |

#### CSS variables

These take precedence over `color`.

| Name                                      | Default | Description                         |
| ----------------------------------------- | ------- | ----------------------------------- |
| `--rio-loading-indicator-color`           | -       | The shape's color                   |
| `--rio-loading-indicator-container-color` | -       | The background color of `contained` |

## Sources

- Material 3 loading indicator: [Specs](https://m3.material.io/components/loading-indicator/specs), [Guidelines](https://m3.material.io/components/loading-indicator/guidelines), [Accessibility](https://m3.material.io/components/loading-indicator/accessibility)
- Shape order and motion: Compose Material 3 [`LoadingIndicator.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/LoadingIndicator.kt)
