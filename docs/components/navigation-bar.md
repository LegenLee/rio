# Navigation bar

`RioNavigationBar` and `RioNavigationBarItem` from `@rio-m3e/vue`, built on `createNavigationBar`, `createNavigationBarItem`, and `attachNavigationBar` from `@rio-m3e/core` and `@rio-m3e/styles/navigation-bar.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-02.

## Examples

<script setup>
import HidingOnScroll from './demos/navigation-bar/HidingOnScroll.vue';
import Horizontal from './demos/navigation-bar/Horizontal.vue';
import Vertical from './demos/navigation-bar/Vertical.vue';
</script>

### Vertical items

In a compact window, as a phone's, each icon over its label, the destinations sharing the bar's width.

<Demo><Vertical /></Demo>

::: details Code
<<< ./demos/navigation-bar/Vertical.vue
:::

### Horizontal items, in a color

In a medium window, as a tablet's, each icon beside its label, the destinations together in the middle.

<Demo><Horizontal /></Demo>

::: details Code
<<< ./demos/navigation-bar/Horizontal.vue
:::

## Spec

### Variants and configurations

- "Navigation bars let people switch between UI views on smaller devices". They "Can contain 3-5 destinations of equal importance", and "Destinations don't change."
- M3 Expressive (May 2025): "A new flexible navigation bar was introduced to replace the baseline navigation bar. It's shorter and supports horizontal navigation items in medium windows." "Baseline navigation bar is no longer recommended".
- "In compact windows, navigation bars use vertical items. In medium windows, navigation bars should use horizontal items."
- For the web, the spec lists navigation bars as unavailable.

### Measurements

| Attribute                  | Vertical items                                          | Horizontal items                                                           |
| -------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| Container height           | 64dp                                                    | 64dp                                                                       |
| Active indicator           | 56dp wide, 32dp high, the icon in it                    | 40dp high, around the icon and the label                                   |
| Space around the indicator | 6dp above it; the label 4dp under it, then 6dp          | 12dp above and below                                                       |
| Inside the indicator       | —                                                       | 16dp each side, 4dp between icon and label                                 |
| Icon                       | 24dp                                                    | 24dp                                                                       |
| Label                      | label-medium                                            | label-medium                                                               |
| Width                      | "dynamically change width to equally fit the container" | "a fixed width, so extra space is added to the ends of the navigation bar" |

- "The navigation bar stretches the full window width." Between items, the tokens give no space (`md.comp.nav-bar.item.between-space`, 0).
- The guidelines page's figure of horizontal items, in its alt text: "Horizontal nav items have the same width in medium and expanded windows. Only the padding changes."

### Colors

| Element                 | Color                  |
| ----------------------- | ---------------------- |
| Container               | surface container      |
| Active indicator        | secondary container    |
| Active icon             | on secondary container |
| Active label            | secondary              |
| Inactive icon and label | on surface variant     |
| State layer             | on secondary container |

- Badges take the badge's colors. "Elevation: No shadow", from M2; the token's level 2 elevation comes with the surface container fill.

### States and behavior

- States: enabled, hovered (8% state layer), focused (10%), and pressed (10%).
- "The icon becomes filled and the active indicator expands from the center of the icon when switching between destinations."
- "Upon scroll, the navigation bar can appear or disappear."
- "Navigation bars can display badges in the upper right corners of the destination icon." "Badges overlap the icon in both vertical and horizontal navigation items".

### Accessibility

- "Initial focus lands directly on the first navigation item". The keyboard table: Tab, "Move between navigation items"; Space / Enter, "Selects the focused navigation item".
- "The accessibility label for a navigation item is typically the same as the destination name."

## Recommendations

- Use a navigation bar for "Three to five main pages in the product", on "Mobile or tablet only". Not for more than five destinations ("consider using tabs ... or hide the navigation behind a menu icon using a modal expanded navigation rail"), nor fewer than three ("use tabs").
- "Only use navigation bars for compact and medium breakpoints." In expanded windows and up, "Use a navigation rail instead."
- "Use vertical items in compact windows, like mobile"; "Use horizontal items in medium windows, like tablets".
- "All navigation items require a label text. It should be 1-2 words." "Don’t wrap or truncate text"; "Don’t shrink longer text to fit on a single line"; "Don’t remove the labels".
- "Use a filled icon for the active destination and outlined icons for inactive destinations. If an icon doesn’t have a filled version, apply semibold weight to the icon instead."
- "Use the active indicator only for the active destination". Don't use "multiple or low-contrast colors in a navigation bar".
- "The FAB should be right-aligned above the navigation bar"; "Don’t cover the navigation bar with a FAB". "Nav bars are always placed at the bottom of the window."
- "Navigation bar destinations have fixed positions. Don’t scroll them or modify their positions." Swiping across the screen doesn't navigate between destinations.
- "The active indicator animation should only apply on one axis to better represent a flat, shared plane."
- "Re-selecting the currently active destination should reset the scroll position to the top of the page."
- "Don’t hide the navigation bar on scroll when a screen reader is active."
- When the visible text is ambiguous, the accessibility label should say more, as "Music library" for Library.
- "When someone sets their device to show a larger text size, the navigation bar should grow vertically to accommodate larger labels while retaining the default padding. It’s okay for scaled text to wrap in navigation items."
- "Use a filled icon with a bold label for selected destinations. For unselected destinations use an outlined icon with a medium label."
- "In navigation bars, hide the badge once the destination has been selected", from the badge's guidelines.

## In Rio

### API

```vue
<RioNavigationBar v-model="destination" label="Main">
  <RioNavigationBarItem value="home" label="Home">
    <RioIcon :icon="{ type: 'svg', path: mdiHomeOutline }" />
    <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiHome }" /></template>
  </RioNavigationBarItem>
  <RioNavigationBarItem value="saved" label="Saved" :badge="3">
    <RioIcon :icon="{ type: 'svg', path: mdiBookmarkOutline }" />
    <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiBookmark }" /></template>
  </RioNavigationBarItem>
