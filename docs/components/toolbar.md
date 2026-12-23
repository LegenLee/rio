---
machineTranslatedFrom: ko
---

<script setup>
import Docked from '/demos/components/toolbar/Docked.vue';
import Floating from '/demos/components/toolbar/Floating.vue';
import Vertical from '/demos/components/toolbar/Vertical.vue';
import WithFab from '/demos/components/toolbar/WithFab.vue';
import HideOnScroll from '/demos/components/toolbar/HideOnScroll.vue';
import Overflow from '/demos/components/toolbar/Overflow.vue';
</script>

# Toolbar

A toolbar gathers the actions used often on the current page in one place.

## Basic usage

Put [icon buttons](./icon-button.md), [buttons](./button.md), and the like in a `RioToolbar`.  
By default, it is a docked toolbar, which fills the full width at the bottom of the window.

<Demo><Docked /></Demo>

::: details
<<< @/demos/components/toolbar/Docked.vue
:::

The toolbar doesn't fix its own position. Fix it to the bottom of the window with `position: fixed`, or put it in the last row of a vertical flexbox that fills the window's height.

## Floating toolbar {#floating}

With `type="floating"`, the toolbar is only as wide as its content and floats over the page. Place it at least 16px from the window's edges.  
`variant="vibrant"` shows the toolbar in more prominent colors. Use it, for example, to tell that the page's state has changed, as in an editing mode.  
`flat` removes a floating toolbar's shadow.

<Demo><Floating /></Demo>

::: details
<<< @/demos/components/toolbar/Floating.vue
:::

### Vertical toolbar {#vertical}

`orientation="vertical"` lays out a floating toolbar vertically.

<Demo><Vertical /></Demo>

::: details
<<< @/demos/components/toolbar/Vertical.vue
:::

### With a FAB {#fab}

A [FAB](./fab.md) in the `fab` slot goes beside the floating toolbar. Its color and size follow the toolbar.  
With `collapse-on-scroll`, the toolbar shrinks into the FAB on scrolling down, and expands again on scrolling up.

<Demo><WithFab /></Demo>

::: details
<<< @/demos/components/toolbar/WithFab.vue
:::

To collapse and expand it yourself, regardless of scrolling, use `expanded`.

::: warning
With the `fab` slot, `class` and `style` go to the element around both the toolbar and the FAB.
:::

## Hiding on scroll {#hide-on-scroll}

With `hide-on-scroll`, the toolbar hides outside the window on scrolling down, and shows again on scrolling up.  
The toolbar follows the document's scroll. To follow another element's, pass that element to `scroll-target`.

<Demo><HideOnScroll /></Demo>

::: details
<<< @/demos/components/toolbar/HideOnScroll.vue
:::

::: warning
A floating toolbar moves with CSS's `translate` property. Set the toolbar's position with `inset` or `transform` instead of `translate`.
:::

With `collapse-on-scroll` too, the toolbar doesn't hide, and only shrinks into the FAB.

## When buttons don't fit {#overflow}

With `overflow`, buttons that don't fit move into a "More options" menu, starting from the last. Choosing an item in the menu works as pressing its button does.  
To try it, drag the bottom right corner of the example below to change its width.

<Demo><Overflow /></Demo>

::: details
<<< @/demos/components/toolbar/Overflow.vue
:::

`max-items` sets the most buttons to show.

