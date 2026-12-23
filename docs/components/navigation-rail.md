---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/navigation-rail/Basic.vue';
import Expanded from '/demos/components/navigation-rail/Expanded.vue';
import Modal from '/demos/components/navigation-rail/Modal.vue';
import Centered from '/demos/components/navigation-rail/Centered.vue';
import Adaptive from '/demos/components/navigation-rail/Adaptive.vue';
</script>

# Navigation rail

A navigation rail moves between an app's destinations from the side of a large screen, such as a tablet's or a desktop's. On small screens, use a [navigation bar](./navigation-bar.md).

## Basic usage

Put `RioNavigationRailItem`s in a `RioNavigationRail`.  
Give each destination a `value`, and bind the selected destination's `value` with the rail's `v-model`.  
Always set the destination's name in `label`.  
Put an outlined icon in the default slot, and the filled icon to show while selected in the `active-icon` slot.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/navigation-rail/Basic.vue
:::

## Expanding {#expanded}

`menu` adds a menu button that expands and collapses the rail. An expanded rail shows the text beside the icons.  
Bind whether it is expanded with `v-model:expanded`. You can also use it to expand the rail without the menu button, for example from a button in an [app bar](./app-bar.md).

The `fab` slot takes a [FAB](./fab.md). Pass the `expanded` that the slot gets to the FAB's `extended`, and it extends with the rail.

Destinations grouped in a `RioNavigationRailSection` show only in an expanded rail. `label` shows the section's name.

```vue
<RioNavigationRail v-model="destination" menu label="Mail">
  <RioNavigationRailItem value="inbox" label="Inbox">...</RioNavigationRailItem>
  <RioNavigationRailSection label="Labels">
    <RioNavigationRailItem value="work" label="Work">...</RioNavigationRailItem>
    <RioNavigationRailItem value="travel" label="Travel">...</RioNavigationRailItem>
  </RioNavigationRailSection>
</RioNavigationRail>
```

<Demo><Expanded /></Demo>

::: details
<<< @/demos/components/navigation-rail/Expanded.vue
:::

