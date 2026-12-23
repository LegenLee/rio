---
machineTranslatedFrom: ko
---

<script setup>
import Standard from '/demos/components/bottom-sheet/Standard.vue';
import Modal from '/demos/components/bottom-sheet/Modal.vue';
import Tall from '/demos/components/bottom-sheet/Tall.vue';
</script>

# Bottom sheet

A bottom sheet rises from the bottom of the screen to show supplementary content or actions. On wide screens, use a [side sheet](./side-sheet.md).

## Basic usage

Bind whether the sheet is open with `v-model:open`.  
Put the title in `headline`, and the content in the default slot.

The sheet opens at a preview height that shows only part of its content, and pressing or dragging the drag handle expands it.  
The preview height defaults to 56px, which shows only the drag handle. To show more of the content, as in the example below, set the height with `preview-height`.

<Demo><Standard /></Demo>

::: details
<<< @/demos/components/bottom-sheet/Standard.vue
:::

Dragging the sheet down lowers it only to the preview height. To close the sheet, set `open` to `false`, as the example's `Stop` button does.

### Placement {#placement}

The sheet expands up to the top of its parent element. We recommend placing it in one of the ways below.

- **In the last row**: as in the example, put the bottom sheet last in a vertical flexbox that fills the window's height. The main area's scroll region gets shorter by the preview height, so the content isn't covered.
- **Fixed to the window**: set `position: fixed` on the sheet. The sheet covers the page's content, so leave as much space at the bottom as it needs.

  ```css
  .sheet {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
  }
  ```

## Modal {#modal}

With `modal`, the sheet opens over the page.  
Escape, a press outside the sheet, or a swipe down on it closes it. When an action in the sheet is chosen, close it yourself by setting `open` to `false`.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/bottom-sheet/Modal.vue
:::

A sheet taller than half the window opens only halfway. Pressing the drag handle or dragging it up expands it fully.

<Demo><Tall /></Demo>

::: details
<<< @/demos/components/bottom-sheet/Tall.vue
:::

::: info
A modal sheet's content is rendered only while it is open. Keep values that must last after the sheet closes outside the sheet.
:::

## Height {#detent}

Bind the sheet's current height with `v-model:detent`. Use it to open the sheet already expanded, or to remember its last height and open it there again.

| Value        | Sheets that can use it | Height                                   |
| ------------ | ---------------------- | ---------------------------------------- |
| `'preview'`  | Standard sheets        | The preview height                       |
| `'partial'`  | Modal sheets           | Half the window's height                 |
| `'expanded'` | Both                   | The height that shows all of the content |

```vue
<script setup>
import { ref } from 'vue';

const open = ref(false);
const detent = ref('expanded');
</script>

<template>
  <RioBottomSheet v-model:open="open" v-model:detent="detent" headline="Now playing">
    ...
  </RioBottomSheet>
</template>
```

Without `detent`, the sheet always opens at its lower height.

## Hiding the drag handle {#drag-handle}

With `:drag-handle="false"`, the drag handle is gone and the sheet always opens at its expanded height.

```vue
<RioBottomSheet v-model:open="open" :drag-handle="false" headline="Now playing">...</RioBottomSheet>
```

## Replacing the title row {#bar}

The `bar` slot takes any element in place of `headline`.  
A standard sheet expanded to its full height needs a collapse button in place of the drag handle. When the collapse button should show, the `collapsible` that the slot gets is `true`, and calling `collapse` returns the sheet to the preview height.

```vue
<RioBottomSheet v-model:open="open" label="Directions">
  <template #bar="{ collapsible, collapse }">
    <RioIconButton v-if="collapsible" label="Collapse" variant="standard" @click="collapse">
      <RioIcon :icon="{ type: 'svg', path: mdiChevronDown }" />
    </RioIconButton>
    <h2>Directions</h2>
  </template>
  ...
</RioBottomSheet>
```

## Accessibility {#accessibility}

Screen readers read `headline` as the sheet's name. Name a sheet without a title with `label`. Without either, it is read as "Bottom sheet".  
A standard sheet is read as a region that supplements the page, and a modal sheet as a dialog.

The drag handle is drawn as a button, and its name is what pressing it does, as in "Expand bottom sheet". Pressing it changes the height or closes the sheet, without dragging.

When a modal sheet opens, the drag handle takes the focus, and when it closes, the focus returns to the element that had it.

> **Differs from the spec.** The spec says that pressing the drag handle switches between the heights. Pressing the drag handle of a fully expanded modal sheet closes the sheet in Rio, instead of returning it to half height. This lets one button both expand and close the sheet, and the guidelines allow it too.

> **Differs from the recommendations.** Material 3 recommends naming only the drag handle. Screen readers need a name to read a region or a dialog, so Rio names the sheet too.

### Keyboard

| Key          | Action                                                                    |
| ------------ | ------------------------------------------------------------------------- |
| Tab          | Moves between the drag handle and the elements in the sheet               |
| Space, Enter | Presses the drag handle, which changes the height or closes a modal sheet |
| Escape       | Closes a modal sheet                                                      |

