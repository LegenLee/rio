# Side sheet

`RioSideSheet` from `@rio-m3e/vue`, built on `createSideSheet` and `attachSideSheet` from `@rio-m3e/core` and `@rio-m3e/styles/sheet.css`. A standard side sheet sits beside the page's content; a modal one is a `<dialog>` shown modally in the top layer, through `attachModal`, as a dialog is (see "Overlays" in [conventions.md](../conventions.md)). Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-05.

## Examples

<script setup>
import Modal from './demos/side-sheet/Modal.vue';
import Standard from './demos/side-sheet/Standard.vue';
</script>

### Standard

The Filters button opens the sheet beside the content, which makes room for it, and closes it again. Save, Cancel, and the close button close it too.

<Demo><Standard /></Demo>

::: details Code
<<< ./demos/side-sheet/Standard.vue
:::

### Modal

Over the page, above a scrim. The close button, Escape, or a click on the scrim closes it.

<Demo><Modal /></Demo>

::: details Code
<<< ./demos/side-sheet/Modal.vue
:::

## Spec

### Variants

| Variant  | Use                                                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard | "Standard side sheets display content that complements the screen’s primary content. They remain visible while people interact with primary content." |
| Modal    | "They can display the same kinds of content as standard side sheets, but must be dismissed in order to interact with the underlying content."         |

- "Side sheets have a fixed width and typically span the height of the screen." "Their dimensions depend on how the app’s layout is subdivided into UI regions." "Side sheets have a default width, but can be resized depending on the needs of the layout."
- Anatomy of a standard side sheet: a divider (optional), the headline, the container, and the close icon button. Of a modal side sheet: a back icon button (optional), the headline, the container, the close icon button, a divider (optional), action buttons (optional), and the scrim.
- "Side sheets can contain a back icon for navigation". "People can navigate to another region within the sheet".
- Since M2: "Right-to-left (RTL) language support with left side sheet"; "Shape: Modal side sheets have a 16dp corner radius".
- For the web, and for Compose, the spec lists side sheets as unavailable; MDC-Android has them.

### Measurements

| Attribute                              | Value                                                     |
| -------------------------------------- | --------------------------------------------------------- |
| Width                                  | 256dp; max 400dp                                          |
| Height                                 | 100%                                                      |
| Start and end padding                  | 24dp                                                      |
| Start padding with a back icon (modal) | 16dp                                                      |
| Between the top elements               | 12dp                                                      |
| Bottom actions                         | 72dp high, 16dp top padding, 24dp bottom padding, at left |
| Margins, detached                      | 16dp                                                      |
| Modal container shape                  | 16dp at the start corners (corner-large-start)            |
| Standard container shape; detached     | 0dp; 16dp (corner-large)                                  |

- The width, the height, and the shapes are the tokens' (`md.comp.sheet.side.docked.container.width`, `.height`, `.shape`, `docked.modal.container.shape`, `detached.container.shape`); the rest are the measurement tables'.
- The measurement drawings put the headline 24dp from the start and from the top, 12dp before the close icon, and the close icon 24dp from the end. With a back icon, the icon sits 16dp from the start, and the headline 12dp after it.
- The table's bottom actions, 72dp high with 16dp above the buttons and 24dp below, leave 32dp for them, where a button is 40dp high.

### Color and type

| Element                      | Standard                        | Modal                 |
| ---------------------------- | ------------------------------- | --------------------- |
| Container                    | surface                         | surface container low |
| Headline                     | on surface variant, title large | the same              |
| Back and close icons         | on surface variant              | the same              |
| Divider                      | outline                         | the same              |
| Actions' label, state layers | primary                         | the same              |
| Focus indicator              | secondary, 3dp, 2dp outside     | the same              |

- Elevation: level 0 standard, level 1 modal.
- The divider's color is the token's (`md.comp.sheet.side.docked.divider.color`, outline); the standard side sheet's color section names outline variant for it.
- The actions' tokens give their label and state layers primary, at 0.08 hovered and 0.1 focused and pressed.

### Behavior

