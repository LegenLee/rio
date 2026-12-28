---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/chip/Basic.vue';
import Filter from '/demos/components/chip/Filter.vue';
import Single from '/demos/components/chip/Single.vue';
import Menu from '/demos/components/chip/Menu.vue';
import Removable from '/demos/components/chip/Removable.vue';
import Input from '/demos/components/chip/Input.vue';
import Avatar from '/demos/components/chip/Avatar.vue';
import Actions from '/demos/components/chip/Actions.vue';
import Baseline from '/demos/components/chip/Baseline.vue';
import Colors from '/demos/components/chip/Colors.vue';
import Disabled from '/demos/components/chip/Disabled.vue';
</script>

# Chip

Chips show choices and actions that depend on what is on the screen, such as filters, entered information, and suggested replies, in small units.

## Filter and input chips {#filter-and-input}

`RioFilterChip` stands for a condition that filters the content, and `RioInputChip` for information that the user entered, such as a recipient or a tag.  
To show several chips, you can group them in a `RioChipSet`.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/chip/Basic.vue
:::

### Selection {#selection}

With `selection="multiple"` on the set and a `value` on each chip, the set's `v-model` gives you an array of the selected values.  
If you don't use the set's `selection`, bind `v-model` on each chip. Input chips then need `toggle` too.

<Demo><Filter /></Demo>

::: details
<<< @/demos/components/chip/Filter.vue
:::

::: info
Register the check mark, remove, and dropdown arrow icons as the app's [icon aliases](../intro/customization.md#icons-options) `check`, `remove`, and `dropdown`, or put them in each chip's slots.
:::

### Single selection {#single}

With `selection="single"`, only one of the set's chips can be selected. With `required`, one always stays selected.

<Demo><Single /></Demo>

::: details
<<< @/demos/components/chip/Single.vue
:::

### Menu chips {#menu}

Pressing a chip with `menu` opens a menu instead of selecting the chip.  
Bind the open state with `v-model:open` on both the chip and the [`RioMenu`](./menu.md), and set whether the chip is selected yourself, with `model-value`.

<Demo><Menu /></Demo>

::: details
<<< @/demos/components/chip/Menu.vue
:::

### Removable chips {#removable}

`removable` adds a remove button to the end of a filter chip.  
Pressing the remove button emits the `remove` event. Handle the event yourself to take the chip out of the list.

<Demo><Removable /></Demo>

::: details
<<< @/demos/components/chip/Removable.vue
:::

If pressing an input chip has nothing to do, set `remove-only` to have a press emit `remove`. `toggle` doesn't apply then.

<Demo><Input /></Demo>

::: details
<<< @/demos/components/chip/Input.vue
:::

### Profile photos {#avatar}

Put a photo in an input chip's `avatar` slot to show it in a circle instead of the `icon`.  
The check mark of a selected input chip takes the place of the photo or the icon.  
The icon of a baseline input chip doesn't change to the check mark when the chip is selected.

<Demo><Avatar /></Demo>

::: details
<<< @/demos/components/chip/Avatar.vue
:::

## Assist and suggestion chips (baseline) {#assist-and-suggestion}

