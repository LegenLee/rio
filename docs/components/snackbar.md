# Snackbar

`RioSnackbarHost`, `useSnackbar`, and `RioSnackbar` from `@rio-m3e/vue`, built on `createSnackbarQueue`, `createSnackbarHost`, `createSnackbar`, and `attachSnackbarHost` from `@rio-m3e/core` and `@rio-m3e/styles/snackbar.css`. The host shows snackbars one at a time at the bottom of the window, in the top layer. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-01.

## Examples

<script setup>
import Action from './demos/snackbar/Action.vue';
import Basic from './demos/snackbar/Basic.vue';
import Configurations from './demos/snackbar/Configurations.vue';
import LongAction from './demos/snackbar/LongAction.vue';
</script>

### Basic

It leaves after 4 seconds. The pointer over it, or the focus in it, stops the time.

<Demo><Basic /></Demo>

::: details Code
<<< ./demos/snackbar/Basic.vue
:::

### With an action

It stays until Undo or the close button is pressed. Alt+G moves the focus to its buttons, and Escape there closes it. Archive twice: the second snackbar waits for the first.

<Demo><Action /></Demo>

::: details Code
<<< ./demos/snackbar/Action.vue
:::

### A longer action, at the start edge

The action goes under the message, and the snackbar sits at the start edge of a wider window.

<Demo><LongAction /></Demo>

::: details Code
<<< ./demos/snackbar/LongAction.vue
:::

### Configurations

`RioSnackbar` alone, in the page's flow.

<Demo><Configurations /></Demo>

::: details Code
<<< ./demos/snackbar/Configurations.vue
:::

## Spec

- "Snackbars show short updates about app processes at the bottom of the screen". They "shouldn't interrupt the user's experience", and "can disappear on their own or remain on screen until the user takes action".
- Anatomy: a container, supporting text, an optional action, and an optional close button ("Icon (optional close affordance)").
- Configurations: a single line, a single line with an action, two lines, two lines with an action, and two lines with a longer action under them.

### Measurements

| Token or measurement | Value                                  |
| -------------------- | -------------------------------------- |
| Container shape      | corner-extra-small                     |
| Container elevation  | level 3                                |
| Container height     | 48 with one line, 68 with two          |
| Supporting text      | body-medium                            |
| Action               | label-large                            |
| Close icon           | 24                                     |
| Padding              | 16 before the text, 8 after the action |
| Close button         | 12, the 24 icon, 12, at the end        |

The guidelines' text has two lines 64dp high; the tokens, and Compose, 68.

### Color

| Role            | Color              |
| --------------- | ------------------ |
| Container       | inverse-surface    |
| Supporting text | inverse-on-surface |
| Action          | inverse-primary    |
| Close icon      | inverse-on-surface |

The action's state layer is inverse-primary, and the close icon's inverse-on-surface.

### Behavior

- "Only one snackbar may be displayed at a time." "Consecutive snackbars must appear one at a time." "However, a snackbar with updated information can immediately replace an outdated snackbar."
- "A snackbar can contain a single action. 'Dismiss' or 'cancel' actions are optional."
- "In compact breakpoints, the text label can contain up to two lines of text."
- Placement: "Snackbars should be placed at the bottom of a UI, in front of the main content. In some cases, snackbars can be nudged upwards to avoid overlapping with other UI elements near the bottom, such as FABs or docked toolbars." "Snackbars should appear above FABs."
- Compact windows: "snackbars should expand vertically from 48dp to 64dp to accommodate one or two lines of text, while maintaining a fixed distance from the leading, trailing, and bottom edges of the screen."
- Medium and expanded windows: "snackbars should scale horizontally to accommodate longer text strings, keeping in mind that the ideal line length for text is typically between 40-60 characters." "In wider layouts, snackbars can be left-aligned or center-aligned if they are consistently placed on the same spot at the bottom of the screen."
- "Snackbars without actions can auto-dismiss after 4–10 seconds, depending on platform." "Snackbars with actions should remain on the screen until the user takes an action on the snackbar, or dismisses it."

### Accessibility

- People should be able to "be alerted, but not disrupted, when a snackbar appears", "move focus to an actionable snackbar", and "take action on a snackbar using assistive technology".
- On the web, "auto-dismissing snackbars are inaccessible for people with low vision or who require additional time to perceive information". Either "add inline feedback", as a Save button that turns into "Saved", or "make the snackbar actionable", so it "doesn't dismiss until acted on".
- Focus: "When a snackbar appears, announce the message but don't move focus." "On web, a shortcut should exist for users to move focus to snackbars with actions (like Alt+G). Ensure that this shortcut is clearly documented, like in a help article."
- "Ideally, focus should either return to the element that triggered the snackbar, or go to the next most logical element on the page."
- The keyboard table: Tab, "Moves focus between interactive elements"; Esc, "Dismisses the snackbar when in focus".
- "On Android and web, use a live region with a polite (queued) announcement instead of an assertive announcement." "If a snackbar appears when the app is launched, it should be announced after the page's title, but not receive focus."

