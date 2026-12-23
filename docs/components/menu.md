---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/menu/Basic.vue';
import Selection from '/demos/components/menu/Selection.vue';
import Submenu from '/demos/components/menu/Submenu.vue';
import Badge from '/demos/components/menu/Badge.vue';
import Grouped from '/demos/components/menu/Grouped.vue';
import Vibrant from '/demos/components/menu/Vibrant.vue';
import Context from '/demos/components/menu/Context.vue';
</script>

# Menu

A menu briefly shows a list of actions or choices next to a button or another element that was pressed.

## Basic usage

The app makes the button that opens the menu: pass that button's template ref to `anchor`. Bind whether the menu is open with `v-model:open`.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/menu/Basic.vue
:::

An item can hold the content below.

- `icon` and `trailing-icon` slots: icons before and after the text
- `supporting-text` slot: a description under the text
- `trailing-text` slot: text at the end, such as a keyboard shortcut

To divide the items, put a `RioMenuDivider` between them, or group them in a `RioMenuGroup` and name it with `label`.

## Selection

With `selection`, items with a `value` can be selected. Bind the selected value with `v-model`.

- `single`: only one can be selected, and selecting it closes the menu.
- `multiple`: several can be selected, and selecting doesn't close the menu. `v-model`'s value is an array.

<Demo><Selection /></Demo>

::: details
<<< @/demos/components/menu/Selection.vue
:::

The `icon` slot gets `selected`, so you can draw a check mark on selected items only.

## Submenus {#submenu}

`RioSubMenu` is an item that opens a submenu. Put the item's text in `label`, and the submenu's items in the default slot.  
A submenu can have its own `selection` and `v-model`.

<Demo><Submenu /></Demo>

::: details
<<< @/demos/components/menu/Submenu.vue
:::

To show the arrow that tells there is a submenu, register it as the app's [icon alias](../intro/customization.md#icons-options) `submenu`, or put it in the `trailing-icon` slot.

## Badge

`badge` adds a badge after an item's text.  
For the details of `badge`'s properties, see [Badge](./badge.md).

<Demo><Badge /></Demo>

::: details
<<< @/demos/components/menu/Badge.vue
:::

## Separated groups {#grouped}

With `layout="grouped"`, each `RioMenuGroup` gets a background of its own, with a gap between them. Put every item in a `RioMenuGroup` then.

<Demo><Grouped /></Demo>

::: details
<<< @/demos/components/menu/Grouped.vue
:::

## Color

`variant="vibrant"` emphasizes the menu more, with the `tertiary` colors.

<Demo><Vibrant /></Demo>

::: details
<<< @/demos/components/menu/Vibrant.vue
:::

## Placement {#placement}

`side` sets the side the menu opens on, `align` the edges to line up, and `offset` the gap from the button.  
If there isn't enough room on that side, it opens on the opposite side or beside the button, and if it fits nowhere, the menu scrolls.

```vue
<RioMenu v-model:open="open" :anchor="button" side="top" align="end" :offset="4">...</RioMenu>
```

### Context menus {#context-menu}

Pass `anchor` a point on the screen instead of an element, and the menu opens there. Use it for menus that open with the right mouse button.  
If you also pass the pressed element as `element`, the menu follows that element as the page scrolls.

<Demo><Context /></Demo>

::: details
<<< @/demos/components/menu/Context.vue
:::

## Density {#density}

On desktop screens with many items, lower `density` to reduce the items' height. It applies to submenus too.

| `density` | Item height | Height with the gap (touch target) |
| --------- | ----------- | ---------------------------------- |
| `0`       | 44px        | 48px                               |
| `-1`      | 40px        | 44px                               |
| `-2`      | 36px        | 40px                               |
| `-3`      | 32px        | 36px                               |

## Accessibility {#accessibility}

With `aria-haspopup="menu"` and `:aria-expanded="open"` on the button that opens the menu, screen readers read it as a button that opens a menu, and the up and down arrow keys open the menu from the button too.  
The menu's `label` is its name, which screen readers read, and is usually the same text as the button's.

For items with a keyboard shortcut, set `aria-keyshortcuts` so that screen readers recognize it.

```vue
<RioMenuItem aria-keyshortcuts="Control+X">
  Cut
  <template #trailing-text>Ctrl+X</template>
</RioMenuItem>
```

### Keyboard

