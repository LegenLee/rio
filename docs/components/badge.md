---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/badge/Basic.vue';
import Counts from '/demos/components/badge/Counts.vue';
import Colors from '/demos/components/badge/Colors.vue';
</script>

# Badge

A badge shows a new notification, the number of unread messages, or a status on an icon or another element.

## Basic usage

Wrap an icon in a `RioBadge` to show a badge at the icon's upper corner.  
By default, it is a dot. Set `value` to show a number or text.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/badge/Basic.vue
:::

To use a badge with an icon button, wrap the icon inside the button, not the button, as in the example above.

In a [menu](./menu.md), [tabs](./tabs.md), a [navigation bar](./navigation-bar.md), or a [navigation rail](./navigation-rail.md), which can show badges themselves, use the item's `badge` instead of putting in a `RioBadge`.

## Maximum count {#max}

If `value` is greater than `max`, the badge shows `max` with a `+`. The default is 999, and anything greater shows as `999+`.

<Demo><Counts /></Demo>

::: details
<<< @/demos/components/badge/Counts.vue
:::

## Color

`color` changes the badge's color, and `variant="tonal"` shows a badge with a light background.

<Demo column><Colors /></Demo>

::: details
<<< @/demos/components/badge/Colors.vue
:::

## Accessibility {#accessibility}

Screen readers don't read badges. Include what the badge tells in the `label` of the element it is on.

```vue
<RioIconButton label="Inbox, 3 unread" variant="standard">
  <RioBadge :value="3"><RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" /></RioBadge>
</RioIconButton>
```

The `badge` of a menu, tabs, a navigation bar, or a navigation rail is added to the item's name automatically.

## Specs

These are Material 3's specs for badges. A badge without `value` is a small badge, and one with it is a large badge.

### Dimensions

| Element                                             | Small badge | Large badge |
| --------------------------------------------------- | ----------- | ----------- |
| Height                                              | 6px         | 16px        |
| Width                                               | 6px         | 16–34px     |
| Corners                                             | 3px         | 8px         |
| Side padding                                        | -           | 4px         |
| From the icon's top edge to the badge's bottom edge | 6px         | 14px        |
| From the icon's end edge to the badge's start edge  | 6px         | 12px        |

The text is label-small. As the text gets longer, the badge grows toward the end, and its start edge stays in place.

### Colors

| Element    | Value      |
| ---------- | ---------- |
| Background | `error`    |
| Text       | `on-error` |

## Recommendations

This is the usage that Material 3's [badge guidelines](https://m3.material.io/components/badges/guidelines) recommend.

- Use the default color where you can. Another color needs a contrast of at least 3:1.
- Don't move the badge, or cover the icon with it.
- Leave room for the badge, so that it isn't cut off and doesn't overlap the elements beside it.
- In tight places, such as an app bar, use a small badge.
- Hide the badge once the user has seen the content.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **How counts are written**: counts are in the digits of the app's language, without thousands separators.
- **Colors and `tonal`**: the spec has only badges that use `error`. `tonal` uses the color's container role as the background, such as `error-container`.
- **Parent elements' colors**: the `color` of the component a badge is in doesn't apply to the badge. Set the badge's own `color`.
- **Pressing a badge**: the element the badge is on is pressed.

## API

### `RioBadge`

Other attributes, such as `class`, go to the badge's root element. For a badge that wraps an icon, that is the element around both the icon and the badge.

#### Props

| Name      | Type                  | Default            | Description                                                                                                                                                     |
| --------- | --------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`   | `number \| string`    | -                  | The count or text to show. Without it, shows a dot.                                                                                                             |
| `max`     | `number`              | `999`              | The highest count to show. A higher one shows with a `+`.                                                                                                       |
| `variant` | `'filled' \| 'tonal'` | `'filled'`         | The kind of badge                                                                                                                                               |
| `color`   | `AccentColor`         | -                  | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `locale`  | `string`              | The app's language | The language the count is shown in                                                                                                                              |

#### Slots

| Name      | Description                                                            |
| --------- | ---------------------------------------------------------------------- |
| `default` | The icon to show the badge on. If left empty, only the badge is drawn. |

## Sources

- Material 3 badges: [Specs](https://m3.material.io/components/badges/specs), [Guidelines](https://m3.material.io/components/badges/guidelines), [Accessibility](https://m3.material.io/components/badges/accessibility)
- The badge's position: Compose Material 3 [`Badge.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Badge.kt)