To put another item in the menu in place of a button, do as in a [button group](./button-group.md#overflow-item). A [button group](./button-group.md) in a toolbar isn't split, so to let it move into the menu, wrap the whole group in a `RioOverflowItem`.

## Accessibility {#accessibility}

Name the toolbar with `aria-label`, so that screen readers can read which toolbar it is.

A toolbar that is hidden or shrunk into the FAB shows again when it takes the focus from the keyboard. The items of a toolbar collapsed with `expanded` at `false` don't take focus.

### Keyboard

| Key          | Action                                          |
| ------------ | ----------------------------------------------- |
| Tab          | Moves between the items in the toolbar          |
| ← →          | Moves between the items of a horizontal toolbar |
| ↑ ↓          | Moves between the items of a vertical toolbar   |
| Space, Enter | Presses the focused item                        |

Rio's own choices, besides these, are below.

- The arrow keys wrap around from one end to the other.
- Home and End move to the first and last items.
- On items that use the arrow keys themselves, such as text fields and sliders, the toolbar doesn't move the focus. Use Tab to move on.

## Specs

These are Material 3's specs for toolbars.

### Dimensions

| Element                         | `docked`  | `floating`                             |
| ------------------------------- | --------- | -------------------------------------- |
| Height                          | 64px      | 64px (the width of a vertical toolbar) |
| Padding at both ends            | 16px      | 8px                                    |
| Between items                   | 4 to 32px | 4px                                    |
| Corners                         | 0         | 50%                                    |
| Elevation                       | Level 0   | Level 3                                |
| Distance from the window's edge | -         | 16px (24px for a vertical toolbar)     |

Icon buttons smaller than 48px take 48px of room, and the padding and gaps are measured from that room.

The dimensions with a FAB are below.

| Element                     | Expanded | Collapsed |
| --------------------------- | -------- | --------- |
| FAB                         | 56px     | 80px      |
| FAB's icon                  | 24px     | 28px      |
| FAB's elevation             | Level 1  | Level 2   |
| Between the toolbar and FAB | 8px      | -         |

### Colors

| Element                                   | `standard`               | `vibrant`               |
| ----------------------------------------- | ------------------------ | ----------------------- |
| Background                                | `surface-container`      | `primary-container`     |
| Icons                                     | `on-surface-variant`     | `on-primary-container`  |
| Background of a `tonal` button that is on | `secondary-container`    | `surface-container`     |
| Icon of a `tonal` button that is on       | `on-secondary-container` | `on-surface`            |
| FAB's background                          | `secondary-container`    | `tertiary-container`    |
| FAB's icon                                | `on-secondary-container` | `on-tertiary-container` |

## Recommendations

This is the usage that Material 3's [toolbar guidelines](https://m3.material.io/components/toolbars/guidelines) recommend.

- Put actions that are the same across pages in a docked toolbar, and actions related to the current content in a floating one.
- Don't show a toolbar and a [navigation bar](./navigation-bar.md) at the same time.
- Emphasize only the one most important action, with a `filled` icon button or a FAB.
- Put a docked toolbar only at the bottom of the window.
- Don't use a vertical toolbar in windows narrower than 600px, and don't put wide icon buttons in one.
- Don't put icon buttons with the `square` shape in a floating toolbar.
- To collapse the toolbar on scroll, put it at the end side of the screen. At the center, the FAB ends up off center once the toolbar collapses.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **The layout of a docked toolbar**: in windows narrower than 600px, the items spread evenly over the full width, and in wider ones they gather at the center, 32px apart.
- **A floating toolbar that doesn't fit**: with `overflow`, a floating toolbar grows only up to 16px from the edges of the element it is in.
- **Scrolling**: `hide-on-scroll` moves by as much as the page scrolls, and if it stops partway, moves to the nearer side. `collapse-on-scroll` collapses or expands after 40px of scrolling.
- **Density**: icon buttons in a toolbar don't follow their parent elements' `--rio-density`, and keep their default size.
- **Motion**: the toolbar collapses and expands on the `fast-spatial` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the size changes at once and only the opacity changes gradually.

## API

### `RioToolbar`

Other attributes, such as `aria-label`, go to the toolbar's root element. With the `fab` slot, `class` and `style` go to the element around both the toolbar and the FAB.

#### Props

| Name               | Type                         | Default            | Description                                                                                                    |
| ------------------ | ---------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------- |
| `type`             | `'docked' \| 'floating'`     | `'docked'`         | The kind of toolbar                                                                                            |
| `variant`          | `'standard' \| 'vibrant'`    | `'standard'`       | Color                                                                                                          |
| `orientation`      | `'horizontal' \| 'vertical'` | `'horizontal'`     | A floating toolbar's direction                                                                                 |
| `flat`             | `boolean`                    | `false`            | Removes a floating toolbar's shadow.                                                                           |
| `hideOnScroll`     | `boolean`                    | `false`            | Hides on scrolling down.                                                                                       |
| `collapseOnScroll` | `boolean`                    | `false`            | With a `fab`, shrinks into the FAB on scrolling down. Takes precedence over `hideOnScroll`.                    |
| `expanded`         | `boolean`                    | `true`             | Whether it is expanded, with a `fab`                                                                           |
| `scrollTarget`     | `HTMLElement`                | The document       | The element whose scroll to follow                                                                             |
| `overflow`         | `boolean`                    | `false`            | Moves the buttons that don't fit into a menu.                                                                  |
| `maxItems`         | `number`                     | -                  | The most buttons to show with `overflow`. When there are more, the "More options" button counts toward it too. |
| `locale`           | `string`                     | The app's language | The language of the "More options" button                                                                      |
| `messages`         | `Partial<OverflowMessages>`  | -                  | The [messages](../intro/localization.md#messages) of the "More options" button                                 |

#### Slots

| Name        | Description                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`   | The toolbar's items, such as buttons, icon buttons, and text fields                                                                               |
| `fab`       | The `RioFab` beside a floating toolbar. Not shown with a docked one.                                                                              |
| `more-icon` | The icon of the "More options" button. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `more` is used. |

For the slots of `RioOverflowItem`, see [Button group](./button-group.md#overflow-item).

## Sources

- Material 3 toolbars: [Specs](https://m3.material.io/components/toolbars/specs), [Guidelines](https://m3.material.io/components/toolbars/guidelines), [Accessibility](https://m3.material.io/components/toolbars/accessibility)
- Scroll behavior and the FAB: Compose Material 3 [`FloatingToolbar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingToolbar.kt)
