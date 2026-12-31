---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/list/Basic.vue';
import Segmented from '/demos/components/list/Segmented.vue';
import Actions from '/demos/components/list/Actions.vue';
import Active from '/demos/components/list/Active.vue';
import Selection from '/demos/components/list/Selection.vue';
import Controls from '/demos/components/list/Controls.vue';
import Dividers from '/demos/components/list/Dividers.vue';
import Reorder from '/demos/components/list/Reorder.vue';
import Swipe from '/demos/components/list/Swipe.vue';
import Colors from '/demos/components/list/Colors.vue';
import Disabled from '/demos/components/list/Disabled.vue';
</script>

# List

A list arranges items made of text, icons, and other elements vertically.

## Basic usage

Put `RioListItem`s in a `RioList`, and text in each item's default slot. The slots below add more content.

- `leading`: an icon, a profile picture, or an image before the text
- `overline`: short text above the text
- `supporting`: a description under the text
- `trailing`: text or an icon at the end

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/list/Basic.vue
:::

An item's height follows the number of lines of text. Long text wraps, so that all of it shows.

## Segmented lists {#segmented}

With `variant="segmented"`, there are gaps between the items, and the ends of the list are rounded.

<Demo><Segmented /></Demo>

::: details
<<< @/demos/components/list/Segmented.vue
:::

## Links and buttons {#actions}

With `href`, an item becomes a link, and with a `click` event listener and no `href`, a button.  
An [icon button](./icon-button.md) or the like in the `trailing` slot can be pressed separately from the item.

<Demo><Actions /></Demo>

::: details
<<< @/demos/components/list/Actions.vue
:::

With Vue Router, pass it the `href` and `navigate` from the slot of a `RouterLink` with `custom`.

```vue
<RouterLink v-slot="{ href, navigate }" to="/inbox" custom>
  <RioListItem :href="href" @click="navigate">Inbox</RioListItem>
</RouterLink>
```

## Marking the active item {#active}

When you need to emphasize an item whose link or button is open, set `active` to mark the item as active.

<Demo><Active /></Demo>

::: details
<<< @/demos/components/list/Active.vue
:::

With Vue Router, you can mark it by passing the `isActive` from the slot of a `RouterLink` with `custom`.

```vue
<RouterLink v-slot="{ href, navigate, isActive }" to="/inbox" custom>
  <RioListItem :href="href" :active="isActive" @click="navigate">Inbox</RioListItem>
</RouterLink>
```

