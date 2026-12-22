---
machineTranslatedFrom: ko
---

<script setup>
import Filter from '/demos/components/chip/Filter.vue';
import Single from '/demos/components/chip/Single.vue';
import Menu from '/demos/components/chip/Menu.vue';
import Removable from '/demos/components/chip/Removable.vue';
import Input from '/demos/components/chip/Input.vue';
import Actions from '/demos/components/chip/Actions.vue';
import Baseline from '/demos/components/chip/Baseline.vue';
import Colors from '/demos/components/chip/Colors.vue';
import Disabled from '/demos/components/chip/Disabled.vue';
</script>

# Chip

Chips show choices and actions that depend on what is on the screen, such as filters, entered information, and suggested replies, in small units.

## Filter chips {#filter}

`RioFilterChip` turns a condition that filters the content on or off.  
Group chips in a `RioChipSet`. With `selection="multiple"` and a `value` on each chip, the set's `v-model` gives you an array of the selected values.

<Demo><Filter /></Demo>

::: details
<<< @/demos/components/chip/Filter.vue
:::

If you don't use the set's `selection`, bind `v-model` on each chip to get whether it is on.

::: info
Register the check mark, remove, and dropdown arrow icons as the app's [icon aliases](../intro/customization.md#icons-options) `check`, `remove`, and `dropdown`, or put them in each chip's slots.
:::

### Single selection {#single}

With `selection="single"`, only one of the chips can be selected. With `required`, one always stays selected.

<Demo><Single /></Demo>

::: details
<<< @/demos/components/chip/Single.vue
:::

### Menu chips {#menu}

Pressing a chip with `menu` opens a menu instead of selecting the chip.  
Bind the same value with `v-model:open` on the chip and the [`RioMenu`](./menu.md), and set whether the chip is on yourself, by whether the condition is applied.

<Demo><Menu /></Demo>

::: details
<<< @/demos/components/chip/Menu.vue
:::

### Removable chips {#removable}

`removable` adds a remove button to the end of the chip.  
Pressing the remove button only emits the `remove` event, so the app must take the chip out of both its list and the selected values.

<Demo><Removable /></Demo>

::: details
<<< @/demos/components/chip/Removable.vue
:::

## Input chips {#input}

`RioInputChip` stands for information that the user entered, such as a recipient or a tag. Pressing the chip emits `click`, and pressing its remove button emits `remove`.  
If pressing the chip has nothing to do, set `remove-only`. Pressing anywhere on the chip then emits `remove`.

<Demo><Input /></Demo>

::: details
<<< @/demos/components/chip/Input.vue
:::

Put an image in the `avatar` slot instead of `icon` to show a round picture, such as a profile photo, at the start of the chip.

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

`color` changes the color of selected filter chips, and the icon color of assist and suggestion chips. Input chips don't change color. Set on the set, it applies to every chip, and a color set on a chip itself comes before the set's.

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
Screen readers read a filter chip as a toggle button that is on or off. They read a remove button with the chip's text, as in "Remove Vegan", which you can change with `messages`.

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

| Element       | Filter chip (off)    | Filter chip (on)         | Input chip           | Assist chip       | Suggestion chip      |
| ------------- | -------------------- | ------------------------ | -------------------- | ----------------- | -------------------- |
| Background    | -                    | `secondary-container`    | -                    | -                 | -                    |
| Outline       | `outline-variant`    | -                        | `outline-variant`    | `outline-variant` | `outline-variant`    |
| Text          | `on-surface-variant` | `on-secondary-container` | `on-surface-variant` | `on-surface`      | `on-surface-variant` |
| Leading icon  | `on-surface-variant` | `on-secondary-container` | `on-surface-variant` | `primary`         | `primary`            |
| Trailing icon | `on-surface-variant` | `on-secondary-container` | `on-surface-variant` | -                 | -                    |

The leading icon of a baseline filter chip is `primary` while off.  
An `elevated` chip has a background of `surface-container-low` and an elevation of level 1, which rises to level 2 on hover.  
A disabled chip has text and icons of `on-surface` at 38%, an outline of `on-surface` at 10% (12% on baseline chips), and a background of `on-surface` at 12%.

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

