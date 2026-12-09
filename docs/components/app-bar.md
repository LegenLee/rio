# App bar

`RioAppBar` from `@rio-m3e/vue`, built on `createAppBar` and `attachAppBar` from `@rio-m3e/core` and `@rio-m3e/styles/app-bar.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-02.

## Examples

<script setup>
import Flexible from './demos/app-bar/Flexible.vue';
import Overflow from './demos/app-bar/Overflow.vue';
import ScrollBehavior from './demos/app-bar/ScrollBehavior.vue';
import ScrollBehaviorColumn from './demos/app-bar/ScrollBehaviorColumn.vue';
import Scrolling from './demos/app-bar/Scrolling.vue';
import Search from './demos/app-bar/Search.vue';
import Small from './demos/app-bar/Small.vue';
</script>

### Small, at the start and centered

<Demo column><Small /></Demo>

::: details Code
<<< ./demos/app-bar/Small.vue
:::

### Medium flexible and large flexible

<Demo column><Flexible /></Demo>

::: details Code
<<< ./demos/app-bar/Flexible.vue
:::

### Content scrolled under it

<Demo><Scrolling /></Demo>

::: details Code
<<< ./demos/app-bar/Scrolling.vue
:::

### Search app bar

A search in place of the headline. Its bar opens the search view, under it in a wider window and over the whole window in a compact one.

<Demo column><Search /></Demo>

::: details Code
<<< ./demos/app-bar/Search.vue
:::

### Collapsing or hiding on scroll

Collapsing, the medium flexible bar turns small as the content scrolls down, and back at the top. Hiding, it goes up with the content and comes back as the content scrolls up. Here the bar is sticky at the top of what scrolls.

<Demo column><ScrollBehavior /></Demo>

::: details Code
<<< ./demos/app-bar/ScrollBehavior.vue
:::

### Collapsing or hiding above what scrolls

The bar in a row of the app's layout, above the element that scrolls: it gives its room to the content as it goes.

<Demo column><ScrollBehaviorColumn /></Demo>

::: details Code
<<< ./demos/app-bar/ScrollBehaviorColumn.vue
:::

### Trailing buttons in an overflow menu

Two of the four actions in a compact window, all of them from the medium one up, and fewer still where the bar has no room for them.

<Demo><Overflow /></Demo>

::: details Code
<<< ./demos/app-bar/Overflow.vue
:::

## Spec

### Variants and configurations

- "Four variants: Search app bar, small, medium flexible, large flexible". The baseline medium and large app bars "are no longer recommended in M3 Expressive, and should be replaced with medium flexible and large flexible app bars". The center-aligned app bar is "Merged into small", as its centered-text configuration.
- Text alignment: "Text labels, including supporting text, can be aligned to the leading edge or centered", the leading edge by default.
- For the web, the spec lists app bars as unavailable.
- **Search app bar**: "The new search app bar supports icons inside and outside the search bar, and centered text. It opens the search view component when selected." "Search app bars have a search field instead of heading text". Its configurations: "A leading element and a trailing element outside search"; "A leading element, a trailing element inside search, and a trailing element outside search"; "A leading element and two trailing elements outside search". "The default search component tokens are used in the search app bar." See [search.md](search.md).

### Anatomy and measurements

A container, a leading button, a headline, a subtitle, and trailing elements. It "can be customized to include" an image or logo, a subtitle, and a filled icon button.

| Attribute                  | Small        | Medium flexible            | Large flexible             |
| -------------------------- | ------------ | -------------------------- | -------------------------- |
| Height                     | 64dp         | 112dp; 136dp with subtitle | 120dp; 152dp with subtitle |
| Headline                   | title-large  | headline-medium            | display-small              |
| Subtitle                   | label-medium | label-large                | title-medium               |
| Padding at the ends        | 4dp          | 4dp                        | 4dp                        |
| Space between icon buttons | 0            | 0                          | 0                          |

- The container's shape is `corner-none`, at elevation level 0.
- The measurement drawings: the buttons in 48dp places, 4dp from the ends, an avatar 32dp in one. In a small bar, the headline 4dp after the leading button and 4dp before the trailing ones. In the flexible bars, the buttons in a row 8dp from the top, and the headline 16dp from the start edge and 12dp above the bottom.
- "The medium flexible and large flexible app bars hug the text contents, so they are taller when a subtitle is visible".

### Search app bar

| Part                         | Value                                                     |
| ---------------------------- | --------------------------------------------------------- |
| Container                    | 64dp high                                                 |
| Leading and trailing buttons | 48dp places, 4dp from the ends, side by side              |
| Search container             | 56dp high, corner full, 8dp from the buttons on each side |
| Hinted text                  | body large, on-surface-variant; centered, or 24dp in      |
| Search container color       | surface container; surface container highest on scroll    |
| Avatar                       | 32dp                                                      |

- "The search container of the search app bar should fill 100% of the space between leading and trailing app bar elements until it reaches 312dp. Then, it should only grow further to fill 50% of that space." The video beside it measures the search at 292 with 292 of space, at 312 with 476, and at "312 (50%)" with 624: it stays at 312 until that is half of the space.
- The measurement drawing centers the hinted text in a search with no icon inside, and starts it 24dp in, in one with a microphone inside.
- Values are from the tokens (`md.comp.app-bar.search.*`, `md.comp.app-bar.small.search.*`) and the measurement drawing.

### Colors

| Element        | Color                                |
| -------------- | ------------------------------------ |
| Container      | surface; surface container on scroll |
| Leading button | on-surface                           |
| Headline       | on-surface                           |
| Subtitle       | on-surface-variant                   |
| Trailing icons | on-surface-variant                   |

"All app bars share the same color roles. On scroll, the container changes color to surface container." The token for the container's elevation on scroll is level 2, though the overview says "On scroll: No drop shadow, instead a color fill creates separation from content", setting it against M2, where "Elevation and a drop shadow raise the top app bar".

### Accessibility

- "Focus should initially land on the leading button, since it’s the first interactive element of the app bar." Tab moves to the next element; Space or Enter activates it.
- "The accessibility label for a title should be the same as the content within the title." Icon buttons are labeled by the action they take.

## Recommendations

- "Use an app bar to provide content and actions related to the current page, such as page navigation actions, headlines, images, and 1–2 essential actions." "App bars should only have one action, two if necessary"; more go in a toolbar. "Avoid placing an overflow menu in the app bar when possible."
- To emphasize the primary action, make its icon button filled or tonal, perhaps wide. "Avoid using multiple filled or tonal buttons."
- Small: "Use in dense layouts or when a page is scrolled." Medium flexible: "Use to display a larger headline." Large flexible: "Use to emphasize the headline of the page."
- "Use straight corners for app bars", "Always use the default height of the app bar, and make it span the full width of the window."
- The leading button navigates: "A menu icon, which opens a modal expanded navigation rail", or "A back arrow, which returns to the previous screen".
- "Don’t truncate the headline text." "Don’t wrap text in a small app bar"; a long headline goes in a medium flexible or large flexible app bar, on two lines at most.
- "Up to two icon buttons can be placed after the headline", the most used first. "If changing the icon button color style to filled or tonal, only use one icon button."
- "App bars should initially be the same color as the background, then fill with a contrasting color on scroll". The bar can stay at all times, or hide and reappear while scrolling. Medium flexible and large flexible app bars can transform into small ones when scrolled, and "should remain small until the page is scrolled back to the top."

- **Search app bar**: "Use on home pages when search is key to the product." "Search bars should always include the word Search", as "Search inbox". It can have up to two trailing icons with an avatar on mobile, and up to four on large screens. "Don't transform app bars into a search app bar."

## In Rio

### API

```vue
<RioAppBar headline="Inbox">
  <template #leading><!-- a Back or menu icon button --></template>
  <template #trailing><!-- up to two icon buttons --></template>