## Recommendations

- "Keep the snackbar text label to one line long when possible."
- "Avoid adding icons to snackbars." "Avoid using stylized text or inline links in snackbars; they can add unwanted complexity. If your message needs a link, add a button instead, or use a different component."
- "Don't use a filled or elevated button in a snackbar, as it draws too much attention." "To allow users to amend choices, display an 'Undo' action."
- "A dismiss action is unnecessary, as snackbar disappears on their own by default."
- "Snackbars shouldn't be the only way to access a core use case, to make an app usable."
- "Avoid placing a snackbar in front of frequently used touch targets or navigation." "Don't let the snackbar fully cover elements in focus."
- "Don't stack snackbars on top of one another"; "Don't place consecutive snackbars side by side or next to one another"; "Don't animate other components along with snackbar animations, such as the floating action button".
- "Avoid using auto-dismissing snackbars on web unless there's also inline feedback."
- "Don't trap focus in the snackbar."

## In Rio

### API

The app puts one `RioSnackbarHost` around its content, and the components inside it show snackbars with `useSnackbar()`:

```vue
<!-- App.vue -->
<RioSnackbarHost shortcut="Alt+G">
  <RouterView />
</RioSnackbarHost>
```

```ts
// In a component inside the host
const snackbar = useSnackbar();

async function archive(conversation: Conversation) {
  conversations.remove(conversation);
  const result = await snackbar.show({ message: 'Conversation archived', action: 'Undo' });
  if (result === 'action') conversations.restore(conversation);
}
```

`show` queues a snackbar and returns a promise that settles as it ends: `'action'` when its action was pressed, `'dismissed'` otherwise. `dismiss()` ends the one on the screen. The component that renders the host reaches the same two by a template ref, as the examples do.

| `show` takes      | Type                                                                                   | Default                                          |
| ----------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `message`         | `string`                                                                               | required                                         |
| `action`          | `string`: the action's label, a text button                                            | —                                                |
| `dismissible`     | `boolean`: a close button                                                              | `false`                                          |
| `actionOnNewLine` | `boolean`: the action under the message                                                | `false`                                          |
| `duration`        | `'short'` (4s), `'long'` (10s), `'indefinite'`, or milliseconds                        | `'indefinite'` with an action, `'short'` without |
| `signal`          | `AbortSignal`: takes the snackbar back, from the queue or off the screen, as dismissed | —                                                |

| `RioSnackbarHost` prop | Type                                                                                                    | Default                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `align`                | `'center' \| 'start'`: where it sits in a window wider than compact                                     | `'center'`                      |
| `offset`               | `number`, in px: the space under the snackbar, above the bottom of the window or what it keeps clear of | `12`                            |
| `anchor`               | an element, a component's template ref, or a selector: what else the snackbar keeps clear of            | —                               |
| `shortcut`             | `string`: a key combination that moves the focus to the snackbar's buttons, as `'Alt+G'`                | —                               |
| `locale`               | `string`: the close button's language                                                                   | the provided one, or the page's |
| `messages`             | `Partial<SnackbarMessages>`: the close button's name                                                    | —                               |

- Slots: `default` (the app's content) and `snackbar`, which renders a snackbar of the app's own in place of the one the host draws, with `snackbar` (the request, as `SnackbarEntry`), `action`, and `dismiss`:

  ```vue
  <RioSnackbarHost>
    <RouterView />
    <template #snackbar="{ snackbar, action, dismiss }">
      <RioSnackbar :action="snackbar.action" @action="action" @dismiss="dismiss">
        <strong>{{ snackbar.message }}</strong>
      </RioSnackbar>
    </template>
  </RioSnackbarHost>
  ```

- Fallthrough attributes, such as a `class`, go to the element that holds the snackbar, `.rio-snackbar-host`, so an app can move it with CSS.
- `RioSnackbar` is the snackbar alone: the `message`, `action`, `dismissible`, and `actionOnNewLine` props, `locale` and `messages`, the `default` slot for the message, the `close-icon` slot, and the `action` and `dismiss` events. It has no behavior of its own: the host shows it, times it, and ends it.
- **A host inside a `RioDialog` shows its snackbars above the dialog**, for the components in it.

### Showing and leaving

- **One at a time, in the order asked.** The next one shows once the one before has ended and its closing motion is over.
- **4 seconds without an action, and until the person acts with one**, as Compose's `SnackbarHostState` does with an action. `'short'` and `'long'` are 4 and 10 seconds (Rio's choice: the spec gives 4 to 10 seconds, and these are Compose's, in code that isn't public). A duration past what a timer can wait, about 24.8 days, or one that isn't a number, stays until the snackbar is ended.
- **The time stops while the pointer is over the snackbar, while the focus is in it, and while the page is hidden, and runs on from where it stopped** (Rio's choice; Compose doesn't stop it). It helps a person who is reading it, but the time still runs out, and that alone doesn't meet WCAG 2.2.1 Timing Adjustable: on the web, give an auto-dismissing snackbar inline feedback too, as the spec asks, or an action.
- **An aborted `signal` takes a snackbar back**: one waiting leaves the queue, and one on the screen leaves it. Abort the outdated one and show the new one for the spec's "a snackbar with updated information can immediately replace an outdated snackbar".
- Unmounting the host ends every snackbar, shown or waiting, as dismissed.

