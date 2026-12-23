---
machineTranslatedFrom: ko
---

<script setup>
import Plain from '/demos/components/tooltip/Plain.vue';
import Rich from '/demos/components/tooltip/Rich.vue';
import Persistent from '/demos/components/tooltip/Persistent.vue';
import Placement from '/demos/components/tooltip/Placement.vue';
</script>

# Tooltip

A tooltip shows an element's name or description next to it.

## Basic usage

Wrap one element in a `RioTooltip`, and set the content with `text`. It is mostly used to show the name of an icon button, which has no text.

<Demo><Plain /></Demo>

::: details
<<< @/demos/components/tooltip/Plain.vue
:::

A tooltip appears in the ways below.

- When the mouse rests on the element for 0.5 seconds. If another tooltip is already showing, it appears at once.
- When the element is focused with the keyboard
- When a touch is held for 0.5 seconds. The element isn't pressed then.

It goes away 1.5 seconds after both the mouse and the focus have left.

::: warning
`RioTooltip` adds a `<span>` element around the element it wraps. It doesn't affect the layout, but CSS selectors that point directly at a child element, such as `.toolbar > button`, don't find the wrapped element.
:::

## Rich tooltips {#rich}

With `variant="rich"`, a tooltip can hold a description of several lines. `subhead` takes a title, and the `actions` slot up to two text buttons.  
To draw the content yourself, use the `content` slot instead of `text`.

<Demo><Rich /></Demo>

::: details
<<< @/demos/components/tooltip/Rich.vue
:::

### Opening on a press {#persistent}

With `persistent`, the tooltip opens when the element is pressed, not on hover. It stays open until the element is pressed again or the user presses elsewhere.  
Bind whether it is open with `v-model:open`.

<Demo><Persistent /></Demo>

::: details
<<< @/demos/components/tooltip/Persistent.vue
:::

## Placement {#placement}

`side` sets the side the tooltip appears on, and `align` its alignment on that side. If there isn't enough room, it appears on the opposite side.

<Demo><Placement /></Demo>

::: details
<<< @/demos/components/tooltip/Placement.vue
:::

A plain tooltip appears above the element, centered, and a rich tooltip below it, lined up with its start. In an [app bar](./app-bar.md), a plain tooltip appears below.  
The space between the element and the tooltip is 4px. For elements without a visible edge, such as text, set `:offset="8"`.

## Accessibility {#accessibility}

Screen readers read a tooltip's content as the element's description. If the element's name already has the same text, no description is added, so that it isn't read twice.

Always set an icon button's `label`, even with a tooltip. A tooltip doesn't become the button's name.

A rich tooltip with `actions` is read as a dialog, named by its `subhead`.

### Keyboard

| Key          | Action                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------- |
| Tab          | Focusing the element shows the tooltip, and pressing it again moves to the tooltip's buttons |
| Space, Enter | Presses the focused button. With `persistent`, opens or closes the tooltip                   |
| Escape       | Closes the tooltip (Rio's choice)                                                            |

## Specs

These are Material 3's specs for tooltips.

### Dimensions

| Element                | Plain                                       | Rich             |
| ---------------------- | ------------------------------------------- | ---------------- |
| Height                 | 24px                                        | Fits the content |
| Side padding           | 8px                                         | 16px             |
| Padding above          | -                                           | 12px             |
| Padding below          | -                                           | 8px              |
| Corners                | 4px                                         | 12px             |
| Space from the element | 4px, or 8px from an element without an edge | 4px              |
| Title                  | -                                           | title-small      |
| Text                   | body-small                                  | body-medium      |

A rich tooltip's elevation is level 2.

### Colors

| Element    | Plain                | Rich                 |
| ---------- | -------------------- | -------------------- |
| Background | `inverse-surface`    | `surface-container`  |
| Text       | `inverse-on-surface` | `on-surface-variant` |
| Title      | -                    | `on-surface-variant` |
| Buttons    | -                    | `primary`            |

## Recommendations

This is the usage that Material 3's [tooltip guidelines](https://m3.material.io/components/tooltips/guidelines) recommend.

- Don't use a plain tooltip on an element that already has text.
- Important information is easy to miss in a tooltip, so use a [dialog](./dialog.md) for it instead.
- Keep a plain tooltip short, on one line.
- Keep a rich tooltip's title to one line, and its buttons short enough to sit side by side.
- Give a rich tooltip that appears by itself when the page opens a title.
- Don't use `persistent` on icon buttons.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **One at a time**: when a tooltip, a menu, or a dialog opens, the tooltip that was showing closes at once.
- **Pressing the element**: pressing the wrapped element closes the tooltip at once.
- **Moving the mouse**: the tooltip doesn't close when the mouse moves onto it, so users can read its text or press its buttons.
- **Width**: a plain tooltip is at most 200px wide, and a rich tooltip at most 312px, as in the Material 3 Design Kit.
- **Click events**: clicks in the tooltip don't reach the app's elements around it.
- **Motion**: only the tooltip's opacity changes as it appears and goes away, on `fast-effects`.

## API

### `RioTooltip`

Other attributes, such as `class`, go to the `<span>` element around the element and the tooltip.

#### Props

| Name         | Type                                    | Default   | Description                                                                                              |
| ------------ | --------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------- |
| `text`       | `string`                                | -         | The tooltip's text                                                                                       |
| `variant`    | `'plain' \| 'rich'`                     | `'plain'` | The kind of tooltip                                                                                      |
| `subhead`    | `string`                                | -         | The title above the text. Rich tooltips only.                                                            |
| `persistent` | `boolean`                               | `false`   | Opens and closes by pressing the element. Rich tooltips only.                                            |
| `open`       | `boolean`                               | `false`   | Whether the tooltip is open. If not bound with `v-model:open`, the tooltip keeps the value itself.       |
| `side`       | `'top' \| 'bottom' \| 'start' \| 'end'` | -         | The side the tooltip appears on. Without it, `'top'` for a plain tooltip, and `'bottom'` for a rich one. |
| `align`      | `'start' \| 'center' \| 'end'`          | -         | The alignment on the `side`. Without it, `'center'` for a plain tooltip, and `'start'` for a rich one.   |
| `offset`     | `number`                                | `4`       | The space between the element and the tooltip in px                                                      |

#### Events

| Name          | Value     | Description                           |
| ------------- | --------- | ------------------------------------- |
| `update:open` | `boolean` | When the tooltip appears or goes away |

#### Slots

| Name      | Description                                 |
| --------- | ------------------------------------------- |
| `default` | The one element the tooltip is for          |
| `content` | The content to show instead of `text`       |
| `actions` | Up to two text buttons. Rich tooltips only. |

## Sources

- Material 3 tooltips: [Specs](https://m3.material.io/components/tooltips/specs), [Guidelines](https://m3.material.io/components/tooltips/guidelines), [Accessibility](https://m3.material.io/components/tooltips/accessibility)
- Accessibility: [WAI-ARIA tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/), [WCAG 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
