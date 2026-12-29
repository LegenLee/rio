---
machineTranslatedFrom: ko
---

<script setup>
import Linear from '/demos/components/progress-indicator/Linear.vue';
import Circular from '/demos/components/progress-indicator/Circular.vue';
import Wavy from '/demos/components/progress-indicator/Wavy.vue';
import InButton from '/demos/components/progress-indicator/InButton.vue';
</script>

# Progress indicator

A progress indicator shows how far a task such as an upload or a download has come, or that it is in progress.

## Linear {#linear}

`RioLinearProgress` shows the progress as a horizontal bar. Set `value` from 0 to `max`. `max` is 1 by default.  
Without `value`, it shows a task whose progress isn't known.

<Demo><Linear /></Demo>

::: details
<<< @/demos/components/progress-indicator/Linear.vue
:::

## Circular {#circular}

`RioCircularProgress` shows the progress as a circle. `size` sets its size.

<Demo><Circular /></Demo>

::: details
<<< @/demos/components/progress-indicator/Circular.vue
:::

As in the last one of the example, `thickness` changes the line's thickness. It works on the linear one too.

## Wavy shape {#wavy}

With `wavy`, the completed part shows as a wave. Use it where you want more expression, as for tasks that take long.

<Demo><Wavy /></Demo>

::: details
<<< @/demos/components/progress-indicator/Wavy.vue
:::

`wavy` takes more height than a regular progress indicator.

## Buttons in progress {#button}

To show that a button's action is in progress, use the button's [`loading`](./button.md#loading).

To show how far it has come, put a small circular indicator with a `value` in the button's `icon` slot. Inside the button, use `--rio-progress-color` to give it the text's color, and `--rio-progress-track-color` to hide the track.

<Demo><InButton /></Demo>

::: details
<<< @/demos/components/progress-indicator/InButton.vue
:::

Disabling the button dims the progress indicator too. Use the button to cancel the task, as in the example.

## Color

`color` changes the color of the completed part and the track.

```vue
<RioLinearProgress :value="0.6" color="tertiary" aria-label="Uploading photos" />
```

## Accessibility {#accessibility}

Screen readers read it as a progress bar, along with the progress if there is a `value`. Name it with `aria-label` or `aria-labelledby`, so that the name tells what the task is, as in "Uploading photos".

Screen readers don't read a progress indicator in a button's `icon` slot. Change the button's text, as in the example, to tell that the action is in progress.  
Screen readers may not tell right away that the button's text has changed. If users must know about the progress, also use an element with `role="status"` or a [snackbar](./snackbar.md).

## Specs

These are Material 3's specs for progress indicators.

### Dimensions

| Element                                  | Linear    | Circular |
| ---------------------------------------- | --------- | -------- |
| Thickness                                | 4px       | 4px      |
| Size                                     | 4px tall  | 40px     |
| Size (wavy)                              | 10px tall | 48px     |
| Between the completed part and the track | 4px       | 4px      |
| Stop indicator                           | 4px       | -        |
| Wave amplitude                           | 3px       | 1.6px    |
| Wavelength                               | 40px      | 15px     |

Circular indicators can be from 24 to 240px. Linear ones fill their parent element's width.

### Colors

| Element                           | Value                 |
| --------------------------------- | --------------------- |
| Completed part and stop indicator | `primary`             |
| Track                             | `secondary-container` |

## Recommendations

This is the usage that Material 3's [progress indicator guidelines](https://m3.material.io/components/progress-indicators/guidelines) recommend.

- Use one for tasks that take more than 5 seconds. For shorter ones, use a [loading indicator](./loading-indicator.md), and show nothing for tasks shorter than 200ms.
- For items that load together, show a single indicator, not one for each item.
- Use the same shape for the same task throughout the app.
- Put a linear indicator at the edge of the area that is loading, and a circular one in its center or where new items will appear.
- Keep both ends of a linear indicator at least 4px from the edges of the screen.
- Don't use the wavy shape inside small buttons.
- The completed part needs a contrast of at least 3:1 with the background behind it.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Stop indicator**: the spec lets it be removed if the track has enough contrast, but it always shows on linear indicators with a known progress.
- **The circular track**: a circular indicator whose progress isn't known has no track, as in Compose Material 3.
- **Changes of value**: when the value changes, the indicator moves there over 500ms.
- **Wave height**: the wave flattens when the progress is 10% or less, or 95% or more. It moves one wavelength in 1 second.
- **Right-to-left languages**: linear indicators fill from right to left, and circular ones don't change.
- **Reduced motion**: with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the value changes at once and the wave stops. Indicators whose progress isn't known still move, to show that something is in progress.

## API

### `RioLinearProgress`, `RioCircularProgress`

Other attributes, such as `aria-label` and `class`, go to the root element.

#### Props

| Name        | Type          | Default | Description                                                                                                                                                     |
| ----------- | ------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`     | `number`      | -       | How far the task has come, from 0 to `max`. Without it, shows a task whose progress isn't known.                                                                |
| `max`       | `number`      | `1`     | The highest `value`                                                                                                                                             |
| `wavy`      | `boolean`     | `false` | Shows it with a wavy shape                                                                                                                                      |
| `thickness` | `number`      | `4`     | The line's thickness in px                                                                                                                                      |
| `size`      | `number`      | -       | The circle's size in px. `RioCircularProgress` only. Without it, 36px more than `thickness`, or 44px more with `wavy`.                                          |
| `color`     | `AccentColor` | -       | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |

#### CSS variables

These take precedence over `color`.

| Name                         | Default | Description                                            |
| ---------------------------- | ------- | ------------------------------------------------------ |
| `--rio-progress-color`       | -       | The color of the completed part and the stop indicator |
| `--rio-progress-track-color` | -       | The track's color                                      |

## Sources

- Material 3 progress indicators: [Specs](https://m3.material.io/components/progress-indicators/specs), [Guidelines](https://m3.material.io/components/progress-indicators/guidelines), [Accessibility](https://m3.material.io/components/progress-indicators/accessibility)
- Waves and changes of value: Compose Material 3 [`WavyProgressIndicator.kt`](https://github.com/androidx/androidx/blob/acea2f5c1fbed47dd06e10a320162576e4cb1fd7/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WavyProgressIndicator.kt)
- Motion while the progress isn't known: [Material Web `progress`](https://github.com/material-components/material-web/tree/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/progress/internal)
