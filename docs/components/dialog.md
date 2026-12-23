---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/dialog/Basic.vue';
import Icon from '/demos/components/dialog/Icon.vue';
import List from '/demos/components/dialog/List.vue';
import KeepOpen from '/demos/components/dialog/KeepOpen.vue';
import FullScreen from '/demos/components/dialog/FullScreen.vue';
import Adaptive from '/demos/components/dialog/Adaptive.vue';
</script>

# Dialog

A dialog opens over the page to give important information or ask for a decision. While it is open, the page's other elements can't be used.

## Basic usage

Bind whether the dialog is open with `v-model:open`.  
Put the title in `headline`, the content in the default slot, and buttons in the `actions` slot.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/dialog/Basic.vue
:::

::: info
A dialog's content renders only while the dialog is open. Keep values that must outlast it outside the dialog.
:::

## Icon {#icon}

With an icon in the `icon` slot, the icon shows above the title, and both are centered.

<Demo><Icon /></Demo>

::: details
<<< @/demos/components/dialog/Icon.vue
:::

## Long content {#scroll}

If the content is long, the title and buttons stay in place and only the content scrolls. A divider shows on the side where content is hidden.

<Demo><List /></Demo>

::: details
<<< @/demos/components/dialog/List.vue
:::

## Confirming before closing {#cancel}

When the user presses Escape or presses outside the dialog, the `cancel` event is emitted, and then the dialog closes. If a listener calls the event's `preventDefault()`, the dialog doesn't close.  
In the example below, once the name is changed, only the buttons close the dialog.

<Demo><KeepOpen /></Demo>

::: details
<<< @/demos/components/dialog/KeepOpen.vue
:::

The event's `reason` tells how the user tried to close the dialog.

- `escape`: pressed Escape
- `scrim`: pressed outside the dialog
- `button`: pressed the close or Cancel button that the dialog draws

## Full-screen {#full-screen}

If there is a lot to enter, `variant="full-screen"` fills the whole window. A full-screen dialog has its close button, its title, and the buttons in the `actions` slot at the top, and draws the close button itself.

<Demo><FullScreen /></Demo>

::: details
<<< @/demos/components/dialog/FullScreen.vue
:::

As in the example, you can open another dialog to confirm when the user tries to close the dialog after entering something.