</RioNavigationBar>
```

| `RioNavigationBar` prop | Type                                                                 | Default                         |
| ----------------------- | -------------------------------------------------------------------- | ------------------------------- |
| `modelValue`            | `string \| number`: the active destination's `value`, with `v-model` | —                               |
| `layout`                | `'auto' \| 'vertical' \| 'horizontal'`: the items' layout, below     | `'auto'`                        |
| `label`                 | `string`: names the navigation                                       | —                               |
| `color`                 | `AccentColor`: a color of the theme, below                           | —                               |
| `hideOnScroll`          | `boolean`: hides as the content scrolls down, below                  | `false`                         |
| `scrollTarget`          | `HTMLElement`: what scrolls, for `hideOnScroll`                      | the document                    |
| `locale`                | `string`: the language of badges' counts                             | the provided one, or the page's |
| `messages`              | `Partial<NavigationBarMessages>`: replaces what a small badge says   | —                               |

The default slot of `RioNavigationBar` holds the destinations.

| `RioNavigationBarItem` prop | Type                                                                                                                                                                     | Default |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `label`                     | `string`: the destination's name                                                                                                                                         | —       |
| `value`                     | `string \| number`: the destination, in the bar's `v-model`                                                                                                              | —       |
| `href`                      | `string`: makes it a link                                                                                                                                                | —       |
| `badge`                     | `boolean \| number \| string \| ItemBadgeProps`: `true` for a small badge, a count or a label for a large one, or the badge's own `value`, `max`, `color`, and `variant` | —       |
| `color`                     | `AccentColor`: a color of the theme, below                                                                                                                               | —       |

Slots on `RioNavigationBarItem`: the default slot is the icon, outlined; `active-icon`, filled, takes its place while the destination is active. Attributes and listeners go to the `<a>` or the `<button>`, `class` and `style` to the `<li>`.

### Layout

- **The bar is a row of the app's layout, at the bottom of the window**: put it last in a column as high as the window, as in the examples, so it spans the window's width. The bar doesn't fix itself in place (Rio's choice): the layout keeps it on screen as the content scrolls. With `hideOnScroll`, give the column `overflow: clip`: the hiding bar goes down past the column's bottom, and the page would grow taller than the window by as much (784px in a 720px window) and scroll.
- **In wider windows, a [navigation rail](navigation-rail.md#in-compact-windows) takes its place**, as the guidelines ask. The app switches between the two, with one list of destinations drawing either; the rail's page shows how.
- **`layout="auto"`, the default, lays the items out by the window's width**: vertical in a compact window, narrower than 600px, the spec's compact breakpoint (section 8 of [foundations.md](../foundations.md)), and horizontal from there up, as the spec puts them (Rio's choice: Compose leaves it to the app). `layout="vertical"` and `layout="horizontal"` keep one of them whatever the width. The width is the window's, as the bar spans it.
- **Vertical items share the bar's width equally**, 6px from its top, their labels 4px under the indicators, and 4px in from each side of the item (Rio's choice: the figure draws none, and the tokens give no space between items, `item.between-space`; the 4px keeps the labels of neighbors apart). A label that doesn't fit its item wraps between words, and the bar grows with it, as it does under a larger text size.
- **Horizontal items are each as wide as the widest, with 24px each side of its indicator, and sit together in the middle of the bar** (Rio's choice: the spec gives them a fixed width, but no number, and its figure draws about 24px). They stay as wide however wide the window gets, as the spec has it; only the space at the ends grows. A label stays on one line. Compose spreads them over a share of the bar's width instead, from 60% for three to 90% for six, in code that isn't public.
- **When horizontal items don't fit the bar, they share it, and a label that doesn't fit its indicator ends with an ellipsis.** Assistive technology still reads the whole name.

  > **Deviation from a recommendation.** The guidelines ask for labels that are neither wrapped nor cut short: "Don’t wrap or truncate text". Rio wraps a vertical item's label and cuts a horizontal one's short when it doesn't fit, rather than letting it run over its neighbors or out of the bar. Keep labels to the guidelines' one or two words; with many destinations or long labels in a medium window, use `layout="vertical"`.

### Destinations

- **The active destination is the one whose `value` is the bar's `v-model`.** A press on another asks for its value: `v-model` changes, and the app's own `@click` runs after, as it does on the active destination, where the app can scroll its page back to the top, as the spec asks. The active destination is the current page to assistive technology (`aria-current="page"`).
- **`href` makes a destination a link**, followed with Enter or, as the spec lists Space for selecting, Space. With a router, give it the router's `href` and `navigate`, as for [the button's links](button.md#links).
- **The active destination's icon is `active-icon`'s**, as the spec fills it; without one, the default icon stays. Its label stays label-medium, in the weight the tokens give every label.

  > **Deviation from a recommendation.** The accessibility guidance asks for a bold label on the active destination: "Use a filled icon with a bold label for selected destinations." Rio keeps the tokens' weight, the same for every label (`md.comp.nav-bar.item.vertical.label-text.font` and `horizontal.label-text.font`, label-medium), as the specs page draws it; the active label's color and the filled icon mark it.

- **The active indicator expands from its middle**, along the line only, across the default spatial motion: from the icon's center for vertical items, as the spec describes, and from between the icon and the label for horizontal ones, as on the expanded [navigation rail](navigation-rail.md) (Rio's choice).
- **The whole item takes presses**; the state layer, the ripple, and the focus ring take the indicator's shape.

### Badges

- **`badge` puts one on the icon**, in either layout, as the guidelines place it: `true` for a small badge, a count or a short label for a large one, drawn by [the badge](badge.md), with its 999+ limit and the language's digits. Beside the icon, a large badge reaches over the start of the label, as the spec's own figure draws it. Given as an object, it takes the badge's own `value`, `max`, `color`, and `variant`: `:badge="{ value: 120, max: 99 }"` shows `99+`; with another color, keep the badge guidelines' 3:1 contrast in mind.
- **The app takes the badge away once its destination is chosen**, as the badge's guidelines ask, by leaving `badge` out.
- **Its text is read after the destination's name**: "Saved, 3", or "Explore, New notification" for a small badge (`newNotification` in the messages).

### Keyboard

- **Every destination stays in the tab order**, as the spec has Tab move between them.
- **The left and right arrow keys also move between the destinations**, the way the line goes, wrapping around at the ends, and Home and End go to the first and the last (Rio's choice, as on the navigation rail).
- **Space and Enter choose the focused destination**, as the spec lists, a link's too.

### Colors

- **The spec's colors**, above: the active label is secondary in either layout, as the color roles and the token (`md.comp.nav-bar.item.active.label-text.color`) give it. Compose draws a horizontal item's active label on secondary container, by a default marked as waiting for its token.
- **No shadow**, as the spec has it.
- **`color` takes a color of the theme in place of secondary and secondary container** (Rio's choice; section 7 of [foundations.md](../foundations.md)): the active indicator, icon, and label, and the state layer. On the bar it reaches every destination, and a destination's own `color` comes before it.
- **With a `color`, a horizontal item's active label takes the color's on-container role**, inside the indicator (Rio's choice), as a colored list item's control does. The color itself on its own container is a pairing the color roles advise against ("apply colors only in the intended pairs"), and it can all but vanish: tertiary on tertiary container is 1.15:1 in the default dark theme, error on error container 2.38:1 in the light one. Without a `color`, the label stays the spec's secondary, which reads well on secondary container.
- In forced colors mode, the active indicator keeps an outline, so the active destination stays visible (Rio's choice).

### Hiding on scroll

- **`hideOnScroll` takes the bar down off the window as the content scrolls down, and brings it back as the content scrolls up**, as the spec allows ("Upon scroll, the navigation bar can appear or disappear"). It follows the scroll pixel by pixel, and when the scrolling stops with the bar part way, it springs to the nearer end on `fast-spatial` (Rio's choice: the spec gives neither; Compose's bottom app bar does both with `exitAlwaysScrollBehavior`, on that spring). Under reduced motion, it settles at once. At the top of the content it is always in place. It follows the scroll target, the document unless `scrollTarget` gives an element: the window, or the body where the body scrolls itself, as an [app bar](app-bar.md#scrolling) follows it.
- **At the end of the content it is in place too, and comes back as the content reaches it** (Rio's choice): it hides only as far as the content can still scroll down with it in place. In a column, where its room goes to the content, only half that far, so it is back over the last two of its heights, at half the scroll's pace: a bar hidden further would end the content's overflow before its end, and the browser would pull the scroll position back.
- **It gives its room to the content as it goes**: a negative bottom margin as large as how far it went, so in the last row of a column, as above, the content above grows into its place, and a bar fixed at the bottom of the window moves down out of it. **A bar sticky at the bottom of what scrolls** (`position: sticky; bottom: 0`), last in an element that scrolls or in the document, keeps its room: a margin doesn't move it, so it goes down through its bottom inset instead, written on its style from the inset it has, and comes back at the end of the content at the scroll's pace, as a fixed bar does. Make the bar itself sticky: in a sticky element of the app's, as a sticky footer, it doesn't hide, as its margin goes to that element, which sticky doesn't move.
- **The element above takes the room as a row that fills the rest of the column does** (`flex: 1`, or a grid's `1fr`), as a `<main>` that scrolls, with the router's pages in it. Under one of a height of its own, as one set with `calc()`, the bar doesn't move at all, and beside one placed apart from it (`position: absolute`), it goes down but leaves its room empty. A bar in a fixed element of the app's, as a fixed footer, moves as a fixed bar does, and so comes back at the end of the content at the scroll's pace: its room would go to the footer alone.
- **The keyboard's focus in it brings it back, and so does a key pressed in it** (Rio's choice): a keyboard that reaches a hidden bar's destinations shows it again. The focus a click leaves on a destination doesn't keep it in view.

  > **Deviation from a recommendation.** The guidelines ask: "Don’t hide the navigation bar on scroll when a screen reader is active." A page can't tell whether a screen reader is on, so with `hideOnScroll` the bar hides either way. It comes back only when the DOM focus moves into it, as with Tab or a key pressed in it; whether a screen reader's virtual cursor, or a phone's swipe navigation, brings it back hasn't been checked. An app that knows its people use screen readers leaves `hideOnScroll` off.

- A [snackbar](snackbar.md) above the bar follows it down.

<Demo><HidingOnScroll /></Demo>

::: details Code
<<< ./demos/navigation-bar/HidingOnScroll.vue
:::

### Not yet

- **The baseline navigation bar**, 80dp high, which the spec no longer recommends.
- **The safe area**: the bar adds no padding for the phone's own navigation bar or gesture area below it (`env(safe-area-inset-bottom)`).

## Sources

- [M3 Navigation bar – Overview](https://m3.material.io/components/navigation-bar/overview)
- [M3 Navigation bar – Specs](https://m3.material.io/components/navigation-bar/specs), and the token data it loads (`/_dsm/data/dsdb-m3/2026-11-19_06-20-01/TOKEN_TABLE.52865380210a9b69.json`, `md.comp.nav-bar.*`)
- [M3 Navigation bar – Guidelines](https://m3.material.io/components/navigation-bar/guidelines)
- [M3 Navigation bar – Accessibility](https://m3.material.io/components/navigation-bar/accessibility)
- Implementation reference, not spec: Compose Material3 @ androidx `079e2e3`: [`ShortNavigationBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ShortNavigationBar.kt) (`ShortNavigationBar`, `ShortNavigationBarItem`, `ShortNavigationBarItemDefaults`)
- Compose's bottom app bar on scroll @ androidx `079e2e3`: [`ExitAlwaysScrollBehavior` and `settleAppBarBottom`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt#L2560-L2648), and its snap spring, [`BottomAppBarDefaults.snapAnimationSpec`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt#L2367-L2368) (fast spatial)
