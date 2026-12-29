---
machineTranslatedFrom: ko
---

<script setup>
import Variants from '/demos/components/button/Variants.vue';
import Sizes from '/demos/components/button/Sizes.vue';
import Shapes from '/demos/components/button/Shapes.vue';
import Icon from '/demos/components/button/Icon.vue';
import Toggle from '/demos/components/button/Toggle.vue';
import Colors from '/demos/components/button/Colors.vue';
import Link from '/demos/components/button/Link.vue';
import Disabled from '/demos/components/button/Disabled.vue';
import Loading from '/demos/components/button/Loading.vue';
import LoadingIndicator from '/demos/components/button/LoadingIndicator.vue';
</script>

# Button

A button is for an action that runs as soon as it is pressed, such as saving or sending.

## Basic usage

`variant` sets how much the button is emphasized. The default is `filled`.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/button/Variants.vue
:::

::: info
`type` defaults to `'button'`, so that a button in a `<form>` doesn't submit it by accident. Set `type="submit"` on the button that submits the form.
:::

## Size

`size` offers five sizes. The default is `small`.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/button/Sizes.vue
:::

## Shape

With `shape` at `round`, the button has fully round ends; at `square`, only its corners are rounded.  
While the button is pressed, its corner radius changes with a spring animation. For details, see [Shape and morph](../styles/shape-and-morph.md).

<Demo><Shapes /></Demo>

::: details
<<< @/demos/components/button/Shapes.vue
:::

## Icon

An icon in the `icon` slot goes before the text.

<Demo><Icon /></Demo>

::: details
<<< @/demos/components/button/Icon.vue
:::

For an icon without text, use an [icon button](./icon-button.md).

## Toggle buttons {#toggle}

With `toggle`, the button can be turned on and off. Bind whether it is on with `v-model`.  
Its shape and colors change with `v-model`: while it is `true`, a `round` button takes `square`'s corners, and a `square` one takes `round`'s.

<Demo><Toggle /></Demo>

::: details
<<< @/demos/components/button/Toggle.vue
:::

::: warning
The spec has no toggle for `text` buttons, so `toggle` is ignored on them.
:::

## Color {#colors}

`color` changes the colors of the button and its text.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/button/Colors.vue
:::