::: info
Register the close button's icon as the app's [icon alias](../intro/customization.md#icons-options) `close`, or put it in the `close-icon` slot.
:::

### Fitting the window's width {#adaptive}

With `variant="adaptive"`, the dialog is full-screen in windows narrower than 600px, and a regular dialog in wider ones. As a regular dialog, it draws a Cancel button before the `actions` instead of the close button.  
Change the window's width to see it in the example.

<Demo><Adaptive /></Demo>

::: details
<<< @/demos/components/dialog/Adaptive.vue
:::

## Accessibility {#accessibility}

Screen readers read `headline` as the dialog's name. Name a dialog without a title with `aria-label`.

A regular dialog is read as an alert that needs a response (`alertdialog`), and its content is read along with its name. For a dialog with a list or input fields, set `role="dialog"`. A full-screen dialog is a `dialog` by default.

When a dialog opens, the first element that can take focus takes it, and when it closes, the focus returns to the element that had it. To focus another element, set `autofocus` on it.

### Keyboard

| Key          | Action                                                                              |
| ------------ | ----------------------------------------------------------------------------------- |
| Tab          | Moves between the elements in the dialog. The last element is followed by the first |
| Shift + Tab  | Moves between the elements in the dialog, backward                                  |
| Space, Enter | Presses the focused button                                                          |
| Escape       | Closes the dialog                                                                   |

If the content scrolls and nothing in it can take focus, the content takes focus itself, so that the keyboard can scroll it (Rio's choice).

## Specs

These are Material 3's specs for dialogs.

### Dimensions

| Element                             | Regular        | Full-screen        |
| ----------------------------------- | -------------- | ------------------ |
| Width                               | 280–560px      | The window's width |
| Corners                             | 28px           | 0px                |
| Padding                             | 24px           | 24px               |
| Height of the area at the top       | -              | 56px               |
| Icon                                | 24px           | 24px               |
| Between the icon and the title      | 16px           | -                  |
| Between the title and the content   | 16px           | -                  |
| Between the content and the buttons | 24px           | -                  |
| Between buttons                     | 8px            | 8px                |
| Title type scale                    | headline-small | title-large        |

The content is body-medium.

> **Differs from the spec.** In the spec's dimensions, a full-screen dialog is at most 560px wide, but in the guidelines it fills the whole screen. Rio follows the guidelines, and fills the window whatever its width. If you also use the dialog in wide windows, set `adaptive`.

### Colors

| Element                            | Regular                  | Full-screen          |
| ---------------------------------- | ------------------------ | -------------------- |
| Background                         | `surface-container-high` | `surface`            |
| The area at the top, when scrolled | -                        | `surface-container`  |
| Icon                               | `secondary`              | `on-surface`         |
| Title                              | `on-surface`             | `on-surface`         |
| Content                            | `on-surface-variant`     | `on-surface-variant` |
| Divider                            | `outline`                | -                    |

A regular dialog's elevation is level 3, and a full-screen dialog's is level 0.

## Recommendations

This is the usage that Material 3's [dialog guidelines](https://m3.material.io/components/dialogs/guidelines) recommend.

- A dialog interrupts what the user is doing, so use one only when you need to. For less important information, use a [snackbar](./snackbar.md).
- Make the title a short, clear statement or question. Avoid ambiguous wording such as "Are you sure?", and wording such as "Warning!".
- Use at most two buttons, and don't add one that leads away from the dialog, such as "Learn more".
- In a dialog that needs a choice, disable the confirming button until the user makes one. Don't disable the dismissing button.
- Use full-screen dialogs only in narrow windows, and keep their titles short so that they aren't cut off.
- If a full-screen dialog has unsaved changes, confirm with a regular dialog before closing it.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Button layout**: buttons that don't fit on one line stack vertically, with the confirming button on top.
- **Page scrolling**: the page behind doesn't scroll while a dialog is open.
- **Click events**: clicks in the dialog don't reach the app's elements around it. With a dialog inside a card, the card isn't pressed along with it.
- **Density**: parent elements' `--rio-density` doesn't apply to the components in the dialog.
- **Switching with `adaptive`**: typed values and the focus stay when the window's width changes while the dialog is open. The buttons in the `actions` slot are drawn anew as they move.
- **Motion**: a regular dialog expands from top to bottom, and a full-screen dialog rises 48px from below as it appears. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, only the opacity changes.

## API

### `RioDialog`

Other attributes, such as `class` and `aria-label`, go to the dialog's root element, a `<dialog>`.

#### Props

| Name       | Type                                     | Default            | Description                                                                                      |
| ---------- | ---------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------ |
| `open`     | `boolean`                                | `false`            | Whether the dialog is open. If not bound with `v-model:open`, the dialog keeps the value itself. |
| `variant`  | `'basic' \| 'full-screen' \| 'adaptive'` | `'basic'`          | The dialog's look                                                                                |
| `headline` | `string`                                 | -                  | The title, and the name that screen readers read                                                 |
| `role`     | `'alertdialog' \| 'dialog'`              | -                  | The dialog's role. Without it, `'alertdialog'` with `'basic'`, and `'dialog'` with the others.   |
| `locale`   | `string`                                 | The app's language | The language of the close and Cancel buttons                                                     |
| `messages` | `Partial<DialogMessages>`                | -                  | The close and Cancel buttons' [messages](../intro/localization.md#messages)                      |

#### Events

| Name          | Value               | Description                                                                                                                                     |
| ------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `update:open` | `boolean`           | When the user closes the dialog                                                                                                                 |
| `cancel`      | `DialogCancelEvent` | When the user tries to close it with Escape, a press outside, the close button, or the Cancel button. Calling `preventDefault()` keeps it open. |

#### Slots

| Name         | Description                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `default`    | The dialog's content. Scrolls if it doesn't fit.                                                                                                 |
| `icon`       | The icon above the title. Screen readers don't read it. Doesn't show in full-screen.                                                             |
| `actions`    | Up to two buttons. With `'full-screen'` and `'adaptive'`, only the confirming button.                                                            |
| `close-icon` | The full-screen dialog's close icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `close` is used. |

## Sources

- Material 3 dialogs: [Specs](https://m3.material.io/components/dialogs/specs), [Guidelines](https://m3.material.io/components/dialogs/guidelines), [Accessibility](https://m3.material.io/components/dialogs/accessibility)
- Closing with a press outside, and motion: [Material Web `md-dialog`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/dialog/internal)
- Accessibility: [WAI-ARIA dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [WAI-ARIA alert dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)
