# Bottom sheet

`RioBottomSheet` from `@rio-m3e/vue`, built on `createBottomSheet` and `attachBottomSheet` from `@rio-m3e/core` and `@rio-m3e/styles/sheet.css`. The modal bottom sheet is a `<dialog>` shown modally in the top layer, through `attachModal`, as a dialog is (see "Overlays" in [conventions.md](../conventions.md)). The standard bottom sheet isn't in yet. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-05.

## Examples

<script setup>
import Basic from './demos/bottom-sheet/Basic.vue';
import Tall from './demos/bottom-sheet/Tall.vue';
</script>

### Basic

A sheet of actions, as high as its content. Choose one, press the drag handle, press Escape, or click outside the sheet to close it.

<Demo><Basic /></Demo>

::: details Code
<<< ./demos/bottom-sheet/Basic.vue
:::

### Taller than half the window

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

- Heights: "To provide access to its top actions, the initial vertical position of modal bottom sheets is capped at 50% of the screen height." "Modal bottom sheets whose contents exceed 50% of the screen height can then be pulled across the full screen and scrolled internally to access their remaining items."
- "Bottom sheets can offer an expansion option where the sheet is fully raised and toggled between a collapsed and expanded state." "The drag handle can be dragged or selected to change the bottom sheet height."
- "If the bottom sheet has multiple preset heights but can’t use a drag handle, Material requires the inclusion of a single-pointer alternative to change height."
- "Modal bottom sheets appear when triggered by a user action, such as tapping a button or an overflow icon." They are dismissed by "Tapping a menu item or action within the bottom sheet", "Tapping the scrim", "Swiping the sheet down", or "Using a close affordance within the bottom sheet’s app bar, if available".
- Width: "In compact breakpoints, like mobile devices, bottom sheets extend across the width of a screen and are elevated above the primary content." "For larger screens with medium and expanded breakpoints, bottom sheets have a default max-width to prevent undesired layouts and awkward spacing. However, this can be overridden if needed."
- On Android, predictive back, in a figure's caption: "Bottom sheet detaches from the left and right edges of the screen to signal it will close".

### Accessibility

- "The top 48dp portion of the bottom sheet is interactive when user-initiated resizing is available and the drag handle is present."
- "The optional drag handle can be focused in the tab order and interacted with using non-touch inputs, such as keyboard or switch controls."
- Keyboard: Tab, "Focus lands on drag handle"; Space or Enter, "Toggles between available heights".
- "The accessibility role for the drag handle is “button.”"

## Recommendations

- From the accessibility page: people should be able to "Resize bottom sheets without having to rely on touch gestures". "Include a single-pointer alternative for any action that can be completed by dragging."
- "Use bottom sheets in compact and medium breakpoints". "Content should be additional or secondary (not the app’s main content)".
- "Use a modal bottom sheet as an alternative to inline menus or simple dialogs on mobile, especially when offering a long list of action items, or when items require longer descriptions and icons." "Modal bottom sheets are used in mobile apps only."
- "Use a standard bottom sheet to display content that complements the screen’s primary content, such as an audio player in a music app."
- "Sheets should be able to cycle through preset heights and close completely without dragging. Selecting the drag handle should toggle through preset heights or close the sheet, while selecting the scrim should always close the bottom sheet."
- "Drag handles should cycle the bottom sheet through available heights when selected. If a drag handle can’t be used, add a button to do this action."
- "Label only the drag handle."
- "Display a close affordance in a full-screen modal bottom sheet."
- A figure's caption: "Bottom sheets should be scrollable when their content exceeds the initial viewable height".
- In larger windows: "For more complex tasks and flows, consider using a non-transient surface such as a floating sheet." "On larger expanded breakpoints, like desktop, a bottom sheet can be swapped for a side sheet that shows similar content." The breakpoints page also swaps a bottom sheet for a menu (section 8 of [foundations.md](../foundations.md)).

## In Rio

### API

```vue
<RioButton @click="open = true">Share</RioButton>
<RioBottomSheet v-model:open="open" label="Share to">
  <RioList>
    <RioListItem @click="share('email')">Email</RioListItem>
  </RioList>
</RioBottomSheet>
```

| Prop         | Type                                                | Default                                 |
| ------------ | --------------------------------------------------- | --------------------------------------- |
| `open`       | `boolean`, with `v-model:open`                      | `false`                                 |
| `label`      | `string`: names the sheet                           | "Bottom sheet" (`messages.bottomSheet`) |
| `dragHandle` | `boolean`: shows the drag handle                    | `true`                                  |
| `locale`     | `string`: the language of its name and the handle's | the provided one, or the page's         |
| `messages`   | `Partial<SheetMessages>`: replaces them             | —                                       |

- Slot: `default`, the content: a list of actions, or anything else.
- Fallthrough attributes, such as `class` or `aria-label`, go to the `<dialog>`.
- **The modal bottom sheet only**, for now: the standard one, beside the page's content, is under Not yet.