Rio's own choices, besides these, are below.

- Moving to an element that the lower height doesn't show expands the sheet. A standard sheet returns to the preview height when the focus leaves it.
- If the focus is in a standard sheet as it closes, it returns to the element that had it before it entered the sheet.

## Specs

These are Material 3's specs for bottom sheets.

### Dimensions

| Element                        | Size                                         |
| ------------------------------ | -------------------------------------------- |
| Width                          | Full width, up to 640px                      |
| Modal's top margin             | 72px. 56px if the window is wider than 640px |
| Top corners                    | 28px                                         |
| Drag handle                    | 32 × 4px                                     |
| Drag handle's vertical padding | 22px                                         |
| Drag handle's touch target     | 48px                                         |

> **Differs from the spec.** In windows wider than 640px, the spec leaves 56px margins at the sheet's sides. Rio keeps the sheet's width to 640px and centers it, so in windows narrower than 752px the margins are smaller than 56px.

### Colors

| Element       | Color                   |
| ------------- | ----------------------- |
| Background    | `surface-container-low` |
| Drag handle   | `on-surface-variant`    |
| Modal's scrim | `scrim` 32%             |

The sheet's elevation is level 1.

## Recommendations

This is the usage that Material 3's [bottom sheet guidelines](https://m3.material.io/components/bottom-sheets/guidelines) recommend.

- Use it in windows narrower than 840px, and switch to a [side sheet](./side-sheet.md) or a [menu](./menu.md) in wider ones.
- Use a standard sheet for content that supplements the main content, such as a music app's player.
- Use a modal sheet on mobile in place of a menu or a simple dialog, for lists of actions that are long or need descriptions and icons.
- If you hide the drag handle, add a button that changes the height or closes the sheet.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **A standard sheet at its full height**: when the sheet reaches the top of the element it is in, its top corners become square, and a collapse button appears before the title in place of the drag handle.
- **A standard sheet dragged all the way down**: it stops at the preview height, and doesn't close.
- **Dragging**: the top 48px and the title row can be dragged with a mouse too, and the content with touch and a pen. Dragging more than 56px, or a quick flick, moves the sheet to the next height.
- **Scrolling the content**: at the lower height, scrolling the content down expands the sheet first.
- **Sheets with short content**: if the content is shorter than the lower height, the sheet uses only its expanded height, and a standard sheet's drag handle is disabled.
- **Motion**: the sheet opens on the `default-spatial` spring, and a modal sheet closes on `fast-spatial`. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it changes at once.

## API

### `RioBottomSheet`

Other attributes, such as `class` and `aria-label`, go to the sheet's root element.

#### Props

| Name            | Type                                   | Default            | Description                                                                                                                      |
| --------------- | -------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `open`          | `boolean`                              | `false`            | Whether the sheet is open. If not bound with `v-model:open`, the sheet keeps the value itself.                                   |
| `detent`        | `'preview' \| 'partial' \| 'expanded'` | -                  | The sheet's height. Without it, opens at the lower height. If not bound with `v-model:detent`, the sheet keeps the value itself. |
| `modal`         | `boolean`                              | `false`            | Shows it over the page, as a modal                                                                                               |
| `headline`      | `string`                               | -                  | The title                                                                                                                        |
| `label`         | `string`                               | -                  | The name that screen readers read when there is no title                                                                         |
| `previewHeight` | `number`                               | `56`               | A standard sheet's preview height (px)                                                                                           |
| `dragHandle`    | `boolean`                              | `true`             | Shows the drag handle                                                                                                            |
| `locale`        | `string`                               | The app's language | The language of the sheet's and its buttons' names                                                                               |
| `messages`      | `Partial<SheetMessages>`               | -                  | The sheet's [messages](../intro/localization.md#messages)                                                                        |

#### Events

| Name            | Value                                  | Description                     |
| --------------- | -------------------------------------- | ------------------------------- |
| `update:open`   | `boolean`                              | When the user closes the sheet  |
| `update:detent` | `'preview' \| 'partial' \| 'expanded'` | When the sheet's height changes |

#### Slots

| Name            | Value                                   | Description                                                                                                                                         |
| --------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | -                                       | The sheet's content. Scrolls if it doesn't fit.                                                                                                     |
| `bar`           | `{ fullHeight, collapsible, collapse }` | The row in place of `headline`. Gets whether the sheet is at its full height, whether it needs a collapse button, and a function that collapses it. |
| `collapse-icon` | -                                       | The collapse button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `collapse-sheet` is used.    |

## Sources

- Material 3 bottom sheets: [Specs](https://m3.material.io/components/bottom-sheets/specs), [Guidelines](https://m3.material.io/components/bottom-sheets/guidelines), [Accessibility](https://m3.material.io/components/bottom-sheets/accessibility)
- Preview height and dragging: Compose Material 3 [`SheetDefaults.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt)
