# Bottom sheet

`RioBottomSheet` from `@rio-m3e/vue`, built on `createBottomSheet` and `attachBottomSheet` from `@rio-m3e/core` and `@rio-m3e/styles/sheet.css`. A standard bottom sheet, the default, rises from a place at the bottom of the app's layout, over the page's content, which stays in reach. A modal one (`modal`) is a `<dialog>` shown modally in the top layer, through `attachModal`, as a dialog is (see "Overlays" in [conventions.md](../conventions.md)). Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-10.

## Examples

<script setup>
import Basic from './demos/bottom-sheet/Basic.vue';
import Standard from './demos/bottom-sheet/Standard.vue';
import Tall from './demos/bottom-sheet/Tall.vue';
</script>

### Standard

An album's tracks, in a sheet at the bottom of an app's column. Choose an album to open it at its preview, which shows the album's name. Drag its top up, or press the drag handle, to raise it over the albums; with the keyboard, Tab into its tracks. Raised to the column's top, the collapse button takes it back.

<Demo><Standard /></Demo>

::: details Code
<<< ./demos/bottom-sheet/Standard.vue
:::

### Modal

A sheet of actions, as high as its content. Choose one, press the drag handle, press Escape, or click outside the sheet to close it.

<Demo><Basic /></Demo>

::: details Code
<<< ./demos/bottom-sheet/Basic.vue
:::

### Modal, taller than half the window

The sheet opens with half the window showing. Drag its top up, or press the drag handle, to expand it; press the handle again to close it. On a touch screen, the list drags it too.

<Demo><Tall /></Demo>

::: details Code
<<< ./demos/bottom-sheet/Tall.vue
:::

## Spec

### Variants

| Variant  | Use                                                                                                                                                                                                                  |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard | "Standard bottom sheets co-exist with the screen’s main UI region and allow for simultaneously viewing and interacting with both regions, especially when the main UI region is frequently scrolled or panned."      |
| Modal    | "Like dialogs, modal bottom sheets appear in front of app content, disabling all other app functionality when they appear, and remaining on screen until confirmed, dismissed, or a required action has been taken." |

- "Modal bottom sheets are above a scrim while standard bottom sheets don't have a scrim. Besides this, both variants of bottom sheets have the same specs."
- Anatomy: the container, a drag handle (optional), and the scrim (modal only). "A container is the only required element of a bottom sheet." It can hold list items, dividers, and media.
- "Bottom sheet containers hold all bottom sheet elements. Their size is determined by the space those elements occupy."
- Since M2: "Shape: Bottom sheets have a 28dp top corner radius"; "Layout: New max-width of 640dp and an optional drag handle with an accessible 48dp hit target".
- For the web, the spec lists bottom sheets as unavailable.

### Measurements

| Attribute                           | Value                                     |
| ----------------------------------- | ----------------------------------------- |
| Width                               | full width, up to 640dp                   |
| Height                              | variable                                  |
| Top margin                          | 72dp; 56dp in a window wider than 640dp   |
| Start and end margins               | 56dp in a window wider than 640dp         |
| Container shape                     | 28dp top corners (corner-extra-large-top) |
| Drag handle                         | 32×4dp, centered, 22dp above and below    |
| Drag handle target, and the top row | 48dp                                      |

- "Bottom sheets span the full window width up to 640dp. When the window width exceeds 640dp, bottom sheets adjust to have a top margin of 56dp and side margins of 56dp."
- The measurement drawing, of a larger window, draws a 640dp sheet with 56dp on each side and 72dp above it; its description gives 56dp above.

### Color

| Element         | Role                        |
| --------------- | --------------------------- |
| Container       | surface container low       |
| Drag handle     | on surface variant          |
| Scrim           | scrim                       |
| Focus indicator | secondary, 3dp, 2dp outside |

