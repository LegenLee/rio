---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/card/Basic.vue';
import Header from '/demos/components/card/Header.vue';
import Variants from '/demos/components/card/Variants.vue';
import Actionable from '/demos/components/card/Actionable.vue';
import Disabled from '/demos/components/card/Disabled.vue';
import Swipe from '/demos/components/card/Swipe.vue';
</script>

# Card

A card shows the content and actions of a single subject together.

## Basic usage

Put as many of the components below as you need in a `RioCard`. They stack from top to bottom in the order you put them in.

- `RioCardMedia`: an image or a video. It fills the card up to its edges.
- `RioCardHeader`: the title and the subtitle
- `RioCardContent`: the body text
- `RioCardActions`: buttons, placed at the end of the line.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/card/Basic.vue
:::

You can also put in other elements, such as a [divider](./divider.md) or a [list](./list.md).

## Header {#header}

Set the title with `RioCardHeader`'s `headline`, and the subtitle with `subhead`.  
The `leading` slot can hold a profile picture or a logo, and the `trailing` slot an icon button that opens a menu, for example.

<Demo><Header /></Demo>

::: details
<<< @/demos/components/card/Header.vue
:::

## Kinds of cards {#variants}

`variant` sets how the card stands out from the background.

- `filled`: by its background color. This is the default.
- `elevated`: by a shadow.
- `outlined`: by an outline.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/card/Variants.vue
:::

## Pressable cards {#actionable}

You can make the whole card pressable.

- With `href`, it becomes a link.
- With a `click` event listener and no `href`, it becomes a button.

<Demo><Actionable /></Demo>

::: details
<<< @/demos/components/card/Actionable.vue
:::

::: warning
Don't put pressable elements, such as buttons or links, inside a pressable card.
:::

With Vue Router, pass it the `href` and `navigate` from the slot of a `RouterLink` with `custom`.

```vue
<RouterLink v-slot="{ href, navigate }" to="/trips/glacier" custom>
  <RioCard :href="href" @click="navigate">...</RioCard>
</RouterLink>
```

## Swiping {#swipe}

With content in the `swipe-start` or `swipe-end` slot, the card can be swiped sideways. `swipe-start`'s content sits behind the card's start side, and `swipe-end`'s behind its end side.  
`swipe` takes the behaviors below.

- `reveal`: shows the actions behind the card. They stay open until the card is swiped again. This is the default.
- `dismiss`: swiped more than halfway, the card goes away and the `dismiss` event is emitted. Put an icon in the slot that shows what the action is.
- `reveal-dismiss`: shows the actions, and swiped further, the card goes away.

<Demo><Swipe /></Demo>

::: details
<<< @/demos/components/card/Swipe.vue
:::

Bind the side whose actions are open with `v-model:revealed`. Changing the value to `undefined` closes the card.  
When the `dismiss` event is emitted, remove the card from the app's data. If you don't, the card comes back to its place.

::: info
Touch, a pen, and a trackpad's horizontal scroll swipe the card. To let a mouse drag it too, as in a desktop app, set `mouse-swipe`. The card's text can't be selected with a mouse then.
:::

## Disabling

A pressable card with `disabled` can't be pressed, doesn't take focus, and can't be swiped.  
The look of a card that isn't pressable doesn't change, so set `disabled` on the buttons inside it.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/card/Disabled.vue
:::

## Accessibility {#accessibility}

So that screen reader users can find the card by its heading, set `heading-level` to the level that fits the page's structure. Without it, the title is drawn as plain text.

A card that is a button is named by all the text inside it, read together. To have only the title read as its name, set `aria-labelledby` to the header's `id`, and `aria-describedby` to the content's `id`.

```vue
<RioCard aria-labelledby="hike-header" aria-describedby="hike-content" @click="open">
  <RioCardHeader id="hike-header" headline="Glacier hike" />
  <RioCardContent id="hike-content">A day on the ice with a guide.</RioCardContent>
</RioCard>
```

Set `alt=""` on decorative images so that screen readers don't read them.

Users who can't swipe the card must be able to do the same things. Put the same actions in a menu on the card, as in the example.

### Keyboard

| Key          | Action                                                                                              |
| ------------ | --------------------------------------------------------------------------------------------------- |
| Tab          | Moves to a pressable card. In a card that isn't pressable, moves to the buttons and links inside it |
| Space, Enter | Presses the focused card                                                                            |

