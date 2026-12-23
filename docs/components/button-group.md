---
machineTranslatedFrom: ko
---

<script setup>
import Standard from '/demos/components/button-group/Standard.vue';
import Connected from '/demos/components/button-group/Connected.vue';
import SingleSelect from '/demos/components/button-group/SingleSelect.vue';
import MultiSelect from '/demos/components/button-group/MultiSelect.vue';
import Overflow from '/demos/components/button-group/Overflow.vue';
</script>

# Button group

A button group brings related [buttons](./button.md) and [icon buttons](./icon-button.md) together.

## Basic usage

Put the buttons inside a `RioButtonGroup`.  
In the default variant, a pressed button widens and the buttons beside it narrow.

<Demo scroll><Standard /></Demo>

::: details
<<< @/demos/components/button-group/Standard.vue
:::

Set `size`, `shape`, `color`, and `density` once on the group, and they apply to every button. A value set on a button in the group takes precedence over the group's.

For a group whose buttons are joined, use `variant="connected"`.  
The buttons in a connected group share the group's width equally.

<Demo column><Connected /></Demo>

::: details
<<< @/demos/components/button-group/Connected.vue
:::

## Single selection {#single}

With `selection="single"`, only one of the buttons can be selected.  
Give each button a `value`, and bind `v-model` on the group to get the selected value.

<Demo><SingleSelect /></Demo>

::: details
<<< @/demos/components/button-group/SingleSelect.vue
:::

Pressing the selected button again clears the selection, and `v-model`'s value becomes `undefined`. With `required`, as on the first group in the example, one button always stays selected.

## Multiple selection {#multiple}

With `selection="multiple"`, several buttons can be selected. `v-model`'s value is an array of the selected `value`s.

<Demo><MultiSelect /></Demo>

::: details
<<< @/demos/components/button-group/MultiSelect.vue
:::

::: info
Buttons without a `value`, link buttons with an `href`, and `text` buttons can't be selected. On the buttons that can, `toggle` and `v-model` are ignored, and the group decides whether they are on.
:::

## When buttons don't fit {#overflow}

With `overflow`, buttons that don't fit move into a "More options" menu, starting from the last. Choosing an item in the menu works as pressing its button does.  
To try it, drag the bottom right corner of the example below to change its width.

<Demo><Overflow /></Demo>

::: details
<<< @/demos/components/button-group/Overflow.vue
:::

`maxItems` sets the most buttons to show.

### Putting other items in the menu {#overflow-item}

To put another item in the menu in place of a button, wrap the button in a `RioOverflowItem`.  
The default slot is drawn while it shows in the group, and the `menu` slot while it is in the menu.

```vue
<RioButtonGroup overflow>
  <RioOverflowItem>
    <RioButton>Move to</RioButton>
    <template #menu>
      <RioSubMenu label="Move to">...</RioSubMenu>
    </template>
  </RioOverflowItem>
</RioButtonGroup>
```

## Disabling

`disabled` on the group disables every button. `:disabled="false"` on a button doesn't enable it then.  
To disable only some of the buttons, set `disabled` on those buttons instead of the group.

```vue
<RioButtonGroup disabled>...</RioButtonGroup>
```

## Accessibility {#accessibility}

Name the group with `aria-label`, so that screen readers can tell what its buttons are for.

### Keyboard

| Key          | Action                                 |
| ------------ | -------------------------------------- |
| Tab          | Moves between the buttons              |
| ← →          | Moves between the buttons in the group |
| Space, Enter | Presses the focused button             |

