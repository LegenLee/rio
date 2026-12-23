---
machineTranslatedFrom: ko
---

<script setup>
import Small from '/demos/components/app-bar/Small.vue';
import Flexible from '/demos/components/app-bar/Flexible.vue';
import ScrollBehavior from '/demos/components/app-bar/ScrollBehavior.vue';
import Search from '/demos/components/app-bar/Search.vue';
import Overflow from '/demos/components/app-bar/Overflow.vue';
</script>

# App bar

An app bar shows the current page's title and main actions at the top of the screen.

## Basic usage

Set the title in `headline` and the subtitle in `subtitle`. A menu or back button goes in the `leading` slot, and the page's actions in the `trailing` slot.  
`align="center"` centers the title.

<Demo column><Small /></Demo>

::: details
<<< @/demos/components/app-bar/Small.vue
:::

The title is drawn as an `<h1>` element. If the page has another `<h1>`, change the level with `heading-level` to draw it as another heading element.  
A title that isn't text, such as a logo, can go in the `headline` slot.

## Large titles {#flexible}

`variant` shows the title larger. The title goes on a row below the buttons, and if it is long, it wraps and the app bar grows taller with it.

- `medium-flexible`: use it to show the title large.
- `large-flexible`: use it to emphasize the page's title.

<Demo column><Flexible /></Demo>

::: details
<<< @/demos/components/app-bar/Flexible.vue
:::

## Scrolling {#scrolling}

When content scrolls under the app bar, the app bar's background color changes. `scroll-behavior` sets what it does as the page scrolls.

- `pinned`: always stays in place. This is the default.
- `hide`: hides on scrolling down, and shows again on scrolling up.
- `collapse`: the large title shrinks to the size of `small` on scrolling down, and grows again back at the top. It works with `medium-flexible` and `large-flexible`.

<Demo column><ScrollBehavior /></Demo>

::: details
<<< @/demos/components/app-bar/ScrollBehavior.vue
:::

The app bar follows the document's scroll. To follow another element's, pass the element that scrolls to `scroll-target`, as in the example above.

### Placement {#placement}

The app bar doesn't fix its own position. We recommend placing it in one of the ways below.

- **Above the element that scrolls**: as in the example above, put the app bar in the first row of a vertical flexbox, and below it a main area that fills the rest with `flex: 1`. When the app bar hides or shrinks, the content grows by as much.
- **Inside the element that scrolls**: put the app bar first, and fix it with `position: sticky`.

  ```css
  .app-bar {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
  }
  ```

- **Fixed to the window**: fix it with `position: fixed`, and leave space at the top as high as the app bar, so that it doesn't cover the content.

::: warning
`hide` moves the app bar with CSS's `translate` property. Set the app bar's position with `inset` or `transform` instead of `translate`.
:::

## Search app bar {#search}

With `variant="search"` and a [search](./search.md) in the `search` slot, the app bar shows a search bar in place of the title.

<Demo column><Search /></Demo>

::: details
<<< @/demos/components/app-bar/Search.vue
:::

The search bar's text is centered. To align it to the start, set `align="start"`.

::: info
A search app bar doesn't show `headline` and `subtitle`. If you need one, add the page's title separately as an `<h1>` element.
:::

## When buttons don't fit {#overflow}

With `overflow`, buttons in `trailing` that don't fit move into a "More options" menu, starting from the last. Choosing an item in the menu works as pressing its button does.  
`max-items` sets the most buttons to show. In the example below, a window narrower than 600px shows only three, counting "More options".

<Demo column><Overflow /></Demo>

::: details
<<< @/demos/components/app-bar/Overflow.vue
:::

