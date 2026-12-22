---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/fab-menu/Basic.vue';
import ColorSets from '/demos/components/fab-menu/ColorSets.vue';
</script>

# FAB menu

A FAB menu opens a menu of 2 to 6 related actions from a [FAB](./fab.md).

## Basic usage

Put the FAB's icon in the `icon` slot of `RioFabMenu`, and `RioFabMenuItem`s in its default slot.  
When the menu opens, the FAB turns into a close button. Pressing that button, choosing an item, pressing outside, or pressing Escape closes the menu.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/fab-menu/Basic.vue
:::

The app decides where the FAB menu goes. The menu opens above the FAB's place, so it doesn't push the elements around it.

::: info
Register the close button's icon as the app's [icon alias](../intro/customization.md#icons-options) `close`, or put it in the `close-icon` slot.
:::

## Size and color

`size`, `variant`, and `color` work as on the [FAB](./fab.md).  
The close button's background is the `color`, and the items' is that color's container. The close button and the items are the same size whatever the `size`.

<Demo><ColorSets /></Demo>

::: details
<<< @/demos/components/fab-menu/ColorSets.vue
:::

## Accessibility {#accessibility}

Give `label` a text for screen readers to read.  
Screen readers read the items as buttons, not as menu items, and tell whether the menu is expanded when they read the FAB.

### Keyboard

| Key          | Action                                                               |
| ------------ | -------------------------------------------------------------------- |
| Tab          | Moves from the close button to the top item, then to the items below |
| Space, Enter | Presses the focused button or item                                   |

Rio's own choices, besides these, are below.

- Choosing an item or pressing Escape closes the menu, and the focus returns to the FAB.
- The menu closes when the focus leaves it.

## Specs

These are Material 3's specs for FAB menus.

### Dimensions

| Element      | Size      | Icon | Corners     |
| ------------ | --------- | ---- | ----------- |
| Close button | 56px      | 20px | Fully round |
| Item         | 56px high | 24px | Fully round |

- Items have 24px of side padding, 8px between the icon and the text, and 4px between items.
- There is 8px between the close button and the lowest item.
- The items' type scale is title-medium.

### Colors

| Element      | Background          | Icon and text          | Elevation (rest → hover) |
| ------------ | ------------------- | ---------------------- | ------------------------ |
| Close button | `primary`           | `on-primary`           | 3 → 4                    |
| Item         | `primary-container` | `on-primary-container` | 0 → 4                    |

If `color` is `'secondary'` or `'tertiary'`, that color takes the place of `primary`.

## Recommendations

This is the usage that Material 3's [FAB menu guidelines](https://m3.material.io/components/fab-menu/guidelines) recommend.

- Put in only actions that share one theme, such as "Share".
- Always give items text, and an icon too where possible.
- Don't open a FAB menu from an extended FAB or another component.
- Don't use a FAB menu for a FAB placed with a toolbar or a navigation rail.

## In Rio

> **Differs from the spec.** On the web, Material 3 has the FAB open a regular menu instead of a FAB menu. `RioFabMenu` looks and behaves like Android's FAB menu on the web too. To follow the spec's way for the web, open a [`RioMenu`](./menu.md) from a `RioFab`, as below.

```vue
<RioFab ref="fab" label="Share" aria-haspopup="menu" :aria-expanded="open" @click="open = !open">
  <RioIcon :icon="{ type: 'svg', path: mdiShareVariantOutline }" />
</RioFab>
<RioMenu v-model:open="open" :anchor="fab" side="top" align="end" :offset="4" label="Share">
  <RioMenuItem>Copy link</RioMenuItem>
</RioMenu>
```

Rio's other choices, where the spec doesn't say, are below.

- **Motion**: the items appear from the bottom up, 30ms apart, and disappear together. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, sizes change at once, and the items only fade in and out.

## API

### `RioFabMenu`

Other attributes, such as `class`, go to the root element.

#### Props

| Name      | Type                             | Default     | Description                                                                                                             |
| --------- | -------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| `label`   | `string`                         | (required)  | The menu's name, which screen readers read                                                                              |
| `open`    | `boolean`                        | `false`     | Whether the menu is open. If not bound with `v-model:open`, the menu keeps the value itself.                            |
| `size`    | `'small' \| 'medium' \| 'large'` | `'small'`   | The FAB's size                                                                                                          |
| `variant` | `'tonal' \| 'filled'`            | `'tonal'`   | How the FAB uses the color                                                                                              |
| `color`   | `AccentColor`                    | `'primary'` | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |

#### Events

| Name          | Value     | Description                   |
| ------------- | --------- | ----------------------------- |
| `update:open` | `boolean` | When the menu opens or closes |

#### Slots

| Name         | Description                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `default`    | 2 to 6 `RioFabMenuItem`s                                                                                                             |
| `icon`       | The FAB's icon. Screen readers don't read it.                                                                                        |
| `close-icon` | The close button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `close` is used. |

### `RioFabMenuItem`

#### Props

| Name    | Type     | Default    | Description              |
| ------- | -------- | ---------- | ------------------------ |
| `label` | `string` | (required) | The item's text and name |

#### Events

| Name    | Value        | Description                                        |
| ------- | ------------ | -------------------------------------------------- |
| `click` | `MouseEvent` | When the item is chosen. The menu closes after it. |

#### Slots

| Name   | Description                                             |
| ------ | ------------------------------------------------------- |
| `icon` | The icon before the text. Screen readers don't read it. |

## Sources

- Material 3 FAB menu: [Specs](https://m3.material.io/components/fab-menu/specs), [Guidelines](https://m3.material.io/components/fab-menu/guidelines), [Accessibility](https://m3.material.io/components/fab-menu/accessibility)
- Motion reference: [Compose `FloatingActionButtonMenu.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingActionButtonMenu.kt)
