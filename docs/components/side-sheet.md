---
machineTranslatedFrom: ko
---

<script setup>
import Standard from '/demos/components/side-sheet/Standard.vue';
import Modal from '/demos/components/side-sheet/Modal.vue';
import Steps from '/demos/components/side-sheet/Steps.vue';
import Start from '/demos/components/side-sheet/Start.vue';
import ModalSide from '/demos/components/side-sheet/ModalSide.vue';
</script>

# Side sheet

A side sheet is attached to the side of the screen, and shows supplementary content such as filters or details. On narrow screens, you can use a [bottom sheet](./bottom-sheet.md).

## Basic usage

Bind whether the sheet is open with `v-model:open`. As the sheet opens, it pushes the area beside it by its own width.  
Put the title in `headline`, and the content in the default slot. Long content scrolls inside the sheet.  
Buttons such as Save or Cancel go in the `actions` slot, and stay at the bottom of the sheet.

<Demo><Standard /></Demo>

::: details
<<< @/demos/components/side-sheet/Standard.vue
:::

As in the example, put the sheet last in a horizontal flexbox, and let the content beside it fill the remaining width.  
The close button always shows, and pressing it sets `open` to `false`.

::: info
Register the close and back icons as the app's [icon aliases](../intro/customization.md#icons-options) `close` and `back`, or put them in the `close-icon` and `back-icon` slots.
:::

## Modal {#modal}

With `modal`, the sheet opens over the page. Escape or a press outside the sheet closes it.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/side-sheet/Modal.vue
:::

::: info
A modal sheet's content is rendered only while it is open. Keep values that must last after the sheet closes outside the sheet.
:::

## Position {#side}

A sheet can go at either end of an element. By default, the sheet is the last element; if you put it first instead, set `side` to `start`.

<Demo><Start /></Demo>

::: details
<<< @/demos/components/side-sheet/Start.vue
:::

A modal sheet opens from a different edge depending on `side`.

<Demo><ModalSide /></Demo>

::: details
<<< @/demos/components/side-sheet/ModalSide.vue
:::

## Back button {#back-button}

If the sheet moves on to other content inside it, `back-button` shows a back button before the title. Pressing it only emits the `back` event, so return to the previous content yourself.

<Demo><Steps /></Demo>

::: details
<<< @/demos/components/side-sheet/Steps.vue
:::

## Width {#width}

The sheet is 256px wide. For another width, set it on `.rio-side-sheet__panel` inside. It applies up to 400px.

```vue
<template>
  <RioSideSheet v-model:open="open" class="sheet" headline="Filters">...</RioSideSheet>
</template>

<style scoped>
.sheet :deep(.rio-side-sheet__panel) {
  inline-size: 320px;
}
</style>
```

## Accessibility {#accessibility}

Screen readers read `headline` as the sheet's name. Name a sheet without a title with `aria-label`. Without either, it is read as "Side sheet".  
A standard sheet is read as a region that supplements the page, and a modal sheet as a dialog.

When a modal sheet opens, its first button takes the focus, and when it closes, the focus returns to the element that had it. A standard sheet doesn't move the focus when it opens.

> **Differs from the spec.** Material 3 gives side sheets the role of a dialog. A standard sheet is used along with the page and doesn't trap the focus, so Rio makes only modal sheets dialogs.

### Keyboard

| Key          | Action                                  |
| ------------ | --------------------------------------- |
| Tab          | Moves between the elements in the sheet |
| Space, Enter | Presses the focused button              |
| Escape       | Closes a modal sheet (Rio's choice)     |

## Specs

These are Material 3's specs for side sheets.

### Dimensions

| Element                                 | Size               |
| --------------------------------------- | ------------------ |
| Width                                   | 256px, up to 400px |
| Height                                  | 100%               |
| Side padding                            | 24px               |
| Padding at the start with a back button | 16px               |
| Between the title and buttons           | 12px               |
| Height of the button area at the bottom | 72px               |
| Modal's inner corners                   | 16px               |
| Title type scale                        | title-large        |

### Colors

| Element         | Standard             | Modal                   |
| --------------- | -------------------- | ----------------------- |
| Background      | `surface`            | `surface-container-low` |
| Title and icons | `on-surface-variant` | `on-surface-variant`    |
| Divider         | `outline`            | `outline`               |

A standard sheet's elevation is level 0, and a modal sheet's is level 1.

## Recommendations

This is the usage that Material 3's [side sheet guidelines](https://m3.material.io/components/side-sheets/guidelines) recommend.

- Use standard sheets on wide screens, such as a tablet's or a desktop's, and modal sheets on narrow ones.
- Usually, put the sheet at the screen's end edge, so that it doesn't interfere with navigation at the start.
- Let the sheet's content scroll only vertically.
- Emphasize the buttons by their importance, with different `variant`s.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Dividers**: the spec makes them optional, but they always show at a standard sheet's inner edge and above the button area at the bottom.
- **Scrim**: the spec doesn't give the color of a modal's scrim, so it is `scrim` at 32%, as a bottom sheet's is.
- **A closed standard sheet**: it takes no room but keeps its content, so typed values and the scroll position stay.
- **The focus as a standard sheet closes**: if the focus is in the sheet, it returns to the element that had it before it entered the sheet.
- **Right-to-left languages**: the sheet's edges swap sides, so the default `end` is on the left, and the order of the title and buttons is reversed too.
- **Motion**: the sheet opens on the `default-spatial` spring, and a modal sheet closes on `fast-spatial`. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it changes at once.

## API

### `RioSideSheet`

Other attributes, such as `class` and `aria-label`, go to the sheet's root element.

#### Props

| Name         | Type                     | Default            | Description                                                                                    |
| ------------ | ------------------------ | ------------------ | ---------------------------------------------------------------------------------------------- |
| `open`       | `boolean`                | `false`            | Whether the sheet is open. If not bound with `v-model:open`, the sheet keeps the value itself. |
| `modal`      | `boolean`                | `false`            | Shows it over the page, as a modal                                                             |
| `side`       | `'start' \| 'end'`       | `'end'`            | The edge the sheet is at                                                                       |
| `headline`   | `string`                 | -                  | The title, and the name that screen readers read                                               |
| `backButton` | `boolean`                | `false`            | Shows a back button before the title                                                           |
| `locale`     | `string`                 | The app's language | The language of the sheet's and its buttons' names                                             |
| `messages`   | `Partial<SheetMessages>` | -                  | The sheet's [messages](../intro/localization.md#messages)                                      |

#### Events

| Name          | Value        | Description                     |
| ------------- | ------------ | ------------------------------- |
| `update:open` | `boolean`    | When the user closes the sheet  |
| `back`        | `MouseEvent` | When the back button is pressed |

#### Slots

| Name         | Description                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `default`    | The sheet's content. Scrolls if it doesn't fit.                                                                                      |
| `actions`    | The buttons at the bottom of the sheet                                                                                               |
| `back-icon`  | The back button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `back` is used.   |
| `close-icon` | The close button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `close` is used. |

## Sources

- Material 3 side sheets: [Specs](https://m3.material.io/components/side-sheets/specs), [Guidelines](https://m3.material.io/components/side-sheets/guidelines), [Accessibility](https://m3.material.io/components/side-sheets/accessibility)
- Accessibility: [WAI-ARIA `complementary`](https://www.w3.org/TR/wai-aria-1.2/#complementary), [WAI-ARIA dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
