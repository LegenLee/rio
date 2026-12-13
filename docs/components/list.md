# Lists

`RioList` and `RioListItem` from `@rio-m3e/vue`, built on `createList`, `createListItem`, `attachList`, `attachListItem`, and `attachListReorder` from `@rio-m3e/core` and `@rio-m3e/styles/list.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-07.

## Examples

<script setup>
import Actions from './demos/list/Actions.vue';
import Basic from './demos/list/Basic.vue';
import Dividers from './demos/list/Dividers.vue';
import Reorder from './demos/list/Reorder.vue';
import Selection from './demos/list/Selection.vue';
import Swipe from './demos/list/Swipe.vue';
</script>

### A list to read

<Demo><Basic /></Demo>

::: details Code
<<< ./demos/list/Basic.vue
:::

### Links and buttons

<Demo><Actions /></Demo>

::: details Code
<<< ./demos/list/Actions.vue
:::

### Choosing

<Demo><Selection /></Demo>

::: details Code
<<< ./demos/list/Selection.vue
:::

### Dividers

<Demo><Dividers /></Demo>

::: details Code
<<< ./demos/list/Dividers.vue
:::

### Reordering

Drag a stop by its handle, or on a touch screen, press and hold it, then drag. With the keyboard, Tab to a stop's menu button and press Alt and an arrow; its menu moves it too, for a single pointer.

<Demo><Reorder /></Demo>

::: details Code
<<< ./demos/list/Reorder.vue
:::

### Swiping

Swipe a message toward the start to reveal its actions, and on past them to archive it: with a finger, a trackpad's two-finger sideways scroll, or a mouse, as this list has `mouse-swipe`. Each message's menu has the same actions, for the keyboard and assistive technology.

<Demo><Swipe /></Demo>

::: details Code
<<< ./demos/list/Swipe.vue
:::

## Spec

### Variants and configurations

- The M3 Expressive update (December 2025) "added expressive list", "Recommended for new designs"; the baseline list "is still available" but "Not recommended. Use expressive lists instead." Expressive lists have "a new segmented visual style, improved selection treatment, and support for slots".
- **Styles**: standard or segmented. "The standard and segmented styles are a visual choice, and don't affect a list's behavior." A segmented list's items are apart, with round outer corners.
- **Selection modes**: "A list can have only one selection mode at a time."
  - Single-action: "the entire list item performs one action, such as navigating to a new page." No secondary actions, no persistent selected state.
  - Multi-action: "a primary action, and one or more secondary actions". "The primary action should take up the majority of the space in the leading and content positions. Place supplementary actions, like a bookmark or menu, in the trailing position."
  - Single-select: a radio button, no multi-actions, no checkboxes.
  - Multi-select: checkboxes or switches, no secondary actions, no radio buttons.
  - Non-interactive: "They don't perform any actions and can't be selected."
- **Interactions**: expand and collapse, in a folder-like manner with a container transform; swipe to reveal, which the specs' table marks: "Swipe-to-reveal interactions are only available on Android Views".
- **Reordering**, from the gestures page: "A list can be reordered by dragging a list item"; "A long press and drag allows people to reorder content." Long pressing does something else in a list that selects: "Long pressing a list item selects it". The tokens' dragged item: its state layer on-surface at 16%, its container at elevation level 4. The states page's video of a dragged list item, measured frame by frame: the item follows the pointer without growing, and the others slide out of its way, as a critically damped spring of stiffness 400, or the standard curve over 400ms, does.
- **Swipe**: "On Android, list items can reveal buttons on swipe. Use a mix of button styles for visual interest and hierarchy." "The primary action must be the final end-aligned option. A full swipe triggers this action, clearing the list item and all other actions off-screen." The specs' image: a one-line item swiped toward the start, its buttons round, as tall as the item, a little apart from it and from each other, the last one filled.

### Anatomy and slots

- "Container and label text are required. All other elements are optional": overline, label text, trailing text, supporting text, trailing icon, divider, leading avatar, leading icon, leading image or video, and a trailing checkbox, radio button, or switch.
- Three slots: leading (an avatar, icon, image, or video thumbnail; a selection control; a badge or a larger image), content (the label and supporting text, the largest; optional badges, icons, labels, more text), and trailing (an icon, an icon button, or trailing text; a selection control). "Slots are not accessible by default": they keep the list's structure, padding, and 48 × 48dp targets.
- "For selection lists, use only one selection interaction per list item."
- "The selected state applies to the entire list item. For example, when an item with a checkbox is selected, both the list item and the checkbox show a selected state."

### Measurements, colors, and shapes

| Attribute                  | Value                                                                                     |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| Item height                | 56dp (one line), 72dp (two), 88dp (three)                                                 |
| Padding                    | 16dp at the sides, 10dp above and below; 12dp between the leading element, text, trailing |
| Leading and trailing icons | 20dp; avatar 40dp; image 56 × 56dp; video 100 × 56dp                                      |
| Segment gap                | 2dp                                                                                       |
| Label                      | body large, `on-surface`                                                                  |
| Supporting text            | body medium, `on-surface-variant`                                                         |
| Overline, trailing text    | label small, `on-surface-variant`                                                         |
| Container                  | `surface`; selected `secondary-container`, its content `on-secondary-container`           |
| State layer                | `on-surface`: hover 0.08, focus 0.1, pressed 0.1                                          |
| Focus indicator            | `secondary`, 3dp, 3dp inside                                                              |
| Disabled                   | content `on-surface` at 0.38; selected container `on-surface` at 0.38                     |
| Corners                    | unselected 4dp inside the list and 16dp at its ends; selected 16dp                        |

- "The tallest element within a list item determines the list item's height." Elements are middle-aligned, and top-aligned "If a list is 88dp or larger, or contains three or more lines of text".
- "List items can adapt to different lengths of text": label text "If the text doesn't fit on one line, it can wrap or be truncated"; with supporting text, "Both the label and supporting text can wrap or be truncated."
- "When a list item is selected, the corner shape changes to highlight the active item": "Unselected corner radius: 4dp inner, 16dp outer. Selected corner radius: 16dp."
- Gaps or dividers: "Use gaps for contained lists." "Limit dividers to uncontained or complex lists, only when a stronger visual separation is necessary."
- The measurement table's dividers: "Padding above/below divider 0dp", "Divider full-width 100%", "Divider inset left padding 16dp", "Divider inset right padding 24dp". The 3-item list's measurement drawing shows no divider. The same table gives the trailing element 24dp of right padding, where the expressive list item's drawing gives 16dp. The [divider](divider.md)'s own table insets 16dp at the left and 0dp at the right.

### Accessibility

- "Navigate to a list item. Select a list item." Selection takes more than color: a checkbox, a radio button, an icon, or another visual style.
- **Single-action lists**: "The first element in a list should always receive focus, unless the list has a selected element. In that case, focus should go to the selected list item instead." The arrow keys move between items; "All list items must be able to be activated using the Space or Enter key."
- **Multi-action lists**: Tab "focuses the first element"; the arrow keys "Move between between all focusable elements in the list": Down and Right to "the next action of the list item, or to the first action in the next item", Up and Left to the previous one, and from an item's first action to "the last action of the previous item".

| Keys                 | Actions                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Tab                  | "To move focus to the first list item, last list item, or outside of the list component"                                  |
| Down and right arrow | "Moves to the next element in the list; if the focused element is the last in the list, it wraps back to the top"         |
| Up and left arrow    | "Moves to the previous element in the list; if the focused element is the first in the list, it wraps back to the bottom" |
| Space or Enter       | "To select a list item not yet selected"                                                                                  |

- **Dragging**, from the cards' accessibility page: "any dragging and swiping interactions need a single-pointer alternative, like selecting the same actions from a menu", as a menu "to change its position in a list".
- **Swipe**: "List items that can be swiped should include alternative ways to access hidden actions, such as a more icon." The alternatives can be a single tap, a double tap, a long press, or "Other single-point interactions".
- **Labels and roles**: an item's label is its label text and supporting text. On the web, single- and multi-select lists are a list box, "Container label: Should describe selection type", with options "Selected or Not-selected". "If a list isn't selectable, the label text is read out without a role."

## Recommendations

- Order items logically, keep them short and scannable, and keep each element in the same place from item to item. Keep label text brief, and limit supporting text to one to three lines.
- Anchor visuals to the leading edge. Use a leading icon that relates to the label; a trailing icon for a status or an action; trailing text for a price, a count, or a date.
- Use checkboxes to select several items, switches to turn settings on or off, and radio buttons to select one.
- Let lists run edge to edge in compact windows; at larger sizes, keep lines between 40 and 60 characters, show more per item, or swap the list for cards or a carousel.

## In Rio

### API

```vue
<RioList>
  <RioListItem>
    <template #leading><RioIcon :icon="{ type: 'svg', path: mdiFolderOutline }" /></template>
    Documents
    <template #supporting>12 files</template>
  </RioListItem>