### Focus and keyboard

- **A snackbar doesn't take the focus**, and doesn't trap it: Tab reaches its buttons after the host's content, where the snackbar sits in the page.
- **`shortcut` moves the focus to the snackbar's first button**, while a snackbar with buttons shows. There is none by default (Rio's choice): the app picks a key its own shortcuts leave free, and says so in its help, as the spec asks. Modifiers are matched exactly, Shift too, so a character typed with Shift, as `?` on a US keyboard, is `'Shift+?'`; a letter also matches by its place on the keyboard when a held key or an input method types something else, as Option+G types © on macOS and G types ㅎ with a Korean input method.
- **Escape, with the focus in the snackbar, dismisses it.** Elsewhere it does nothing, and Rio's overlays keep it.
- **When a snackbar leaves with the focus in it, the focus goes back to where it came from**, as the spec asks. If that element has left the page, the focus goes to the page rather than staying on a button that is fading out.

  > **Deviation from a recommendation.** The spec would rather the focus went "to the next most logical element on the page" then. Which element that is depends on the app's page, which the host can't tell, so it leaves the focus to the page, where the next Tab starts from the snackbar's place in it.

### Assistive technology

- **A status region apart from the snackbar announces each message politely** (`role="status"`), visually hidden, as the spec's "live region with a polite (queued) announcement". It is in the page before any message arrives, and takes the message 100ms after the snackbar shows, as Angular CDK's `LiveAnnouncer` waits, for screen readers that miss a change made at once, and to read the same message a second time.

  > **Deviation from the spec.** The spec's labeling figure gives the snackbar itself the role: "Label: Photo deleted / Role: Status". Rio's snackbar isn't the live region: it is hidden until it shows, and a region that appears with its text isn't announced everywhere, so the region that announces stays in the page, apart from it.

- The region says the message only. The buttons are named by their labels; the close button by "Dismiss" in the host's language (`messages.dismiss`).
- The region empties as the snackbar leaves, so the same message again is announced again.

### Modal dialogs

