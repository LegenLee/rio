---
machineTranslatedFrom: ko
---

<script setup>
import WithMenu from '/demos/components/split-button/WithMenu.vue';
import Variants from '/demos/components/split-button/Variants.vue';
import Sizes from '/demos/components/split-button/Sizes.vue';
import Icon from '/demos/components/split-button/Icon.vue';
</script>

# Split button

A split button joins a button that runs the main action with a button that opens a menu of related actions.

## Basic usage

**The split button doesn't include the menu**, so use it with a [`RioMenu`](./menu.md).  
Bind the same value to `v-model:open` on the split button and the menu, and pass the split button's `trailing` to the menu's `anchor`.  
`:offset="4"` and `align="end"` on the `RioMenu` place the menu where the spec recommends.

<Demo><WithMenu /></Demo>

::: details
<<< @/demos/components/split-button/WithMenu.vue
:::

The main action comes as the `click` event.

::: info
To avoid filling the `menu-icon` slot every time, register an arrow that points down as the app's [icon alias](../intro/customization.md#icons-options) `menu`.
:::

## Variants

`variant` sets how much the button is emphasized. The default is `filled`, and unlike the button, there is no `text`.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/split-button/Variants.vue
:::

## Size

`size` offers five sizes. The default is `small`.

<Demo scroll><Sizes /></Demo>

::: details
<<< @/demos/components/split-button/Sizes.vue
:::

## Icon

An icon in the `icon` slot goes before the main action button's text.

<Demo><Icon /></Demo>

::: details
<<< @/demos/components/split-button/Icon.vue
:::

## Color, disabling, and density

`color`, `disabled`, `soft-disabled`, and `density` apply to both buttons, and work as on the button. For details, see [Button](./button.md).

## Showing loading {#loading}

Set `loading` to block input on the main action button and show a progress indicator in it. The menu can still be opened while it loads.  
For details, see [Button](./button.md#loading).

```vue
<RioSplitButton v-model:open="open" menu-label="More send options" :loading="sending" @click="send">
  Send
</RioSplitButton>
```

If the menu has an item that does the same task as the main action button, disable that item separately while the button loads.

## Accessibility {#accessibility}

Give `menu-label` a text for screen readers to read.  
If the main action button has an icon without text, name the button with `label`.

For `soft-disabled` and `loading`, accessibility is the same as on the [button](./button.md#accessibility).

### Popups other than menus

If it opens something other than a menu, pass its kind to `popup`, so that screen readers can tell what opens.

```vue
<RioSplitButton v-model:open="open" menu-label="Schedule" popup="dialog">Send</RioSplitButton>
```

### Keyboard

| Key          | Action                                                   |
| ------------ | -------------------------------------------------------- |
| Tab          | Moves to the main action button, then to the menu button |
| Space, Enter | Presses the focused button                               |

## Specs

These are Material 3's specs for split buttons. The colors are the same as the [button](./button.md)'s. They don't change when the menu opens; only a state layer is drawn on the menu button.

### Dimensions

| Element                               | `xsmall`  | `small`   | `medium`  | `large`   | `xlarge`  |
| ------------------------------------- | --------- | --------- | --------- | --------- | --------- |
| Height                                | 32px      | 40px      | 56px      | 96px      | 136px     |
| Between buttons                       | 2px       | 2px       | 2px       | 2px       | 2px       |
| Main button padding (start / end)     | 12 / 10px | 16 / 12px | 24 / 24px | 48 / 48px | 64 / 64px |
| Menu button side padding              | 13px      | 13px      | 15px      | 29px      | 43px      |
| Menu icon                             | 22px      | 22px      | 26px      | 38px      | 50px      |
| Inner corners                         | 4px       | 4px       | 4px       | 8px       | 12px      |
| Inner corners (hover, focus, pressed) | 8px       | 12px      | 12px      | 20px      | 20px      |

When the menu opens, the menu button becomes fully round and its icon turns 180°. The touch target of each of the two buttons must be at least 48px.

## Recommendations

This is the usage that Material 3's [split button guidelines](https://m3.material.io/components/split-button/guidelines) recommend.

- Keep the main action button's text to one or two words.
- Always use an expand arrow icon for the menu button.
- Write a `menu-label` that relates to the main action. For example, "More watch options" goes well next to "Watch later".

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Menu icon**: while closed, the icon sits slightly toward the main action button, and moves to the center when it opens. The icon flips by turning toward the main action button.
- **Open**: the menu button's state layer has the same opacity as when pressed (10%).
- **Forms**: `type` applies only to the main action button, so opening the menu doesn't submit the form.
- **Motion**: following the spec, the menu icon moves on the `standard` scheme's spring whatever the theme. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it changes at once.

## API

### `RioSplitButton`

Other attributes, such as `class`, go to the root element around the two buttons.

#### Props

| Name               | Type                                                     | Default               | Description                                                                                                                                                     |
| ------------------ | -------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `menuLabel`        | `string`                                                 | (required)            | The menu button's name, which screen readers read                                                                                                               |
| `label`            | `string`                                                 | -                     | The main action button's name when it has only an icon. Ignored if it has text.                                                                                 |
| `open`             | `boolean`                                                | `false`               | Whether the menu is open. If not bound with `v-model:open`, the button keeps the value itself.                                                                  |
| `popup`            | `'menu' \| 'listbox' \| 'tree' \| 'grid' \| 'dialog'`    | `'menu'`              | The kind of popup the menu button opens                                                                                                                         |
| `variant`          | `'filled' \| 'tonal' \| 'outlined' \| 'elevated'`        | `'filled'`            | Its look, by emphasis                                                                                                                                           |
| `size`             | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'small'`             | Size                                                                                                                                                            |
| `color`            | `AccentColor`                                            | -                     | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`          | `0 \| -1 \| -2 \| -3`                                    | -                     | Density. Without it, follows its parent element's `--rio-density`.                                                                                              |
| `disabled`         | `boolean`                                                | `false`               | Disables it                                                                                                                                                     |
| `softDisabled`     | `boolean`                                                | `false`               | Disables it, but it can still take focus                                                                                                                        |
| `loading`          | `boolean \| 'leading' \| 'center'`                       | `false`               | Shows a progress indicator in the main action button, which can't be pressed. `true` is the same as `'center'`.                                                 |
| `loadingIndicator` | `RioCircularProgress` or `RioLoadingIndicator`           | `RioCircularProgress` | The component to show while loading                                                                                                                             |
| `type`             | `'button' \| 'submit' \| 'reset'`                        | `'button'`            | The main action button's role in a form                                                                                                                         |

#### Events

| Name          | Value        | Description                            |
| ------------- | ------------ | -------------------------------------- |
| `click`       | `MouseEvent` | When the main action button is pressed |
| `update:open` | `boolean`    | When the menu button is pressed        |

#### Slots

| Name        | Description                                                                                                                        |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `default`   | The main action button's text                                                                                                      |
| `icon`      | The main action button's icon. Screen readers don't read it.                                                                       |
| `menu-icon` | The menu button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `menu` is used. |

#### Exposed elements

A template ref gives access to the elements below.

| Name       | Type                | Description            |
| ---------- | ------------------- | ---------------------- |
| `leading`  | `HTMLButtonElement` | The main action button |
| `trailing` | `HTMLButtonElement` | The menu button        |

#### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                                                               |

## Sources

- Material 3 split button: [Specs](https://m3.material.io/components/split-button/specs), [Guidelines](https://m3.material.io/components/split-button/guidelines), [Accessibility](https://m3.material.io/components/split-button/accessibility)
- Dimension tokens: [Material Web `_md-comp-split-button-*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