### `RioFilterChip`, `RioBaselineFilterChip`

`class` and `style` go to the chip's root element, and other attributes to the chip's button.

#### Props

| Name           | Type                    | Default            | Description                                                                                                                                                     |
| -------------- | ----------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue`   | `boolean`               | `false`            | Whether it is on. If not bound with `v-model`, the chip keeps the value itself.                                                                                 |
| `value`        | `string \| number`      | -                  | The value that identifies the chip in a set                                                                                                                     |
| `menu`         | `boolean`               | `false`            | Opens a menu when pressed, instead of being selected.                                                                                                           |
| `open`         | `boolean`               | `false`            | Whether the menu is open. Bind it with `v-model:open`.                                                                                                          |
| `removable`    | `boolean`               | `false`            | Shows a remove button                                                                                                                                           |
| `elevated`     | `boolean`               | `false`            | Draws a shadow instead of the outline.                                                                                                                          |
| `color`        | `AccentColor`           | -                  | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`      | `0 \| -1 \| -2 \| -3`   | -                  | Density. Without it, follows its parent element's `--rio-density`.                                                                                              |
| `disabled`     | `boolean`               | `false`            | Disables it                                                                                                                                                     |
| `softDisabled` | `boolean`               | `false`            | Disables it, but it can still take focus                                                                                                                        |
| `locale`       | `string`                | The app's language | The remove button's language                                                                                                                                    |
| `messages`     | `Partial<ChipMessages>` | -                  | The remove button's [messages](../intro/localization.md#messages)                                                                                               |

#### Events

| Name                | Value        | Description                            |
| ------------------- | ------------ | -------------------------------------- |
| `click`             | `MouseEvent` | When the chip is pressed               |
| `update:modelValue` | `boolean`    | When the user turns the chip on or off |
| `update:open`       | `boolean`    | When a `menu` chip is pressed          |
| `remove`            | -            | When the user asks to remove the chip  |

#### Slots

| Name            | Description                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | The chip's text                                                                                                                                    |
| `icon`          | The leading icon while off. Screen readers don't read it.                                                                                          |
| `selected-icon` | The leading icon while on. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `check` is used.             |
| `dropdown-icon` | The trailing icon of a `menu` chip. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `dropdown` is used. |
| `remove-icon`   | The remove button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `remove` is used.             |

### `RioInputChip`, `RioBaselineInputChip`

`class` and `style` go to the chip's root element, and other attributes to the chip's button.

#### Props

| Name           | Type                    | Default            | Description                                                        |
| -------------- | ----------------------- | ------------------ | ------------------------------------------------------------------ |
| `removeOnly`   | `boolean`               | `false`            | Removes the chip wherever it is pressed                            |
| `color`        | `AccentColor`           | -                  | Color. It has no effect on an input chip.                          |
| `density`      | `0 \| -1 \| -2 \| -3`   | -                  | Density. Without it, follows its parent element's `--rio-density`. |
| `disabled`     | `boolean`               | `false`            | Disables it                                                        |
| `softDisabled` | `boolean`               | `false`            | Disables it, but it can still take focus                           |
| `locale`       | `string`                | The app's language | The remove button's language                                       |
| `messages`     | `Partial<ChipMessages>` | -                  | The remove button's [messages](../intro/localization.md#messages)  |

#### Events

| Name     | Value        | Description                                                   |
| -------- | ------------ | ------------------------------------------------------------- |
| `click`  | `MouseEvent` | When the chip is pressed. Not emitted by a `removeOnly` chip. |
| `remove` | -            | When the user asks to remove the chip                         |

#### Slots

| Name          | Description                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `default`     | The chip's text                                                                                                                        |
| `icon`        | The leading icon. Screen readers don't read it.                                                                                        |
| `avatar`      | The leading image. Comes before `icon`.                                                                                                |
| `remove-icon` | The remove button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `remove` is used. |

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