To add colors of your own, see [Customization](../intro/customization.md#adding-custom-colors).

## Links {#links}

For a button that goes to another page, set `href` to draw it as an `<a>` element. Users can open it in a new tab or copy its address.

<Demo><Link /></Demo>

::: details
<<< @/demos/components/button/Link.vue
:::

::: warning
`toggle` is ignored on a button with an `href`.  
A link button with `disabled`, `soft-disabled`, or `loading` drops the `href` from its `<a>` element, so that nothing can follow it.
:::

With Vue Router, pass it the `href` and `navigate` from the slot of a `RouterLink` with `custom`.

```vue
<RouterLink v-slot="{ href, navigate }" to="/settings" custom>
  <RioButton :href="href" @click="navigate">Settings</RioButton>
</RouterLink>
```

## Disabling {#disabled}

There are two ways to disable a button.

- `disabled`: it doesn't take focus.
- `soft-disabled`: it can't be pressed, but takes focus. Use it, for example, to explain in a tooltip why the button is disabled.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/button/Disabled.vue
:::

## Showing loading {#loading}

While an action that takes time is in progress, such as saving or sending, set `loading` to block input and show a progress indicator in the button.

- `true`, `'center'`: shown in the center, over the icon and the text. The button's width doesn't change.
- `'leading'`: shown in the icon's place, beside the text. A button without an icon gets that much wider.

<Demo><Loading /></Demo>

::: details
<<< @/demos/components/button/Loading.vue
:::

With `disabled` or `soft-disabled` too, the button is drawn in its disabled colors.

To show a [loading indicator](./loading-indicator.md) instead of a progress indicator, pass the `RioLoadingIndicator` component to `loading-indicator`.

<Demo><LoadingIndicator /></Demo>

::: details
<<< @/demos/components/button/LoadingIndicator.vue
:::

::: info
To show how far the action has come inside a button, see [Progress indicator](./progress-indicator.md#button).
:::

## Density {#density}

Where content is packed closely, lower `density` to take 4px off the button's height per step, down to 24px. The padding and the sizes of the icon and text don't change.

| `density` | `xsmall` | `small` | `medium` | `large` | `xlarge` | Touch target |
| --------- | -------- | ------- | -------- | ------- | -------- | ------------ |
| `0`       | 32px     | 40px    | 56px     | 96px    | 136px    | 48px         |
| `-1`      | 28px     | 36px    | 52px     | 92px    | 132px    | 44px         |
| `-2`      | 24px     | 32px    | 48px     | 88px    | 128px    | 40px         |
| `-3`      | 24px     | 28px    | 44px     | 84px    | 124px    | 36px         |

A button larger than the touch target takes presses over its whole size.

## Accessibility {#accessibility}

Screen readers read a button with an `href` as a link. With `disabled` or `soft-disabled`, they read it as a disabled link.

A button with `loading` keeps its name and is exposed as disabled, and screen readers don't read the progress indicator.  
Screen readers may not tell right away that loading has started or that the button's text has changed. If users must know about the progress, also use an element with `role="status"` or a [snackbar](./snackbar.md).

> **Differs from the spec.** Material 3 says that disabled components don't take focus. `soft-disabled` does take it, so that keyboard and screen reader users can also find out that there is a button they can't use. To follow the spec, use `disabled`.

## Specs

These are Material 3's specs for buttons.

### Dimensions

| Element               | `xsmall`    | `small`     | `medium`     | `large`        | `xlarge`       |
| --------------------- | ----------- | ----------- | ------------ | -------------- | -------------- |
| Height                | 32px        | 40px        | 56px         | 96px           | 136px          |
| Side padding          | 12px        | 16px        | 24px         | 48px           | 64px           |
| Icon                  | 20px        | 20px        | 24px         | 32px           | 40px           |
| Between icon and text | 8px         | 8px         | 8px          | 12px           | 16px           |
| Outline (`outlined`)  | 1px         | 1px         | 1px          | 2px            | 3px            |
| Corners (`square`)    | 12px        | 12px        | 16px         | 28px           | 28px           |
| Corners (pressed)     | 8px         | 8px         | 12px         | 16px           | 16px           |
| Type scale            | label-large | label-large | title-medium | headline-small | headline-large |

The touch target of `xsmall` and `small` must be at least 48px.

> **Differs from the spec.** Material 3 says to use circular progress indicators at sizes of 24–240dp. The progress indicator of `loading` is as large as the icon, so it is drawn at 20px in `xsmall` and `small` buttons and in `xsmall` icon buttons.

### Colors

| `variant`  | Background              | Text and icon            | Outline           | Elevation (rest → hover) |
| ---------- | ----------------------- | ------------------------ | ----------------- | ------------------------ |
| `filled`   | `primary`               | `on-primary`             | -                 | 0 → 1                    |
| `tonal`    | `secondary-container`   | `on-secondary-container` | -                 | 0 → 1                    |
| `outlined` | -                       | `on-surface-variant`     | `outline-variant` | -                        |
| `elevated` | `surface-container-low` | `primary`                | -                 | 1 → 2                    |
| `text`     | -                       | `primary`                | -                 | -                        |

The colors of toggle buttons are below.

| `variant`  | Off (background / text)                          | On (background / text)                   |
| ---------- | ------------------------------------------------ | ---------------------------------------- |
| `filled`   | `surface-container` / `on-surface-variant`       | `primary` / `on-primary`                 |
| `tonal`    | `secondary-container` / `on-secondary-container` | `secondary` / `on-secondary`             |
| `outlined` | - / `on-surface-variant`                         | `inverse-surface` / `inverse-on-surface` |
| `elevated` | `surface-container-low` / `primary`              | `primary` / `on-primary`                 |

A disabled button has a background of `on-surface` at 10%, text and icon of `on-surface` at 38%, and no shadow. `outlined` and `text` have no background, except an `outlined` toggle button that is on.

## Recommendations

- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.
- For short tasks that finish within 5 seconds, use `RioLoadingIndicator` as the `loading-indicator`.
- Don't set `loading` for tasks shorter than 200ms.
- Don't show a progress indicator in every button of a list.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Color**: the spec gives each `variant` a single color. With `color`, that color takes the place of `primary` and `secondary`, and its container the place of `secondary-container`.
- **Links**: the spec has no link buttons. Rio provides `href` so that buttons that go somewhere are accessible too.
- **Loading**: the spec only says that a progress indicator can be placed in a button. That the button can't be pressed while it loads, and keeps its colors and focus, is Rio's behavior. A button moved into the "More options" menu becomes a disabled item while it loads.
- **Density**: the spec's density steps apply to every size, and stop at 24px so that the icon and text fit.
- **Motion**: the corners move on the `fast-spatial` spring, and change at once with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on.

## API

### `RioButton`

Other attributes, such as `class` and `aria-label`, go to the button's root element, a `<button>`, or an `<a>` with `href`.

#### Props

| Name               | Type                                                        | Default               | Description                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`          | `'filled' \| 'tonal' \| 'outlined' \| 'elevated' \| 'text'` | `'filled'`            | Its look, by emphasis                                                                                                                                           |
| `size`             | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'`    | `'small'`             | Size                                                                                                                                                            |
| `shape`            | `'round' \| 'square'`                                       | `'round'`             | Shape                                                                                                                                                           |
| `color`            | `AccentColor`                                               | -                     | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`          | `0 \| -1 \| -2 \| -3`                                       | -                     | Density. Without it, follows its parent element's `--rio-density`.                                                                                              |
| `toggle`           | `boolean`                                                   | `false`               | Makes it a toggle button. Ignored if `variant` is `'text'` or there is an `href`.                                                                               |
| `modelValue`       | `boolean`                                                   | `false`               | Whether the toggle button is on. If not bound with `v-model`, the button keeps the value itself.                                                                |
| `disabled`         | `boolean`                                                   | `false`               | Disables it                                                                                                                                                     |
| `softDisabled`     | `boolean`                                                   | `false`               | Disables it, but it can still take focus                                                                                                                        |
| `loading`          | `boolean \| 'leading' \| 'center'`                          | `false`               | Shows a progress indicator, and the button can't be pressed. `true` is the same as `'center'`.                                                                  |
| `loadingIndicator` | `RioCircularProgress` or `RioLoadingIndicator`              | `RioCircularProgress` | The component to show while loading                                                                                                                             |
| `type`             | `'button' \| 'submit' \| 'reset'`                           | `'button'`            | Its role in a form. Ignored if there is an `href`.                                                                                                              |
| `href`             | `string`                                                    | -                     | The address to go to. With it, drawn as a link.                                                                                                                 |
| `value`            | `string \| number`                                          | -                     | The value that identifies the button in a [button group](./button-group.md)                                                                                     |

In a [button group](./button-group.md), a button without its own `size`, `shape`, `color`, or `density` follows the group's.

#### Events

| Name                | Value        | Description                                                                      |
| ------------------- | ------------ | -------------------------------------------------------------------------------- |
| `click`             | `MouseEvent` | When the button is pressed. Not emitted by a button that is disabled or loading. |
| `update:modelValue` | `boolean`    | When the user changes the toggle button                                          |

#### Slots

| Name      | Description                                             |
| --------- | ------------------------------------------------------- |
| `default` | The button's text                                       |
| `icon`    | The icon before the text. Screen readers don't read it. |

#### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                                                               |

## Sources

- Material 3 buttons: [Specs](https://m3.material.io/components/buttons/specs), [Guidelines](https://m3.material.io/components/buttons/guidelines), [Accessibility](https://m3.material.io/components/buttons/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-button*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
- Progress indicators in buttons: Material 3 progress indicator [Guidelines](https://m3.material.io/components/progress-indicators/guidelines), loading indicator [Guidelines](https://m3.material.io/components/loading-indicator/guidelines)
- The type scale of each size: [Compose `ButtonDefaults.textStyleFor`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Button.kt)