- "When a standard side sheet opens, the body area shrinks to accommodate the sheet’s width while maintaining a margin on the body’s trailing edge."
- "Side sheets can vertically scroll independent of the rest of the UI." "This allows their scroll position and content to persist while the page is scrolled, and vice versa." "Side sheets cannot scroll horizontally."
- Right to left, a figure's caption: "Side sheet elements are reversed in RTL languages".
- A figure's caption: "Modal side sheets on smaller screens can transition to standard side sheets at larger screen sizes".
- On Android, predictive back: "The side sheet detaches from the top and bottom edges of the screen to signal it will close".

### Accessibility

- People should be able to "dismiss the side sheet using assistive technology".
- "Material requires that a close affordance, such as a close icon button, is always present within a side sheet."
- "Actions within a side sheet can be focused by tab order using a keyboard or switch control."
- Keyboard: Tab, "Focus lands on (non-disabled) icon button"; Space or Enter, "Activates the (non-disabled) icon button".
- "The accessibility role for a side sheet is Dialog."

## Recommendations

- "Standard side sheets are supplementary surfaces used mostly in medium to expanded breakpoints, like tablet and desktop." Common uses: "Displaying a list of actions that affect the screen’s primary content, such as filters", and "Displaying supplemental content and features".
- "Modal side sheets are preferred in compact breakpoints, like mobile, due to limited screen size."
- "Place side sheets along the edge of the screen, usually on the right side to avoid interference with any navigational components on the left edge. They can be slightly inset by 16dp." "Don’t inset a side sheet from the screen edges far beyond the recommended margin."
- "In right-to-left (RTL) languages, side sheets should appear on the left edge of the window with all elements reversed."
- "Because the primary content behind or beside a side sheet is always visible, it’s important to provide affordances for leaving a side sheet and returning to the primary content." "A close icon button is highly recommended, increases accessibility, and makes focused side sheets easier to close."
- Action buttons, as Save, Edit, or Download: "Use elevation, fill, and tone to call attention to specific actions." Use a divider to separate "Action buttons from content", and "User-generated content from system-generated content".
- "Don’t allow horizontal scrolling or lay out the side sheet in a way that suggests horizontal scrolling."

## In Rio

### API

```vue
<RioSideSheet v-model:open="open" headline="Filters">
  <label><RioCheckbox v-model:selected="inStock" />In stock</label>
  <template #actions>
    <RioButton @click="save">Save</RioButton>
    <RioButton variant="outlined" @click="open = false">Cancel</RioButton>
  </template>
</RioSideSheet>
```

| Prop         | Type                                                      | Default                         |
| ------------ | --------------------------------------------------------- | ------------------------------- |
| `open`       | `boolean`, with `v-model:open`                            | `false`                         |
| `modal`      | `boolean`: over the content, above a scrim, not beside it | `false`                         |
| `headline`   | `string`: the title, which names the sheet                | —                               |
| `backButton` | `boolean`: shows a back button before the headline        | `false`                         |
| `locale`     | `string`: the language of its buttons' names and its own  | the provided one, or the page's |
| `messages`   | `Partial<SheetMessages>`: replaces them                   | —                               |

- Slots: `default`, the content, which scrolls; `actions`, buttons below the content, as Save and Cancel; `back-icon` and `close-icon`, in place of the registered `back` and `close` icons (see [Icons](../guide/icons.md)).
- Event: `back`, with the click's `MouseEvent`, as the back button is pressed. The app shows the sheet's step before; the sheet stays open.
- Fallthrough attributes, such as `class` or `aria-label`, go to the root: the standard sheet's element, or the modal one's `<dialog>`.

### Standard