The arrow keys skip disabled buttons, and stop at either end (Rio's choice).

## Specs

These are Material 3's specs for button groups. The buttons' colors and heights follow the specs of each button.

### `standard`

| Element                   | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| ------------------------- | -------- | ------- | -------- | ------- | -------- |
| Between buttons           | 18px     | 12px    | 8px      | 8px     | 8px      |
| Width gained when pressed | 15%      | 15%     | 15%      | 15%     | 15%      |

### `connected`

| Element                  | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| ------------------------ | -------- | ------- | -------- | ------- | -------- |
| Between buttons          | 2px      | 2px     | 2px      | 2px     | 2px      |
| Inner corners            | 8px      | 8px     | 8px      | 16px    | 20px     |
| Inner corners (pressed)  | 4px      | 4px     | 4px      | 12px    | 16px     |
| Inner corners (selected) | 50%      | 50%     | 50%      | 50%     | 50%      |

In `xsmall` and `small`, the touch target and the minimum width of a button are 48px.

## Recommendations

This is the usage that Material 3's [button group guidelines](https://m3.material.io/components/button-groups/guidelines) recommend.

- Use `connected` for choosing one or more of several related options. If none of the buttons can be selected, use `standard`.
- Keep the buttons in a group the same size and shape. In `connected`, don't mix `variant`s either.
- Don't put in `text` buttons or `standard` icon buttons, which have no background.
- Don't break the buttons into two rows. On narrow screens, use smaller buttons or set `overflow`.
- On wide screens, set a maximum width for `connected` groups.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Width when pressed**: the buttons beside it narrow by at most 15% of their own width, so that the text of a small button next to a large one stays readable.
- **`connected` with the `square` shape**: the outer corners are the same size as the inner ones.
- **Density**: only the buttons get smaller; the gaps between them stay.
- **Motion**: the widths and corners move on the `fast-spatial` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the corners change at once and the widths don't change.

## API

### `RioButtonGroup`

Other attributes, such as `aria-label`, go to the group's root element.

#### Props

| Name         | Type                                                     | Default            | Description                                                                                                                 |
| ------------ | -------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `variant`    | `'standard' \| 'connected'`                              | `'standard'`       | Whether the buttons are spaced apart or joined                                                                              |
| `size`       | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'small'`          | The buttons' size                                                                                                           |
| `shape`      | `'round' \| 'square'`                                    | `'round'`          | The buttons' shape                                                                                                          |
| `color`      | `AccentColor`                                            | -                  | The buttons' color                                                                                                          |
| `density`    | `0 \| -1 \| -2 \| -3`                                    | -                  | The buttons' density. Without it, follows its parent element's `--rio-density`.                                             |
| `selection`  | `'none' \| 'single' \| 'multiple'`                       | `'none'`           | How buttons are selected                                                                                                    |
| `modelValue` | `string \| number`, or an array of them                  | -                  | The selected value. An array if `selection` is `'multiple'`. If not bound with `v-model`, the group keeps the value itself. |
| `required`   | `boolean`                                                | `false`            | Keeps the last selection from being cleared.                                                                                |
| `overflow`   | `boolean`                                                | `false`            | Moves the buttons that don't fit into a menu.                                                                               |
| `maxItems`   | `number`                                                 | -                  | The most buttons to show with `overflow`. When there are more, the "More options" button counts toward it too.              |
| `disabled`   | `boolean`                                                | `false`            | Disables every button                                                                                                       |
| `locale`     | `string`                                                 | The app's language | The language of the "More options" button                                                                                   |
| `messages`   | `Partial<OverflowMessages>`                              | -                  | The [messages](../intro/localization.md#messages) of the "More options" button                                              |

#### Events

| Name                | Value                                   | Description                         |
| ------------------- | --------------------------------------- | ----------------------------------- |
| `update:modelValue` | The selected value, or an array of them | When the user changes the selection |

#### Slots

| Name        | Description                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`   | `RioButton`, `RioIconButton`, `RioOverflowItem`                                                                                                   |
| `more-icon` | The icon of the "More options" button. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `more` is used. |

#### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                                                               |

### `RioOverflowItem`

#### Slots

| Name      | Description                                                                                                |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `default` | The content while it shows in the group                                                                    |
| `menu`    | The content while it is in the menu. Items of a [menu](./menu.md), such as `RioMenuItem` and `RioSubMenu`. |

## Sources

- Material 3 button groups: [Specs](https://m3.material.io/components/button-groups/specs), [Guidelines](https://m3.material.io/components/button-groups/guidelines), [Accessibility](https://m3.material.io/components/button-groups/accessibility)
- Dimension tokens: [Material Web `_md-comp-button-group-*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