The actions behind the card take focus only while they are open (Rio's choice).

## Specs

These are Material 3's specs for cards.

### Dimensions

| Element       | Size        |
| ------------- | ----------- |
| Corners       | 12px        |
| Side padding  | 16px        |
| Between cards | 8px at most |

### Colors

| `variant`  | Background                  | Outline           | Elevation (rest → hover) |
| ---------- | --------------------------- | ----------------- | ------------------------ |
| `filled`   | `surface-container-highest` | -                 | 0 → 1                    |
| `elevated` | `surface-container-low`     | -                 | 1 → 2                    |
| `outlined` | `surface`                   | `outline-variant` | 0 → 1                    |

The state layer is `on-surface`, and shows only on pressable cards. When an `outlined` card is focused with the keyboard, its outline changes to `on-surface`.

> **Differs from the spec.** The spec's token sets a disabled `filled` card's background to `on-surface` at 38%, but in the spec's image it is lighter than the original background. Rio follows the image and uses `surface-container-highest` at 38%.

## Recommendations

This is the usage that Material 3's [card guidelines](https://m3.material.io/components/cards/guidelines) recommend.

- Keep a card to a single subject. If spacing, a heading, or a divider is enough, don't use a card.
- Avoid putting text or icons on images. If you need to, add a translucent background so that they are easy to see.
- On mobile, don't scroll the content inside a card. Expand the card to show it.
- Give swiping a card only one action, and don't put content that swipes sideways, such as a carousel, in a card that can be swiped.
- Put sorting and filters outside the group of cards.
- On narrow screens, consider a [list](./list.md) instead of cards, and on wide screens, cards in several columns.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Type scale**: the title is title-medium, and the subtitle and body text are body-medium. They follow the examples from Google's Android library.
- **Padding**: the header, content, and buttons have 16px of padding around them, and are 16px apart when they follow one another.
- **Cards with a set height**: content longer than the card is cut off, not scrolled.
- **Disabled colors**: text and icons are `on-surface` at 38%. The colors of images don't change.
- **Swiping**: when released, the card moves to the nearer position, and when flicked, to the next position in that direction.
- **Overlapping gestures**: dragging a slider or a text field inside the card doesn't swipe the card. When a card that can be swiped is inside a carousel or swipeable tab panels, the card is swiped first.
- **Motion**: the card opens and closes on the `fast-spatial` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it moves at once.

## API

### `RioCard`

Other attributes, such as `aria-label` and `target`, go to the card's root element. With the `swipe-start` or `swipe-end` slot, `class` and `style` go to the element that wraps the card.

#### Props

| Name         | Type                                        | Default    | Description                                                                                             |
| ------------ | ------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------- |
| `variant`    | `'elevated' \| 'filled' \| 'outlined'`      | `'filled'` | The kind of card                                                                                        |
| `href`       | `string`                                    | -          | The address to go to. With it, drawn as a link.                                                         |
| `disabled`   | `boolean`                                   | `false`    | Disables a pressable card                                                                               |
| `swipe`      | `'reveal' \| 'dismiss' \| 'reveal-dismiss'` | `'reveal'` | What swiping the card does                                                                              |
| `revealed`   | `'start' \| 'end'`                          | -          | The side whose actions are open. If not bound with `v-model:revealed`, the card keeps the value itself. |
| `mouseSwipe` | `boolean`                                   | `false`    | A mouse can drag the card to swipe it too.                                                              |

#### Events

| Name              | Value                           | Description                                                                                                               |
| ----------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `click`           | `MouseEvent`                    | When the card is pressed. Listening to this event without `href` makes the card a button. Not emitted by a disabled card. |
| `dismiss`         | `'start' \| 'end'`              | When the card is swiped away. The value is the side of the actions that showed.                                           |
| `update:revealed` | `'start' \| 'end' \| undefined` | When the actions open or close                                                                                            |

#### Slots

| Name          | Description                              |
| ------------- | ---------------------------------------- |
| `default`     | The card's content                       |
| `swipe-start` | The actions behind the card's start side |
| `swipe-end`   | The actions behind the card's end side   |

### `RioCardHeader`

#### Props

| Name           | Type                         | Default | Description                                                        |
| -------------- | ---------------------------- | ------- | ------------------------------------------------------------------ |
| `headline`     | `string`                     | -       | The title                                                          |
| `subhead`      | `string`                     | -       | The subtitle                                                       |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | -       | The title element's heading level. Without it, drawn as a `<div>`. |

#### Slots

| Name       | Description                                        |
| ---------- | -------------------------------------------------- |
| `leading`  | A profile picture or a logo before the title       |
| `headline` | The title to show instead of `headline`            |
| `subhead`  | The subtitle to show instead of `subhead`          |
| `trailing` | What comes after the title, such as an icon button |

### `RioCardMedia`

#### Slots

| Name      | Description                                                                                                                      |
| --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `default` | An image or a video. It fills the card's width, and with a set height, keeps its aspect ratio and is cropped where it overflows. |

### `RioCardContent`

#### Slots

| Name      | Description   |
| --------- | ------------- |
| `default` | The body text |

### `RioCardActions`

#### Slots

| Name      | Description                                          |
| --------- | ---------------------------------------------------- |
| `default` | The buttons. They wrap when there isn't enough room. |

## Sources

- Material 3 cards: [Specs](https://m3.material.io/components/cards/specs), [Guidelines](https://m3.material.io/components/cards/guidelines), [Accessibility](https://m3.material.io/components/cards/accessibility)
- Disabled colors: Compose Material 3 [`Card.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Card.kt)
- Type scale and padding: Material Components for Android [`Card.md`](https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md)
- Swiping: Material Components for Android [`ListItemLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/ListItemLayout.java)