- **Put the sheet at the end of a flex row, after the content, as in the example**: as high as the row, it opens from no width to its own, and the content makes room for it, as the guidelines describe. The row gives the content its margin. Right to left, the end is the left.
- **Closed, it takes no room, shows nothing, and is out of reach** (`inert`). Its content stays rendered, so it keeps its state and its scroll position between openings.
- Its container is surface, at level 0, with a 1px divider along its inner edge (Rio's choice: always, though the anatomy makes it optional). The divider is outline, as the token gives it, where the standard sheet's color figure shows outline variant (Rio's choice).
- **The page stays in reach**: a standard sheet doesn't hold the focus, doesn't take Escape, and doesn't stop the page from scrolling. It doesn't move the focus as it opens. **Closing with the focus in it, as from its close button, gives the focus back to the element outside it that had it last**, as the button that opened it (Rio's choice: the closed sheet is out of reach, and the focus would otherwise drop to the page). Only while the focus is still in the sheet as it closes, or lost, and only to an element still in the page, shown, and not inert. Focus that came into the sheet from nowhere, as from the browser's own UI, leaves nothing to go back to.
- **It is a `complementary` landmark** (`role="complementary"`), named as the sheet is, which assistive technology lists with the page's other landmarks.

  > **Deviation from the spec.** The accessibility page gives side sheets the dialog role ("The accessibility role for a side sheet is Dialog."), but both of its figures show modal sheets. A standard sheet sits in the page's layout: Tab goes in and out of it, and it doesn't take the focus as it opens. The WAI-ARIA Authoring Practices describe a dialog as a window overlaid on the primary window, which a standard sheet isn't. WAI-ARIA's `complementary` is a supporting section, complementary to the main content, that stays meaningful apart from it, as the spec's standard sheet does: "Standard side sheets display content that complements the screen’s primary content". The modal sheet stays a dialog.

### Modal

- **`modal` makes it a `<dialog>` shown with `showModal()`, along the window's end edge, as high as the window**, above a scrim, the `scrim` color at 32% (Rio's choice, after Compose's `ScrimTokens`, as for the bottom sheet: the side sheet's pages give the scrim no color): the rest of the page is inert and doesn't scroll, and Tab and Shift+Tab go round its elements. Its container is surface container low, with its inner corners large (16px), the token's `corner.large.start`, at level 1.
- **Escape and a click on the scrim ask to close it**, as the close button does. Escape is Rio's choice, as for the [bottom sheet](bottom-sheet.md): the spec's keyboard table leaves it out. Asking sets `open` to false; an app that keeps `open` true, with `:open` and an `@update:open` of its own, turns the closing down. There is no `cancel` event, as a dialog has, to tell why.
- As with a dialog ([dialog.md](dialog.md#opening-and-closing)): a click on the scrim while a menu opened from the sheet is open closes only that menu; clicks and presses in the sheet stay in it; **the content renders only while the sheet is open**, until the closing motion ends; and each opening starts it at its top.
- **Opening focuses the back button, or else the close button**, the first element in the sheet, as the keyboard table has Tab land on an icon button. The browser does this. Closing returns the focus to where it was before, usually the button that opened the sheet.
- **Right to left, it runs along the left edge**, its inner corners on the right, as the spec reverses it.
- **`modal` can change while the sheet is open**: it moves between the page and the top layer, still open. Its content renders anew as it does, so input that isn't bound to the app's state starts over. **The focus stays with it**: turned standard, the focus that was in the sheet goes to the standard sheet's first element, its back or close button, and closing it then still gives the focus back to the element that opened it.

### Header and actions

- **The header holds the back button, with `backButton`, the headline, and the close button**, always: the spec requires a close affordance in every side sheet. Both buttons are standard icon buttons, 40px with 48px targets, named "Back" and "Close" in the sheet's language (`messages.back`, `messages.close`). Right to left, the back icon is mirrored, as it points along the line.
- **The close button closes the sheet**, through `v-model:open`. The back button only emits `back`.
- **The headline is an `<h2>` in title large, on on-surface-variant**, and wraps when it doesn't fit. It names the sheet (`aria-labelledby`). Without a headline, the sheet is named "Side sheet" (`messages.sideSheet`), unless the app gives it an `aria-label`.
- **The header's icons sit 24px from the top, the close icon 24px from the end, and the headline 24px from the start, or, with a back button, its icon 16px from the start; 12px between the icons and the headline**, as the measurement tables and the drawings give: the 40px buttons hold 8px around their 24px icons, which the paddings leave out. Right to left, all of it is reversed, as the spec has it: the headline 24px from the right edge, the close icon 24px from the left.
- **The content follows 12px below the header, 24px from the sides and the bottom** (Rio's choice: the spec's 12dp is the space between the header's elements, and it gives the content none).
- **Text in the sheet is on-surface**, where the content doesn't set its own (Rio's choice, as Compose's public `contentColorFor` gives on-surface for either container); the headline keeps its token's on-surface-variant.
- **The actions are a row below the content, after a 1px divider on outline**, 72px high with the divider in it, 24px from the sides, the buttons at the start, 8px apart, 15px below the divider and 16px above the row's bottom. The divider is a border, so it shows in forced colors mode too. The app puts in the buttons, as a filled Save and an outlined Cancel.

  > **Deviation from the spec.** The table gives the bottom actions a 72dp height, a 16dp top padding, and a 24dp bottom padding: 72 − 16 − 24 leaves 32dp, too little for a 40dp button. Rio keeps the 72dp row, with 16px under the buttons, as over them.

- **A `RioList`'s items show the sheet's container**, rather than the list's surface; a selected one keeps its own (Rio's choice, as in a search view).

### Width

- **256px wide**, the token's width. **An app sets its own on `.rio-side-sheet__panel`, up to 400px**, the tables' max-width; a modal sheet is never wider than the window.

### Motion

- **A standard sheet opens from no width to its own, and closes back, on `default-spatial`**, while the content makes room or takes it back (Rio's choice: the spec gives the sheets no motion). It hides once it has closed.
- **A modal sheet slides in from the end edge on `default-spatial`, and back out on `fast-spatial`**; the scrim fades in on `default-effects` and out on `fast-effects` (Rio's choice: the spec gives the sheets no motion).
- Under reduced motion the sheet opens and closes at once; a modal sheet's scrim still fades.
- Where the browser can't keep a closing `<dialog>` in the top layer (the `overlay` property), a modal sheet closes at once, as a dialog does.

### Values and their sources

- The colors, the width, the headline's type, the shapes, and the elevations come from the spec's tokens (`md.comp.sheet.side.*`). The paddings and the actions' height come from the spec page's measurement tables.
- The scrim is the `scrim` color at 32% (Rio's choice: Compose's `ScrimTokens.kt`, as for a dialog and the bottom sheet; the side sheet's pages give none).

### Not yet

- **Detached sheets**, inset 16dp from the window's edges, with every corner large.
- **An adaptive sheet**, modal in a compact window and standard in a wider one, switching as the window changes. An app can bind `modal` to the window's width meanwhile:

  ```ts
  import { breakpointQuery } from '@rio-m3e/core';

  const compact = ref(false);
  onMounted(() => {
    const query = matchMedia(breakpointQuery('compact'));
    compact.value = query.matches;
    query.addEventListener('change', () => (compact.value = query.matches));
  });
  ```

  ```vue
  <RioSideSheet v-model:open="open" :modal="compact" headline="Filters">…</RioSideSheet>
  ```

- **A [bottom sheet](bottom-sheet.md) that turns into a side sheet in an expanded window**, as the bottom sheet's guidelines suggest.
- **Predictive back**, an Android gesture.

## Sources

- [M3 Side sheets – Overview](https://m3.material.io/components/side-sheets/overview)
- [M3 Side sheets – Specs](https://m3.material.io/components/side-sheets/specs), its measurement drawings, and its token data (`md.comp.sheet.side.*`)
- [M3 Side sheets – Guidelines](https://m3.material.io/components/side-sheets/guidelines)
- [M3 Side sheets – Accessibility](https://m3.material.io/components/side-sheets/accessibility)
- [M3 Bottom sheets – Guidelines](https://m3.material.io/components/bottom-sheets/guidelines): swapping a bottom sheet for a side sheet
- Compose Material3 @ androidx `079e2e3`: [`ColorScheme.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ColorScheme.kt) (public `contentColorFor`) and [`ScrimTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ScrimTokens.kt)
- [WAI-ARIA 1.2: `complementary`](https://www.w3.org/TR/wai-aria-1.2/#complementary) and [WAI-ARIA Authoring Practices: Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
