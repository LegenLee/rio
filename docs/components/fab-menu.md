# FAB menu

`RioFabMenu` and `RioFabMenuItem` from `@rio-m3e/vue`, built on `createFabMenu` and `createFabMenuItem` from `@rio-m3e/core` and `@rio-m3e/styles/fab-menu.css`. A FAB that opens two to six related actions above it, turning into their close button. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-04.

## Examples

<script setup>
import Basic from './demos/fab-menu/Basic.vue';
import ColorSets from './demos/fab-menu/ColorSets.vue';
</script>

### A FAB menu

<Demo><Basic /></Demo>

::: details Code
<<< ./demos/fab-menu/Basic.vue
:::

### Sizes and color sets

<Demo><ColorSets /></Demo>

::: details Code
<<< ./demos/fab-menu/ColorSets.vue
:::

## Spec

### Variants and configurations

- "The floating action button (FAB) menu opens from a FAB to display multiple related actions". "There’s one variant of FAB menu", with three color sets: primary, secondary, and tertiary. "One FAB menu size for all sizes of FABs".
- "FAB menus can contain 2–6 items." "The FAB menu can have up to six items".
- "Not used with extended FABs".
- For the web, the spec lists the FAB menu as unavailable, and gives the web a FAB with a menu instead: "On web, the FAB menu opens from the FAB, and inherits its states and specs from the baseline menu component."

### Anatomy and measurements

The close button, and the items: a container, an icon, and label text.

| Part         | Container                | Icon | Between                                                      | Label        | Elevation |
| ------------ | ------------------------ | ---- | ------------------------------------------------------------ | ------------ | --------- |
| Close button | 56dp, `corner-full`      | 20dp | 8dp to the items above                                       | —            | level 3   |
| Item         | 56dp high, `corner-full` | 24dp | 24dp from either end, 8dp to the label, 4dp to the next item | title medium | level 0   |

- "The close button should always be 56dp." "FAB menu items share the same measurements as the medium button specs."
- "The close button and FAB share the top trailing corner as an anchor and appear in the same place". "Larger FABs will place the FAB menu slightly higher, with larger margins underneath": the close button's top aligns with the top of a medium or large FAB.
- The pictures end-align the items with the close button.
- "The FAB menu should be aligned to the trailing edge of the window." Right to left, "the FAB and FAB menu should be aligned to the left edge, and the layout of elements should be mirrored."

### Colors

| Set       | Close button | Close icon and state layer | Item                | Item icon, label, and state layer |
| --------- | ------------ | -------------------------- | ------------------- | --------------------------------- |
| Primary   | primary      | on primary                 | primary container   | on primary container              |
| Secondary | secondary    | on secondary               | secondary container | on secondary container            |
| Tertiary  | tertiary     | on tertiary                | tertiary container  | on tertiary container             |

### States and elevation

| State   | Close button | Item    | State layer |
| ------- | ------------ | ------- | ----------- |
| Enabled | level 3      | level 0 | —           |
| Hovered | level 4      | level 4 | 8%          |
| Focused | level 3      | level 3 | 10%         |
| Pressed | level 3      | level 3 | 10%         |

### Behavior and accessibility

- "The FAB should transform into the close button of the FAB menu. The menu items should appear using the enter and exit transition." "Originate the transition from one of the FAB's trailing corners, preferably the top-aligned corner."
- "When window height is limited, like when viewing phones in horizontal orientation, FAB menu items can scroll. The items should scroll behind the close button." "The close button should always be easy to access and unobstructed."
- "Any FAB menu item can expand and adapt to any shape using a container transform transition pattern."
- Focus: "When the FAB is selected, the FAB menu opens, and initial focus remains on the close button, which takes the place of the original FAB. Then the focus moves from the top menu item to the bottom."
- Keyboard: Tab "Navigate to the next interactive element"; Space or Enter "Activate the focused button or item".
- On Android, "the close button accessibility labels should include a toggle menu label, button role, and an expanded or collapsed state". "Label FAB menu items to match their UI text, like Reply all, and use the button role". On the web, "a FAB menu is a combination of a FAB and a menu component. The FAB opens the menu. Follow the accessibility guidelines for FABs and menus." "The FAB's accessibility label should describe the menu that the FAB will open."
- "FAB menu elements meet the minimum target size of 48dp."
- The spec doesn't say what closes the menu besides the close button, nor where the focus goes then.

