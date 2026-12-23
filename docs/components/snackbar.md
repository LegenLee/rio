---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/snackbar/Basic.vue';
import Action from '/demos/components/snackbar/Action.vue';
import LongAction from '/demos/components/snackbar/LongAction.vue';
</script>

# Snackbar

A snackbar briefly tells what the app has done, in a short message at the bottom of the screen.

## Basic usage

Wrap the app's content in a `RioSnackbarHost`. Snackbars appear at the bottom of the window.

```vue
<!-- App.vue -->
<template>
  <RioSnackbarHost>
    <RouterView />
  </RioSnackbarHost>
</template>
```

Components inside it show a snackbar with the `show()` of `useSnackbar()`.

```vue
<script setup>
import { RioButton, useSnackbar } from '@rio-m3e/vue';

const snackbar = useSnackbar();
const save = () => snackbar.show({ message: 'Draft saved' });
</script>

<template>
  <RioButton @click="save">Save draft</RioButton>
</template>
```

The component that renders the `RioSnackbarHost` itself can call `show()` with a template ref. The examples on this page all use a template ref.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/snackbar/Basic.vue
:::

A snackbar goes away after 4 seconds. The time stops while the mouse is over it or the focus is in it. Several snackbars appear one at a time, in order.

## Action button {#action}

With text in `action`, the snackbar shows one button. A snackbar with an action stays until the user presses the button or closes it. With `dismissible`, it shows a close button too.  
`show()` returns a `Promise` that settles when the snackbar goes away. Its value is `'action'` if the action button was pressed, and `'dismissed'` otherwise.

<Demo><Action /></Demo>

::: details
<<< @/demos/components/snackbar/Action.vue
:::