</RioList>

<RioList v-model="toppings" selection="multiple" label="Toppings">
  <RioListItem value="cheese">Cheese</RioListItem>
</RioList>
```

| `RioList` prop    | Type                                                       | Default        |
| ----------------- | ---------------------------------------------------------- | -------------- |
| `modelValue`      | the selected value or values, with `v-model`               | —              |
| `variant`         | `'standard' \| 'segmented'`                                | `'standard'`   |
| `selection`       | `'none' \| 'single' \| 'multiple'`                         | `'none'`       |
| `required`        | `boolean`: keeps one item selected                         | `false`        |
| `control`         | `'checkbox' \| 'radio' \| 'switch' \| 'none'`              | by `selection` |
| `controlPosition` | `'leading' \| 'trailing'`                                  | `'trailing'`   |
| `label`           | `string`: names the list; a list box's says what is chosen | —              |
| `color`           | `AccentColor`: a color of the theme, below                 | —              |
| `reorderable`     | `boolean`: its items move, below; `@reorder` tells of each | `false`        |
| `mouseSwipe`      | `boolean`: a mouse swipes its items too, below             | `false`        |
| `locale`          | `string`: the language a move is announced in              | the page's     |
| `messages`        | `Partial<ListMessages>`: what a move's announcement says   | —              |

| `RioListItem` prop | Type                                                                    | Default    |
| ------------------ | ----------------------------------------------------------------------- | ---------- |
| `value`            | `string \| number`: the item's value in a selection                     | —          |
| `href`             | `string`: makes the item a link                                         | —          |
| `disabled`         | `boolean`                                                               | `false`    |
| `color`            | `AccentColor`: a color of the theme, below                              | —          |
| `divider`          | `boolean \| 'inset' \| 'text' \| 'text-inset' \| 'full'`: below         | —          |
| `swipe`            | `'reveal' \| 'dismiss' \| 'reveal-dismiss'`: below                      | `'reveal'` |
| `revealed`         | `'start' \| 'end'`: the side whose actions are open, `v-model:revealed` | —          |
| `mouseSwipe`       | `boolean`: a mouse swipes it too; without it, the list's                | —          |
| `@click`           | listening makes the item a button                                       | —          |
| `@dismiss`         | swiped away, with the side whose actions were behind it                 | —          |
| `handle`           | `boolean`: in a reorderable list, a handle at its end, below            | `false`    |

- **`color` takes a color of the theme in place of secondary container and primary: a selected item's container and text, and the radio button, checkbox, or switch in it** (Rio's choice; section 7 of [foundations.md](../foundations.md)): `'secondary'`, `'tertiary'`, `'error'`, or the name of a static color the theme adds, as `'success'`. A name the theme doesn't have leaves the spec's colors. On `RioList` it reaches every item inside, and an item's own `color` comes before it. In a selected item with a color, the control draws in the on-container color, as the spec's tokens draw a selected item's icons in on-secondary-container: the color itself on its container is a pairing the color roles advise against ("apply colors only in the intended pairs"). Without a color, the control keeps the spec's primary.

Slots on `RioListItem`: the default slot is the label; `overline` and `supporting` sit above and under it; `leading` and `trailing` sit at the item's sides, and get `{ selected, disabled }`; `swipe-start` and `swipe-end` hold the actions behind its sides, and `handle` the icon of a reorderable list's handle, below.

- **Expressive lists only** (Rio's choice: the spec doesn't recommend the baseline list), in either style, `variant`.
- **One list, one mode, from its props and its items'** (Rio's choice):
  - With `selection`, the list is a list box, and every item is an option, chosen by its `value`, which `v-model` holds: one, or an array of them. `required` keeps the last one selected, as in the button group and the chip set; without it, a press on the selected item turns it off, and a single selection's `v-model` becomes `undefined`, which the ref takes too.
  - Without `selection`, an item with `href` is a link, one with a `@click` listener is a button, and one with neither is static. In a list of links and buttons, what takes the focus in an item's `trailing` slot is a secondary action, so the item is multi-action.
- **Each option draws the selection's control** (Rio's choice: the spec has radio buttons select one item, checkboxes select several, and switches turn settings on or off, and its anatomy puts the control at the end): a radio button with `single`, and a checkbox with `multiple`, after the text, with the item's state. `control="switch"` draws switches with `multiple`, for settings; `control="none"` draws nothing, for an icon or another style that shows the selection, as the spec allows. A control the selection doesn't take, such as a checkbox with `single`, gives way to its own. `controlPosition="leading"` draws it before the text. The app's own content in that slot takes its place, so a slot with a control on the other side wants `controlPosition` or `control="none"`, or the item shows two.
- **Controls only show the state** (Rio's choice): in a list box, the `leading` and `trailing` slots take no presses, and what takes the focus in them is kept out of the tab order, so a checkbox, a radio button, or a switch there leaves both to the option, as the list's own does. Bind the slot's `selected` to one there: to a checkbox's or a switch's `model-value`, or a radio button's `selected`. Their text stays part of the option's name, such as a count in the trailing slot; an option's content has no roles of its own for assistive technology. `RioRadio` shows `selected` outside a radio group for this (see [radio-button.md](radio-button.md)).
- **They lay out at their own size, with no room for a target** (Rio's choice: Compose's checkbox, radio button, and switch take the room only with a press handler of their own, in code that isn't public, as [`Checkbox.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Checkbox.kt#L562-L570), [`RadioButton.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/RadioButton.kt#L154-L172), and [`Switch.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Switch.kt#L137-L150) show): a list box's `leading` and `trailing` places set `--rio-target-size` to 0 (see section 9 of [foundations.md](../foundations.md)), so a checkbox or a radio button there lays out in 24px, a switch in its 52 × 32px track, and a one-line option is 56px, as the spec has it. The spec's 48dp target is the option's, which takes the presses. A control that takes its own presses, as a switch in a link's `trailing` slot, keeps its 48px room, and the item grows to hold it.
- **Attributes**: `class` and `style` go to the `<li>`; every other attribute and listener goes to a link's or a button's `<a>` or `<button>`, and otherwise to the `<li>`.