## Recommendations

- The FAB menu "should replace the speed dial and any usage of stacked small FABs." "Don’t open a FAB menu from an extended FAB or any other component."
- Group two to six actions "closely related under a single action, like Share". "Avoid grouping unrelated actions in the same FAB menu."
- "Use the color set that best matches the FAB color style": "Use the primary FAB menu color set with the primary or primary container FAB color styles", and so on for secondary and tertiary.
- "The list item should always hug its contents and look consistent. Avoid truncating text or setting fixed widths. All FAB menu elements should be rounded."
- "The FAB should always have 16dp margins". "In large and extra large windows, the FAB and FAB menu margins should increase from 16dp to 24dp."
- On the web, "The gap between the FAB and menu can vary, but 4dp is recommended." "On web, the FAB menu uses a menu component for an experience that's consistent with other desktop apps."
- "FAB menu items should always have label text." "Only remove the icon if necessary. The icon provides a differentiation between items."
- Open it from a FAB of the size the window suits: "larger FABs are recommended for larger windows". "The FAB menu should remain anchored to the same corner or edge regardless of window size."
- "When a FAB is paired with other components, like the floating toolbar or navigation rail, don’t use the FAB menu."
- "Avoid positioning the FAB menu to completely obscure the focus indicator of an actionable element." "Partially covering the desired element is fine, as long as the focus indicator is visible."

## In Rio

### API

```vue
<RioFabMenu v-model:open="open" label="Share">
  <template #icon><RioIcon :icon="{ type: 'svg', path: mdiShareVariant }" /></template>
  <RioFabMenuItem label="Copy link" @click="copyLink">
    <template #icon><RioIcon :icon="{ type: 'svg', path: mdiLink }" /></template>
  </RioFabMenuItem>
  <RioFabMenuItem label="Email" @click="email">
    <template #icon><RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" /></template>
  </RioFabMenuItem>
</RioFabMenu>
```

`RioFabMenu`:

| Prop      | Type                                                                          | Default   |
| --------- | ----------------------------------------------------------------------------- | --------- |
| `label`   | `string`, required: names the menu, as "Share"                                | —         |
| `open`    | `boolean`, with `v-model:open`                                                | `false`   |
| `size`    | `'small' \| 'medium' \| 'large'`: the FAB's                                   | `'small'` |
| `variant` | `'tonal' \| 'filled'`: the FAB's                                              | `'tonal'` |
| `color`   | `'primary' \| 'secondary' \| 'tertiary' \| 'error'`, or a static color's name | primary   |

- Slots: `icon`, the FAB's icon; the default slot, the `RioFabMenuItem`s; `close-icon`, the close button's icon in place of the one the app registered for `close`. Events: `update:open`. **Rio ships no icons**; apps bring their own.

`RioFabMenuItem`:

| Prop    | Type                                             | Default |
| ------- | ------------------------------------------------ | ------- |
| `label` | `string`, required: the item's text and its name | —       |

- Slots: `icon`, before the label, hidden from assistive technology. Events: `click`.

### Behavior