- The container is at elevation level 1, modal or standard (`md.comp.sheet.bottom.docked.modal.container.elevation`, `docked.standard.container.elevation`).
- The token table also lists a drag handle opacity of 0.4 and a surface tint layer color, each marked deprecated. The color section gives the handle on surface variant, and Compose's public `BottomSheetDefaults.DragHandle` draws it in that color, without the opacity.

### Behavior

- Heights of a standard sheet: "A bottom sheet can have preset positions from full-screen height to preview", in a figure's caption. "At full-screen height, standard bottom sheets contain a collapse icon in an app bar to return to their initial position. Standard bottom sheets can contain supplementary content that continues below the screen, such as location information over a map."
- That figure's video shows a standard sheet over a map resting at two heights: its preview, with its drag handle, its title, and the start of its content showing, and the full screen's height, under the map's search bar. Rising to the top, its drag handle fades out. The video's still image shows the sheet at the top, a collapse icon before its title, with the status bar above them.
- Heights of a modal sheet: "To provide access to its top actions, the initial vertical position of modal bottom sheets is capped at 50% of the screen height." "Modal bottom sheets whose contents exceed 50% of the screen height can then be pulled across the full screen and scrolled internally to access their remaining items."
- "Bottom sheets can offer an expansion option where the sheet is fully raised and toggled between a collapsed and expanded state." "The drag handle can be dragged or selected to change the bottom sheet height."
- "If the bottom sheet has multiple preset heights but can’t use a drag handle, Material requires the inclusion of a single-pointer alternative to change height."
- "Bottom sheets can be dismissed in order to interact with the main content". "Modal bottom sheets appear when triggered by an action, such as tapping a button or an overflow icon." They are dismissed by "Tapping a menu item or action within the bottom sheet", "Tapping the scrim", "Swiping the sheet down", or "Using a close affordance within the bottom sheet’s app bar, if available".
- Width: "At a compact breakpoint, like on mobile devices, bottom sheets extend across the width of a screen and are elevated above the primary content." "For larger screens at medium and expanded breakpoints, bottom sheets have a default max-width to prevent undesired layouts and awkward spacing. However, this can be overridden if needed."
- On Android, predictive back, in a figure's caption: "Bottom sheet detaches from the left and right edges of the screen to signal it will close".

### Accessibility

- "The top 48dp portion of the bottom sheet is interactive when user-initiated resizing is available and the drag handle is present."
- "The optional drag handle can be focused in the tab order and interacted with using non-touch inputs, such as keyboard or switch controls."
- Keyboard: Tab, "Focus lands on drag handle"; Space or Enter, "Toggles between available heights".
- "The accessibility role for the drag handle is button."

## Recommendations

- From the accessibility page: people should be able to "Resize bottom sheets without having to rely on touch gestures". "Include a single-pointer alternative for any action that can be completed by dragging."
- "Use bottom sheets at compact and medium breakpoints". "Content should be secondary, and not the product’s main content".
- "Use a modal bottom sheet as an alternative to inline menus or simple dialogs on mobile, especially when offering a long list of action items, or when items require longer descriptions and icons." "Modal bottom sheets are used in mobile apps only."
- "Use a standard bottom sheet to display content that complements the screen’s primary content, such as an audio player in a music app."
- "Sheets should be able to cycle through preset heights and close completely without dragging. Selecting the drag handle should toggle through preset heights or close the sheet, while selecting the scrim should always close the bottom sheet."
- "Drag handles should cycle the bottom sheet through available heights when selected. If a drag handle can’t be used, add a button to do this action."
- "Label only the drag handle."
- "Display a close affordance in a full-screen modal bottom sheet."
- A figure's caption: "Bottom sheets should be scrollable when their content exceeds the initial viewable area".
- In larger windows: "For more complex tasks and flows, consider using a non-transient surface such as a floating sheet." "At expanded breakpoints and larger, like on desktop, a bottom sheet can be swapped for a side sheet that shows similar content." The breakpoints page also swaps a bottom sheet for a menu (section 8 of [foundations.md](../foundations.md)).

