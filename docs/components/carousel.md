---
machineTranslatedFrom: ko
---

<script setup>
import MultiBrowse from '/demos/components/carousel/MultiBrowse.vue';
import Hero from '/demos/components/carousel/Hero.vue';
import Uncontained from '/demos/components/carousel/Uncontained.vue';
import Actionable from '/demos/components/carousel/Actionable.vue';
</script>

# Carousel

A carousel is for browsing visual items, such as images, horizontally. The items grow and shrink as it scrolls.

## Basic usage

Put `RioCarouselItem`s in a `RioCarousel`, and an image in each item's default slot.

<Demo><MultiBrowse /></Demo>

::: details
<<< @/demos/components/carousel/MultiBrowse.vue
:::

A carousel has no height of its own, so set one with `block-size`, as in the example. The items are as tall as the carousel, less its 8px of padding above and below.

::: warning
A carousel's width doesn't grow to fit its items. In a horizontal flexbox, set its width with `flex: 1` or `inline-size`.
:::

## Layout {#layout}

`layout` provides the arrangements below.

- `multi-browse`: shows large, medium, and small items at once. Use it for looking through many items. This is the default.
- `hero`: shows one large item and a small one after it. Use it to emphasize one item.
- `centered-hero`: shows a large item in the center, and small ones on both sides.
- `uncontained`: shows every item at the same width. Use it to put text in the items.

<Demo><Hero /></Demo>

::: details
<<< @/demos/components/carousel/Hero.vue
:::

`uncontained` items are cut off at the carousel's edge, and scrolling can stop anywhere. The other layouts move one item at a time.

<Demo><Uncontained /></Demo>

::: details
<<< @/demos/components/carousel/Uncontained.vue
:::

## Item width {#item-width}

`item-width` sets the width of the large items. With `uncontained`, it is the width of every item.  
With `multi-browse`, `hero`, and `centered-hero`, the large items can be narrower than the width you set.

```vue
<RioCarousel :item-width="240" label="Places">...</RioCarousel>
```

The default is 186px, and with `hero` and `centered-hero`, the large item is as wide as fits.

## Pressable items {#actionable}

With `href`, an item becomes a link, and with a `click` event listener and no `href`, a button. With `disabled`, it can't be pressed.

If you place text over an item, hide it while the item is small. In the CSS of the elements in an item, `--rio-carousel-open` tells how far the item is open: `0` at its smallest, and `1` at its largest.

<Demo><Actionable /></Demo>

::: details
<<< @/demos/components/carousel/Actionable.vue
:::

## Showing all items {#show-all}

On a page that scrolls vertically, a carousel must come with a way to see every item without scrolling sideways. Material 3 recommends a button under the carousel that goes to a page with all the items.

```vue
<RioCarousel label="Places" class="places">...</RioCarousel>
<RioButton variant="text" href="/places">Show all</RioButton>
```

## Accessibility {#accessibility}

Screen readers read a carousel as a list. Name it with `label`.

If an item has only an image, name the item with `aria-label`, and set `alt=""` on the image. If a pressable item has text, that text is read as its name.

### Keyboard

| Key          | Action                                                |
| ------------ | ----------------------------------------------------- |
| Tab          | Moves between the items                               |
| ← →          | Move to the item beside it                            |
| ↑ ↓          | Leave the carousel, to the element before or after it |
| Space, Enter | Presses the focused item                              |

Items that can't be pressed take focus too, so every item can be seen with the keyboard (Rio's choice).

> **Differs from the spec.** The spec draws the focus ring outside the item. Rio's carousel cuts off what overflows it, so Rio draws the ring inside the item, where it isn't cut off.

## Specs

These are Material 3's specs for carousels. Of the spec's layouts, `full-screen` and `uncontained` with a different aspect ratio for each item aren't provided.

### Dimensions

| Element                 | `multi-browse`, `hero`, `centered-hero` | `uncontained`     |
| ----------------------- | --------------------------------------- | ----------------- |
| Padding at the ends     | 16px                                    | 16px at the start |
| Padding above and below | 8px                                     | 8px               |
| Between items           | 8px                                     | 8px               |
| Small item width        | 40–56px                                 | -                 |
| Corners                 | 28px                                    | 28px              |

### Colors

| Element                  | Value        |
| ------------------------ | ------------ |
| Item background          | `surface`    |
| State layer              | `on-surface` |
| Elevation (rest → hover) | 0 → 1        |
| Disabled item            | 38% opacity  |

## Recommendations

This is the usage that Material 3's [carousel guidelines](https://m3.material.io/components/carousel/guidelines) recommend.

- For items that need a lot of text, use `uncontained`, not `multi-browse`.
- Keep the text in items short, and on narrow screens, to two lines at most.
- In windows narrower than 600px, show at most three items with text at a time.
- Don't add elements such as arrows in or beside the carousel, and don't put buttons over it.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Item arrangement**: the items' sizes and positions are calculated in the same way as in Compose Material 3's carousel.
- **Images**: as an item gets smaller, its image isn't scaled down. Its sides are cropped around the center.
- **Mouse**: dragging with a mouse scrolls the carousel. When released, it moves to the nearest item, and when flicked, to the next item in that direction. `uncontained` stops where it is released.
- **Right-to-left languages**: the first item is on the right, and the scroll direction is reversed too.
- **Motion**: with the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, every item shows at the large item's width, and its size doesn't change as the carousel scrolls.

## API

### `RioCarousel`

Other attributes, such as `class` and `id`, go to the carousel's root element.

#### Props

| Name        | Type                                                           | Default          | Description                                                                                               |
| ----------- | -------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------- |
| `layout`    | `'multi-browse' \| 'hero' \| 'centered-hero' \| 'uncontained'` | `'multi-browse'` | How the items are arranged                                                                                |
| `itemWidth` | `number`                                                       | `186`            | The large items' width in px. Without it, `hero` and `centered-hero` make the large item as wide as fits. |
| `label`     | `string`                                                       | -                | The name that screen readers read                                                                         |

#### Slots

| Name      | Description        |
| --------- | ------------------ |
| `default` | `RioCarouselItem`s |

### `RioCarouselItem`

`class` and `style` go to the `<li>` that wraps the item, and other attributes, such as `aria-label`, and event listeners go to the element inside that takes focus.

#### Props

| Name       | Type      | Default | Description                                     |
| ---------- | --------- | ------- | ----------------------------------------------- |
| `href`     | `string`  | -       | The address to go to. With it, drawn as a link. |
| `disabled` | `boolean` | `false` | Disables a pressable item                       |

#### Events

| Name    | Value        | Description                                                                                                               |
| ------- | ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `click` | `MouseEvent` | When the item is pressed. Listening to this event without `href` makes the item a button. Not emitted by a disabled item. |

#### Slots

| Name      | Description                                  |
| --------- | -------------------------------------------- |
| `default` | An image that fills the item, and short text |

#### CSS variables

Rio sets this variable on the items. Only read its value.

| Name                  | Value   | Description                                                        |
| --------------------- | ------- | ------------------------------------------------------------------ |
| `--rio-carousel-open` | `0`–`1` | How far the item is open. `0` at its smallest, `1` at its largest. |

## Sources

- Material 3 carousel: [Specs](https://m3.material.io/components/carousel/specs), [Guidelines](https://m3.material.io/components/carousel/guidelines), [Accessibility](https://m3.material.io/components/carousel/accessibility)
- Item arrangement and scrolling: Compose Material 3 [`Carousel.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Carousel.kt), [`Keylines.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Keylines.kt)
