# Carousel

`RioCarousel` and `RioCarouselItem` from `@rio-m3e/vue`, built on `createCarousel`, `createCarouselItem`, `attachCarousel`, and `attachCarouselItem` from `@rio-m3e/core` and `@rio-m3e/styles/carousel.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-08.

## Examples

<script setup>
import Hero from './demos/carousel/Hero.vue';
import MultiBrowse from './demos/carousel/MultiBrowse.vue';
import Uncontained from './demos/carousel/Uncontained.vue';
</script>

### Multi-browse

Large, medium, and small items at once. Scroll it with a trackpad, a finger, or the keys: Tab to the first item, then Left and Right. Show all lists every item, as the spec asks of a carousel on a page that scrolls up and down.

<Demo><MultiBrowse /></Demo>

::: details Code
<<< ./demos/carousel/MultiBrowse.vue
:::

### Hero and centered hero

<Demo><Hero /></Demo>

::: details Code
<<< ./demos/carousel/Hero.vue
:::

### Uncontained

<Demo><Uncontained /></Demo>

::: details Code
<<< ./demos/carousel/Uncontained.vue
:::

## Spec

### Layouts

- "Six layouts: Multi-browse, uncontained, uncontained multi-aspect ratio, hero, center-aligned hero and full-screen"; "Layouts can be start-aligned or center-aligned". The overview's table has the web as "Unavailable".
- **Multi-browse**: "Browsing many visual items at once (like photos), dynamic designs". "On larger screens, more large and medium items are visible".
- **Uncontained**: "Highly-customized or text-heavy carousels… traditional carousel behavior". "Since items don't change size, this layout can be customized to show more text". "Uncontained carousel items bleed over the padding on each side when scrolling".
- **Hero**: "Spotlighting very large visual items". **Center-aligned hero** "adds an additional previewed item on the leading edge, making the large carousel item centered."
- **Uncontained multi-aspect ratio**: "Item widths can range anywhere between 9:16 for min width size to 16:9 for max width." **Full-screen**: "Vertically-scrolling video or image feeds, immersive experiences".

### Measurements and tokens

| Layout                    | Padding at the ends      | Above and below | Between items | Small items | Corners |
| ------------------------- | ------------------------ | --------------- | ------------- | ----------- | ------- |
| Multi-browse              | 16dp and 16dp            | 8dp             | 8dp           | 40–56dp     | 28dp    |
| Uncontained, multi-aspect | 16dp at the leading edge | 8dp             | 8dp           | —           | 28dp    |
| Hero, center-aligned hero | 16dp and 16dp            | 8dp             | 8dp           | 40–56dp     | 28dp    |
| Full-screen               | 0dp                      | 0dp             | 16dp          | —           | —       |

- "Small carousel items have a minimum width of 40dp and a maximum width of 56dp." "Large items have a customizable maximum width that's used to optimally fit carousel items into the available space." "Medium items adjust width dynamically to the carousel size and available space." The spec gives no height.
- The item tokens (`md.comp.carousel-item.*`): the container surface, extra large corners (28dp), at level 0, level 1 hovered; the state layer on-surface, 8% hovered and 10% focused or pressed; disabled, the container at 38%; the focus indicator secondary, 3dp, 2dp out.

### Behavior

- Two scrolling behaviors: "Default: Standard scrolling", and "Snap-scrolling: Scrolled items snap to the carousel's layout". "Carousel items must be fully visible on-screen (except for the uncontained layout). When scrolled, items automatically change size and snap into place". "Hero carousels swipe through one item at a time." "Item visuals have a parallax effect when scrolled".
- The guidelines' videos, measured frame by frame: an item's width changes in step with the scroll between fixed sizes, every item by the same share each frame; its image isn't scaled, but cut around its middle, which moves with the item; and a fling moves one item. At rest, the multi-browse video in 380dp shows a large item of 186dp, a medium of 122dp, and a small of 56dp.
- Text: the reduced-motion video shows no label on small items, and a shrinking item's label gone at about 85% of the large width.
- "Tapping on a carousel item changes the shape slightly, and creates a touch ripple".

### Accessibility

- "On vertically-scrolling pages, carousels require an accessible way to view all the items without horizontally scrolling."
- Focus: "use Tab to place initial focus on the first carousel item. Then, use Tab or the arrow keys to navigate the carousel items. Use the up and down arrow keys to leave the carousel and focus on the next element on the page, like the Show all button."
- Labels: "The carousel container has the container role." For items, "the label reads out the total amount of items and the current item in focus": in the figure, "List item, 1 of 8".

## Recommendations

- Layouts: multi-browse, "Avoid using this layout if the carousel items need lots of text". "At compact breakpoints, only show up to three carousel items if they have text." "A hero carousel at a compact breakpoint should show one large item and one small item".
- Scrolling: standard scrolling is "Recommended for uncontained layouts", and snap-scrolling "Recommended for multi-browse, hero, and full-screen layouts". Use snap-scrolling "so users can easily cycle through items one at a time" in a hero carousel.
- Text: "Item text is optional and should be brief." "Avoid exceeding two lines of text in carousel items at compact breakpoints unless the background is simple". "Consider adapting the text to use brief labels on smaller carousel items."
- "Avoid adding UI elements, like arrows or other icons, within or beside the carousel." "Don't cover the carousel with buttons".
- Show all: "Material recommends adding a Show all button below the carousel, which opens a dedicated vertically-scrolling page of all carousel items." "The Show all button should have a padding of 4dp". With a header, "you can use an arrow icon button instead".
- Focus: "Avoid focusing on the carousel container".
- Reduced motion: "the parallax effect should be removed and carousel items should no longer expand as they come into view. All items are the same size". "For hero carousels with reduced motion, the small carousel item is only partially shown on screen."

## In Rio

### API

```vue
<RioCarousel layout="multi-browse" :item-width="186" label="Places" style="block-size: 221px">
  <RioCarouselItem v-for="place in places" :key="place.id" @click="open(place)">
    <img :src="place.photo" alt="" />
    <span class="label">{{ place.name }}</span>
  </RioCarouselItem>