## In Rio

### API

```vue
<!-- Standard: the last row of the app's column, below its main area -->
<div class="app">
  <RioAppBar headline="Albums" />
  <main class="main">…</main>
  <RioBottomSheet v-model:open="playing" headline="Now playing">…</RioBottomSheet>
</div>

<!-- Modal -->
<RioButton @click="open = true">Share</RioButton>
<RioBottomSheet v-model:open="open" modal label="Share to">
  <RioList>
    <RioListItem @click="share('email')">Email</RioListItem>
  </RioList>
</RioBottomSheet>
```

| Prop            | Type                                                                              | Default                                 |
| --------------- | --------------------------------------------------------------------------------- | --------------------------------------- |
| `open`          | `boolean`, with `v-model:open`                                                    | `false`                                 |
| `detent`        | `'preview' \| 'partial' \| 'expanded'`: its height, with `v-model:detent` (below) | its lower height                        |
| `modal`         | `boolean`: over the page, above a scrim, rather than with it                      | `false`                                 |
| `headline`      | `string`: the title, in a row below the drag handle, which names it               | —                                       |
| `label`         | `string`: names the sheet, where it has no headline                               | "Bottom sheet" (`messages.bottomSheet`) |
| `previewHeight` | `number`: how much of a standard sheet its preview shows, in px                   | `56`                                    |
| `dragHandle`    | `boolean`: shows the drag handle                                                  | `true`                                  |
| `locale`        | `string`: the language of its name and its buttons'                               | the provided one, or the page's         |
| `messages`      | `Partial<SheetMessages>`: replaces them                                           | —                                       |

- Slots: `default`, the content, which scrolls; `bar`, the app's own row in place of the headline's, given `fullHeight`, `collapsible`, and `collapse` (below); `collapse-icon`, in place of the registered `collapse-sheet` icon (see [Icons](../guide/icons.md)).
- Fallthrough attributes, such as `class` or `aria-label`, go to the root: the standard sheet's place, or the modal one's `<dialog>`.
- **Standard is the default**; `modal` makes it modal.

### Placing a standard sheet

- **The sheet's root is its place at the bottom of what holds it, as high as its preview while open.** The sheet rises from the root's bottom **over what is above it, up to the top of the root's parent**, which is its room. What it covers keeps its size.
- **An app puts it in one of three ways**, as it would an app bar:
  - **The last row of a flex column, as in the example**: the column as high as the window, its main area `flex: 1` with `overflow: auto`, so the main area scrolls, and makes room for the preview. The sheet rises up to the column's top, over the app bar too.
  - **`position: fixed`**, with `inset-inline: 0` and `inset-block-end: 0`, on a class of the app's: at the bottom of the window, over the page, up to the window's top. In an ancestor that holds fixed elements itself, as one with a `transform` or a `filter` does, it is at that ancestor's bottom instead, up to its top.
  - **`position: absolute`**, with the same, in an element with a position of its own: at that element's bottom, up to its top.
- **Rio measures the room** as the sheet opens, and again as the sheet, its parent, or the window changes size.
- **What of the sheet is below the root doesn't show, and gives what holds it nothing more to scroll**: the root clips it, with its layout contained (`contain: layout`). **So an app's own element with `position: fixed`, in the sheet, is placed against the root rather than the window, and clipped with it.** Rio's menus, tooltips, and other pop-ups open in the browser's top layer, which neither reaches.
- **The root stacks what it holds by itself**, over the elements before it. Rio's components keep their own stacking inside, so none of them draws over the sheet; **an app's own element with a `z-index`, in what the sheet rises over, needs the sheet's root to have a higher one.**
- Closed, the root has no height, shows nothing, and is out of reach (`inert`). Its content stays rendered, so it keeps its state between openings.

### Opening and closing