`RioBaselineAssistChip` is for actions related to the content, such as adding an event to a calendar, and `RioBaselineSuggestionChip` is for suggestions the app makes, such as replies.  
With `href`, they are drawn as `<a>` elements. To use them with a router, see [Button](./button.md#links).

<Demo><Actions /></Demo>

::: details
<<< @/demos/components/chip/Actions.vue
:::

::: warning
Material 3 Expressive recommends `xsmall` [buttons](./button.md) instead of assist and suggestion chips.
:::

## Baseline chips {#baseline}

`RioFilterChip` and `RioInputChip` have the look of Material 3 Expressive.  
For the look from before Expressive, use `RioBaselineFilterChip` and `RioBaselineInputChip`. They are used in the same way.

<Demo><Baseline /></Demo>

::: details
<<< @/demos/components/chip/Baseline.vue
:::

## Color

`color` changes the color of selected filter and input chips, and the icon color of assist and suggestion chips.  
Set on the set, it applies to every chip, and a color set on a chip itself takes precedence over the set's.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/chip/Colors.vue
:::

:::info
The `success` in the example is a color added to the theme just for these docs. To add colors, see [Customization](../intro/customization.md#adding-custom-colors).
:::

On a busy background, such as an image, `elevated` draws a shadow instead of the outline. Input chips don't have it.

## Disabling

Chips are disabled in the same way as [buttons](./button.md#disabled). A disabled chip can't be removed either.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/chip/Disabled.vue
:::

## Scrolling

The chips of a set wrap to the next line when there isn't enough room. With `scroll`, they stay on one line and scroll horizontally.

```vue
<RioChipSet scroll aria-label="Filters">...</RioChipSet>
```

## Density {#density}

Where content is packed closely, lower `density` to reduce the chips' height.

| `density`  | Height | Touch target |
| ---------- | ------ | ------------ |
| `0`        | 32px   | 48px         |
| `-1`       | 28px   | 44px         |
| `-2`, `-3` | 24px   | 40px         |

An input chip with an `avatar` stops at `-1`, so that the image fits.

## Accessibility {#accessibility}

Name the `RioChipSet` with `aria-label` or `aria-labelledby`.  
Screen readers read filter chips, and input chips that can be selected, as toggle buttons that are selected or not.  
They read a remove button with the chip's text, as in "Remove Vegan". You can change it with `messages` if you need to.

For the accessibility of `soft-disabled`, see [Button](./button.md#accessibility).

> **Differs from the spec.** Material 3 gives chips the `gridcell` role on the web. Rio has the set read as a toolbar, and the chips as buttons. A grid needs keys that move across rows and columns, while the spec's keyboard behavior is that of a toolbar.

### Keyboard

| Key               | Action                              |
| ----------------- | ----------------------------------- |
| Tab               | Moves to the set                    |
| Arrow keys        | Move between the chips              |
| Space, Enter      | Presses or selects the focused chip |
| Backspace, Delete | Removes the focused input chip      |

Rio's own choices, besides these, are below.

- Only one chip in a set can be focused with Tab. Coming back to the set moves to the chip that was focused last.
- The arrow keys stop at the remove buttons too, and wrap around at the ends. Home and End move to the first and last chips.
- Backspace and Delete remove removable filter chips too.
- Removing the focused chip moves the focus to the chip that takes its place.

## Specs

These are Material 3's specs for chips.

### Dimensions

| Element                     | Expressive  | Baseline |
| --------------------------- | ----------- | -------- |
| Height                      | 32px        | 32px     |
| Corners                     | 12px        | 8px      |
| Corners (selected)          | Fully round | 8px      |
| Corners (pressed)           | 8px         | 8px      |
| Icon                        | 18px        | 18px     |
| Image                       | 24px        | 24px     |
| Side padding                | 16px        | 16px     |
| Side padding beside an icon | 8px         | 8px      |
| Between elements            | 4px         | 8px      |
| Outline                     | 1px         | 1px      |

The text is label-large, and the touch target must be at least 48px. A chip with an image is fully round whether or not it is selected.

### Colors

| Element       | Filter and input chips | Filter and input chips (selected) | Assist chip       | Suggestion chip      |
| ------------- | ---------------------- | --------------------------------- | ----------------- | -------------------- |
| Background    | -                      | `secondary-container`             | -                 | -                    |
| Outline       | `outline-variant`      | -                                 | `outline-variant` | `outline-variant`    |
| Text          | `on-surface-variant`   | `on-secondary-container`          | `on-surface`      | `on-surface-variant` |
| Leading icon  | `on-surface-variant`   | `on-secondary-container`          | `primary`         | `primary`            |
| Trailing icon | `on-surface-variant`   | `on-secondary-container`          | -                 | -                    |

On baseline chips, the leading icon is `primary` on unselected filter chips and on selected input chips.  
An `elevated` chip has a background of `surface-container-low` and an elevation of level 1, which rises to level 2 on hover.  
A disabled chip has text and icons of `on-surface` at 38%. Its outline, and its background when selected, are `on-surface` at 10% (12% on baseline chips), and the background of an unselected `elevated` chip is `on-surface` at 12%.

## Recommendations

This is the usage that Material 3's [chip guidelines](https://m3.material.io/components/chips/guidelines) recommend.

- Show chips in a set, not one on its own.
- For the screen's main action or a final step, use a [button](./button.md) instead of a chip.
- Keep the text to 20 characters or fewer.
- Avoid negative wording, such as "Exclude images", in filter chips.
- Don't mix single-selection and multiple-selection sets on one screen.
- Use `elevated` only on images and busy backgrounds.
- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Gap between lines**: chips are 8px apart, and lines 16px apart, so that the touch targets of the chips above and below don't overlap.
- **Minimum width**: a chip with a separate remove button is at least 88px wide, so that its two touch targets don't overlap.
- **Menus and removing**: with both `menu` and `removable`, the remove button isn't drawn.
- **Motion**: the corners of Expressive chips move on the `fast-spatial` spring, and change at once with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on.

## API

### `RioChipSet`

Other attributes, such as `aria-label`, go to the set's root element.

#### Props

| Name         | Type                                    | Default  | Description                                                                                                               |
| ------------ | --------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `selection`  | `'none' \| 'single' \| 'multiple'`      | `'none'` | How chips are selected                                                                                                    |
| `modelValue` | `string \| number`, or an array of them | -        | The selected value. An array if `selection` is `'multiple'`. If not bound with `v-model`, the set keeps the value itself. |
| `required`   | `boolean`                               | `false`  | Keeps the last selected chip from being turned off.                                                                       |
| `scroll`     | `boolean`                               | `false`  | Scrolls horizontally instead of wrapping                                                                                  |
| `color`      | `AccentColor`                           | -        | The chips' color                                                                                                          |
| `density`    | `0 \| -1 \| -2 \| -3`                   | -        | The chips' density. Without it, follows its parent element's `--rio-density`.                                             |

#### Events

| Name                | Value                                   | Description                         |
| ------------------- | --------------------------------------- | ----------------------------------- |
| `update:modelValue` | The selected value, or an array of them | When the user changes the selection |

#### Slots

| Name      | Description |
| --------- | ----------- |
| `default` | The chips   |

### `RioFilterChip`, `RioInputChip`

`RioBaselineFilterChip` and `RioBaselineInputChip` have the same API.  
`class` and `style` go to the chip's root element, and other attributes to the chip's button. On a `removeOnly` chip, they all go to the root element.

#### Props

| Name           | Applies to | Type                    | Default            | Description                                                                                                                                                     |
| -------------- | ---------- | ----------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue`   | Both       | `boolean`               | `false`            | Whether it is selected. An input chip needs `toggle`. Ignored when the set keeps the selection. If not bound with `v-model`, the chip keeps the value itself.   |
| `value`        | Both       | `string \| number`      | -                  | The value that identifies the chip in a set. Doesn't apply to a `removeOnly` chip.                                                                              |
| `menu`         | Filter     | `boolean`               | `false`            | Opens a menu when pressed, instead of being selected.                                                                                                           |
| `open`         | Filter     | `boolean`               | `false`            | Whether the menu is open. Bind it with `v-model:open`.                                                                                                          |
| `removable`    | Filter     | `boolean`               | `false`            | Shows a remove button                                                                                                                                           |
| `elevated`     | Filter     | `boolean`               | `false`            | Draws a shadow instead of the outline.                                                                                                                          |
| `toggle`       | Input      | `boolean`               | `false`            | Selects the chip when pressed. Not needed when the set keeps the selection. Doesn't apply to a `removeOnly` chip.                                               |
| `removeOnly`   | Input      | `boolean`               | `false`            | Removes the chip wherever it is pressed                                                                                                                         |
| `color`        | Both       | `AccentColor`           | -                  | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`      | Both       | `0 \| -1 \| -2 \| -3`   | -                  | Density. Without it, follows its parent element's `--rio-density`.                                                                                              |
| `disabled`     | Both       | `boolean`               | `false`            | Disables it                                                                                                                                                     |
| `softDisabled` | Both       | `boolean`               | `false`            | Disables it, but it can still take focus                                                                                                                        |
| `locale`       | Both       | `string`                | The app's language | The remove button's language                                                                                                                                    |
| `messages`     | Both       | `Partial<ChipMessages>` | -                  | The remove button's [messages](../intro/localization.md#messages)                                                                                               |

#### Events

| Name                | Applies to | Value        | Description                                                                                           |
| ------------------- | ---------- | ------------ | ----------------------------------------------------------------------------------------------------- |
| `click`             | Both       | `MouseEvent` | When the chip is pressed. Not emitted by a `removeOnly` chip.                                         |
| `update:modelValue` | Both       | `boolean`    | When the user selects or deselects the chip. When the set keeps the selection, only the set emits it. |
| `update:open`       | Filter     | `boolean`    | When a `menu` chip is pressed                                                                         |
| `remove`            | Both       | -            | When the user asks to remove the chip                                                                 |

#### Slots

| Name            | Applies to | Description                                                                                                                                        |
| --------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | Both       | The chip's text                                                                                                                                    |
| `icon`          | Both       | The leading icon. On a filter chip, shown only while it isn't selected. Screen readers don't read it.                                              |
| `avatar`        | Input      | The leading image. Takes precedence over `icon`.                                                                                                   |
| `selected-icon` | Both       | The leading icon while selected. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `check` is used.       |
| `dropdown-icon` | Filter     | The trailing icon of a `menu` chip. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `dropdown` is used. |
| `remove-icon`   | Both       | The remove button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `remove` is used.             |

### `RioBaselineAssistChip`, `RioBaselineSuggestionChip`

Other attributes, such as `class`, go to the chip's root element, a `<button>`, or an `<a>` with `href`.

#### Props

| Name           | Type                  | Default | Description                                                                                                                                                     |
| -------------- | --------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `elevated`     | `boolean`             | `false` | Draws a shadow instead of the outline.                                                                                                                          |
| `href`         | `string`              | -       | The address to go to. With it, drawn as a link.                                                                                                                 |
| `color`        | `AccentColor`         | -       | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`      | `0 \| -1 \| -2 \| -3` | -       | Density. Without it, follows its parent element's `--rio-density`.                                                                                              |
| `disabled`     | `boolean`             | `false` | Disables it                                                                                                                                                     |
| `softDisabled` | `boolean`             | `false` | Disables it, but it can still take focus                                                                                                                        |

#### Events

| Name    | Value        | Description              |
| ------- | ------------ | ------------------------ |
| `click` | `MouseEvent` | When the chip is pressed |

#### Slots

| Name      | Description                                     |
| --------- | ----------------------------------------------- |
| `default` | The chip's text                                 |
| `icon`    | The leading icon. Screen readers don't read it. |

### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                                                               |

## Sources

- Material 3 chips: [Specs](https://m3.material.io/components/chips/specs), [Guidelines](https://m3.material.io/components/chips/guidelines), [Accessibility](https://m3.material.io/components/chips/accessibility)
- The baseline chips' tokens: [Material Web `_md-comp-*-chip.scss`](https://github.com/material-components/material-web/tree/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass)
- The Expressive chips' tokens: [Compose `ChipsTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ChipsTokens.kt)
- Keyboard behavior: [WAI-ARIA toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)
