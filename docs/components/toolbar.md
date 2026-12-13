# Toolbar

`RioToolbar` from `@rio-m3e/vue`, built on `createToolbar` and `attachToolbar` from `@rio-m3e/core` and `@rio-m3e/styles/toolbar.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-04.

## Examples

<script setup>
import Docked from './demos/toolbar/Docked.vue';
import Floating from './demos/toolbar/Floating.vue';
import HidingOnScroll from './demos/toolbar/HidingOnScroll.vue';
import Overflow from './demos/toolbar/Overflow.vue';
import Vertical from './demos/toolbar/Vertical.vue';
import WithFab from './demos/toolbar/WithFab.vue';
</script>

### Docked

<Demo><Docked /></Demo>

::: details Code
<<< ./demos/toolbar/Docked.vue
:::

### Floating, standard and vibrant

<Demo><Floating /></Demo>

::: details Code
<<< ./demos/toolbar/Floating.vue
:::

### Vertical

<Demo><Vertical /></Demo>

::: details Code
<<< ./demos/toolbar/Vertical.vue
:::

### With a FAB, collapsing on scroll

Scroll the notes down: the toolbar collapses into its FAB, which grows. Scroll back up a little, or Tab to the toolbar, and it expands again.

<Demo><WithFab /></Demo>

::: details Code
<<< ./demos/toolbar/WithFab.vue
:::

### With an overflow menu

The trailing buttons that don't fit go into a menu. Drag the box's corner to narrow it.

<Demo><Overflow /></Demo>

::: details Code
<<< ./demos/toolbar/Overflow.vue
:::

## Spec

### Variants and configurations

- "Two expressive variants: docked toolbar and floating toolbar". The **docked** toolbar "Spans the full width of the window"; the **floating** toolbar "Floats above the body content".
- Two colors, **standard** (the default) and **vibrant**, and for the floating toolbar two layouts, **horizontal** (the default) and **vertical**.
- "The bottom app bar is no longer recommended and should be replaced with the docked toolbar, which functions similarly, but is shorter and has more flexibility."
- For the web, the spec lists toolbars as unavailable.
- **With a FAB**: "A FAB can be placed next to a floating toolbar to present one high-priority action alongside a unified set of toolbar actions." The specs list "With FAB" for the floating toolbar: "On Jetpack Compose, floating toolbar with FAB is fully supported. On other platforms, each component needs to be added separately." The pictures put the FAB at the end of a horizontal toolbar.
- **On scroll**: "Floating toolbars can remain on the screen, animate offscreen, or collapse into a single, high-emphasis action on scroll." "On Jetpack Compose, the floating toolbar can collapse to a FAB or key action on scroll."

### Anatomy and measurements

A container, and the components placed in it: "think of it as a container with several slots."

| Attribute              | Docked        | Floating                          |
| ---------------------- | ------------- | --------------------------------- |
| Height                 | 64dp          | 64dp; a vertical one is 64dp wide |
| Padding at the ends    | 16dp          | 8dp                               |
| Space between items    | 4dp to 32dp   | 4dp                               |
| Shape                  | `corner-none` | `corner-full`                     |
| Elevation              | —             | level 3                           |
| Margin from the window | —             | 16dp; a vertical one 24dp         |

- "By default all toolbars are 64dp high, center-aligned, have equal padding between items, and have a minimum outside padding of 16dp."
- The measurement drawings measure an icon button by its 48dp target, so the padding at the ends and the space between items are from and between the targets: a floating toolbar's three icon buttons are 48dp boxes 4dp apart, 8dp in, as in the M3 Design Kit's floating toolbar, 168 × 64dp.
- **A FAB beside a floating toolbar** (`md.comp.toolbar.floating.fab.*`): 8dp from it, 56dp with a 24dp icon, corner-large, at level 1; the token set's collapsed group gives the medium FAB, 80dp with a 28dp icon, corner-large-increased, at level 2. Its container is secondary-container beside a standard toolbar and tertiary-container beside a vibrant one, its icon on them.

### Colors

| Configuration | Container         | Icons                | A selected button's container and icon      |
| ------------- | ----------------- | -------------------- | ------------------------------------------- |
| Standard      | surface-container | on-surface-variant   | secondary-container, on-secondary-container |
| Vibrant       | primary-container | on-primary-container | surface-container, on-surface               |

The icon buttons the spec pairs with each: standard, "Filled button (Primary, On primary)", "Toggle tonal button (Secondary container, On secondary container)", and "Standard button (Primary)"; vibrant, "Filled button (Primary, On primary)", "Toggle tonal button: (Surface container, On surface)", and "Standard button (On primary container)". A button that isn't selected takes the container's color, and disabled icons are on-surface at the disabled opacity. The standard "Standard button (Primary)" differs from the token, `md.comp.toolbar.standard.icon.color`, which is on-surface-variant; Rio follows the token.

### Accessibility

- "The toolbar has no interactions by default. All interactions are with the elements placed inside."
- "Focus lands on the first interactive element. Use Tab to navigate through all other actions." Keys: "Tab or Arrows" navigate between interactive elements; "Space or Enter" activate the focused one.
- "On web, the toolbar container should have the toolbar role."

## Recommendations

- "Use a toolbar to provide actions related to the current page." The docked toolbar is "best used for global actions that remain the same across multiple pages"; the floating one "for contextual actions relevant to the body content or the specific page".
- Standard is "A low-emphasis color scheme best used for focusing attention on the body content"; vibrant "draws attention to the controls. It can also indicate a temporary change in the page behavior, such as entering edit mode."
- Don't show a toolbar and a navigation bar at the same time: the navigation bar on primary pages, the toolbar on subsequent pages with actions.
- "When actions don’t fit in a toolbar, add a menu", as an overflow menu in the trailing slot.
- Pairing the toolbar with a FAB is one way to emphasize one action: "Use a FAB for the highest-priority action in the view, or to complement the controls." "Don’t emphasize multiple buttons with bold, primary colors, such as a button and FAB together." A FAB shouldn't repeat an action found elsewhere on the screen.
- On scroll: "Don't collapse actions and scroll at the same time." The figure marked Don’t has the caption "Toolbars shouldn't both collapse and transition off page".
- "Avoid emphasizing more than one action at a time", as with a single filled icon button. "Avoid using square icon buttons in floating toolbars"; "To keep vertical toolbars compact, don’t use wide icon buttons."
- "All elements need a minimum 48x48dp target area to be accessible."
- Docked: "Only place docked toolbars at the bottom of the window", with straight corners, though "On web and large screens, the docked toolbar can be rounded." "As long as there's a minimum of 16dp padding on the leading and trailing edge, arrange controls inside however you see fit. The 32dp padding between items is just the default." In compact windows, space the items evenly; in larger ones, center them, or center a key action and align the others to the edges.
- Floating: "Floating toolbars have elevation by default", which "can be removed" if the content beneath is visually distinct. "Horizontal toolbars should have a minimum 16dp margin from the edge of the window"; "Vertical toolbars should have a minimum 24dp margin", and "aren’t recommended for compact windows". "Don’t use multiple toolbars in compact windows."
- Right to left, "mirror individual items that need it, like icons and text direction. If the order of actions is important, flip the order of the actions as well."

## In Rio

### API

```vue
<RioToolbar aria-label="Message">…</RioToolbar>
<RioToolbar aria-label="Formatting" type="floating" variant="vibrant">…</RioToolbar>
<RioToolbar aria-label="Tools" type="floating" orientation="vertical" flat>…</RioToolbar>
```

| Prop               | Type                                                                   | Default        |
| ------------------ | ---------------------------------------------------------------------- | -------------- |
| `type`             | `'docked' \| 'floating'`                                               | `'docked'`     |
| `variant`          | `'standard' \| 'vibrant'`                                              | `'standard'`   |
| `orientation`      | `'horizontal' \| 'vertical'`                                           | `'horizontal'` |
| `flat`             | `boolean`                                                              | `false`        |
| `hideOnScroll`     | `boolean`: moves off the window as the content scrolls down, below     | `false`        |
| `expanded`         | `boolean`: with a FAB, `false` collapses it into the FAB, below        | `true`         |
| `collapseOnScroll` | `boolean`: with a FAB, collapses into it as the content scrolls down   | `false`        |
| `scrollTarget`     | `HTMLElement`: what scrolls, for `hideOnScroll` and `collapseOnScroll` | the document   |
| `overflow`         | `boolean`: the trailing buttons that don't fit go into a menu, below   | `false`        |
| `maxItems`         | `number`: with `overflow`, the most buttons that show                  | —              |

- **Name it** with `aria-label` or `aria-labelledby`, which go to the root, a `role="toolbar"`, with `aria-orientation="vertical"` when vertical. The `default` slot holds the items: buttons, icon buttons, text fields, a menu, or anything else.
- **`type`** is the spec's docked or floating toolbar, and **`variant`** its standard or vibrant colors, named as the menu's are (Rio's choice: `color` is kept for the color a component takes from the theme, as on the buttons).
- **`orientation`** is the floating toolbar's; a docked toolbar is always horizontal. **`flat`** takes a floating toolbar's shadow off.
- The `more-icon` slot takes the overflow menu's button's icon, in place of the registered `more`. The `fab` slot takes a `RioFab` beside a floating toolbar, below.

### With a FAB

- **The `fab` slot puts a `RioFab` beside a floating toolbar**, 8dp after it, its middle level with the toolbar's, or 8dp under a vertical one. The group of the two is 80dp across, the size the FAB grows to, so the FAB stays within it and the app's margin holds either way; the toolbar sits 8dp in (Rio's choice, as Compose's private `HorizontalFloatingToolbarWithFabLayout` and `VerticalFloatingToolbarWithFabLayout` lay them out). Only the toolbar and the FAB take the pointer: the room around them in the group, and a collapsed toolbar, leave it to what is under them. A docked toolbar shows none, as the spec gives it an embedded primary action instead. The FAB stays out of the toolbar's role, as the spec adds it "separately" outside Compose: Tab reaches it after the toolbar's items, and the toolbar's arrow keys don't.
- **The FAB takes the toolbar's colors and size unless it sets its own**: tonal, on secondary container beside a standard toolbar and tertiary container beside a vibrant one, as the tokens give it, and small (56dp). Compose's standard FAB is on primary container instead; Rio follows the tokens. It is at level 1, and level 2 once the toolbar collapses into it, as the tokens give it, and a level more while hovered (Rio's choice: the FAB's tokens here give only `container.elevation`).
- **With a FAB, `class` and `style` go to the group of the two**, which the app places, as with `position: fixed`; `aria-label` and the other attributes stay the toolbar's. The two hide on scroll as one.
- **`expanded="false"` collapses the toolbar into the FAB**: the toolbar's length goes to nothing on the fast spatial spring and it fades, while the FAB grows to the medium size (80dp) out of its place, its far edge where it was; the group keeps its length, so nothing around moves. Turned the other way part way, it goes on from where it is. Under reduced motion, the lengths change at once, and the toolbar still fades. Collapsed this way, the toolbar is `inert`: its items are out of reach until the app expands it. When the focus is in the toolbar as it collapses, it goes to the FAB. With `overflow`, no button goes into the menu or comes back from it while the toolbar collapses and expands: the buttons are measured again once it has expanded.
- **`collapseOnScroll` collapses it as the content scrolls down 40px, and expands it as the content scrolls back up 40px**, as Compose's `floatingToolbarVerticalNestedScroll`, wherever the scrolling stops in between; the spec gives no distance (Rio's choice). At the top of the content it is expanded. Its items stay in the tab order, and **the keyboard's focus reaching them expands it**, as the spec asks ("Maintain access to toolbar controls when the content is scrolled or collapsed"); the keyboard's focus on the FAB doesn't, nor does a click's focus. Compose keeps a toolbar with a FAB expanded while a screen reader is on, which a page can't tell.
- **`collapseOnScroll` takes the place of `hideOnScroll`**: with both, it only collapses, as the guidelines ask not to collapse and move off the window at once.
- Compose's samples collapse a toolbar at the end of the window, and hide one in the middle, as a collapsed one would leave its FAB off the middle. Place a collapsing toolbar at the end.

### Overflow menu

- **`overflow` moves the trailing buttons that don't fit into a menu**, which a "More options" button at the end opens, and brings them back as the room grows, as the guidelines have it ("If there’s not enough space for all items, put them in an overflow menu in the trailing slot. As the breakpoint expands, more actions can be revealed") and as Compose's `AppBarRow` does in a floating toolbar. The toolbar is measured with every button in it; then buttons go from the end, the "More options" button taking their place, until what is left fits.
- **The buttons are `RioButton`s and `RioIconButton`s**, wrapped in a [tooltip](tooltip.md) or not: each takes its place in the menu by itself, named by its label, with its icon, as Compose's `clickableItem` and `toggleableItem` do. A choice in the menu clicks the button it stands for, so its `@click`, a toggle's `v-model`, or its link go as from the row; a toggle shows as selected and turns in the open menu, and a disabled button's item can't be chosen. A link opens as a click on it does, in its own `target`: the menu item isn't a link, so it can't be opened in a new tab from there. Other content, as a text field, stays in the row. **`RioOverflowItem`** holds content of the app's own: its default slot in the row, its `menu` slot in the menu, as a `RioMenuItem`, as Compose's `customItem`. It goes as one, the buttons it holds with it.
- **A button group in the toolbar stays whole**: its buttons are the group's, which keeps its own row. Put it in a `RioOverflowItem`, with a `menu` slot, for it to go into the menu as one.
- **`maxItems`** caps how many buttons show, as Compose's `maxItemCount`: past it, one fewer shows, and the "More options" button takes the last place. For the spec's "smaller breakpoints", set it from the window's width ([breakpoints](../foundations.md#_8-change-layouts-at-breakpoints)).
- **A floating toolbar stops 16dp short of each edge of what holds it** with `overflow`, the guidelines' "before reaching the 16dp margin", and a vertical one 16dp short of the top and bottom (Rio's choice: the guidelines give a vertical toolbar a margin of at least 24dp): past it, buttons go into the menu. With a FAB, the toolbar and the FAB together stop there, as one: the toolbar's room leaves out the FAB and the 8dp between them (Rio's choice). A docked one has the width it is given. A `max-inline-size` of the app's own caps a floating toolbar further, as the guidelines allow ("The floating toolbar width can also be capped").
- **The "More options" button** is a standard icon button with the registered `more` icon (`more_vert`), named "More options" in the page's language (`messages.overflow.more`), with a tooltip, as Compose's `AppBarOverflowIndicator` has; it is a menu button (`aria-haspopup`, `aria-expanded`), which points at its menu (`aria-controls`), and Down and Up on it open the menu at its first or last item, as on any menu's trigger ([menu.md](menu.md#keyboard-and-focus)); in a vertical toolbar, Up and Down stay the toolbar's. Tab and the arrow keys reach it after the buttons that show; the buttons in the menu leave the tab order.
- The buttons are measured again as the toolbar, what holds it, its buttons, or the window change size, and after each render, in the next frame (`primitives/overflow` in `@rio-m3e/core`).

### Keyboard

- **Every item stays in the tab order**, as the spec's "Use Tab to navigate through all other actions": Tab goes through them all, and the toolbar changes no item's `tabindex`. WAI-ARIA's toolbar pattern makes the toolbar one stop instead ("Tab and Shift + Tab: Move focus into and out of the toolbar"), so a page with many items takes more Tab presses to cross.
- **The arrow keys also move between the items**, as the spec's "Tab or Arrows": left and right in a horizontal toolbar, up and down in a vertical one, wrapping around at the ends; Home and End go to the first and the last (Rio's choice: the wrapping and Home and End, which WAI-ARIA's pattern makes optional). Right to left, left goes forward.
- **The items are what Tab reaches**: enabled and shown, one radio button for a group, as Tab stops at the checked one or else the first, and nothing inside a menu, dialog, or other overlay open within the toolbar.
- **An item's own keys stay its own**: no key moves the focus out of a text field or a select; a radio button's arrows move through its group, checking each, as they do anywhere, and Tab leaves the group; and an item that handles an arrow itself, as a chip set or a slider, keeps it.

### Layout and colors

- **Docked**: the width it is given. In a compact window, narrower than 600px, the spec's compact breakpoint (section 8 of [foundations.md](../foundations.md)), its items spread across it, their places at least 4dp apart, as the spec's "evenly spaced" and Compose's public `BottomAppBarDefaults.FlexibleHorizontalArrangement`; in a wider one, they gather in the middle 32dp apart, the spec's default, as Compose's `FlexibleFixedHorizontalArrangement`. The width is the window's, as a docked toolbar spans it.
- **An icon button smaller than 48px takes a 48px place, its container in the middle**, as the measurement drawings lay the items out: the spaces between items and at the ends are between the places, so the targets reach neither into those spaces nor over each other (section 9 of [foundations.md](../foundations.md)). A small icon button, 40px, takes 4px at each side, an extra small one, 32px, 8px, and a narrow or a wide one what makes it 48px across; one 48px or larger takes none. A vertical toolbar's places go down it. One in a tooltip takes its place too, and so does the "More options" button. A text button is 48px across or more, and keeps its width. An icon button given its own `density` is smaller in a place as wide as at the default density, so its 48px target reaches past the place, as targets do in a denser row (section 9 of [foundations.md](../foundations.md)). Three small icon buttons make a floating toolbar 168px long, as the kit's, and Compose's public [`FloatingToolbarDefaults.ContentPadding`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingToolbar.kt#L672-L683) is 8dp for "icons in [IconButton] that meet the minimum touch target (48.dp)".
- **Floating**: only as large as its items, with the spec's level 3 shadow. Compose's public `FloatingToolbarDefaults.ContainerExpandedElevation` is level 0, with a note to read it from the token, which says level 3.
- **Where it sits is the app's** (Rio's choice): a docked toolbar at the bottom of the window, as with `position: fixed`, and a floating one at least 16dp, or 24dp when vertical, from the window's edges.
- **The buttons inside follow its colors**, the spec's above: the toolbar sets `--rio-button-standard-content-color`, `--rio-button-tonal-toggle-container-color` and `--rio-button-tonal-toggle-content-color`, and `--rio-button-tonal-selected-container-color` and `--rio-button-tonal-selected-content-color`, which `button.css` reads. A menu, dialog, or tooltip opened inside the toolbar sets them back, and a button's own `color` comes before them ([button.md](button.md#colors)). A `color` set outside the toolbar, as on a button group around it, stops at the toolbar.

### Hiding on scroll

- **`hideOnScroll` moves the toolbar off the window as the content scrolls down, and back as it scrolls up**, as the spec allows ("Docked toolbars can either remain on the screen during scroll, or animate offscreen"; floating ones "can remain on the screen, animate offscreen, or collapse into a single, high-emphasis action"). It follows the scroll pixel by pixel, and when the scrolling stops part way, it springs to the nearer end (Rio's choice: the spec gives neither; Compose's scroll behaviors do both). Under reduced motion, it settles at once. At the top of the content it is always in place, and at its end too, coming back as the content reaches it, as a [navigation bar](navigation-bar.md) does (Rio's choice). It follows the scroll target, the document unless `scrollTarget` gives an element: the window, or the body where the body scrolls itself, as an [app bar](app-bar.md#scrolling) follows it.
- **A docked toolbar goes down by its height, giving its room to the content**, as a navigation bar does, settling on `fast-spatial` (Rio's choice, as Compose's bottom app bar settles). Fix it at the bottom of the window, put it in the last row of a column, or make it sticky at the bottom of what scrolls (`position: sticky; bottom: 0`), where it keeps its room and goes down through its bottom inset, as a sticky navigation bar does. Make the toolbar itself sticky: in a sticky footer it doesn't hide. In a column, the element above takes the room as a row that fills the rest of it does (`flex: 1`, or a grid's `1fr`): under one of a height of its own, the toolbar doesn't move at all, and beside one placed apart from it (`position: absolute`), it goes down but leaves its room empty. A toolbar in a fixed element of the app's, as a fixed footer, moves as a fixed one does. In a column as high as the window, give the column `overflow: clip`: the hiding toolbar goes down past the column's bottom, and the page would grow taller than the window by as much (784px in a 720px window) and scroll.
- **A floating toolbar goes all the way past the window's edge**, from where it sits: down for a horizontal one, toward the end edge for a vertical one (Rio's choice: Compose takes the direction as a parameter), settling on `default-effects` (Rio's choice, as Compose's floating toolbar settles). It moves with the `translate` property: place it with `transform` or `inset`, not `translate`. Fix it in the window (`position: fixed`) rather than sticky in what scrolls, where its translation makes the content's overflow longer as it goes, and at the content's end the scroll position is pulled back as it returns.
- The keyboard's focus in it brings it back, and so does a key pressed in it; the focus a click leaves doesn't keep it in view.

<Demo><HidingOnScroll /></Demo>

::: details Code
<<< ./demos/toolbar/HidingOnScroll.vue
:::

### Not yet

- **Collapsing into a key action of its own**, without a FAB, as the spec's video shows a toolbar shrinking to the button in its middle.
- **A FAB at the start of the toolbar, or above a vertical one**, as Compose allows; the spec draws only the end.
- **The bottom app bar**, which the spec no longer recommends.

## Sources

- [M3 Toolbars – Overview](https://m3.material.io/components/toolbars/overview)
- [M3 Toolbars – Specs](https://m3.material.io/components/toolbars/specs), its measurement drawings, and the token data it loads (`/_dsm/data/dsdb-m3/2026-11-19_06-20-01/TOKEN_TABLE.2956a7939bf0879c.json`, `md.comp.toolbar.*`)
- [M3 Toolbars – Guidelines](https://m3.material.io/components/toolbars/guidelines)
- [M3 Toolbars – Accessibility](https://m3.material.io/components/toolbars/accessibility)
- [M3 Design Kit (Figma)](https://www.figma.com/design/KUbK7eyq8eGvywjORqcJbt/Material-3-Design-Kit--Community-): the floating toolbar, its icon buttons in 48dp places
- [M3 Breakpoints – Overview](https://m3.material.io/foundations/layout/breakpoints/overview): compact, under 600dp
- [WAI-ARIA Authoring Practices – Toolbar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)
- Compose Material3 @ androidx `079e2e3`: [`FloatingToolbar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingToolbar.kt) (`FloatingToolbarDefaults`, and the private `HorizontalFloatingToolbarWithFabLayout` and `VerticalFloatingToolbarWithFabLayout`), [`AppBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt) (`BottomAppBarDefaults`)
- Compose's overflow menu @ androidx `079e2e3`: [`AppBarRow.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarRow.kt) (`AppBarRow` and its `maxItemCount`) and [`AppBarDsl.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarDsl.kt) (`AppBarScope`'s `clickableItem`, `toggleableItem`, and `customItem`, and `AppBarOverflowIndicator`)
- Compose's floating toolbar on scroll @ androidx `079e2e3`: [`ExitAlwaysFloatingToolbarScrollBehavior`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingToolbar.kt#L540-L628), and [`exitAlwaysScrollBehavior`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingToolbar.kt#L722-L736) with its snap spring (default effects)