</RioCarousel>
```

| `RioCarousel` prop | Type                                                              | Default          |
| ------------------ | ----------------------------------------------------------------- | ---------------- |
| `layout`           | `'multi-browse' \| 'hero' \| 'centered-hero' \| 'uncontained'`    | `'multi-browse'` |
| `itemWidth`        | `number`, in px: the large item's width, or an uncontained item's | below            |
| `label`            | `string`: names the list for assistive technology                 | —                |

| `RioCarouselItem` prop | Type                                               | Default |
| ---------------------- | -------------------------------------------------- | ------- |
| `href`                 | `string`: makes the item a link                    | —       |
| `disabled`             | `boolean`: an item that acts but can't be used now | `false` |
| `@click`               | listening makes the item a button                  | —       |

- The default slot of `RioCarouselItem` is its content: an image, which fills the item, and a short label. `class` and `style` go to the `<li>`; every other attribute and listener goes to the element that takes the focus, such as `aria-label` for an item with an image alone.
- **Give the carousel its height**, as `block-size`: the spec gives none, and the items fill it, less 8px above and below.
- **Its width is the one it's given, never its items'**, since its items take their widths from it (`contain: inline-size`). As a block, or in a grid or a flex column, it fills the width; where it would take its content's width, as in a flex row, give it one, as `flex: 1`.

### Layouts and keylines

- **Four layouts, as Compose has them**: `multi-browse`, `hero`, `centered-hero`, and `uncontained` (Rio's choice: the start-aligned hero is the spec's, which Compose's public API leaves out). The keylines, the sizes and places items take as they scroll, are a port of Compose Material3's (Rio's choice: the spec gives no keylines, and Compose's are internal) (`Keylines.kt`, `Strategy.kt`, `Arrangement.kt`, `KeylineList.kt`, `KeylineSnapPosition.kt`, and the placement in `Carousel.kt`), at androidx `079e2e3`, checked against what the original returns and tested with its tests (see [conventions.md](../conventions.md)). The multi-browse carousel in 380px lays out as the spec's video does: 186px, 122px, and 56px.
- **`itemWidth` is the large item's width**, which a multi-browse carousel takes less of so its items fit the width, and the width of an uncontained carousel's items. Without it, 186px (Rio's choice: the large item in the spec's video), and a hero's large item as wide as fits, as Compose's. Small items are 40px to 56px, as the spec's measurements give them; items are 8px apart. A small item takes presses as wide as it shows, so less than 48px across when narrower: the spec gives the small items no target of their own.
- **Multi-browse, hero, and centered hero snap an item at a time; uncontained scrolls freely**, as the spec recommends, with the browser's momentum and snapping (Rio's choice, as the date picker's months). Where each item snaps comes from the keylines (Rio's choice, as above): at the start and the end, the items shift so the first and the last come to the large place.
- **A mouse drags the list**, as a finger swipes it (Rio's choice: the spec has the finger's swipe, and a mouse without a trackpad could otherwise reach the other items only by Shift and the wheel, or the keys). The list follows the pointer; let go, it comes to rest on the nearest item, or, let go at 400px/s or faster, on the next one the way it went, no further than the one beside where the drag started, as Compose's carousel settles a fling by default ([`CarouselDefaults.singleAdvanceFlingBehavior`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Carousel.kt), with its 400dp/s in code that isn't public). An uncontained carousel stays where it is let go. The click that ends a drag does nothing, and the browser's own drag of an image or a link in an item doesn't start. A finger, a pen, and a trackpad scroll it as the browser does.
- **16px of padding at either end, and 8px above and below**, as the spec measures. Multi-browse and hero carousels keep their items inside the padding; an uncontained carousel has its padding at the start only, in the keylines, and its items bleed over it as they scroll, as the spec's caption has it.
- **An item is laid out at the large width and cut to its size around its middle**, which moves with the item, so its image isn't scaled: the spec's parallax, as Compose draws it (Rio's choice: the spec gives no measure of it, and Compose's placement is internal). It shows on surface, with 28px corners. `attachCarousel` writes, on each item, every frame, how far it moves, how much its mask cuts off either side (`--rio-carousel-mask`), and how open it is, from 0 at its smallest to 1 at the large width (`--rio-carousel-open`), for the app's label: the example's fades out as the item shrinks, as the spec's video shows, with `opacity: calc((var(--rio-carousel-open, 1) - 0.85) * 6.67)`.
- **Under reduced motion, nothing moves or is cut**: every item is the large width, as the spec has it, and a hero's small item shows only in part. The setting turned on or off while the carousel shows takes effect at once.
- **It differs from Compose in one place a user could see**: an uncontained carousel's items are `itemWidth` wide. Compose's take the item spacing on top of it, as MDC-Android's items hold their margins, while the spacing also comes between them; Compose documents `itemWidth` as "the width of items in the carousel".

### Items, keys, and focus

- **The carousel is a list, and each item a list item** (Rio's choice: the spec's figure has an item read as "List item, 1 of 8"), named by `label`. An item is a link with `href`, a button with a `@click` listener, as a button card is, `role="button"` on an element that can hold images and blocks, or else static, a group, which an `aria-label` can name (Rio's choice, as the slides of the [ARIA Authoring Practices' carousel](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) are groups). A press ripples over the item's content, and an item that acts has the state layer over it too (Rio's choice: an item is mostly an image, which would cover a layer under it), and rises a level as it is hovered.
- **Tab goes from item to item; Left and Right move the focus to the item beside, the way the line goes; Up and Down leave the carousel**, to what Tab stops at before or after it, inside the open dialog it is in, if any, as the spec's keys have them. A static item takes the focus too, so the keys reach every item. Enter presses a button, and Space a button or a link. An item the keyboard focuses scrolls to where it snaps; one a pointer presses stays where it is.
- **The focus ring goes inside the item.**

  > **Deviation from the spec.** The item tokens put the focus ring 2dp outside the item. The list clips what is outside it, so the ring would be cut at the list's edges; Rio draws it inside the item, where it shows whole.

- **Show all is the app's** (Rio's choice): the example puts a text button 4px under the carousel, at its end, as the spec's figure does.

### Values and their sources

- The measurements, the item tokens, and the behavior come from the spec's pages; the keylines, the snapping, the parallax, and how a mouse's drag comes to rest from Compose's carousel at androidx `079e2e3`, checked against the spec's videos.

### Not yet

- **Full-screen and uncontained multi-aspect ratio carousels**, and center-aligned multi-browse.
- **The shape change of a pressed item**: the spec's video widens it by about 10dp, its neighbors giving way, for about 0.45s.
- **Vertical carousels**.

## Sources

- [M3 Carousel – Overview](https://m3.material.io/components/carousel/overview)
- [M3 Carousel – Specs](https://m3.material.io/components/carousel/specs) (the measurements and the item tokens)
- [M3 Carousel – Guidelines](https://m3.material.io/components/carousel/guidelines), and its videos, measured frame by frame
- [M3 Carousel – Accessibility](https://m3.material.io/components/carousel/accessibility)
- Ported, Compose Material3 @ androidx `079e2e3`: [`Keylines.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Keylines.kt), [`Strategy.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Strategy.kt), [`Arrangement.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Arrangement.kt), [`KeylineList.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/KeylineList.kt), [`KeylineSnapPosition.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/KeylineSnapPosition.kt), and [`Carousel.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Carousel.kt)'s `carouselItem`; and their tests, [`ArrangementTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidHostTest/kotlin/androidx/compose/material3/carousel/ArrangementTest.kt), [`KeylineTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidHostTest/kotlin/androidx/compose/material3/carousel/KeylineTest.kt), [`StrategyTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidHostTest/kotlin/androidx/compose/material3/carousel/StrategyTest.kt), [`KeylineSnapPositionTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidHostTest/kotlin/androidx/compose/material3/carousel/KeylineSnapPositionTest.kt), [`MultiBrowseTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidHostTest/kotlin/androidx/compose/material3/carousel/MultiBrowseTest.kt), [`UncontainedTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidHostTest/kotlin/androidx/compose/material3/carousel/UncontainedTest.kt), [`CenteredHeroTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidHostTest/kotlin/androidx/compose/material3/carousel/CenteredHeroTest.kt), and [`CarouselTest.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/androidDeviceTest/kotlin/androidx/compose/material3/carousel/CarouselTest.kt)
- Compose Foundation @ androidx `079e2e3`, how a fling settles: [`PagerSnapDistance.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/pager/PagerSnapDistance.kt) (`atMost`), [`PagerSnapLayoutInfoProvider.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/gestures/snapping/PagerSnapLayoutInfoProvider.kt) and [`LazyListSnapLayoutInfoProvider.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/gestures/snapping/LazyListSnapLayoutInfoProvider.kt) (the nearest item, or the next), [`SnapFlingBehavior.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/gestures/snapping/SnapFlingBehavior.kt) (`MinFlingVelocityDp`)
- Implementation reference, not spec: Material Components for Android @ `2dd36cd`, [`UncontainedCarouselStrategy.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/carousel/UncontainedCarouselStrategy.java) (its items' sizes holding their margins)