| Key          | Action                                           |
| ------------ | ------------------------------------------------ |
| Space, Enter | Opens a closed menu, or chooses the focused item |
| ↑ ↓          | Opens a closed menu, or moves between the items  |
| ← →          | Closes or opens a submenu                        |
| A character  | Moves to the next item that starts with it       |
| Escape       | Closes the menu                                  |

Disabled items take focus too, but can't be chosen.

Rio's own choices, besides these, are below.

- The up and down arrow keys wrap around from one end of the menu to the other.
- Home and End move to the first and last items.
- Tab closes the menu and moves to the element after the button.
- Choosing an item or pressing Escape closes the menu, and the focus returns to the button that opened it.

> **Differs from the recommendations.** Material 3 recommends putting the focus on the first item when a menu opens. If there is a selected item, Rio puts it there, so that keyboard users start from the current selection.

## Specs

These are Material 3's specs for menus.

### Dimensions

| Element                                         | Size |
| ----------------------------------------------- | ---- |
| Menu corners                                    | 16px |
| Item height                                     | 44px |
| Item side padding                               | 16px |
| Between elements in an item                     | 12px |
| Icon                                            | 20px |
| Item corners                                    | 4px  |
| Item corners (selected, and at the menu's ends) | 12px |
| Between separated groups                        | 2px  |

The text and trailing text are label-large, the supporting text is body-small, and the menu's elevation is level 2.

### Colors

| Element                                                | `standard`              | `vibrant`                   |
| ------------------------------------------------------ | ----------------------- | --------------------------- |
| Background                                             | `surface-container-low` | `tertiary-container`        |
| Text                                                   | `on-surface`            | `on-tertiary-container`     |
| Icons, supporting text, trailing text, and group names | `on-surface-variant`    | `on-tertiary-container`     |
| A selected item's background                           | `tertiary-container`    | `tertiary`                  |
| A selected item's content                              | `on-tertiary-container` | `on-tertiary`               |
| A disabled item's content                              | `on-surface` 38%        | `on-tertiary-container` 38% |
| Divider                                                | `outline-variant`       | `outline-variant`           |

## Recommendations

This is the usage that Material 3's [menu guidelines](https://m3.material.io/components/menus/guidelines) recommend.

- For actions that must always be visible, use a toolbar instead of a menu.
- Disable items that can't be used at the moment, instead of removing them.
- On selected items, show something besides color, such as a check mark.
- Use `vibrant` only where the emphasis is needed.
- Don't put other controls, such as buttons or switches, inside items.
- On small screens, consider a bottom sheet instead of a menu.

> **Differs from the recommendations.** On the web, Material 3 recommends dividing items with dividers instead of separating groups. Rio provides `layout="grouped"` on the web too, but the default follows the recommendation.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Submenus**: they open after 100ms of hovering, or on a click. While the mouse moves toward an open submenu, passing over other items doesn't close it.
- **Click events**: clicks in the menu don't reach the app's elements around it. With a menu inside a card or a list item, the card isn't pressed along with it.
- **Density**: it doesn't follow its parent elements' `--rio-density`, only the `density` set on the menu itself.
- **Motion**: the menu expands on `fast-spatial`. With `instant`, it opens and closes at once, and with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it only fades in.

## API

### `RioMenu`

#### Props

| Name         | Type                                                    | Default            | Description                                                                                                                |
| ------------ | ------------------------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `open`       | `boolean`                                               | `false`            | Whether the menu is open. Bind it with `v-model:open`.                                                                     |
| `anchor`     | `HTMLElement`, a component ref, or `{ x, y, element? }` | -                  | What the menu opens from: an element, a component, or a point on the screen.                                               |
| `label`      | `string`                                                | -                  | The menu's name, which screen readers read                                                                                 |
| `variant`    | `'standard' \| 'vibrant'`                               | `'standard'`       | Color                                                                                                                      |
| `selection`  | `'none' \| 'single' \| 'multiple'`                      | `'none'`           | How items are selected                                                                                                     |
| `modelValue` | `string \| number`, or an array of them                 | -                  | The selected value. An array if `selection` is `'multiple'`. If not bound with `v-model`, the menu keeps the value itself. |
| `side`       | `'top' \| 'bottom' \| 'start' \| 'end'`                 | `'bottom'`         | The side the menu opens on                                                                                                 |
| `align`      | `'start' \| 'center' \| 'end'`                          | `'start'`          | The edges to line up with the anchor                                                                                       |
| `offset`     | `number`                                                | `0`                | The gap between the anchor and the menu (px)                                                                               |
| `layout`     | `'standard' \| 'grouped'`                               | `'standard'`       | With `'grouped'`, each group gets a background of its own.                                                                 |
| `density`    | `0 \| -1 \| -2 \| -3`                                   | `0`                | Density                                                                                                                    |
| `instant`    | `boolean`                                               | `false`            | Opens and closes at once, without the expanding motion.                                                                    |
| `locale`     | `string`                                                | The app's language | The language of the numbers in the items' badges                                                                           |
| `messages`   | `Partial<MenuMessages>`                                 | -                  | The [messages](../intro/localization.md#messages) that small badges are read as                                            |

#### Events

| Name                | Value                                   | Description                         |
| ------------------- | --------------------------------------- | ----------------------------------- |
| `update:open`       | `boolean`                               | When the menu opens or closes       |
| `update:modelValue` | The selected value, or an array of them | When the user changes the selection |

#### Slots

| Name      | Description                                                   |
| --------- | ------------------------------------------------------------- |
| `default` | `RioMenuItem`, `RioSubMenu`, `RioMenuGroup`, `RioMenuDivider` |

### `RioMenuItem`

#### Props

| Name       | Type                                            | Default | Description                                                                       |
| ---------- | ----------------------------------------------- | ------- | --------------------------------------------------------------------------------- |
| `value`    | `string \| number`                              | -       | The value that identifies the item in a menu with a selection                     |
| `disabled` | `boolean`                                       | `false` | Disables it. It still takes focus.                                                |
| `badge`    | `boolean \| number \| string \| ItemBadgeProps` | -       | The badge after the text. An object takes `value`, `max`, `color`, and `variant`. |

#### Events

| Name    | Value        | Description                                              |
| ------- | ------------ | -------------------------------------------------------- |
| `click` | `MouseEvent` | When the item is chosen. Not emitted by a disabled item. |

#### Slots

| Name              | Value                   | Description                                      |
| ----------------- | ----------------------- | ------------------------------------------------ |
| `default`         | -                       | The item's text                                  |
| `icon`            | `{ selected: boolean }` | The leading icon. Screen readers don't read it.  |
| `supporting-text` | -                       | The description under the text                   |
| `trailing-text`   | -                       | The trailing text                                |
| `trailing-icon`   | -                       | The trailing icon. Screen readers don't read it. |

### `RioSubMenu`

Other attributes, such as `aria-keyshortcuts`, go to the item that opens the submenu.

#### Props

| Name         | Type                                            | Default      | Description                                                      |
| ------------ | ----------------------------------------------- | ------------ | ---------------------------------------------------------------- |
| `label`      | `string`                                        | -            | The item's text and the submenu's name                           |
| `disabled`   | `boolean`                                       | `false`      | Disables it. It still takes focus, but the submenu doesn't open. |
| `badge`      | `boolean \| number \| string \| ItemBadgeProps` | -            | The badge after the text                                         |
| `selection`  | `'none' \| 'single' \| 'multiple'`              | `'none'`     | How items are selected in the submenu                            |
| `modelValue` | `string \| number`, or an array of them         | -            | The value selected in the submenu                                |
| `layout`     | `'standard' \| 'grouped'`                       | `'standard'` | The submenu's layout                                             |

#### Events

| Name                | Value                                   | Description                                   |
| ------------------- | --------------------------------------- | --------------------------------------------- |
| `update:modelValue` | The selected value, or an array of them | When the user changes the submenu's selection |

#### Slots

| Name              | Description                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `default`         | The submenu's items                                                                                                              |
| `icon`            | The leading icon. Screen readers don't read it.                                                                                  |
| `supporting-text` | The description under the text                                                                                                   |
| `trailing-text`   | The trailing text                                                                                                                |
| `trailing-icon`   | The trailing icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `submenu` is used. |

### `RioMenuGroup`

#### Props

| Name    | Type     | Default | Description                             |
| ------- | -------- | ------- | --------------------------------------- |
| `label` | `string` | -       | The group's name, shown above its items |

#### Slots

| Name      | Description                |
| --------- | -------------------------- |
| `default` | The group's `RioMenuItem`s |

### `RioMenuDivider`

A divider between items. It has no props or slots.

## Sources

- Material 3 menus: [Specs](https://m3.material.io/components/menus/specs), [Guidelines](https://m3.material.io/components/menus/guidelines), [Accessibility](https://m3.material.io/components/menus/accessibility)
- Dimension and color tokens: [Material Web `_md-comp-menus*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
- Keyboard behavior: [WAI-ARIA menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