- `open` is the app's while it binds it, and the sheet's own otherwise (see [State and `v-model`](../guide/getting-started.md#state-and-v-model)).
- **A standard sheet doesn't close itself**: dragged down, it stops at its preview (Rio's choice, as Compose's public `rememberStandardBottomSheetState` skips the hidden state by default, `skipHiddenState = true`). The app closes it by setting `open`, from a button in the sheet or elsewhere, as the example's Stop does.
- **The page stays in reach while a standard sheet is open**: it doesn't hold the focus, doesn't take Escape, and doesn't stop the page from scrolling. Each opening starts its content at its top, at its preview.
- **Rio opens a modal sheet with `showModal()`**: the `<dialog>` sits in the top layer above a scrim, the `scrim` color at 32%, and the rest of the page is inert.
- **Escape and a click on the scrim ask to close a modal sheet**, and so do a drag down past its lowest height and a press on the drag handle of an expanded sheet (below). Escape is Rio's choice, as the spec's dialogs close on it: the sheet's own ways to dismiss it, and its keyboard table, leave it out.
- **Asking to close sets `open` to false** (`update:open`). With `v-model:open`, the sheet closes. An app that keeps `open` true, with `:open` and an `@update:open` of its own, turns the closing down: the sheet stays open, and one dragged down goes back to its height. There is no `cancel` event, as a dialog has, to tell why.
- **An action in the sheet closes it through the app**, by setting `open`, as the examples do.
- **`modal` can change while the sheet is open**: it moves between the page and the top layer, still open, at the height it opens at (see Heights): with `detent`, the height it was at, a standard sheet's preview being a modal one's partly expanded height and the other way round, and without, its lower one. Its content renders anew as it does, so input that isn't bound to the app's state starts over. **The focus stays with it**: the focus that was in the sheet goes to the new sheet's first element, as the drag handle, and closing it then still gives the focus back to the element that opened it.
- As with a dialog ([dialog.md](dialog.md#opening-and-closing)), for a modal sheet: a click on the scrim while a menu opened from the sheet is open closes only that menu; clicks and presses in the sheet stay in it; **the content renders only while the sheet is open**, until the closing motion ends; and the page behind doesn't scroll. Each opening starts the content at its top.

### Heights

- **A standard sheet has two heights: its preview, with `previewHeight` px of it showing, and expanded, with all of it**, as high as its content up to its room. It opens at its preview, unless `detent` says otherwise. **The preview shows 56px by default** (Rio's choice: Compose's public `BottomSheetDefaults.SheetPeekHeight`), the drag handle's row; with a headline, 96px shows its row too, as in the example.
- **A modal sheet has two heights: partly expanded, with half the window showing, and expanded, with all of it.** A sheet taller than half the window opens partly expanded, as the spec caps it "at 50% of the screen height", unless `detent` says otherwise; a shorter one opens expanded, and has only that height.
- **An expanded modal sheet is as high as its content, up to 72px short of the window's top, or 56px in a window wider than 640px**, as the measurements give. At that height, its content scrolls.
- **A standard sheet with no more than its preview to show has only the expanded height**, as its preview would show all of it; its drag handle is disabled.
- **Without the drag handle (`:drag-handle="false"`), a sheet opens expanded, however tall it is, and has only that height** (Rio's choice): only a drag could change its height then, and the spec requires a single-pointer alternative for that. A touch swipe down on a modal sheet's content still closes it.
- Rio measures the heights again as the content or the window changes size.
- **`detent` is the height the sheet is at, with `v-model:detent`** (`BottomSheetDetent`): `'preview'` or `'expanded'` on a standard sheet, `'partial'` or `'expanded'` on a modal one. Closed, it is the height the sheet opens at, and closing leaves it as it is, so a sheet opens again where the person left it. Without a value, it is the lower height.
- **Without `detent`, the height is the sheet's own**: it opens at its lower height each time, and `@update:detent` alone reports each height it goes to. With the prop alone, as `detent="expanded"`, the sheet opens at it, and what the person changes shows until the prop changes, as with any state (see [State and `v-model`](../guide/getting-started.md#state-and-v-model)).
- **A height the sheet can't take isn't remembered in how it behaves**: the sheet is at its lower height, or expanded where it has only that. That is the other variant's height, as `'partial'` on a standard sheet, which Rio warns of in the console, or one the sheet doesn't have, as a short modal sheet's `'partial'`, which depends on the content and the window. As the sheet opens, and as the app sets such a height while it is open, the sheet reports the height it is at instead (`update:detent`), which sets the app's ref to it.
- **A height the sheet loses while open isn't reported**, as its drag handle goes, its content shrinks, or `previewHeight` grows: it shows expanded, `detent` stays as it was, and the sheet goes back to it as the height comes back.

  ```vue
  <!-- Opens again at the height the person left it at -->
  <RioBottomSheet v-model:open="playing" v-model:detent="detent" headline="Now playing">
    …
  </RioBottomSheet>
  ```

### Full height

- **A standard sheet expanded to the top of its room is at its full height**, as the spec's "full-screen height": a sheet whose content fills its room, as the example's.
- **The drag handle fades out and goes out of reach, and a collapse button goes before the headline**, in its row, as the spec's "collapse icon in an app bar to return to their initial position", its video, and its still image show. The button takes the sheet back to its preview. It is a standard icon button, 40px with a 48px target, named "Collapse bottom sheet" (`messages.collapse`; Rio's choice, after Compose's internal string for the drag handle's same action), with the `collapse-sheet` icon, or the `collapse-icon` slot. Its icon sits 16px from the start, 12px before the headline.
- **A sheet with one height, as one without the drag handle, has no collapse button at its full height**: it has no preview to go back to.
- **The top 48px stay, empty**, so the content doesn't jump as the handle goes, and they still drag the sheet (Rio's choice: the still image has the status bar there).
- **Its top corners are square** (Rio's choice, as MDC-Android's `BottomSheetBehavior` takes the corners off an expanded sheet that reaches the top of the screen, `shouldRemoveExpandedCorners`).
- **The focus on the drag handle goes to the collapse button as the handle gives way, and back** as the sheet leaves its full height.
- **The `bar` slot puts the app's own row in place of the headline's**, as an app bar of its own, which drags the sheet too. Without a collapse button of the sheet's own, it gets `fullHeight`, whether the sheet is at its full height, `collapsible`, whether it is there with its preview to go back to, where the sheet's own collapse button would show, and `collapse`, which takes it back to its preview, for a button of the app's.

  ```vue
  <RioBottomSheet v-model:open="open" label="Directions">
    <template #bar="{ collapsible, collapse }">
      <RioIconButton v-if="collapsible" label="Collapse" @click="collapse">…</RioIconButton>
      <h2>Directions</h2>
    </template>
    …
  </RioBottomSheet>
  ```

### Headline

- **`headline` is an `<h2>` in title large, in a 48px row below the drag handle's**, 16px from the sides, at every height. It names the sheet (`aria-labelledby`). Without it, `label` names the sheet, or else "Bottom sheet" (`messages.bottomSheet`; Rio's choice, after Compose's pane title for the sheet).
- **The headline's row drags the sheet too**, with any pointer, as the top 48px do.

### The drag handle

- **A button, 32×4px on on-surface-variant, in the middle of a 48px row at the top of the sheet**, 22px above and below it, taking presses 48px wide and high, with the focus ring for the keyboard.
- **A press, Enter, or Space toggles a standard sheet between its preview and expanded**, as the keyboard table has it toggle "between available heights", and as Compose's `BottomSheetScaffold` does for a sheet that skips the hidden state.
- **On a modal sheet, it expands a partly expanded sheet, and closes an expanded one** (Rio's choice, as Compose's `ModalBottomSheet` does). An expanded modal sheet goes back to partly expanded only by dragging. MDC-Android's handle instead cycles between the heights on a tap, and closes the sheet on a double tap.

  > **Deviation from the spec.** The accessibility page's keyboard table has Space and Enter toggle "between available heights", and the page would have drag handles "cycle the bottom sheet through available heights": an expanded modal sheet would go back to partly expanded. Rio closes it, as the guidelines allow ("toggle through preset heights or close the sheet"), so one control both expands the sheet and closes it, without dragging.

- **Its name says what a press does**: "Expand bottom sheet" at the lower height, and, expanded, "Collapse bottom sheet" on a standard sheet and "Dismiss bottom sheet" on a modal one (`messages.expand`, `messages.collapse`, and `messages.dismiss`; Rio's choice, after Compose's internal strings for the same actions).

### Dragging

- **With the drag handle, the top 48px drag the sheet with any pointer, a mouse too**, as the accessibility page makes "The top 48dp portion" interactive, and so does the headline's row, or the app's own. **The content drags it by touch or pen**: at the lower height, up or down; expanded, only down, and only while the content is scrolled to its top. The content's `touch-action` leaves those moves to the sheet (`pan-x`, or `pan-x pan-down` while expanded), and content scrolled from its top keeps every touch for scrolling. A mouse on the content selects text, as elsewhere on the page.
- **At the lower height, a wheel, the keyboard, or whatever else scrolls the content down raises the sheet to expanded first**, as a touch does; the content scrolls from there. At the lower height, its end is below the window's edge, or below a standard sheet's place, where no scroll would bring it into sight (Rio's choice: the spec has a sheet whose content is long "pulled across the full screen and scrolled internally to access their remaining items"; Compose's sheet takes a person's scroll down before its content does, in its [`onPreScroll`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt#L631-L644), in code that isn't public). A wheel down raises it in place of scrolling; a wheel an element in the content takes for its own (`preventDefault()`), or one with a modifier key, Shift included, leaves it. The app's own scroll of the content down, as `scrollTo()`, raises it too (Rio's choice: Compose's sheet leaves a scroll from code to its content).
- A drag starts after the pointer moves 8px, so a press on the handle stays a press. **The sheet follows the pointer**, no higher than expanded; **a standard sheet no lower than its preview**.
- **Caught while it moves, rising or settling, it is dragged from where it shows.** While a modal sheet closes, it can't be caught.
- **Let go, faster than 125px a second, it goes on to the next height the way it was moving**, or a modal sheet closes when moving down from its lowest height. **Slower, it goes back to where it started, unless it moved more than 56px**: then to the height nearest where it is, of those past where it started, which may be closed for a modal sheet (Rio's choice: the thresholds of Compose's internal `BottomSheetDefaults.PositionalThreshold`, 56dp, and `VelocityThreshold`, 125dp a second).
- When the browser takes the pointer, as for a gesture of its own, the sheet goes back to where it started.
- As each opening starts the content at its top, a touch there drags an expanded sheet down again, however far the content had scrolled the time before.

### Focus and keyboard

- **A standard sheet is in the page's tab order**, after what comes before it. Opening it doesn't move the focus.
- **The focus from the keyboard on an element its lower height doesn't show raises the sheet to expanded**, a standard sheet's preview or a modal one partly expanded, as Tab moves into its content (Rio's choice, as MDC-Android's `autoExpandOnRequestChildRectangleOffscreen`, on by default, expands a collapsed sheet when an element below the screen takes the focus from the keyboard). A click or a tap doesn't raise it, nor focus the page gives by script without the keyboard.
- **The focus moving on to an element outside takes a standard sheet back to its preview**, if the focus raised it and nothing has moved it since, as a drag or the drag handle (Rio's choice: MDC-Android leaves it expanded). The focus lost as the window loses it, or as its element goes, doesn't count.
- **Closing a standard sheet with the focus in it gives the focus back to the element outside it that had it last**, as the button that opened it (Rio's choice, as for a [standard side sheet](side-sheet.md#standard): the closed sheet is out of reach, and the focus would otherwise drop to the page).
- **Opening a modal sheet focuses the drag handle**, the first element in the sheet, as the keyboard table has Tab land on it. The browser does this; without the handle, it focuses the first element in the content that takes the focus. Closing returns the focus to where it was before, usually the button that opened the sheet. **Tab and Shift+Tab go round a modal sheet**, as in a dialog.

### Assistive technology

- **A standard sheet is a `complementary` landmark** (`role="complementary"`), named as the sheet is, which assistive technology lists with the page's other landmarks, as the spec's standard sheet "complements the screen’s primary content". Closed, it is out of reach.
- **A modal sheet is a dialog named by its headline, `label`, or "Bottom sheet"**.

  > **Deviation from a recommendation.** The accessibility page says "Label only the drag handle." A landmark or a dialog needs a name of its own for a screen reader to announce, so Rio names the sheet too.

- The drag handle is a button, as the spec gives it, named by what a press does.

### Layout

- **As wide as its place, or the window, up to 640px, and centered.** Its container is surface container low, with its top corners extra large (28px), at level 1. Its text is on-surface, where the content doesn't set its own (Rio's choice, as Compose's public default, `contentColorFor` the container, gives it).

  > **Deviation from the spec.** The measurements give the sheet "Full width, up to max-width 640dp", and, in a window wider than 640dp, 56dp side margins. The two don't fit together: just past 640dp, 56dp margins would narrow the sheet to under 530dp, and in a wide window they would let it grow past 640dp. The drawing puts the 56dp beside a 640dp sheet, as room left around it. Rio centers the sheet at up to 640px wide, as Compose (`BottomSheetDefaults.SheetMaxWidth`) and MDC-Android (`material_bottom_sheet_max_width`) do, so in a window from 641px to 751px wide, less than 56px is left at its sides.

- **A modal sheet sits at the bottom of the window.**
- **Swapping it for a [side sheet](side-sheet.md) in an expanded window or a wider one is the app's** (Rio's choice: the guidelines suggest it under adaptive design, as a choice of which component to render). An app renders either by the window's width, as ``matchMedia(`(width >= ${BREAKPOINT_WIDTHS.expanded}px)`)``, with `BREAKPOINT_WIDTHS` from `@rio-m3e/vue` (section 8 of [foundations.md](../foundations.md)).
- **The content scrolls once the sheet reaches its most height**, and stops at its ends rather than moving on to the page (`overscroll-behavior: contain`). Below it, the content keeps room for the bottom safe area (`env(safe-area-inset-bottom)`), for a page that draws under it.
- **A `RioList`'s items show the sheet's container**, rather than the list's surface; a selected one keeps its own (Rio's choice, as in a search view).
- In forced colors mode, the sheet has an outline, and the handle is drawn in the text color.

### Motion

- **A standard sheet rises from below its place on `default-spatial` as the root grows to its preview, while what is above makes room**, and closes back down the same way (Rio's choice: the spec gives the sheet no motion). It moves between its heights on `default-spatial`, its corners square off on it at the full height, and its drag handle fades on `default-effects`. It hides once it has closed.
- **A modal sheet rises from below the window on `default-spatial`, and closes back down on `fast-spatial`** (Rio's choice). The scrim fades in on `default-effects` and out on `fast-effects`.
- After a drag, the sheet moves on from where it was let go, on `default-spatial`, and a modal sheet's closing after a drag goes on from there too.
- **A modal sheet's container goes on 64px below the window**, a shadow in its color, so a spring that rises past its place leaves no gap under the sheet (Rio's choice, as Compose stretches its sheet for the same reason, with its internal `verticalScaleUp`).
- Under reduced motion the sheet moves at once; the scrim still fades.
- Where the browser can't keep a closing `<dialog>` in the top layer (the `overlay` property), a modal sheet closes at once, as a dialog does.

### Values and their sources

- The container's color, shape, and elevation, and the drag handle's color and size, come from the spec's tokens (`md.comp.sheet.bottom.*`, and Compose's `SheetBottomTokens.kt`). The margins and the handle's padding come from the spec page's measurements.
- The scrim is the `scrim` color at 32% (Compose's `ScrimTokens.kt`, and `BottomSheetDefaults.ScrimColor`).
- The preview's 56px is Compose's public `BottomSheetDefaults.SheetPeekHeight`, and a standard sheet that doesn't close itself follows Compose's public `rememberStandardBottomSheetState`.
- The thresholds of a drag, the handle's press, the names of the sheet and its buttons, and the modal container below the window follow Compose's internal code, as Rio's choice; the spec gives none of them. The text color follows Compose's public `ModalBottomSheet` default.
- The raise as the keyboard's focus moves into what the preview hides, and the square corners at the full height, follow MDC-Android's public `BottomSheetBehavior` options, as Rio's choice.

### Not yet

- **More heights for a standard sheet**, between its preview and its full height, as the spec's "preset positions from full-screen height to preview" allow.
- **Predictive back**, an Android gesture.

## Sources

- [M3 Bottom sheets – Overview](https://m3.material.io/components/bottom-sheets/overview)
- [M3 Bottom sheets – Specs](https://m3.material.io/components/bottom-sheets/specs), its measurement drawing, and its token data (`md.comp.sheet.bottom.*`)
- [M3 Bottom sheets – Guidelines](https://m3.material.io/components/bottom-sheets/guidelines), and its video of a standard sheet's preset positions
- [M3 Bottom sheets – Accessibility](https://m3.material.io/components/bottom-sheets/accessibility)
- Compose Material3 @ androidx `079e2e3`: [`SheetDefaults.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt#L530-L611) (`BottomSheetDefaults`: public `SheetMaxWidth`, `SheetPeekHeight`, `ScrimColor`, and `DragHandle`; internal `PositionalThreshold` and `VelocityThreshold`, and [`verticalScaleUp`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt#L771-L800)), [`BottomSheetScaffold.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/BottomSheetScaffold.kt#L227-L232) (public: `rememberStandardBottomSheetState`, `skipHiddenState = true` by default; internal: [the drag handle's press and its strings](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/BottomSheetScaffold.kt#L387-L407)), [`ModalBottomSheet.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ModalBottomSheet.kt#L104) (public: `contentColor`, `contentColorFor(containerColor)` by default), [`BottomSheet.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/BottomSheet.kt#L359-L400) (internal: the drag handle's press and its strings, and the pane title), and the token files [`SheetBottomTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SheetBottomTokens.kt) and [`ScrimTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ScrimTokens.kt)
- Material Components for Android, [`lib/java/com/google/android/material/bottomsheet`](https://github.com/material-components/material-components-android/tree/master/lib/java/com/google/android/material/bottomsheet): `BottomSheetDragHandleView.java` (a tap cycles the heights; a double tap hides the sheet), and `res/values/dimens.xml` and `styles.xml` (`material_bottom_sheet_max_width`, 640dp, centered); and, @ `67afef0`, [`BottomSheetBehavior.java`](https://github.com/material-components/material-components-android/blob/67afef0e27938ac5bba2d51e4fb0a6420a971eb8/lib/java/com/google/android/material/bottomsheet/BottomSheetBehavior.java#L1324-L1341) (public: `setAutoExpandOnRequestChildRectangleOffscreen`, on by default, and [`setShouldRemoveExpandedCorners`](https://github.com/material-components/material-components-android/blob/67afef0e27938ac5bba2d51e4fb0a6420a971eb8/lib/java/com/google/android/material/bottomsheet/BottomSheetBehavior.java#L1545-L1556))