To put another item in the menu in place of a button, do as in a [button group](./button-group.md#overflow-item).

> **Differs from the recommendations.** Material 3 recommends not truncating the title. In the example, when the app bar runs out of room, the title is cut with an ellipsis first, and only when that isn't enough do buttons move into the menu. To keep the title whole, set `max-items` on narrow screens.

## Accessibility {#accessibility}

The app bar is drawn as a `<header>` element, and the title as a heading element of its `heading-level`, so screen reader users can find the page's title by moving between headings.  
Give icon buttons a `label` that describes their action.

The small title in an app bar shrunk by `collapse` is a copy of the original, and screen readers don't read it. Don't put elements that take focus, such as links, in the `headline` slot.

### Keyboard

| Key          | Action                                              |
| ------------ | --------------------------------------------------- |
| Tab          | Moves the focus through the buttons, from the first |
| Space, Enter | Presses the focused button                          |

An app bar hidden by `hide` shows again when it takes the focus from the keyboard (Rio's choice).

## Specs

These are Material 3's specs for app bars.

### Dimensions

| Element                  | `small`      | `medium-flexible` | `large-flexible` |
| ------------------------ | ------------ | ----------------- | ---------------- |
| Height                   | 64px         | 112px             | 120px            |
| Height (with a subtitle) | 64px         | 136px             | 152px            |
| Title type scale         | title-large  | headline-medium   | display-small    |
| Subtitle type scale      | label-medium | label-large       | title-medium     |
| Side padding             | 4px          | 4px               | 4px              |
| Buttons' touch target    | 48px         | 48px              | 48px             |

The dimensions of `search` are below.

| Element                            | Size                                                                           |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| Height                             | 64px                                                                           |
| Search bar height                  | 56px                                                                           |
| Between the search bar and buttons | 8px                                                                            |
| Search bar width                   | The full width between the buttons. Beyond 312px, the larger of 312px and half |

### Colors

| Element        | Default              | Scrolled                    |
| -------------- | -------------------- | --------------------------- |
| Background     | `surface`            | `surface-container`         |
| Leading icon   | `on-surface`         | `on-surface`                |
| Title          | `on-surface`         | `on-surface`                |
| Subtitle       | `on-surface-variant` | `on-surface-variant`        |
| Trailing icons | `on-surface-variant` | `on-surface-variant`        |
| Search bar     | `surface-container`  | `surface-container-highest` |

## Recommendations

This is the usage that Material 3's [app bar guidelines](https://m3.material.io/components/app-bars/guidelines) recommend.

- After the title, put one of the current page's actions, or two at most. Put more actions in a [toolbar](./toolbar.md).
- The most important action can be emphasized with a `filled` or `tonal` icon button. Emphasize only one.
- Use short titles in `small`, and show long ones in `medium-flexible` or `large-flexible`, within two lines.
- Let the app bar fill the window's full width, and don't round its corners.
- Use a search app bar on a home screen where search is central to the app, and include the word "search" in the hint text, as in "Search mail".

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Shadow**: the elevation token of a scrolled app bar is level 2, but as the spec's text describes, only the background color changes, without a shadow.
- **When scrolling stops**: `hide` moves by as much as the page scrolls, and if it stops partway, it moves to the nearer side on the `default-effects` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it moves there at once.
- **Without a leading button**: the title starts 16px from the app bar's edge.
- **The search bar's width**: it grows only up to 720px. With `overflow` too, the search bar's room is kept first, and buttons move into the menu.
- **Density**: icon buttons in an app bar don't follow their parent elements' `--rio-density`, and keep their default size.

## API

### `RioAppBar`

Other attributes, such as `class` and `aria-label`, go to the app bar's root element, a `<header>`.

#### Props

| Name             | Type                                                           | Default            | Description                                                                                                             |
| ---------------- | -------------------------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `variant`        | `'small' \| 'medium-flexible' \| 'large-flexible' \| 'search'` | `'small'`          | The kind of app bar                                                                                                     |
| `headline`       | `string`                                                       | -                  | The title                                                                                                               |
| `subtitle`       | `string`                                                       | -                  | The subtitle                                                                                                            |
| `align`          | `'start' \| 'center'`                                          | `'start'`          | The title's position. If `variant` is `'search'`, the position of the search bar's text, which defaults to `'center'`.  |
| `headingLevel`   | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                   | `1`                | The title element's level                                                                                               |
| `scrollBehavior` | `'pinned' \| 'hide' \| 'collapse'`                             | `'pinned'`         | What it does as the page scrolls                                                                                        |
| `scrollTarget`   | `HTMLElement`                                                  | The document       | The element whose scroll to follow                                                                                      |
| `scrolled`       | `boolean`                                                      | -                  | Whether to show the scrolled colors. Without it, follows the scroll.                                                    |
| `overflow`       | `boolean`                                                      | `false`            | Moves the trailing buttons that don't fit into a menu.                                                                  |
| `maxItems`       | `number`                                                       | -                  | The most trailing buttons to show with `overflow`. When there are more, the "More options" button counts toward it too. |
| `locale`         | `string`                                                       | The app's language | The language of the "More options" button                                                                               |
| `messages`       | `Partial<OverflowMessages>`                                    | -                  | The [messages](../intro/localization.md#messages) of the "More options" button                                          |

#### Slots

| Name        | Value               | Description                                                                                                                                       |
| ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `leading`   | -                   | The button before the title                                                                                                                       |
| `headline`  | `{ copy: boolean }` | The title to show in place of `headline`. With `collapse`, it is drawn twice, and `copy` is `true` for the copy. Don't put an `id` in the copy.   |
| `subtitle`  | -                   | The subtitle to show in place of `subtitle`                                                                                                       |
| `trailing`  | -                   | The buttons after the title                                                                                                                       |
| `search`    | -                   | The `RioSearch` when `variant` is `'search'`                                                                                                      |
| `more-icon` | -                   | The icon of the "More options" button. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `more` is used. |

## Sources

- Material 3 app bars: [Specs](https://m3.material.io/components/app-bars/specs), [Guidelines](https://m3.material.io/components/app-bars/guidelines), [Accessibility](https://m3.material.io/components/app-bars/accessibility)
- Scroll behavior and the "More options" menu: Compose Material 3 [`AppBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt), [`AppBarRow.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarRow.kt)
