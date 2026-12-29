---
machineTranslatedFrom: ko
---

<script setup>
import Variants from '/demos/components/icon-button/Variants.vue';
import Sizes from '/demos/components/icon-button/Sizes.vue';
import Widths from '/demos/components/icon-button/Widths.vue';
import Toggle from '/demos/components/icon-button/Toggle.vue';
import Tooltip from '/demos/components/icon-button/Tooltip.vue';
</script>

# Icon button

An icon button is for an action whose icon alone makes it clear, such as searching or closing.

## Basic usage

`variant` sets how much the button is emphasized. The default is `filled`, and `standard` draws only the icon, without a background.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/icon-button/Variants.vue
:::

To set up the icons your app uses, see [Customization](../intro/customization.md#icons).

## Size

`size` offers five sizes. The default is `small`.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/icon-button/Sizes.vue
:::

## Width

`width` changes only the width, and keeps the height.

<Demo><Widths /></Demo>

::: details
<<< @/demos/components/icon-button/Widths.vue
:::

## Toggle buttons {#toggle}

With `toggle`, the button can be turned on and off. Bind whether it is on with `v-model`.  
Its shape and colors change with `v-model`: while it is `true`, a `round` button takes `square`'s corners, and a `square` one takes `round`'s.

To show a different icon while it is on, fill the `selected-icon` slot.

<Demo><Toggle /></Demo>

::: details
<<< @/demos/components/icon-button/Toggle.vue
:::

## Tooltip

Wrap the button in a `RioTooltip` whose `text` is the same as the `label`, and it shows the button's name on hover and on keyboard focus.

<Demo><Tooltip /></Demo>

::: details
<<< @/demos/components/icon-button/Tooltip.vue
:::

## Shape, color, links, and disabling

`shape`, `color`, `href`, `disabled`, and `soft-disabled` work as on the button. For details, see [Button](./button.md).  
On a `standard` button, the icon takes the `color`. A toggle button that is off keeps the spec's color, though, so that it can be told from one that is on.

## Showing loading {#loading}

Set `loading` to block input and show a progress indicator in the icon's place. Unlike a regular button, it doesn't let you choose the position.  
For details, see [Button](./button.md#loading).

```vue
<RioIconButton label="Refresh" :loading="refreshing" @click="refresh">...</RioIconButton>
```

## Density {#density}

Where content is packed closely, lower `density` to take 4px off the button's height and width per step, down to 24px. The icon's size doesn't change.  
The sizes below are for the default width.

| `density` | `xsmall` | `small` | `medium` | `large` | `xlarge` | Touch target |
| --------- | -------- | ------- | -------- | ------- | -------- | ------------ |
| `0`       | 32px     | 40px    | 56px     | 96px    | 136px    | 48px         |
| `-1`      | 28px     | 36px    | 52px     | 92px    | 132px    | 44px         |
| `-2`      | 24px     | 32px    | 48px     | 88px    | 128px    | 40px         |
| `-3`      | 24px     | 28px    | 44px     | 84px    | 124px    | 36px         |

## Accessibility {#accessibility}

`label` is required: it is the button's name, which screen readers read. Describe the action, such as "Search", not what the icon looks like, such as "Magnifying glass".

For links, `soft-disabled`, and `loading`, accessibility is the same as on the [button](./button.md#accessibility).

## Specs

These are Material 3's specs for icon buttons.

### Dimensions

| Element              | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| -------------------- | -------- | ------- | -------- | ------- | -------- |
| Height               | 32px     | 40px    | 56px     | 96px    | 136px    |
| Width (`narrow`)     | 28px     | 32px    | 48px     | 64px    | 104px    |
| Width (`default`)    | 32px     | 40px    | 56px     | 96px    | 136px    |
| Width (`wide`)       | 40px     | 52px    | 72px     | 128px   | 184px    |
| Icon                 | 20px     | 24px    | 24px     | 32px    | 40px     |
| Outline (`outlined`) | 1px      | 1px     | 1px      | 2px     | 3px      |
| Corners (`square`)   | 12px     | 12px    | 16px     | 28px    | 28px     |
| Corners (pressed)    | 8px      | 8px     | 12px     | 16px    | 16px     |

The touch target of `xsmall` and `small` must be at least 48px.

### Colors

| `variant`  | Default (background / icon)                      | Toggle off                                       | Toggle on                                |
| ---------- | ------------------------------------------------ | ------------------------------------------------ | ---------------------------------------- |
| `filled`   | `primary` / `on-primary`                         | `surface-container` / `on-surface-variant`       | `primary` / `on-primary`                 |
| `tonal`    | `secondary-container` / `on-secondary-container` | `secondary-container` / `on-secondary-container` | `secondary` / `on-secondary`             |
| `outlined` | - / `on-surface-variant`                         | - / `on-surface-variant`                         | `inverse-surface` / `inverse-on-surface` |
| `standard` | - / `on-surface-variant`                         | - / `on-surface-variant`                         | - / `primary`                            |

`outlined`'s outline is `outline-variant`, and isn't drawn while the button is on.  
A disabled button has a background of `on-surface` at 10% and an icon of `on-surface` at 38%. `outlined` and `standard` have no background, except an `outlined` toggle button that is on.

## Recommendations

This is the usage that Material 3's [icon button guidelines](https://m3.material.io/components/icon-buttons/guidelines) recommend.

- From most to least emphasized, they are `filled`, `tonal`, `outlined`, and `standard`. Use `filled` only for important actions.
- For toggle buttons, use an outlined icon while off and a filled icon while on.
- Don't use a toggle button for an action that has no on state, such as opening a menu.
- Show a tooltip that describes the action on hover.
- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Color**: a `standard` button's icon follows only a `color` set on the button itself or on its button group. Inside another component, it doesn't inherit that component's color.
- **Density**: it stops at 24px so that the icon fits. Inside components that lay buttons out at their default size, such as app bars, toolbars, and search, it doesn't follow the density of its parent elements.
- **Motion**: the corners move on the `fast-spatial` spring, and change at once with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on.

::: info
In Material Web and Compose, icon buttons have no background by default. In code brought over from those libraries, set `variant="standard"`.
:::

## API

### `RioIconButton`

Other attributes, such as `class`, go to the button's root element, a `<button>`, or an `<a>` with `href`.

#### Props

| Name               | Type                                                     | Default               | Description                                                                                                                                                     |
| ------------------ | -------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`            | `string`                                                 | (required)            | The button's name, which screen readers read                                                                                                                    |
| `variant`          | `'filled' \| 'tonal' \| 'outlined' \| 'standard'`        | `'filled'`            | Its look, by emphasis                                                                                                                                           |
| `size`             | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'small'`             | Size                                                                                                                                                            |
| `width`            | `'narrow' \| 'default' \| 'wide'`                        | `'default'`           | Width                                                                                                                                                           |
| `shape`            | `'round' \| 'square'`                                    | `'round'`             | Shape                                                                                                                                                           |
| `color`            | `AccentColor`                                            | -                     | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`          | `0 \| -1 \| -2 \| -3`                                    | -                     | Density. Without it, follows its parent element's `--rio-density`.                                                                                              |
| `toggle`           | `boolean`                                                | `false`               | Makes it a toggle button. Ignored if there is an `href`.                                                                                                        |
| `modelValue`       | `boolean`                                                | `false`               | Whether the toggle button is on. If not bound with `v-model`, the button keeps the value itself.                                                                |
| `disabled`         | `boolean`                                                | `false`               | Disables it                                                                                                                                                     |
| `softDisabled`     | `boolean`                                                | `false`               | Disables it, but it can still take focus                                                                                                                        |
| `loading`          | `boolean`                                                | `false`               | Shows a progress indicator, and the button can't be pressed.                                                                                                    |
| `loadingIndicator` | `RioCircularProgress` or `RioLoadingIndicator`           | `RioCircularProgress` | The component to show while loading                                                                                                                             |
| `type`             | `'button' \| 'submit' \| 'reset'`                        | `'button'`            | Its role in a form. Ignored if there is an `href`.                                                                                                              |
| `href`             | `string`                                                 | -                     | The address to go to. With it, drawn as a link.                                                                                                                 |
| `value`            | `string \| number`                                       | -                     | The value that identifies the button in a [button group](./button-group.md)                                                                                     |

In a [button group](./button-group.md), a button without its own `size`, `shape`, `color`, or `density` follows the group's.

#### Events

| Name                | Value        | Description                                                                      |
| ------------------- | ------------ | -------------------------------------------------------------------------------- |
| `click`             | `MouseEvent` | When the button is pressed. Not emitted by a button that is disabled or loading. |
| `update:modelValue` | `boolean`    | When the user changes the toggle button                                          |

#### Slots

| Name            | Description                                                           |
| --------------- | --------------------------------------------------------------------- |
| `default`       | The icon. Screen readers don't read it.                               |
| `selected-icon` | The icon while the toggle button is on. Screen readers don't read it. |

#### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                                                               |

## Sources

- Material 3 icon buttons: [Specs](https://m3.material.io/components/icon-buttons/specs), [Guidelines](https://m3.material.io/components/icon-buttons/guidelines), [Accessibility](https://m3.material.io/components/icon-buttons/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-icon-button*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
