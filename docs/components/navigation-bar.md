---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/navigation-bar/Basic.vue';
import Horizontal from '/demos/components/navigation-bar/Horizontal.vue';
import HideOnScroll from '/demos/components/navigation-bar/HideOnScroll.vue';
</script>

# Navigation bar

A navigation bar moves between an app's main destinations from the bottom of a small screen, such as a phone's. On large screens, use a [navigation rail](./navigation-rail.md).

## Basic usage

Put `RioNavigationBarItem`s in a `RioNavigationBar`.  
Give each destination a `value`, and bind the selected destination's `value` with the bar's `v-model`. Always set the destination's name in `label`.  
Put an outlined icon in the default slot, and the filled icon to show while selected in the `active-icon` slot.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/navigation-bar/Basic.vue
:::

The navigation bar doesn't fix its own position. As in the example, put it in the last row of a vertical flexbox that fills the window's height.

## Badge {#badge}

`badge` adds a badge to a destination's icon.

- `true`: shows a small dot.
- A number or text: shows it. Numbers show up to `999+`.
- An object: passes the props of `RioBadge`. For details, see [Badge's API](./badge.md#api).

```vue
<RioNavigationBarItem value="saved" label="Saved" :badge="{ value: 120, max: 99 }">
  ...
</RioNavigationBarItem>
```

## Horizontal items {#layout}

`layout` sets how the icon and text are laid out.

- `auto`: `vertical` in windows narrower than 600px, and `horizontal` in wider ones. This is the default.
- `vertical`: puts the text below the icon, and the destinations share the bar's width equally.
- `horizontal`: puts the text beside the icon, and gathers the destinations at the bar's center.

<Demo><Horizontal /></Demo>

::: details
<<< @/demos/components/navigation-bar/Horizontal.vue
:::

## Hiding on scroll {#hide-on-scroll}

With `hide-on-scroll`, the bar hides on scrolling down, and shows again on scrolling up or at the end of the content.  
The bar follows the document's scroll. To follow another element's, pass that element to `scroll-target`.

<Demo><HideOnScroll /></Demo>

::: details
<<< @/demos/components/navigation-bar/HideOnScroll.vue
:::

When the bar hides, the content above it grows by as much. To let the content fill the room, set `flex: 1` on the element that scrolls, and `overflow: hidden` or `overflow: clip` on the element around it.

> **Differs from the recommendations.** Material 3 recommends not hiding the navigation bar while a screen reader is in use. A web page can't tell whether a screen reader is on, so with `hide-on-scroll` the bar always hides. If many of your app's users use screen readers, don't set `hide-on-scroll`.

## Links {#links}

A destination with an `href` is drawn as an `<a>` element.  
With Vue Router, pass the current route to `model-value`, and the `href` and `navigate` from the slot of a `RouterLink` with `custom` to the destination.

```vue
<RioNavigationBar :model-value="route.name" label="Main">
  <RouterLink v-slot="{ href, navigate }" :to="{ name: 'home' }" custom>
    <RioNavigationBarItem value="home" label="Home" :href="href" @click="navigate">
      ...
    </RioNavigationBarItem>
  </RouterLink>
</RioNavigationBar>
```

## Color

`color` changes the selected destination's colors. A `color` set on a destination takes precedence over the bar's.

```vue
<RioNavigationBar v-model="destination" color="tertiary" label="Main">...</RioNavigationBar>
```

## Accessibility {#accessibility}

Name the bar with `label`, so that screen readers can read which navigation it is. The selected destination is read as the current page.  
A badge is read after the destination's name. For example, `:badge="3"` is read as "Saved, 3", and a dot badge as "Saved, New notification".

### Keyboard

| Key          | Action                          |
| ------------ | ------------------------------- |
| Tab          | Moves between the destinations  |
| Space, Enter | Selects the focused destination |

Rio's own choices, besides these, are below.

- The left and right arrow keys move between the destinations too, and wrap around from one end to the other.
- Home and End move to the first and last destinations.
- A bar hidden by scrolling shows again when it takes the focus from the keyboard.

## Specs

These are Material 3's specs for navigation bars.

### Dimensions

| Element                           | `vertical`   | `horizontal` |
| --------------------------------- | ------------ | ------------ |
| Bar height                        | 64px         | 64px         |
| Active indicator                  | 56 × 32px    | 40px high    |
| Active indicator's top margin     | 6px          | 12px         |
| Active indicator's side padding   | -            | 16px         |
| Icon                              | 24px         | 24px         |
| Between icon and text             | -            | 4px          |
| Between active indicator and text | 4px          | -            |
| Text type scale                   | label-medium | label-medium |

### Colors

| Element          | Selected                 | Not selected             |
| ---------------- | ------------------------ | ------------------------ |
| Background       | `surface-container`      | `surface-container`      |
| Active indicator | `secondary-container`    | -                        |
| Icon             | `on-secondary-container` | `on-surface-variant`     |
| Text             | `secondary`              | `on-surface-variant`     |
| State layer      | `on-secondary-container` | `on-secondary-container` |

## Recommendations

This is the usage that Material 3's [navigation bar guidelines](https://m3.material.io/components/navigation-bar/guidelines) recommend.

- Use it for 3 to 5 destinations of equal importance. For fewer than three, consider [tabs](./tabs.md), and for more than five, a modal [navigation rail](./navigation-rail.md#modal).
- Use it only in windows narrower than 840px, and use a navigation rail in wider ones.
- Give every destination a short `label` of one or two words.
- Use a filled icon for the selected destination, and outlined icons for the rest.
- Put a [FAB](./fab.md) above the bar at the end side, so that it doesn't overlap the bar.
- When the selected destination is pressed again, scroll to the top of the page. You can use the destination's `click` event.
- When a destination is selected, remove its badge.

> **Differs from the recommendations.** Material 3 recommends not wrapping or truncating the text. When there isn't enough room, Rio wraps the text of `vertical` and cuts the text of `horizontal` with an ellipsis, so that it doesn't overlap the next destination.

> **Differs from the recommendations.** Material 3's accessibility page recommends making the selected destination's text bold. Rio follows the spec's tokens and doesn't change the weight, and sets it apart with color and a filled icon.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **The width of `horizontal`**: every destination is as wide as the widest, with 24px at each side of the active indicator.
- **When scrolling stops**: the bar moves by as much as the page scrolls, and if it stops partway, it moves to the nearer side on the `fast-spatial` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it moves there at once.
- **`horizontal` with a `color`**: the text is on the active indicator, so it uses that color's `on-container` color to stay readable.
- **The safe area at the bottom of the screen**: no space is added for a phone's gesture area. If you need it, set `padding-block-end: env(safe-area-inset-bottom)`.

## API

### `RioNavigationBar`

Other attributes, such as `class` and `id`, go to the bar's root element, a `<nav>`.

#### Props

| Name           | Type                                   | Default            | Description                                                                                                                                                                                |
| -------------- | -------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `modelValue`   | `string \| number`                     | -                  | The selected destination's `value`. If not bound with `v-model`, the bar keeps the value itself.                                                                                           |
| `label`        | `string`                               | -                  | The name that screen readers read                                                                                                                                                          |
| `layout`       | `'auto' \| 'vertical' \| 'horizontal'` | `'auto'`           | How the icon and text are laid out                                                                                                                                                         |
| `color`        | `AccentColor`                          | -                  | The selected destination's color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `hideOnScroll` | `boolean`                              | `false`            | Hides on scrolling down.                                                                                                                                                                   |
| `scrollTarget` | `HTMLElement`                          | The document       | The element whose scroll to follow with `hideOnScroll`                                                                                                                                     |
| `locale`       | `string`                               | The app's language | The language of the badges' numbers                                                                                                                                                        |
| `messages`     | `Partial<NavigationBarMessages>`       | -                  | The [messages](../intro/localization.md#messages) that dot badges are read as                                                                                                              |

#### Events

| Name                | Value              | Description                         |
| ------------------- | ------------------ | ----------------------------------- |
| `update:modelValue` | `string \| number` | When the user selects a destination |

#### Slots

| Name      | Description            |
| --------- | ---------------------- |
| `default` | `RioNavigationBarItem` |

### `RioNavigationBarItem`

`class` and `style` go to the `<li>` around the destination, and other attributes and event listeners go to the `<button>` or `<a>` inside.

#### Props

| Name    | Type                                            | Default    | Description                                                               |
| ------- | ----------------------------------------------- | ---------- | ------------------------------------------------------------------------- |
| `value` | `string \| number`                              | -          | The value that identifies the destination                                 |
| `label` | `string`                                        | (required) | The destination's text                                                    |
| `href`  | `string`                                        | -          | The address to go to. With it, drawn as a link.                           |
| `badge` | `boolean \| number \| string \| ItemBadgeProps` | -          | The icon's badge. An object takes `value`, `max`, `color`, and `variant`. |
| `color` | `AccentColor`                                   | -          | The color while selected. Takes precedence over the bar's `color`.        |

#### Events

| Name    | Value        | Description                                                            |
| ------- | ------------ | ---------------------------------------------------------------------- |
| `click` | `MouseEvent` | When the destination is pressed. Also emitted by one already selected. |

#### Slots

| Name          | Description                                                              |
| ------------- | ------------------------------------------------------------------------ |
| `default`     | The icon. Screen readers don't read it.                                  |
| `active-icon` | The icon while selected. If left empty, the default slot's icon is used. |

## Sources

- Material 3 navigation bar: [Specs](https://m3.material.io/components/navigation-bar/specs), [Guidelines](https://m3.material.io/components/navigation-bar/guidelines), [Accessibility](https://m3.material.io/components/navigation-bar/accessibility)
- Scroll behavior: Compose Material 3 [`AppBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt)