- **The FAB is a button that shows and hides a group of buttons** (Rio's choice: the WAI-ARIA disclosure pattern). It has `aria-expanded` and `aria-controls`, and `label` names it, open or closed: the web's guidelines ask the FAB's name to describe the menu, where Android names the close button "Toggle menu"; `aria-expanded` tells open from closed. The items are a group `label` names too, of plain buttons, as the spec has them on Android. Not `role="menu"`: the spec makes the items buttons, and its keys are Tab, Space, and Enter.

  > **Deviation from the spec.** On the web, the spec makes the FAB menu a FAB that opens a menu: "On web, a FAB menu is a combination of a FAB and a menu component", as its specs and guidelines pages say too. `RioFabMenu` is the Android FAB menu instead, a button that shows a group of buttons, as the spec draws it everywhere else. For the web's kind, open a `RioMenu` from a `RioFab`, as described below.

- **Tab goes from the close button to the top item, and down**, as the spec's focus order: the button comes first in the markup, then the items, top to bottom. Opening leaves the focus on the button. Closed, the items are `inert` and hidden, out of the tab order. Compose's FAB menu also takes Down from the button to the top item; Rio leaves the arrow keys alone.
- **Choosing an item closes the menu**, after its `click`, as Compose's samples do, and the focus goes back to the button as the item fades. **Escape** with the focus in the menu closes it too, the focus back on the button, and goes no further, so a dialog around it stays open. **A press outside, or the focus moving outside, closes it**, the focus left where it went. The spec and Compose leave all of these to the app (Rio's choice: the menu has no scrim to close it with).
- **`size`, `variant`, and `color` are the FAB's**, as on [`RioFab`](fab.md), and `color` picks the color set too: the close button on the color, the items on its container. The default, a `tonal` FAB on primary container with the primary set, pairs as the spec asks, as does any `variant` with its `color`.
- **The root holds the FAB's place, and the app positions it**, as with `position: fixed` in the lower trailing corner, 16px in. The close button and the items sit in it and above it, so nothing around moves as the menu opens. Right to left, the items line up at the left, their icons on their right.
- **When the items need more room than the window has above the close button, they scroll behind it**, as the spec asks: the room, up to the window's top, is measured as the menu opens and as the window resizes.
- The items take the order they're given, top to bottom. The spec allows two to six; Rio doesn't count them.
- **For the web's FAB with a menu**, a `RioFab` with `aria-haspopup="menu"` can open a [`RioMenu`](menu.md) anchored to it, with `side="top"`, `align="end"`, and `:offset="4"`.

### Motion

- **Opening** follows Compose's `FloatingActionButtonMenu` (Rio's choice: the spec names the transitions, and the motion comes from Compose's internal animation code): the FAB shrinks to the 56dp close button from its top trailing corner on `fast-spatial`, its corners rounding to a circle, and its colors move to the close button's on `fast-effects`. Its icon fades into the close icon as both go to 20dp; Compose swaps the two halfway instead (Rio's choice: a cross-fade, as CSS can't swap them partway).
- **Each item grows from its trailing end on `fast-spatial` and fades in on `fast-effects`**, its icon and label at its end, so the label's end shows first (Rio's choice, as Compose's items do). The item closest to the button comes first, each about 30ms after the one under it, as the spec's video shows; Compose counts them in on the slow effects spring (Rio's choice: a fixed 30ms).
- **Closing**: the items shrink and fade together, as the spec's video shows, while the close button grows back into the FAB.
- Under reduced motion, the sizes change at once, and the items still fade in as the menu opens and out as it closes.
- Hovering lifts the close button from level 3 to level 4, and an item from level 0 to level 4; the keyboard's focus lifts an item to level 3.

### Values and their sources

- The measurements, colors, and elevations come from the spec's token tables (`md.comp.fab-menu.*`), read on the spec page with each color set selected; the FAB's, as on [`RioFab`](fab.md#values-and-their-sources), from `md.comp.fab.*`.
- Compose's `FabMenuBaselineTokens` at androidx `079e2e3` give the items level 3 (`ListItemContainerElevation`), where the spec gives level 0; Compose's items don't use the token, and Rio follows the spec.

### Not yet

- **The container transform**: an item expanding into the surface it opens.
- **The 24dp margins of large windows**, and the 16dp of others: the app places the menu.
- **A component for the web's FAB with a menu**; `RioFab` and `RioMenu` make one now.

## Sources

- [M3 FAB menu – Overview](https://m3.material.io/components/fab-menu/overview)
- [M3 FAB menu – Specs](https://m3.material.io/components/fab-menu/specs) (token tables read with each set selected)
- [M3 FAB menu – Guidelines](https://m3.material.io/components/fab-menu/guidelines)
- [M3 FAB menu – Accessibility](https://m3.material.io/components/fab-menu/accessibility)
- Implementation reference, not spec: Compose Material3 @ androidx `079e2e3`: [`FloatingActionButtonMenu.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingActionButtonMenu.kt) (`FloatingActionButtonMenu`, `FloatingActionButtonMenuItem`, `ToggleFloatingActionButton`), its [`FabMenuBaselineTokens`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FabMenuBaselineTokens.kt), and [`FloatingActionButtonMenuSamples.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/samples/src/main/java/androidx/compose/material3/samples/FloatingActionButtonMenuSamples.kt) (closing on a choice and on Back)