::: info
Register the close button's icon as the app's [icon alias](../intro/customization.md#icons-options) `close`.
:::

If the button's text is long, `actionOnNewLine` puts the button under the message.

<Demo><LongAction /></Demo>

::: details
<<< @/demos/components/snackbar/LongAction.vue
:::

## Duration {#duration}

`duration` sets how long the snackbar shows.

- `'short'`: 4 seconds. The default for a snackbar without an action.
- `'long'`: 10 seconds
- `'indefinite'`: shows until the user or the app closes it. The default for a snackbar with an action.
- A number: milliseconds

`dismiss()` closes the snackbar on the screen. To cancel a particular snackbar, pass `show()` an `AbortSignal` as `signal`. This also cancels a snackbar that is still waiting.

```js
const controller = new AbortController();
snackbar.show({ message: 'Uploading…', duration: 'indefinite', signal: controller.signal });

// Once the upload is done, close the earlier snackbar and show the new content
controller.abort();
snackbar.show({ message: 'Upload complete' });
```

## Placement {#placement}

Snackbars appear at the bottom center of the window. With `align="start"`, they sit at the start side in wide windows.

If a [FAB](./fab.md), a [toolbar](./toolbar.md), or a [navigation bar](./navigation-bar.md) that is fixed on the screen overlaps the snackbar, the snackbar moves above it, and beside a [navigation rail](./navigation-rail.md), it stays within the width the rail leaves. To keep it clear of an element of your own too, set `anchor` to the element, a template ref, or a selector.

```vue
<RioSnackbarHost anchor=".media-player">
  <RouterView />
</RioSnackbarHost>
```

While a modal dialog is open, new snackbars don't appear, and wait until the dialog closes. To show snackbars inside a dialog, wrap the `RioDialog`'s content in a `RioSnackbarHost`.

## Changing the content {#custom}

With the `snackbar` slot, you can draw the snackbar yourself. Connect the `action` and `dismiss` that the slot gets to the events of `RioSnackbar`.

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

## Accessibility {#accessibility}

When a snackbar appears, screen readers read its message without interrupting what they are saying. The focus doesn't move.

A snackbar that goes away by itself is easy to miss. Let users find the same information on the page too, as the button's text changes in the example under Basic usage.

So that users can move the focus to a snackbar with an action, set a keyboard shortcut with `shortcut`, and tell users about it, in a help page for example.

```vue
<RioSnackbarHost shortcut="Alt+G">
  <RouterView />
</RioSnackbarHost>
```

When a snackbar with the focus goes away, the focus returns to the element that had it.

### Keyboard

| Key                         | Action                                    |
| --------------------------- | ----------------------------------------- |
| The key set with `shortcut` | Moves to the snackbar's first button      |
| Tab                         | Moves between the snackbar's buttons      |
| Space, Enter                | Presses the focused button                |
| Escape                      | Closes the snackbar if the focus is in it |

## Specs

These are Material 3's specs for snackbars.

### Dimensions

| Element                                | Size                          |
| -------------------------------------- | ----------------------------- |
| Height                                 | One line 48px, two lines 68px |
| Corners                                | 4px                           |
| Padding at the start                   | 16px                          |
| Padding after the action button        | 8px                           |
| Close icon                             | 24px                          |
| Padding on each side of the close icon | 12px                          |

The message is body-medium, the button's text is label-large, and the elevation is level 3.

### Colors

| Element                | Value                |
| ---------------------- | -------------------- |
| Background             | `inverse-surface`    |
| Message and close icon | `inverse-on-surface` |
| Action button          | `inverse-primary`    |

> **Differs from the spec.** The spec uses `secondary` for every component's focus ring. It is hard to see on a snackbar's dark background, so Rio uses `inverse-primary`, as the action button does.

## Recommendations

This is the usage that Material 3's [snackbar guidelines](https://m3.material.io/components/snackbar/guidelines) recommend.

- Keep the message to one line where you can, and to two lines at most in narrow windows.
- Don't put icons or links in the message. If you need a link, use the action button.
- For something the user can take back, add an "Undo" button.
- Don't make a snackbar the only way to reach an essential feature. If the user has to make a decision, use a [dialog](./dialog.md).
- Don't let it cover navigation or elements that are pressed often.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Width**: it is 12px from the window's edges, and at most 600px wide. In windows narrower than 600px, it fills the width, and in wider ones, it fits the message.
- **Stopping the time**: besides the mouse and the focus, the time also stops while the page is hidden.
- **Elements that scroll**: it doesn't keep clear of FABs or toolbars that scroll with the page.
- **Density**: parent elements' `--rio-density` doesn't apply to the snackbar's buttons.
- **Motion**: the snackbar grows from 80% of its size as it appears, and shrinks as it goes away. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, only the opacity changes.

## API

### `RioSnackbarHost`

Other attributes, such as `class`, go to the element that holds the snackbar.

#### Props

| Name       | Type                                           | Default            | Description                                                                                              |
| ---------- | ---------------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------- |
| `align`    | `'center' \| 'start'`                          | `'center'`         | The position in windows 600px wide or wider                                                              |
| `offset`   | `number`                                       | `12`               | The space under the snackbar in px, from the bottom of the window or from the element it keeps clear of. |
| `anchor`   | `string \| Element \| ComponentPublicInstance` | -                  | What the snackbar keeps clear of. A selector, an element, or a component's template ref.                 |
| `shortcut` | `string`                                       | -                  | The keyboard shortcut that moves the focus to the snackbar's buttons, such as `'Alt+G'`.                 |
| `locale`   | `string`                                       | The app's language | The close button's language                                                                              |
| `messages` | `Partial<SnackbarMessages>`                    | -                  | The close button's [messages](../intro/localization.md#messages)                                         |

#### Slots

| Name       | Value                                                                  | Description                                                      |
| ---------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `default`  | -                                                                      | The app's content. Components inside it can use `useSnackbar()`. |
| `snackbar` | `{ snackbar: SnackbarEntry, action: () => void, dismiss: () => void }` | A snackbar you draw yourself                                     |

### `useSnackbar()` {#use-snackbar}

Returns an object that controls the snackbars of the nearest `RioSnackbarHost` above. Call it in the `setup` of a component inside the `RioSnackbarHost`. A `RioSnackbarHost`'s template ref has the same methods.

| Name      | Type                                                             | Description                                               |
| --------- | ---------------------------------------------------------------- | --------------------------------------------------------- |
| `show`    | `(request: SnackbarRequest) => Promise<'action' \| 'dismissed'>` | Shows a snackbar. If there are others, it waits its turn. |
| `dismiss` | `() => void`                                                     | Closes the snackbar on the screen.                        |

#### `SnackbarRequest`

| Name              | Type                                          | Default    | Description                                                                                                         |
| ----------------- | --------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------- |
| `message`         | `string`                                      | (required) | The message                                                                                                         |
| `action`          | `string`                                      | -          | The action button's text                                                                                            |
| `dismissible`     | `boolean`                                     | `false`    | Shows a close button                                                                                                |
| `actionOnNewLine` | `boolean`                                     | `false`    | Puts the button under the message.                                                                                  |
| `duration`        | `'short' \| 'long' \| 'indefinite' \| number` | -          | How long it shows. A number is in milliseconds. Without it, `'indefinite'` with an `action`, and `'short'` without. |
| `signal`          | `AbortSignal`                                 | -          | When aborted, closes the snackbar or takes it out of the queue                                                      |

### `RioSnackbar`

The snackbar to use in the `snackbar` slot. `RioSnackbarHost` takes care of showing it and taking it away.

#### Props

| Name              | Type                        | Default            | Description                                                      |
| ----------------- | --------------------------- | ------------------ | ---------------------------------------------------------------- |
| `message`         | `string`                    | -                  | The message                                                      |
| `action`          | `string`                    | -                  | The action button's text                                         |
| `dismissible`     | `boolean`                   | `false`            | Shows a close button                                             |
| `actionOnNewLine` | `boolean`                   | `false`            | Puts the button under the message.                               |
| `locale`          | `string`                    | The app's language | The close button's language                                      |
| `messages`        | `Partial<SnackbarMessages>` | -                  | The close button's [messages](../intro/localization.md#messages) |

#### Events

| Name      | Value | Description                       |
| --------- | ----- | --------------------------------- |
| `action`  | -     | When the action button is pressed |
| `dismiss` | -     | When the close button is pressed  |

#### Slots

| Name         | Description                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `default`    | The message to show instead of `message`                                                                                             |
| `close-icon` | The close button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `close` is used. |

## Sources

- Material 3 snackbar: [Specs](https://m3.material.io/components/snackbar/specs), [Guidelines](https://m3.material.io/components/snackbar/guidelines), [Accessibility](https://m3.material.io/components/snackbar/accessibility)
- Duration and motion: Compose Material 3 [`SnackbarHost.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SnackbarHost.kt)
- Width and spacing: Compose Material 3 [`Snackbar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Snackbar.kt)
- Accessibility: [WAI-ARIA `status`](https://www.w3.org/TR/wai-aria-1.2/#status)