- **While a modal dialog is open, the next snackbar waits for it to close**, or to leave the page (Rio's choice). A modal dialog makes the rest of the page inert, a popover shown above it included: in Chromium, such a snackbar showed above the dialog but took no focus, and a click on it reached the dialog's scrim, which closes the dialog. A snackbar already on the screen as a dialog opens stays, under the dialog.
- Only a `<dialog>` shown modally counts: not one inside a shadow root, nor a modal of the app's own that makes the page `inert` itself.
- A dialog that holds the host doesn't block it: put a `RioSnackbarHost` inside a `RioDialog`'s content for snackbars about what happens in the dialog.

### Placement and shape

- **At the bottom of the window, 12px from its edges, at most 600px wide** (Rio's choice: Compose's `Snackbar` padding and its container's maximum width, in code that isn't public): across a compact window, and in a wider one as wide as its message, up to 600px, past which it wraps (Rio's choice, after the spec's "snackbars should scale horizontally to accommodate longer text strings": Compose's container fills the room up to 600dp); centered or at the start edge (`align`). The window's bottom safe area is kept clear too.
- **It sits above the FABs, toolbars, and navigation bars under its place that stay put on the screen**, as the spec asks ("Snackbars should appear above FABs", nudged up past "docked toolbars", and "Avoid placing a snackbar in front of ... navigation"), and as Compose's `Scaffold` puts it above the FAB or the bottom bar. Rio has no scaffold, so the host measures: each of them that overlaps the snackbar's width and reaches up into its place lifts it above its top, and then the one above that, as a FAB over a docked toolbar does in a compact window. A FAB beside its place, as at the end of a wider window with the snackbar centered, leaves it where it is. The FAB doesn't move, as the spec asks.
- **What stays put** is fixed or sticky, or inside something that is, or has nothing around it that scrolls, the document included, as a navigation bar in the last row of a column as high as the window. One that scrolls with the page doesn't count (Rio's choice): it may be gone from under the snackbar a moment later.
- **Beside a navigation rail that stays put, it keeps to the width the rail leaves**, centered in it or at its start, as a Compose app's `Scaffold`, and its snackbar host, sits in the content beside the rail (Rio's choice: the rail runs the window's height, so lifting the snackbar wouldn't clear it).
- **`anchor` names what else it keeps clear of**, wherever it is: a bar of the app's own, as a media player, by its element, a component's template ref, or a selector, much as Material Components for Android's `setAnchorView` takes the view to sit above. As with Rio's own, it lifts the snackbar only where it is under the snackbar's place (Rio's choice).
- **`offset` is the space under the snackbar**: above the bottom of the window, or above what it keeps clear of. 12px by default (Rio's choice, as Compose's `Snackbar` padding).
- It is placed as it shows, and again as the window, the snackbar, or what it keeps clear of changes size, and as what it keeps clear of moves through its inline style, as Rio's bars do as they hide on scroll: a floating toolbar with a FAB too, the two moving as one. Something that shows up while a snackbar is on the screen, or moves another way, as by a class, without changing size, isn't seen until the snackbar is placed again. A `class` on the host still moves it.
- **The snackbar shows in the top layer, but isn't one of Rio's overlays** (see "Overlays" in [conventions.md](../conventions.md)): it shows without the person doing anything, so it doesn't close an open tooltip, and takes Escape only with the focus in it. A dialog, menu, or tooltip opened after it covers it.
- The message has 14px above and below, so a line is 48px high and two are 68px, with 16px before it and 8px after the action, as the measurements give. Without the close button, the message keeps 8px after it, so it sits 8px from the action, and 16px from the end when it is alone (Rio's choice, as Compose's `Snackbar`, in code that isn't public). The close button's icon sits 12px from the end and from the action: Rio's icon button is 40px wide, with 4px either side, where Compose's is 48px.
- `actionOnNewLine` puts the action, and the close button, under the message, at the end, 4px above the bottom edge (Rio's choice, as Compose lays them out in code that isn't public). Whether a label is too long to sit beside the message is the app's call, as in Compose.
- The action is Rio's small text button, with its 16px padding, so its label sits 4px further in than the spec's figures draw it.

  > **Deviation from the spec.** The spec's figures draw the action with 12px of padding, the older text button's. Rio uses its text button as it is, with the 16px of the M3 Expressive small button, rather than a snackbar-only variant of it.

- **The focus ring is inverse primary**, as the action is.

  > **Deviation from the spec.** The focus indicator's color is secondary, for every component's ring ([foundations.md](../foundations.md), the state tokens). On the snackbar's inverse surface, secondary barely shows, so the ring takes the action's inverse primary.

- In forced colors, the snackbar gets a 1px border.
- **A density set around the snackbar stays outside it** (Rio's choice, as the spec recommends: "Don't increase the density in components that alert a person of changes, such as snackbars or dialogs"; section 9 of [foundations.md](../foundations.md)): its action and close buttons keep their sizes.

### Motion

- **Showing, the snackbar fades in on `fast-effects` and grows from 80% on `fast-spatial`; leaving, it fades out and shrinks back** (Rio's choice: the spec gives no motion, and this is Compose's `SnackbarHost`'s, in code that isn't public). Under reduced motion it doesn't grow or shrink; the fades stay.
- Where the browser can't animate leaving the top layer, it leaves at once.
- While it leaves, presses go through it, to the page under it.

## Sources

- [M3 Snackbar – Overview](https://m3.material.io/components/snackbar/overview)
- [M3 Snackbar – Specs](https://m3.material.io/components/snackbar/specs), and its token data (`md.comp.snackbar.*`)
- [M3 Snackbar – Guidelines](https://m3.material.io/components/snackbar/guidelines)
- [M3 Snackbar – Accessibility](https://m3.material.io/components/snackbar/accessibility)
- Compose Material 3 `Snackbar.kt` @ [079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Snackbar.kt): the 12dp padding, the 600dp maximum width, and the spacing, of the one-row and the new-line layouts
- Compose Material 3 `Scaffold.kt` @ [079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Scaffold.kt#L232-L251): the snackbar above the FAB, or else the bottom bar
- Compose Material 3 `SnackbarHost.kt` @ [079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SnackbarHost.kt): one at a time, the durations, the default duration with an action, and the fade and scale
- Angular CDK `live-announcer.ts` @ [196fd79](https://github.com/angular/components/blob/196fd792c9812c370c531fc6562977bbf4a898fb/src/cdk/a11y/live-announcer/live-announcer.ts#L125-L151): the 100ms before an announcement
- Material Components for Android, `Snackbar.md` @ [2dd36cd](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/docs/components/Snackbar.md#anchoring-snackbar): "Anchoring snackbar", `setAnchorView`
- [WCAG 2.2: 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
- [WAI-ARIA 1.2: the `status` role](https://www.w3.org/TR/wai-aria-1.2/#status)