### Opening and closing

- `open` is the app's while it binds it, and the sheet's own otherwise (see [State and `v-model`](../guide/getting-started.md#state-and-v-model)). Rio opens the `<dialog>` with `showModal()`: it sits in the top layer above a scrim, the `scrim` color at 32%, and the rest of the page is inert.
- **Escape and a click on the scrim ask to close it**, and so do a drag down past its lowest height and a press on the drag handle of an expanded sheet (below). Escape is Rio's choice, as the spec's dialogs close on it: the sheet's own ways to dismiss it, and its keyboard table, leave it out.
- **Asking to close sets `open` to false** (`update:open`). With `v-model:open`, the sheet closes. An app that keeps `open` true, with `:open` and an `@update:open` of its own, turns the closing down: the sheet stays open, and one dragged down goes back to its height. There is no `cancel` event, as a dialog has, to tell why.
- **An action in the sheet closes it through the app**, by setting `open`, as the examples do.
- As with a dialog ([dialog.md](dialog.md#opening-and-closing)): a click on the scrim while a menu opened from the sheet is open closes only that menu; clicks and presses in the sheet stay in it; **the content renders only while the sheet is open**, until the closing motion ends; and the page behind doesn't scroll. Each opening starts the content at its top.

### Heights

- **A sheet has two heights: partly expanded, with half the window showing, and expanded, with all of it.** A sheet taller than half the window opens partly expanded, as the spec caps it "at 50% of the screen height"; a shorter one opens expanded, and has only that height. Rio measures it again as its content or the window changes size.
- **Expanded, it is as high as its content, up to 72px short of the window's top, or 56px in a window wider than 640px**, as the measurements give. At that height, its content scrolls.
- **Without the drag handle (`:drag-handle="false"`), it opens expanded, however tall it is** (Rio's choice): only a drag could change its height then, and the spec requires a single-pointer alternative for that. A touch swipe down on its content still closes it.

### The drag handle

- **A button, 32×4px on on-surface-variant, in the middle of a 48px row at the top of the sheet**, 22px above and below it, taking presses 48px wide and high, with the focus ring for the keyboard.
- **A press, Enter, or Space expands a partly expanded sheet, and closes an expanded one** (Rio's choice, as Compose's `ModalBottomSheet` does). An expanded sheet goes back to partly expanded only by dragging. MDC-Android's handle instead cycles between the heights on a tap, and closes the sheet on a double tap.

  > **Deviation from the spec.** The accessibility page's keyboard table has Space and Enter toggle "between available heights", and the page would have drag handles "cycle the bottom sheet through available heights": an expanded sheet would go back to partly expanded. Rio closes it, as the guidelines allow ("toggle through preset heights or close the sheet"), so one control both expands the sheet and closes it, without dragging.

- **Its name says what a press does**: "Expand bottom sheet" while the sheet is partly expanded, and "Dismiss bottom sheet" otherwise (`messages.expand` and `messages.dismiss`; Rio's choice, after Compose's internal strings for the same actions).

### Dragging

- **With the drag handle, the top 48px drag the sheet with any pointer, a mouse too**, as the accessibility page makes "The top 48dp portion" interactive. **The content drags it by touch or pen**: while partly expanded, up or down; while expanded, only down, and only while the content is scrolled to its top. The content's `touch-action` leaves those moves to the sheet (`pan-x`, or `pan-x pan-down` while expanded), and content scrolled from its top keeps every touch for scrolling. A mouse on the content selects text, as elsewhere on the page.
- A drag starts after the pointer moves 8px, so a press on the handle stays a press. **The sheet follows the pointer**, no higher than expanded.
- **Caught while it moves, rising or settling, it is dragged from where it shows.** While it closes, it can't be caught.
- **Let go, faster than 125px a second, it goes on to the next height the way it was moving**, or closes when moving down from its lowest height. **Slower, it goes back to where it started, unless it moved more than 56px**: then to the height nearest where it is, of those past where it started, which may be closed (Rio's choice: the thresholds of Compose's internal `BottomSheetDefaults.PositionalThreshold`, 56dp, and `VelocityThreshold`, 125dp a second).
- When the browser takes the pointer, as for a gesture of its own, the sheet goes back to where it started.
- As each opening starts the content at its top, a touch there drags an expanded sheet down again, however far the content had scrolled the time before.

### Focus and keyboard

- **Opening focuses the drag handle**, the first element in the sheet, as the keyboard table has Tab land on it. The browser does this; without the handle, it focuses the first element in the content that takes the focus. Closing returns the focus to where it was before, usually the button that opened the sheet.
- **Tab and Shift+Tab go round the sheet**, as in a dialog.

### Assistive technology

- **The sheet is a dialog named by `label`, or "Bottom sheet"** (`messages.bottomSheet`; Rio's choice, after Compose's pane title for the sheet).

  > **Deviation from a recommendation.** The accessibility page says "Label only the drag handle." A dialog needs a name of its own for a screen reader to announce as it opens, so Rio names the sheet too.

- The drag handle is a button, as the spec gives it, named by what a press does.

### Layout

- **At the bottom of the window, as wide as it up to 640px, and centered.** Its container is surface container low, with its top corners extra large (28px), at level 1. Its text is on-surface, where the content doesn't set its own (Rio's choice, as Compose's public default, `contentColorFor` the container, gives it).

  > **Deviation from the spec.** The measurements give the sheet "Full width, up to max-width 640dp", and, in a window wider than 640dp, 56dp side margins. The two don't fit together: just past 640dp, 56dp margins would narrow the sheet to under 530dp, and in a wide window they would let it grow past 640dp. The drawing puts the 56dp beside a 640dp sheet, as room left around it. Rio centers the sheet at up to 640px wide, as Compose (`BottomSheetDefaults.SheetMaxWidth`) and MDC-Android (`material_bottom_sheet_max_width`) do, so in a window from 641px to 751px wide, less than 56px is left at its sides.

- **The content scrolls once the sheet reaches its most height**, and stops at its ends rather than moving on to the page (`overscroll-behavior: contain`). Below it, the content keeps room for the bottom safe area (`env(safe-area-inset-bottom)`), for a page that draws under it.
- **A `RioList`'s items show the sheet's container**, rather than the list's surface; a selected one keeps its own (Rio's choice, as in a search view).
- In forced colors mode, the sheet has an outline, and the handle is drawn in the text color.

### Motion

- **The sheet rises from below the window on `default-spatial`, and closes back down on `fast-spatial`** (Rio's choice: the spec gives the sheet no motion). After a drag, it moves on from where it was let go, on `default-spatial`, and closing after a drag goes on from there too. The scrim fades in on `default-effects` and out on `fast-effects`.
- **Its container goes on 64px below the window**, a shadow in its color, so a spring that rises past its place leaves no gap under the sheet (Rio's choice, as Compose stretches its sheet for the same reason, with its internal `verticalScaleUp`).
- Under reduced motion the sheet moves at once; the scrim still fades.
- Where the browser can't keep a closing `<dialog>` in the top layer (the `overlay` property), the sheet closes at once, as a dialog does.

### Values and their sources

- The container's color, shape, and elevation, and the drag handle's color and size, come from the spec's tokens (`md.comp.sheet.bottom.*`, and Compose's `SheetBottomTokens.kt`). The margins and the handle's padding come from the spec page's measurements.
- The scrim is the `scrim` color at 32% (Compose's `ScrimTokens.kt`, and `BottomSheetDefaults.ScrimColor`).
- The thresholds of a drag, the handle's press, the names of the sheet and the handle, and the container below the window follow Compose's internal code, as Rio's choice; the spec gives none of them. The text color follows Compose's public `ModalBottomSheet` default.

### Not yet

- **The standard bottom sheet**, beside the page's content, without a scrim, and with a peek height.
- **Swapping it for a [side sheet](side-sheet.md) in an expanded window**, as the guidelines suggest. An app can render either, by the window's width (`breakpointQuery` from `@rio-m3e/vue`, section 8 of [foundations.md](../foundations.md)).
- **Predictive back**, an Android gesture.

## Sources

- [M3 Bottom sheets – Overview](https://m3.material.io/components/bottom-sheets/overview)
- [M3 Bottom sheets – Specs](https://m3.material.io/components/bottom-sheets/specs), its measurement drawing, and its token data (`md.comp.sheet.bottom.*`)
- [M3 Bottom sheets – Guidelines](https://m3.material.io/components/bottom-sheets/guidelines)
- [M3 Bottom sheets – Accessibility](https://m3.material.io/components/bottom-sheets/accessibility)
- Compose Material3 @ androidx `079e2e3`: [`SheetDefaults.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt#L530-L611) (`BottomSheetDefaults`: public `SheetMaxWidth`, `ScrimColor`, and `DragHandle`; internal `PositionalThreshold` and `VelocityThreshold`, and [`verticalScaleUp`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt#L771-L800)), [`ModalBottomSheet.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ModalBottomSheet.kt#L104) (public: `contentColor`, `contentColorFor(containerColor)` by default), [`BottomSheet.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/BottomSheet.kt#L359-L400) (internal: the drag handle's press and its strings, and the pane title), and the token files [`SheetBottomTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SheetBottomTokens.kt) and [`ScrimTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ScrimTokens.kt)
- Material Components for Android, [`lib/java/com/google/android/material/bottomsheet`](https://github.com/material-components/material-components-android/tree/master/lib/java/com/google/android/material/bottomsheet): `BottomSheetDragHandleView.java` (a tap cycles the heights; a double tap hides the sheet), and `res/values/dimens.xml` and `styles.xml` (`material_bottom_sheet_max_width`, 640dp, centered)