</RioAppBar>
<RioAppBar variant="large-flexible" headline="Photos" subtitle="Last week" align="center" />
```

| Prop             | Type                                                                           | Default                            |
| ---------------- | ------------------------------------------------------------------------------ | ---------------------------------- |
| `variant`        | `'small' \| 'medium-flexible' \| 'large-flexible' \| 'search'`                 | `'small'`                          |
| `align`          | `'start' \| 'center'`                                                          | `'start'`; `'center'` for `search` |
| `headline`       | `string`                                                                       | —                                  |
| `subtitle`       | `string`                                                                       | —                                  |
| `headingLevel`   | `1` to `6`                                                                     | `1`                                |
| `scrolled`       | `boolean`                                                                      | the scroll target's                |
| `scrollBehavior` | `'pinned' \| 'hide' \| 'collapse'`: what it does as the content scrolls, below | `'pinned'`                         |
| `scrollTarget`   | `HTMLElement`                                                                  | the document                       |
| `overflow`       | `boolean`: the trailing buttons that don't fit go into a menu, below           | `false`                            |
| `maxItems`       | `number`: with `overflow`, the most trailing buttons that show                 | —                                  |

- **Slots**: `leading` and `trailing` for the buttons; `headline` and `subtitle` in place of the props, as for a logo; `search` for a search app bar's `RioSearch`; `more-icon` for the overflow menu's button's icon.
- **The `headline` slot is for text, an image, or a logo**: keep links and other interactive elements out of it. A collapsing bar (`scrollBehavior="collapse"`) renders it twice, the headline itself and a copy beside the buttons, and its slot prop `copy` tells the two apart (`false` for the headline, `true` for the copy): leave ids, and anything else that must exist once, out of the copy.
- **Markup** (Rio's choice): the root is a `<header>`, and the headline an `<h1>`, or the heading at `headingLevel`, so the page's title is in the document's outline. The subtitle is a `<p>`.

### Scrolling

- **The container fills with surface container while content is scrolled under it**: `attachAppBar` watches the scroll target, the document unless `scrollTarget` gives an element, and the bar turns at the first pixel scrolled from the top and back. The color changes on the default effects curve (Rio's choice). `scrolled` sets it instead, as for an app that knows better, or for a bar that isn't at the top of the page, as in the first two examples here, which take `scrolled: false`.
- **The color fill, without a shadow**, as the overview says, though the token gives level 2. Compose's public `TopAppBarDefaults.topAppBarColors()` likewise only changes the container's color on scroll (`scrolledContainerColor`).
- **Without `scrollTarget`, the bar follows the document, which scrolls in the window, or in the body where the body scrolls itself**: the root's overflow isn't visible and the body is a scroll container as high as the window, as with `html { overflow: hidden }` and `body { height: 100vh; overflow: auto }`. The bar listens to both, and follows whichever is scrolled from its top (Rio's choice). The root or the body, given as `scrollTarget`, stands for the document too: the window's scroll events come to neither element, and with the root's overflow visible, the body's own goes to the window, which scrolls. A [navigation bar](navigation-bar.md), a [toolbar](toolbar.md), and a [FAB](fab.md) follow the document the same way.
- **Where it sits is the app's** (Rio's choice): a row of the app's layout above the element that scrolls, as an app whose router shows its pages in that element has it; sticky at the top of what scrolls, with `position: sticky; top: 0` and a `z-index` such as 1, as in the examples; or fixed at the top of the window over the document. Sticky without a `z-index`, content the page positions itself, such as a card with `position: relative`, scrolls over the bar rather than under it. Rio's components keep their own layers to themselves, so they stay under a bar with a `z-index` of 1 or more.

### Hiding and collapsing

- **Both follow the scroll target**, from any of the places the bar sits in:
  - **Above what scrolls**, in the page's flow, as a row of the app's layout, **the bar gives its room to the content as it goes**, as a [navigation bar](navigation-bar.md) does at the bottom of a column: a negative bottom margin as large as how far it went, so the element that scrolls grows into it, its content following the bar's bottom edge. That element takes the room as a row that fills the rest of a column does (`flex: 1`, or a grid's `1fr`): one of a height of its own, as `calc(100% - 112px)`, goes up with the bar and leaves the room at its end, and one placed apart from it (`position: absolute`) takes none, leaving a gap under the bar. While the bar goes, the content goes up with the room as well as with the scroll, twice as fast as the scroll moves it (Rio's choice: Compose's bar takes the scroll before the content does, through nested scrolling, which a browser doesn't offer a page: its scroll behaviors' [`onPreScroll`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt#L3415-L3498), in code that isn't public). Where the content can't scroll that far, the bar goes only as far as leaves it room to scroll: a collapsing bar, half as far as the content scrolls with the bar in place. A hiding bar goes up past the top of its column, which clips it (`overflow: clip`) where it isn't at the top of the window.
  - **Sticky at the top of what scrolls**, the bar keeps its room, and the content scrolling under it shows in what it leaves, as fast as the scroll moves it. Collapsing, it goes first in what scrolls, as the collapse goes by how far the content is scrolled from its top.
  - **Fixed at the top of the window**, over the document (`position: fixed`), the bar keeps its room as when sticky, and the content scrolls under it. The app keeps the content clear of the bar, as with a top padding as high as the bar is: 112dp for a medium flexible bar with a line of headline, and more with a subtitle or more lines. So does a bar in an element of the app's out of the page's flow, as a fixed header, to which the room would go alone.

  ```vue
  <!-- A column as high as the window: display: flex; flex-direction: column; height: 100dvh -->
  <div class="app">
    <RioAppBar
      variant="medium-flexible"
      headline="Notes"
      scroll-behavior="collapse"
      :scroll-target="main"
    />
    <!-- What scrolls, the rest of the column: flex: 1; overflow: auto -->
    <main ref="main">
      <RouterView />
    </main>
  </div>
  ```

- **`scrollBehavior="hide"` takes the bar up with the content as it scrolls down, and brings it back as it scrolls up**, anywhere on the page: it follows the scroll pixel by pixel, and when the scrolling stops with the bar part way, it springs to the nearer end on `default-effects` (Rio's choice: the spec gives neither; Compose's `enterAlwaysScrollBehavior` does both, on that spring). At the top of the content it is always in place. It moves with the `translate` property: place the bar with `transform` or `inset`, not `translate`.
- **`scrollBehavior="collapse"` turns a flexible bar small as the content scrolls down from its top, and keeps it small until the content is back at the top**, as the spec says ("They should remain small until the page is scrolled back to the top") and as Compose's `exitUntilCollapsedScrollBehavior` does. The text row goes up with the content, under the buttons' row, and fades out; the bar's bottom edge goes up with the content to the buttons' row; and a copy of the headline fades in beside the buttons, in title-large, as a small bar's, near the end (Rio's choice, after Compose's private `TwoRowsTopAppBar`, on the curve of its internal `TopTitleAlphaEasing`, `cubic-bezier(.8, 0, .8, .15)`). When the scrolling stops part way, the content scrolls on to the nearer end, with the browser's smooth scroll, unless the content can't scroll that far: the same end as Compose's bar reaches with its spring (Rio's choice). A small bar has nothing to collapse, and stays (`'pinned'`).
- **A collapsing bar sticky in what scrolls fills with surface container once it has collapsed** (Rio's choice): until then its bottom edge goes up with the content, and nothing is under it. Above what scrolls, the content goes under its bottom edge from the first pixel scrolled, and it fills then. Compose fills it as it collapses, on an accelerating curve.
- **The copy of the headline is hidden from assistive technology** (`aria-hidden`, `inert`): a screen reader reads the headline itself, the page's heading, whether it shows or not. The headline itself stays in reach as it fades out, so a link in the `headline` slot would take the focus while it can't be seen: keep the slot to text, an image, or a logo.
- **The keyboard's focus in a hidden bar brings it back**, and so does a key pressed in it, so a keyboard reaching its buttons sees them; the focus a click leaves doesn't keep it in view. Under reduced motion, it settles at once.
- `attachAppBar` drives them through `--rio-app-bar-offset`, how far the bar has gone, and for collapsing `--rio-app-bar-collapsed`, the share of the way, and `--rio-app-bar-collapsed-title`, the copy's opacity, written on the root's style as the content scrolls (`primitives/scroll-follow` in `@rio-m3e/core`). Above what scrolls, `--rio-app-bar-room` is the room it has given, its negative bottom margin: an app's own bottom margin on the bar takes its place.

### Layout

- **Small**: one row. An icon button in the leading or trailing slot, in a `RioTooltip` or not, takes a 48dp place, 4dp of margin each side of its 40dp container; other content, as an avatar, should take 48dp too. The headline starts 4dp after the leading button, or 16dp from the edge without one (Rio's choice: the flexible bars' 16dp), and ends 4dp before the trailing buttons. The headline and subtitle stay on one line, ending in an ellipsis if they don't fit.
- **Medium flexible and large flexible**: the buttons in a 64dp row, and the headline and subtitle in a row of their own under it, 16dp from the edges and 12dp above the bottom, wrapping as they need; the bar grows with them, and with one line it has the spec's height.
- **Centered**: the text in the middle of the whole bar, whatever the buttons beside it, pushed aside if it would run into them.

### Overflow menu

- **`overflow` moves the trailing buttons that don't fit into a menu**, which a "More options" button at the end opens, as the guidelines allow ("Resizing may cause actions at the trailing edge of the app bar to collapse into an overflow menu at smaller breakpoints. These actions become visible again at larger sizes") and as Compose's `AppBarRow` does. It works as a toolbar's does ([toolbar.md](toolbar.md#overflow-menu)): each button takes its place in the menu by its label and icon, and a choice clicks it.
- **The buttons come before the headline**, whatever the alignment (Rio's choice, as Compose's private `TopAppBarMeasurePolicy` measures the actions before the title): the headline gives way first, ending in an ellipsis, and buttons go into the menu only once it has no room left. The leading button stays. The guidelines' "smaller breakpoints" are the app's, with **`maxItems`** set from the window's width, as in the example and as Compose's sample sets `maxItemCount`. The guidelines also ask to "Avoid placing an overflow menu in the app bar when possible": a toolbar is the place for many actions.

  > **Deviation from a recommendation.** The guidelines say "Don’t truncate the headline text." With `overflow`, Rio shortens the headline before it moves a button into the menu, so the actions stay a press away. Keep the headline short, and set `maxItems` for narrow windows, so the buttons go into the menu before the headline runs out of room.

- Centered, the text stays in the middle of the bar while it has room there, and is pushed aside, between the buttons, once it hasn't, as without the menu and as Compose's centered title is.
- **A search app bar's search comes before its buttons** (Rio's choice): the buttons go into the menu before the search has less than half of the room past the leading button, or 312dp, whichever is less, the width past which its own rule stops filling the room. Half, rather than all of 312dp, leaves a window of 360dp and up the spec's two trailing icons and an avatar beside the search.

### Search app bar

```vue
<RioAppBar variant="search">
  <template #leading><!-- a menu icon button --></template>
  <template #search>
    <RioSearch v-model="query" v-model:open="open" placeholder="Search notes">…</RioSearch>
  </template>
  <template #trailing><!-- an avatar or icon buttons --></template>