::: info
Register the menu button's icons as the app's [icon aliases](../intro/customization.md#icons-options) `expand-rail` and `collapse-rail`, or put them in the `expand-icon` and `collapse-icon` slots.
:::

## Modal {#modal}

With `modal`, the expanded rail opens over the content instead of pushing it. Selecting a destination, Escape, or a press outside the rail collapses it.  
With `hide-when-collapsed`, the collapsed rail isn't shown. The app then needs a button of its own that expands the rail.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/navigation-rail/Modal.vue
:::

::: warning
While the modal is open, the rail's content is rendered twice, once in the page and once in the modal. Make sure that the `id`s of elements you put in the rail don't clash.
:::

> **Differs from the spec.** Compose's modal rail widens from the collapsed rail's place. Rio's modal rail always slides in from the window's edge, so that it opens the same way wherever the rail is, such as below an app bar.

## Centering {#align}

With `align="center"`, the destination buttons, without the menu button and the FAB, are centered in the rail.

<Demo><Centered /></Demo>

::: details
<<< @/demos/components/navigation-rail/Centered.vue
:::

## Badge

`badge` adds a badge to a destination's icon. It is used as in a [navigation bar](./navigation-bar.md#badge).

> **Differs from the recommendations.** Material 3 recommends putting an expanded rail's badges beside the text. Rio keeps them on the icons, so that they don't move as the rail expands.

## Adaptive design {#adaptive}

`RioNavigationRailItem` and `RioNavigationBarItem` have the same props and slots, so one list of destinations can draw both a rail and a bar.  
`breakpointQuery('compact')` returns the media query for windows narrower than 600px. Change the window's width to see the example adapt.

<Demo><Adaptive /></Demo>

::: details
<<< @/demos/components/navigation-rail/Adaptive.vue
:::

::: info
A server can't know the window's width, so a page rendered on the server shows the rail at first. To show the right one from the start, render both and hide one with `display: none` in a CSS media query.
:::

## Links {#links}

A destination with an `href` is drawn as an `<a>` element. With a router, it is used as in a [navigation bar](./navigation-bar.md#links).

## Color

`color` changes the selected destination's colors. A `color` set on a destination takes precedence over the rail's.

```vue
<RioNavigationRail v-model="destination" color="tertiary" label="Main">...</RioNavigationRail>
```

## Accessibility {#accessibility}

Name the rail with `label`, so that screen readers can read which navigation it is. The selected destination is read as the current page, and a badge after the destination's name.  
The menu button is read as "Navigation menu", along with whether the rail is expanded.

When a modal rail opens, its first element takes the focus, and when it closes, the focus returns to the element that had it.

### Keyboard

| Key          | Action                                                         |
| ------------ | -------------------------------------------------------------- |
| Tab          | Moves between the menu button, the FAB, and the destinations   |
| Space, Enter | Presses the focused button, or selects the focused destination |
| Escape       | Collapses a modal rail                                         |

Rio's own choices, besides these, are below.

- The up and down arrow keys move between the destinations too, and wrap around from one end to the other.
- Home and End move to the first and last destinations.

## Specs

These are Material 3's specs for navigation rails.

### Dimensions

| Element                             | Collapsed    | Expanded     |
| ----------------------------------- | ------------ | ------------ |
| Rail width                          | 96px         | 220 to 360px |
| Rail's top padding                  | 44px         | 44px         |
| Space below the menu button and FAB | 40px         | 40px         |
| Destination height                  | 64px         | 56px         |
| Between destinations                | 4px          | 0            |
| Active indicator                    | 56 × 32px    | 56px high    |
| Active indicator's side padding     | -            | 16px         |
| Icon                                | 24px         | 24px         |
| Between icon and text               | -            | 8px          |
| Between active indicator and text   | 4px          | -            |
| Text type scale                     | label-medium | label-large  |
| Modal's corners                     | -            | 16px         |

### Colors

| Element          | Selected                 | Not selected             |
| ---------------- | ------------------------ | ------------------------ |
| Active indicator | `secondary-container`    | -                        |
| Icon             | `on-secondary-container` | `on-surface-variant`     |
| Text (collapsed) | `secondary`              | `on-surface-variant`     |
| Text (expanded)  | `on-secondary-container` | `on-surface-variant`     |
| State layer      | `on-secondary-container` | `on-secondary-container` |

The rail's background is `surface`, and a modal rail's is `surface-container`.

## Recommendations

This is the usage that Material 3's [navigation rail guidelines](https://m3.material.io/components/navigation-rail/guidelines) recommend.

- Put 3 to 7 destinations in a collapsed rail.
- Don't show a navigation rail and a navigation bar at the same time.
- Put the rail at the window's start edge, and keep it in place as the content scrolls.
- On tablets, center the destinations so that they are easy to reach.
- Give every destination a short `label` of one word.
- Use a filled icon for the selected destination, and outlined icons for the rest.
- Put the FAB above the destinations, and don't use a logo as the menu button.
- If the rail and the content are hard to tell apart, put a [divider](./divider.md) between them.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **The expanded rail's width**: it fits the longest text, between 220px and 360px.
- **Long text in a collapsed rail**: it takes the rail's width less 4px at each side, and wraps beyond that.
- **When there isn't enough room to center**: the destinations start 40px below the menu button and FAB.
- **Section titles**: the spec doesn't give a type scale, so they use title-small and `on-surface-variant`, as a navigation drawer's titles do.
- **Closing the modal**: selecting a destination collapses the rail, so that the new page shows.
- **Motion**: expanding and collapsing follow the spec's videos. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the icons move at once and only the text's opacity animates.

## API

### `RioNavigationRail`

Other attributes, such as `class` and `id`, go to the rail's root element.

#### Props

| Name                | Type                              | Default            | Description                                                                                                                                                                                |
| ------------------- | --------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `modelValue`        | `string \| number`                | -                  | The selected destination's `value`. If not bound with `v-model`, the rail keeps the value itself.                                                                                          |
| `expanded`          | `boolean`                         | `false`            | Whether it is expanded. If not bound with `v-model:expanded`, the rail keeps the value itself.                                                                                             |
| `label`             | `string`                          | -                  | The name that screen readers read                                                                                                                                                          |
| `menu`              | `boolean`                         | `false`            | Shows the menu button                                                                                                                                                                      |
| `modal`             | `boolean`                         | `false`            | Shows the expanded rail over the content, as a modal                                                                                                                                       |
| `hideWhenCollapsed` | `boolean`                         | `false`            | Hides the collapsed rail.                                                                                                                                                                  |
| `align`             | `'top' \| 'center'`               | `'top'`            | The destinations' position                                                                                                                                                                 |
| `color`             | `AccentColor`                     | -                  | The selected destination's color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `locale`            | `string`                          | The app's language | The language of the menu button and the badges' numbers                                                                                                                                    |
| `messages`          | `Partial<NavigationRailMessages>` | -                  | The rail's [messages](../intro/localization.md#messages)                                                                                                                                   |

#### Events

| Name                | Value              | Description                         |
| ------------------- | ------------------ | ----------------------------------- |
| `update:modelValue` | `string \| number` | When the user selects a destination |
| `update:expanded`   | `boolean`          | When the rail expands or collapses  |

#### Slots

| Name            | Value                   | Description                                                                                                                                                |
| --------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | -                       | `RioNavigationRailItem`, `RioNavigationRailSection`                                                                                                        |
| `fab`           | `{ expanded: boolean }` | The `RioFab` below the menu button                                                                                                                         |
| `expand-icon`   | -                       | The menu button's icon while collapsed. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `expand-rail` is used.  |
| `collapse-icon` | -                       | The menu button's icon while expanded. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `collapse-rail` is used. |

### `RioNavigationRailItem`

`class` and `style` go to the `<li>` around the destination, and other attributes and event listeners go to the `<button>` or `<a>` inside.

#### Props

| Name    | Type                                            | Default    | Description                                                               |
| ------- | ----------------------------------------------- | ---------- | ------------------------------------------------------------------------- |
| `value` | `string \| number`                              | -          | The value that identifies the destination                                 |
| `label` | `string`                                        | (required) | The destination's text                                                    |
| `href`  | `string`                                        | -          | The address to go to. With it, drawn as a link.                           |
| `badge` | `boolean \| number \| string \| ItemBadgeProps` | -          | The icon's badge. An object takes `value`, `max`, `color`, and `variant`. |
| `color` | `AccentColor`                                   | -          | The color while selected. Takes precedence over the rail's `color`.       |

#### Events

| Name    | Value        | Description                                                            |
| ------- | ------------ | ---------------------------------------------------------------------- |
| `click` | `MouseEvent` | When the destination is pressed. Also emitted by one already selected. |

#### Slots

| Name          | Description                                                              |
| ------------- | ------------------------------------------------------------------------ |
| `default`     | The icon. Screen readers don't read it.                                  |
| `active-icon` | The icon while selected. If left empty, the default slot's icon is used. |

### `RioNavigationRailSection`

#### Props

| Name    | Type     | Default | Description         |
| ------- | -------- | ------- | ------------------- |
| `label` | `string` | -       | The section's title |

#### Slots

| Name      | Description             |
| --------- | ----------------------- |
| `default` | `RioNavigationRailItem` |

## Sources

- Material 3 navigation rail: [Specs](https://m3.material.io/components/navigation-rail/specs), [Guidelines](https://m3.material.io/components/navigation-rail/guidelines), [Accessibility](https://m3.material.io/components/navigation-rail/accessibility)
- Modal rail: Compose Material 3 [`WideNavigationRail.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt)