Material 3 recommends marking the open item [only while the list and its details show side by side](https://m3.material.io/foundations/layout/canonical-examples/list-detail), and using [a cue other than color](https://m3.material.io/components/lists/accessibility) along with it.

- On narrow screens, while only the list shows, turn `active` off.
- Show a filled icon with the `selected` that the `leading` and `trailing` slots get.

If you set `color`, also fill the `selected-icon` slot of a `standard` toggle button in the `trailing` slot. Its color is the same on and off, so only the shape of the icon tells the two apart.

It doesn't apply to the items of a list with `selection`, or to items that are neither links nor buttons.

## Selection {#selection}

With `selection`, items with a `value` can be selected. Bind the selected value with `v-model`.

- `single`: only one can be selected, and the items show radio buttons.
- `multiple`: several can be selected, and the items show checkboxes. `v-model`'s value is an array.

With `required`, one always stays selected.

<Demo><Selection /></Demo>

::: details
<<< @/demos/components/list/Selection.vue
:::

The items of a list with `selection` can't be links or buttons.

### Changing the selection control {#control}

`control` changes how the items show whether they are selected.

- `switch`: shows switches instead of checkboxes. Use it with `multiple` to turn settings on and off.
- `none`: shows nothing. You can draw it yourself with the `selected` that the `leading` and `trailing` slots get.

<Demo><Controls /></Demo>

::: details
<<< @/demos/components/list/Controls.vue
:::

With `control-position="leading"`, the control shows before the text. If the slot in the same place has content, that shows instead.

::: info
In items that can be selected, elements in the `leading` and `trailing` slots can't be pressed and don't take focus. Pressing them selects the item.
:::

## Dividers {#divider}

With `divider`, an item shows a divider under it. The value of `divider` can leave space at the divider's start and end.

| Value        | Start                 | End                 |
| ------------ | --------------------- | ------------------- |
| `inset`      | 16px in               | 24px in             |
| `text`       | The start of the text | The end of the item |
| `text-inset` | The start of the text | 24px in             |
| `full`       | The start of the item | The end of the item |

`divider` without a value is the same as `inset`.

<Demo><Dividers /></Demo>

::: details
<<< @/demos/components/list/Dividers.vue
:::

## Reordering {#reorder}

With `reorderable`, items can be dragged into a different order. With `handle`, an item has a handle at its end, which drags the item as soon as it is held.  
The list doesn't change the order itself. It tells you where the item moved with the `reorder` event, so move the item in the app's data to match `from` and `to`.

<Demo><Reorder /></Demo>

::: details
<<< @/demos/components/list/Reorder.vue
:::

Outside the handle, touch and a pen drag an item after a long press, and a mouse drags it right away.

::: warning
For `v-for`'s `key`, use a value unique to each item, not its position.
:::

::: info
Register the handle's icon as the app's [icon alias](../intro/customization.md#icons-options) `reorder`, or put it in the `handle` slot.
:::

## Swiping {#swipe}

With buttons in the `swipe-start` or `swipe-end` slot, swiping an item sideways reveals them. The values of `swipe`, `v-model:revealed`, and the `dismiss` event work as they do on a [card](./card.md#swipe).

<Demo><Swipe /></Demo>

::: details
<<< @/demos/components/list/Swipe.vue
:::

With `reveal-dismiss`, run the outermost button's action when an item is swiped all the way. The outermost button is the last one in `swipe-end`, and the first one in `swipe-start`.

With `mouse-swipe` on the `RioList`, a mouse can swipe every item too. The items of a list with `selection` can't be swiped.

## Color

`color` changes the color of the selected items, their selection controls, and the [open item](#active). A `color` set on an item takes precedence over the list's `color`.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/list/Colors.vue
:::

## Disabling

An item with `disabled` can't be pressed or selected. Unlike form control components, a list doesn't keep its disabled items from taking focus.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/list/Disabled.vue
:::

## Density {#density}

Where content is packed closely, lower `density` to reduce the items' height. It also applies to the checkboxes, buttons, and other components in the items.

| `density` | One line | Two lines | Three lines |
| --------- | -------- | --------- | ----------- |
| `0`       | 56px     | 72px      | 88px        |
| `-1`      | 52px     | 68px      | 84px        |
| `-2`      | 48px     | 64px      | 80px        |
| `-3`      | 44px     | 60px      | 76px        |

## Accessibility {#accessibility}

Screen readers read a list with `selection` as a listbox. Give it a `label` that tells what is being selected.

Give an icon button in the `trailing` slot a `label` that describes its action.

Users who can't drag or swipe an item must be able to do the same things. Put the same actions in a menu on the item, as in the examples. When an item is moved with the keyboard, screen readers tell its new position, as in "Moved to position 3 of 5".

### Keyboard

The whole list is a single Tab stop, and the arrow keys move inside it.

| Key          | Action                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Tab          | Moves to the selected item or the open item, or without one, to the first item, and pressed again, leaves the list |
| ↓ →          | Move to the next item, or to a button in the item                                                                  |
| ↑ ←          | Move to the previous item, or to a button in the item                                                              |
| Space, Enter | Presses or selects the focused item                                                                                |

Rio's own choices, besides these, are below.

- The last item is followed by the first, and the first is preceded by the last.
- Home and End move to the first and last items.
- Typing a character moves to the next item that starts with it.
- With `reorderable`, Alt with the up or down arrow key moves the focused item one place.
- Pressing Escape during a drag puts the items back in their original order.

## Specs

These are Material 3's specs for lists. Only the Expressive style, which the spec recommends, is provided.

### Dimensions

| Element                                                         | Size                                            |
| --------------------------------------------------------------- | ----------------------------------------------- |
| Height                                                          | One line 56px, two lines 72px, three lines 88px |
| Side padding                                                    | 16px                                            |
| Padding above and below                                         | 10px                                            |
| Between the leading element, the text, and the trailing element | 12px                                            |
| Icon                                                            | 20px                                            |
| Profile picture                                                 | 40px                                            |
| Image                                                           | 56 × 56px                                       |
| Video                                                           | 100 × 56px                                      |
| Corners                                                         | 4px                                             |
| Corners (selected, and at a segmented list's ends)              | 16px                                            |
| Between a segmented list's items                                | 2px                                             |

Rio sets the size of icons. Set the sizes of profile pictures, images, and videos yourself, following the table above.

The text is body-large, the description is body-medium, and the text above and the trailing text are label-small.

### Colors

| Element                                           | Default              | Selected                 |
| ------------------------------------------------- | -------------------- | ------------------------ |
| Background                                        | `surface`            | `secondary-container`    |
| Text                                              | `on-surface`         | `on-secondary-container` |
| Icons, description, text above, and trailing text | `on-surface-variant` | `on-secondary-container` |
| State layer                                       | `on-surface`         | `on-surface`             |

A disabled item's content is `on-surface` at 38%, and if it is selected, its background is also `on-surface` at 38%.

## Recommendations

This is the usage that Material 3's [list guidelines](https://m3.material.io/components/lists/guidelines) recommend.

- List the items in an order that is easy to follow, and put elements of the same kind in the same place in every item.
- Keep the text short, and the description to three lines at most.
- Use radio buttons to select one item, checkboxes to select several, and switches to turn settings on and off.
- Use dividers only where you need to, and in lists grouped on a background, use gaps instead of dividers.
- Give the buttons that a swipe reveals different `variant`s, and put the most important action at the very end.
- On narrow screens, have the list fill the window's width, and on wide screens, keep the lines from getting too long.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Items with three lines**: when all the text and the description come to three lines or more, the content is aligned to the top.
- **Corners of hovered items**: a pressable item's corners change to 12px on hover, and to 16px when focused or pressed.
- **The open item**: it is set with `active`, and screen readers are told of it with `aria-current`.
- **The open item's controls**: a `standard` icon button, an unselected checkbox, and an unselected radio button in the `trailing` slot are in the same color as the item's text, so that they show well on the changed background too.
- **Disabled items**: they take focus, as the items of a [menu](./menu.md) do, so that keyboard and screen reader users can also find out which items they can't use.
- **Scrolling while moving an item**: dragging an item past the list's edge scrolls the list that way.
- **Order of disabled items**: they can't be dragged, but they change places when another item moves past them.
- **Swiping**: the spec has no rules for the web, so it works in the same way as Google's Android library.
- **Motion**: the corners move on the `fast-spatial` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, they change at once.

## API

### `RioList`

Other attributes, such as `class` and `id`, go to the list's root element, a `<ul>`.

#### Props

| Name              | Type                                          | Default            | Description                                                                                                                                                                                 |
| ----------------- | --------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`         | `'standard' \| 'segmented'`                   | `'standard'`       | The kind of list                                                                                                                                                                            |
| `selection`       | `'none' \| 'single' \| 'multiple'`            | `'none'`           | How items are selected                                                                                                                                                                      |
| `modelValue`      | `string \| number`, or an array of them       | -                  | The selected value. An array if `selection` is `'multiple'`. If not bound with `v-model`, the list keeps the value itself.                                                                  |
| `required`        | `boolean`                                     | `false`            | Keeps the last selected item from being deselected.                                                                                                                                         |
| `control`         | `'checkbox' \| 'radio' \| 'switch' \| 'none'` | -                  | The selection control. Without it, shows radio buttons with `'single'` and checkboxes with `'multiple'`.                                                                                    |
| `controlPosition` | `'leading' \| 'trailing'`                     | `'trailing'`       | The selection control's position                                                                                                                                                            |
| `label`           | `string`                                      | -                  | The name that screen readers read                                                                                                                                                           |
| `color`           | `AccentColor`                                 | -                  | The selected or open items' color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`         | `0 \| -1 \| -2 \| -3`                         | -                  | Density. Without it, follows its parent element's `--rio-density`.                                                                                                                          |
| `reorderable`     | `boolean`                                     | `false`            | The items can be reordered.                                                                                                                                                                 |
| `mouseSwipe`      | `boolean`                                     | `false`            | A mouse can drag the items to swipe them too.                                                                                                                                               |
| `locale`          | `string`                                      | The app's language | The language that announces the new position                                                                                                                                                |
| `messages`        | `Partial<ListMessages>`                       | -                  | The [messages](../intro/localization.md#messages) that announce the new position                                                                                                            |

#### Events

| Name                | Value                                   | Description                                          |
| ------------------- | --------------------------------------- | ---------------------------------------------------- |
| `update:modelValue` | The selected value, or an array of them | When the user changes the selection                  |
| `reorder`           | `{ from: number, to: number }`          | When the user moves an item. Positions count from 0. |

#### Slots

| Name      | Description    |
| --------- | -------------- |
| `default` | `RioListItem`s |

#### CSS variables

| Name            | Default | Description                                     |
| --------------- | ------- | ----------------------------------------------- |
| `--rio-density` | `0`     | Density. Also applies to the components inside. |

### `RioListItem`

`class` and `style` go to the item's `<li>`. Other attributes and event listeners go to the `<a>` or `<button>` inside an item that is a link or a button, and to the `<li>` of any other item.

#### Props

| Name         | Type                                                     | Default    | Description                                                                                                          |
| ------------ | -------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------- |
| `value`      | `string \| number`                                       | -          | The value that identifies the item in a list with selection                                                          |
| `href`       | `string`                                                 | -          | The address to go to. With it, drawn as a link.                                                                      |
| `active`     | `boolean`                                                | `false`    | Marks it as the open item (see [Marking the active item](#active)). Applies only to items that are links or buttons. |
| `disabled`   | `boolean`                                                | `false`    | Disables it, but it can still take focus.                                                                            |
| `color`      | `AccentColor`                                            | -          | Its color while selected or open. Takes precedence over the list's `color`.                                          |
| `divider`    | `boolean \| 'inset' \| 'text' \| 'text-inset' \| 'full'` | -          | The divider under the item                                                                                           |
| `handle`     | `boolean`                                                | `false`    | Shows a handle in a `reorderable` list                                                                               |
| `swipe`      | `'reveal' \| 'dismiss' \| 'reveal-dismiss'`              | `'reveal'` | What swiping the item does                                                                                           |
| `revealed`   | `'start' \| 'end'`                                       | -          | The side whose actions are open. If not bound with `v-model:revealed`, the item keeps the value itself.              |
| `mouseSwipe` | `boolean`                                                | -          | A mouse can drag the item to swipe it too. Without it, follows the list's `mouseSwipe`.                              |

#### Events

| Name              | Value                           | Description                                                                                                               |
| ----------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `click`           | `MouseEvent`                    | When the item is pressed. Listening to this event without `href` makes the item a button. Not emitted by a disabled item. |
| `dismiss`         | `'start' \| 'end'`              | When the item is swiped away. The value is the side of the actions that showed.                                           |
| `update:revealed` | `'start' \| 'end' \| undefined` | When the actions open or close                                                                                            |

#### Slots

| Name          | Value                                      | Description                                                                                                                      |
| ------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `default`     | -                                          | The item's text                                                                                                                  |
| `overline`    | -                                          | Short text above the text                                                                                                        |
| `supporting`  | -                                          | A description under the text                                                                                                     |
| `leading`     | `{ selected: boolean, disabled: boolean }` | An icon or an image before the text                                                                                              |
| `trailing`    | `{ selected: boolean, disabled: boolean }` | Text, an icon, or a button at the end                                                                                            |
| `swipe-start` | -                                          | The buttons behind the item's start side                                                                                         |
| `swipe-end`   | -                                          | The buttons behind the item's end side                                                                                           |
| `handle`      | -                                          | The handle's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `reorder` is used. |

## Sources

- Material 3 lists: [Specs](https://m3.material.io/components/lists/specs), [Guidelines](https://m3.material.io/components/lists/guidelines), [Accessibility](https://m3.material.io/components/lists/accessibility)
- The open item: [Material 3 list-detail layout](https://m3.material.io/foundations/layout/canonical-examples/list-detail)
- Reordering: [Material 3 gestures](https://m3.material.io/foundations/interaction/gestures)
- Corner tokens: Compose Material 3 [`ListTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ListTokens.kt)
- Swiping: Material Components for Android [`ListItemLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/ListItemLayout.java)
- Keyboard behavior: [WAI-ARIA listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
