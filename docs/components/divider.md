---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/divider/Basic.vue';
import Vertical from '/demos/components/divider/Vertical.vue';
</script>

# Divider

A divider separates content with a thin line to show how it is grouped.

## Basic usage

`RioDivider` draws a horizontal line that fills the width of the element around it. `inset` leaves space at the line's ends.

- `none`: fills the full width. Use it to separate content that differs. This is the default.
- `start`: leaves 16px at the start. Use it to separate related content within a group.
- `middle`: leaves 16px at both ends.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/divider/Basic.vue
:::

::: info
Between the items of a `RioList`, use the `divider` of `RioListItem` instead of `RioDivider`.
:::

## Changing the inset {#inset}

If you need another inset, for example to line up with the text after an icon, set `--rio-divider-inset`. It applies when `inset` is `start` or `middle`.

```vue
<RioDivider inset="start" style="--rio-divider-inset: 56px" />
```

## Vertical dividers {#vertical}

`orientation="vertical"` draws a vertical line. In a horizontal flexbox, it fills the height of its row.  
Then `inset="start"` leaves space at the top, and `inset="middle"` at the top and bottom.

<Demo><Vertical /></Demo>

::: details
<<< @/demos/components/divider/Vertical.vue
:::

## Accessibility {#accessibility}

Screen readers don't read a divider. If users need to know that the content is separated, set `role="separator"`. On a vertical line, set `aria-orientation="vertical"` too.

```vue
<RioDivider role="separator" />
<RioDivider orientation="vertical" role="separator" aria-orientation="vertical" />
```

## Specs

These are Material 3's specs for dividers.

| Element                       | Value             |
| ----------------------------- | ----------------- |
| Thickness                     | 1px               |
| `start`'s inset at the start  | 16px              |
| `middle`'s inset at both ends | 16px              |
| Color                         | `outline-variant` |

## Recommendations

This is the usage that Material 3's [divider guidelines](https://m3.material.io/components/divider/guidelines) recommend.

- Use it only where space alone can't group the content. Too many lines make the screen look busy.
- Use it to separate groups rather than every single item.
- To show the information's hierarchy, separate content that differs with full-width lines, and content within a group with inset ones.
- Within one element, such as a card, use a full-width line to separate an area that can be pressed from one that can't.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **The insets' names**: the spec's measurements and the guidelines describe inset lines differently. Rio follows the measurements, and calls an inset at one end `start` and at both ends `middle`.
- **Right-to-left languages**: `start`'s inset is on the right.
- **Vertical lines' inset**: the spec doesn't give one for vertical lines, so the same size as horizontal lines' applies at the top and bottom.

## API

### `RioDivider`

Other attributes, such as `class` and `role`, go to the divider's root element.

#### Props

| Name          | Type                            | Default        | Description                  |
| ------------- | ------------------------------- | -------------- | ---------------------------- |
| `orientation` | `'horizontal' \| 'vertical'`    | `'horizontal'` | The line's direction         |
| `inset`       | `'none' \| 'start' \| 'middle'` | `'none'`       | The space at the line's ends |

#### CSS variables

| Name                  | Default | Description                                   |
| --------------------- | ------- | --------------------------------------------- |
| `--rio-divider-inset` | `16px`  | The space when `inset` is `start` or `middle` |

## Sources

- Material 3 divider: [Specs](https://m3.material.io/components/divider/specs), [Guidelines](https://m3.material.io/components/divider/guidelines), [Accessibility](https://m3.material.io/components/divider/accessibility)
- Accessibility: [Material Web divider](https://github.com/material-components/material-web/blob/main/docs/components/divider.md), [WAI-ARIA `separator`](https://www.w3.org/TR/wai-aria-1.2/#separator)