### Keys and focus

- **The list is one tab stop**, as the spec's keys have it: Tab enters at the selected item, or else the first, and leaving the list brings the stop back there.
- **The arrow keys** go through every item and every secondary action in order, and wrap around at the ends, as the spec's table has them: Down and Right forward, Up and Left back. Right to left, Right and Left swap, as in the chip set (Rio's choice). Home and End go to the first and the last (Rio's choice, from the WAI-ARIA list box pattern).
- **Typing moves to the next item whose label starts with what was typed** (Rio's choice, from the WAI-ARIA list box pattern), in a list of options or of links and buttons, as the select and the menu do: letters typed together find the label they start, the same letter again goes on to the next, and a space while letters are being typed is part of the search, not a choice. Secondary actions are passed over, and a field of the app's in an item keeps its keys.
- **Space and Enter** choose an option and turn a chosen one off, as a press does. Enter follows a link, and Space does too, as the spec has every item activate with either. A button takes both itself.
- The arrow keys don't choose (Rio's choice: the spec's Space and Enter "select a list item not yet selected").
- **Disabled items stay focusable** among the items, as disabled menu items do, and nothing they do happens (Rio's choice). A disabled link keeps no `href`. So an item has no `softDisabled`: its `disabled` already does what `softDisabled` does on the button.
- Secondary actions are out of the tab order while the list holds them; the arrow keys reach them. When the item with the focus goes away, the focus goes to the one that takes its place.

### Layout and shape

- **One, two, or three lines, as many as its text takes**: the overline, the label, and the supporting text together, a line for each at least, up to three; three align to the top. A label that wraps onto a second line makes two lines, 72px, and with supporting text, three. The list measures the text in the page to tell (Rio's choice: the spec's heights and alignment, by the lines of text).
- **A label or supporting text too long for its line wraps**, a word longer than the line too, as a link's address, and the item grows to hold it (Rio's choice: the spec lets it wrap or be truncated). A list that takes its width from its content, as in a grid's column, doesn't widen for a long word; one that a row narrows below a word breaks that word too.
- **A press anywhere on a link or a button item acts**, the trailing element's empty space and text included; what takes the focus in the trailing element acts on its own.
- **The corners spring** with the `fast-spatial` motion token, as the button's do: 4px, 12px under the pointer, 16px when focused, pressed, or selected. A segmented list's first item keeps 16px at the top and its last at the bottom. The hovered, focused, and pressed corners are Rio's choice, from Compose's tokens (`ListTokens.kt`): the spec page lists those shape tokens, but its table doesn't show their values.
- The state layer and the ripple cover the whole item, and the focus ring sits 3px inside it.
- **`divider` draws a divider under the item**, as the spec's anatomy has one among a list item's elements: 1px of outline variant along its bottom edge, as the [divider](divider.md)'s, over the item, which keeps its height, as the table's 0dp of padding above and below it has it. It runs straight to its ends, across the item's round corners.
  - **`'inset'`, or `divider` alone, leaves 16px at the start and 24px at the end**, the list's measurement table.
  - **`'text'` starts where the text starts**, so it lines up with the text after a leading icon or avatar, or 16px in without one, and runs to the item's end, as the divider's own table and its guidelines have inset dividers in a list "with anchoring elements such as icons or avatars" (Rio's choice).
  - **`'text-inset'` starts where the text starts and ends 24px from the end** (Rio's choice). The list measures where its text starts (`attachListItem`), and follows a leading element that changes size; until the page runs, it reaches the end, as `'text'`.
  - **`'full'` runs across the item.**
  - It is decorative, and assistive technology passes over it, so a list box keeps only its options. While it starts from the text, the item clips what reaches past its edges; an item that swipes ends it at its end by where its text starts, as measured, since it can't clip the actions beside it. The guidelines prefer gaps: "Use gaps for contained lists." "Limit dividers to uncontained or complex lists, only when a stronger visual separation is necessary." A segmented list has its gaps already.
- `20px` sizes the `svg` icons in the leading and trailing slots; avatars, images, and videos are the app's, at the sizes in the table above.

### Reordering

```vue
<RioList reorderable @reorder="({ from, to }) => items.splice(to, 0, ...items.splice(from, 1))">
  <RioListItem v-for="item in items" :key="item.id" handle>{{ item.name }}</RioListItem>
</RioList>
```

- **`reorderable` lets the person move an item to another place**, as the gestures page has it. **The app keeps the order**: `@reorder` tells of each move, `{ from, to }`, counted from 0 in the items' order, and the app moves the item in its data, so its next render puts it there. Render the items in that order, keyed by what they are, not by their place.
- **A drag picks an item up**: at once by its handle, with any pointer; elsewhere on it, after a finger or a pen holds still for 400ms, Android's long press (Rio's choice: the spec gives no time), so a scroll, or a swipe of an item that swipes, that sets off at once stays one; or after a mouse moves 8px, up or down on an item a mouse swipes, which a mouse's drag that sets off sideways swipes. A long press doesn't select a list item then, as the gestures page has one do in a list that selects.
- **`handle` puts a handle at the item's end**, after the trailing element (Rio's choice: the spec draws no handle, and the gestures page reorders by a long press and drag): the `handle` slot, or the registered `reorder` icon ([icons.md](../guide/icons.md)), 20px as the trailing element's, in a 48px target that reaches into the padding. It takes no focus and is hidden from assistive technology, as the keys move the item.
  - **After a trailing element that takes presses, as an icon button, the handle sits 18px from it** (Rio's choice: the spec gives a handle no place, and asks a slot's targets to be at least 48x48dp): at the item's 12px gap, its target would reach 2px into the element, while an icon button's own target reaches 4px past its 40px container, so here the two targets meet (section 9 of [foundations.md](../foundations.md)). After an option's trailing element, which takes no presses, the gap stays 12px.
- **Picked up, the item takes the dragged state**, as the spec's tokens give it: its state layer at 16%, the shadow of level 4, and 16px corners, as Compose's `ListTokens` (`ItemDraggedContainerExpressiveShape`). It follows the pointer along the list, over the others, without growing, as the spec's video shows, and **the others slide out of its way** once its middle passes theirs, on a critically damped spring of stiffness 400, Compose's `animateItem` default, which the spec's video measures. Let go, it glides into its place on the same spring, and `@reorder` follows once it is there; Escape puts everything back. Under reduced motion, they move at once.
- **The page doesn't scroll under the finger that holds an item. Past the edge of what scrolls the list, the list scrolls**, faster the further the item reaches past the edge and the longer it stays there, up to 20px a frame after two seconds, as Android's `ItemTouchHelper` (Rio's choice).
- **Alt and an arrow up or down move the item with the focus a place**, at once (Rio's choice: the spec gives no keys; Alt with an arrow leaves the arrows alone to move the focus). The focus stays on it, the items slide to their new places, and assistive technology hears where it went: "Moved to position 3 of 5", in the list's language (`locale`, `messages`), in a modal dialog or sheet too.
- **Give a single pointer another way, as the spec asks**: the example's menu moves an item up or down, by the same `@reorder` handler. Rio doesn't draw that menu (Rio's choice: the app's menu holds its own actions too).
- **A disabled item stays where it is**; the others move past it.
- Compose's tokens also hold `ReorderListTokens`, a dragged item on tertiary container and the place it leaves on surface container low, which the spec's list pages don't show; Rio follows the spec's dragged state.

### Swiping

```vue
<RioListItem v-model:revealed="mail.revealed" swipe="reveal-dismiss" @dismiss="archive(mail)">
  {{ mail.from }}
  <template #trailing><RioIconButton label="More options" @click="openMenu">…</RioIconButton></template>
  <template #swipe-end>
    <RioIconButton label="Flag" size="medium" variant="tonal" @click="flag(mail)">…</RioIconButton>
    <RioIconButton label="Archive" size="medium" @click="archive(mail)">…</RioIconButton>
  </template>
</RioListItem>
```

- **Actions behind a side, in `swipe-start` or `swipe-end`, make the item swipe toward the other side** (Rio's choice: the spec's table has swipe to reveal on Android Views only; Rio brings MDC-Android's `ListItemLayout` to the web). The start's show as it moves toward the end. `swipe` says what the swipe does, as on cards ([card.md](card.md#swiping)): `'reveal'`, the default, opens the actions, which stay open; `'dismiss'` swipes the item away, past halfway; `'reveal-dismiss'` opens them, and swiped on past them, swipes the item away, the spec's full swipe, which "triggers this action, clearing the list item and all other actions off-screen". `dismiss` reports it: do what the outermost action does, as Archive in the example.
- **An option doesn't swipe** (Rio's choice): it holds no controls.
- **The actions are the app's buttons**, icon buttons in the spec's image. Rio lays them out from the item's edge at their own sizes, 2px from the item and 2px apart, as a segmented list's gaps, centered across it: a `size="medium"` icon button is as tall as a one-line item. The outermost, the primary, shows first; put it last in `swipe-end`, as the spec has it, or first in `swipe-start`. Swiped on past the actions, it grows into the room, as MDC-Android's does, and the item fades out over the second half of the way.
- **The item's container moves with it, and the page shows where it was.** While it is swiped, and while its actions are open, its corners spring to 16px, as Compose's `RevealListTokens` (`ItemContainerShape`, CornerLarge) have it; a swiped card keeps its own.
- **The swipe itself is the card's** ([card.md](card.md#swiping)): touch, a pen, a trackpad's sideways scroll, and a mouse with `mouse-swipe`, the item's own or else the list's (Rio's choice); held to the row; what inside the item takes a press first; let go, to the nearest stop, or the next its way faster than 125px a second; at most 16px past the actions, springing to them; under reduced motion, at once.
- **Give the actions another way in**, as the spec asks, "such as a more icon": the example's trailing icon button opens a menu with them. Rio doesn't draw it (Rio's choice). The actions take presses and the focus only while open, and the arrow keys pass them by: they aren't the item's secondary actions.
- **`v-model:revealed` is the side whose actions are open**: set it to `undefined` to close the item after an action that keeps it, as a flag, as MDC-Android's documentation asks.

### Values and their sources

- Sizes, colors, and type come from the spec page's token table (List - Common), the paddings from its measurement drawing of the expressive list item, and the unselected and selected corners from its text on shape morphing. Compose's tokens (`ListTokens.kt`) carry the same values, and the corners of the other states.

### Not yet

- Expanding and collapsing items.
- Moving an item to another list, and reordering in a list whose items wrap onto more rows.
- The baseline list.

## Sources

- [M3 Lists – Overview](https://m3.material.io/components/lists/overview)
- [M3 Lists – Specs](https://m3.material.io/components/lists/specs) (the token table, List - Common; the measurement drawing; the slots' rules; the images of the styles and selection)
- [M3 Lists – Guidelines](https://m3.material.io/components/lists/guidelines)
- [M3 Lists – Accessibility](https://m3.material.io/components/lists/accessibility)
- Compose Material3 @ 079e2e3: [`ListItem.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ListItem.kt) (`ListItem`, `SegmentedListItem`; under In Rio, how the number of lines is told, from its implementation), [`ListItemDefaults.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ListItemDefaults.kt), and [`tokens/ListTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ListTokens.kt)
- [WAI-ARIA Authoring Practices: Listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
- Reordering, implementation reference, not spec: AOSP @ `android-15.0.0_r1`, [`ViewConfiguration.java`](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-15.0.0_r1/core/java/android/view/ViewConfiguration.java) (`DEFAULT_LONG_PRESS_TIMEOUT`, 400ms, and `TOUCH_SLOP`, 8dp); androidx @ `079e2e3`, [`ItemTouchHelper.java`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/recyclerview/recyclerview/src/main/java/androidx/recyclerview/widget/ItemTouchHelper.java) (`interpolateOutOfBoundsScroll`, and its 20dp a frame), [`LazyItemScope.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/lazy/LazyItemScope.kt) (`animateItem`'s spring), and the token files [`ListTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ListTokens.kt) and [`ReorderListTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ReorderListTokens.kt); [M3 Gestures](https://m3.material.io/foundations/interaction/gestures)
- Swiping: Material Components for Android @ `2dd36cd`, [`ListItemLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/ListItemLayout.java), [`ListItemRevealLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/ListItemRevealLayout.java) (the primary action growing), and [`docs/components/List.md`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/docs/components/List.md) (swipe to reveal, and resetting the swipe state after the primary action); Compose Material3 @ androidx `079e2e3`, [`tokens/RevealListTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/RevealListTokens.kt) (the swiped item's shape); the rest as in [card.md](card.md#sources)