</RioAppBar>
```

- **`variant="search"` shows the `search` slot in place of the headline and subtitle**, and its bar opens the search view, as the spec asks ("Selecting the search bar should open the search view component"), docked under it from 600px up and over the window below that. The slot holds a [`RioSearch`](search.md).
- **A search app bar has no heading**: `headline` and `subtitle` are left out, so the page doesn't get its title from the bar. Give the page a heading of its own, visually hidden if need be. Without a `search` slot it is an empty 64dp bar.
- **The app bar dresses the search as the tokens give it**: its bar on surface container, and on surface container highest while content is scrolled under the app bar, as the app bar fills with surface container; its own search icon left out, as none of the spec's configurations has one; and its text centered, or with `align="start"` 24dp in, as the measurement drawing has both. **A search app bar centers by default** (Rio's choice: the video and the drawing without icons inside the search do). A `leading` slot of the app's own inside the search stays, and so does its `trailing` slot, the spec's "trailing element inside search". Compose's `AppBarWithSearch` draws the search bar on surface container high instead; Rio follows the tokens.
- **The search is 8dp from the buttons, and as wide as the spec's rule, as its video measures it**: all the room between them up to 312dp, then 312dp until that is half of the room, then half of it, `min(100%, max(312px, 50%))`, in the middle. It isn't held to the search bar's 360dp least width, which would override the rule between 312dp and 360dp. It stops at the search bar's 720dp (Rio's choice: the rule names no most, and the search specs give the bar's). Compose's keeps the search bar's 360dp to 720dp instead.
- `scrollBehavior="hide"` hides it as for a small bar; it doesn't collapse.

### Not yet

- **The safe area**: the bar adds no padding for a phone's status bar above it (`env(safe-area-inset-top)`).

## Sources

- [M3 App bars – Overview](https://m3.material.io/components/app-bars/overview)
- [M3 App bars – Specs](https://m3.material.io/components/app-bars/specs), its measurement drawings for the small, medium flexible, and large flexible app bars, and the token data it loads (`/_dsm/data/dsdb-m3/2026-11-19_06-20-01/TOKEN_TABLE.07341534518f78d0.json` and `TOKEN_TABLE.3ec622835c7987b5.json`, `md.comp.app-bar.*`)
- [M3 App bars – Guidelines](https://m3.material.io/components/app-bars/guidelines)
- [M3 App bars – Accessibility](https://m3.material.io/components/app-bars/accessibility)
- Compose Material3 `SearchBar.kt` @ androidx [079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SearchBar.kt#L542-L665): `AppBarWithSearch`, its layout, and its colors
- Compose Material3 @ androidx `079e2e3`: [`AppBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt) (`TopAppBarDefaults`, and the private `TopAppBarMeasurePolicy`, which measures the actions before the title)
- Compose's overflow menu @ androidx `079e2e3`: [`AppBarRow.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarRow.kt) (`AppBarRow` and its `maxItemCount`) and [`AppBarDsl.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarDsl.kt) (`AppBarScope`'s `clickableItem`, `toggleableItem`, and `customItem`, and `AppBarOverflowIndicator`)
- Compose's scroll behaviors @ androidx `079e2e3`: [`EnterAlwaysScrollBehavior`, `ExitUntilCollapsedScrollBehavior`, and `settleAppBar`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt#L3400-L3590), the snap spring [`TopAppBarDefaults.snapAnimationSpec`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt#L1539-L1540) (default effects), and the collapsing two-row bar's titles, [`TwoRowsTopAppBar`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt#L2782-L2920), with `TopTitleAlphaEasing`
