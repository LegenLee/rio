# Card

`RioCard`, `RioCardMedia`, `RioCardHeader`, `RioCardContent`, and `RioCardActions` from `@rio-m3e/vue`, built on `createCard`, `attachCard`, `createCardMedia`, `createCardHeader`, `createCardContent`, and `createCardActions` from `@rio-m3e/core` and `@rio-m3e/styles/card.css`. A card is a container for buttons and links of its own, or, with `href` or a click listener, a link or a button itself. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-07.

## Examples

<script setup>
import Actionable from './demos/card/Actionable.vue';
import Media from './demos/card/Media.vue';
import Swipe from './demos/card/Swipe.vue';
import Variants from './demos/card/Variants.vue';
</script>

### Variants

Three container cards, built from the blocks: the buttons in them act, and the cards don't.

<Demo><Variants /></Demo>

::: details Code
<<< ./demos/card/Variants.vue
:::

### Media

An image to the card's edges, a thumbnail before the headline, supporting text, and actions at the end.

<Demo><Media /></Demo>

::: details Code
<<< ./demos/card/Media.vue
:::

### Actionable

A link card, a card that is a button, and a disabled one. Hover them, or press Tab to reach them, and Enter or Space to press one: Tab skips the disabled one.

<Demo><Actionable /></Demo>

::: details Code
<<< ./demos/card/Actionable.vue
:::

### Swipe

Swipe the second card toward the end to reveal its favorite button, and the others toward the start to remove them: with a finger, a trackpad's two-finger sideways scroll, or a mouse, as these cards have `mouse-swipe`. Each card's menu has the same actions, for the keyboard and assistive technology.

<Demo><Swipe /></Demo>

::: details Code
<<< ./demos/card/Swipe.vue
:::

## Spec

### Variants

| Variant  | Use                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Elevated | "Elevated cards have a drop shadow, providing more separation from the background than filled cards, but less than outlined cards" |
| Filled   | "Filled cards provide subtle separation from the background. This has less emphasis than elevated or outlined cards."              |
| Outlined | "Outlined cards have a visual boundary around the container. This can provide greater emphasis than the other variants."           |

- The three are the captions of the guidelines' figures of each variant.
- "Each provides the same legibility and functionality, so the variant you use depends on style alone." The spec sets no default.
- Anatomy, in a common configuration: the container, an image, a button, supporting text, a subhead, and a headline. "The card container is the only required element in a card." "Card containers hold all card elements. Their size is determined by the space those elements occupy. Card elevation is expressed by the container."
- "Card contents are grouped into blocks." A figure's caption: "Cards can contain a headline, subhead, supporting text, media, and actions".
  - Media: thumbnails, "for an avatar or logo"; images, "photos, illustrations, and other graphics, such as weather icons"; and video.
  - Text: "Headline text often communicates the subject of the card, such as the name of a photo album or article." "Subheads are smaller text elements, such as an article byline or a tagged location." "Supporting text includes body content, such as an article summary or a restaurant description."
  - Actions: "Cards can be one large touch target triggering an expanded detail screen." Or they hold buttons, "for actions such as Learn more or Add to cart", icon buttons, chips, sliders, checkboxes, "and other selection controls". "There can be a link in the supporting text on a card." "Overflow menus contain related actions. They are typically placed in the upper-right or lower-right corner of a card."
  - Dividers "can separate regions in cards or indicate areas of a card that can expand". Figures' captions: full width "for content that can be expanded", and inset ones, "which don’t run the full width of a card, to separate related content".
- Since M2: "Elevation: Lower elevation and no shadow by default", and "Three official card variants".
- For the web, the spec lists cards as unavailable.

### Measurements

| Attribute             | Value                              |
| --------------------- | ---------------------------------- |
| Shape                 | 12dp corner radius (corner-medium) |
| Left/right padding    | 16dp                               |
| Padding between cards | 8dp max                            |
| Label text alignment  | Start-aligned                      |

- The shape is the tokens' (`md.comp.*-card.container.shape`, `corner.medium`); the rest is the measurement table's.
- The measurement drawing shows two cards 8dp apart: one of media with an action button at its bottom end, and one of a title, a subhead, and supporting text. The spec gives no top or bottom padding, and no type for the text.

### Color and elevation

| Variant  | Container                 | Outline              | Elevation |
| -------- | ------------------------- | -------------------- | --------- |
| Elevated | surface container low     | —                    | level 1   |
| Filled   | surface container highest | —                    | level 0   |
| Outlined | surface                   | outline variant, 1dp | level 0   |

| State    | Elevated                                  | Filled                                       | Outlined                                |
| -------- | ----------------------------------------- | -------------------------------------------- | --------------------------------------- |
| Hovered  | level 2                                   | level 1                                      | level 1                                 |
| Focused  | level 1                                   | level 0                                      | level 0; outline on surface             |
| Pressed  | level 1                                   | level 0                                      | level 0                                 |
| Dragged  | level 4                                   | level 3                                      | level 3                                 |
| Disabled | level 1; container: surface, opacity 0.38 | level 0; container: on surface, opacity 0.38 | level 0; outline: outline, opacity 0.12 |

- The state layer is on surface, at 0.08 hovered, 0.1 focused and pressed, and 0.16 dragged. The token table names the pressed state "Pressed (ripple)". The focus indicator is secondary, 3dp, 2dp outside.
- Each variant's specs list five states: hovered, focused, pressed, dragged, and disabled. The filled card's state figure draws its disabled container as the container's color at 38% over the background: #F5EEF8 on #FEF7FF in light, from #E7E0EC, and #211F25 on #141218 in dark, from #36343B. Its text is faint too.
- The tokens give no color for the content, and no disabled color for it. They do give an icon color, primary, and an icon size, 24dp, for an icon the anatomy doesn't show, and a surface tint layer color and a shadow color.

### Behavior

- "By default, cards in a collection are coplanar. They share the same resting elevation unless they're picked up or dragged." A collection is a grid, a list, or a carousel. "If a collection can be filtered, the filter must apply to each card in the collection."
- Expanding: "Cards can use a container transform transition pattern to reveal additional content. Reserve this pattern for hero moments that are meant to be expressive." For moving between levels of hierarchy, cards can use the simpler forward and backward transition.
- Swipe: "A swipe gesture can be performed on a single card at a time, anywhere on that card." It can dismiss a card, or change its state, as flagging or archiving it.
- The video of the Do below, measured frame by frame: swiped toward the end, an outlined card reveals one action behind its start, a heart near the top, on a container of its own, surface container with an outline, rounded as the card and showing under its corners. The card stays there. A tap on the heart fills the container with color and the heart, and a swipe back closes the card.
- "The pick-up-and-move gesture allows users to move and reorder cards in a collection." A Don't's caption: "When a card is picked up, it appears in front of all elements, except app bars and navigation."
- Scrolling: "Card content that’s taller than the maximum card height is truncated and doesn’t scroll, but can be displayed by expanding the height of a card." "On a desktop device, card content can expand and scroll within a card."

### Accessibility

- "A card can be a non-actionable container that holds actions like buttons and links, or it can be directly actionable without any buttons or links. This is to avoid stacking actionable elements."
- Touch and cursor: "When a user taps on a directly actionable card, a touch ripple appears across the card, indicating feedback." "Non-actionable cards don’t ripple." "When a directly actionable card is hovered, the hover state provides a visual cue to the person that the element is interactive. Non-actionable cards don’t have a hover state."
- Focus: "Directly actionable cards are tab stops." "For non-actionable cards, the card itself is not a tab stop. However, every actionable element in the card is a tab stop so they’re all visited before focus navigates to the next card."
- Keyboard: Tab, "Move to the next actionable element": with directly actionable cards, "Move to next card container", and with non-actionable cards, "Move to next actionable element"; Space or Enter, "Confirm action".
- Roles: "Directly actionable cards can have the button or link role, depending on how they’re used." "Non-actionable cards are purely containers, so they don’t need a role." "All actionable elements must receive both screen reader and keyboard focus."
- A figure's caption: "Non-actionable card elements are navigable, focused in order, and verbalized when in focus. In this example, the order is:" "Heading", "Image", "Body text", "Primary button", "Secondary button".
- "To meet Material's accessibility standards, any dragging and swiping interactions need a single-pointer alternative, like selecting the same actions from a menu."

## Recommendations

- "Use a card to display content and actions on a single topic." "Cards should be easy to scan for relevant and actionable information." "Elements like text and images should be placed on cards in a way that clearly indicates hierarchy."
- A Don't: "Don't force content into cards when spacing, headlines, or dividers would create a simpler visual hierarchy".
- From the accessibility page: "An action shouldn’t be placed on an actionable surface." "If an image in a card is purely decorative, hide it from screen readers."
- "It isn’t recommended to place text or icons on images." Where it's needed: "Add a translucent scrim or bounding shape beneath the text or icon to help ensure proper contrast."
- "Filter or sorting options should be placed outside of the card collection."
- Expanding, a Do: "Expand a card to reveal information"; a Don't: "Don’t scroll within a card to reveal information". On mobile, a Don't's caption: "On a mobile device, cards can't internally scroll, as it could cause two scroll bars to be displayed".
- Swipe, a Do: "A card should only have one swipe action assigned to it"; a Don't: "Cards shouldn’t contain content that can be swiped, such as an image carousel or pagination."
- Moving, a Do: "When moving a card, increase its elevation"; a Don't: "Don’t let cards bump other elements out of the way."
- Window sizes: "On smaller screens with the compact breakpoint, consider swapping cards for lists, which can display images and text in a more compact form." "When designing for large screens with an expanded breakpoint, use multiple columns to display content."

## In Rio

### API

```vue
<RioCard variant="outlined">
  <RioCardMedia><img src="/glacier.jpg" alt="" /></RioCardMedia>
  <RioCardHeader headline="Glacier hike" subhead="Iceland" :heading-level="3">
    <template #trailing>
      <RioIconButton label="More" variant="standard" @click="openMenu">
        <RioIcon :icon="{ type: 'svg', path: mdiDotsVertical }" />
      </RioIconButton>
    </template>
  </RioCardHeader>
  <RioCardContent>A day on the ice with a guide.</RioCardContent>
  <RioCardActions>
    <RioButton variant="text" @click="share">Share</RioButton>
    <RioButton @click="book">Book</RioButton>
  </RioCardActions>
</RioCard>

<RioCard href="/trips/glacier">…</RioCard>

<RioCard variant="elevated" @click="open(trip)">…</RioCard>
```

`RioCard`:

| Prop         | Type                                                                         | Default    |
| ------------ | ---------------------------------------------------------------------------- | ---------- |
| `variant`    | `'elevated' \| 'filled' \| 'outlined'`                                       | `'filled'` |
| `href`       | `string`, which makes it a link                                              | —          |
| `disabled`   | `boolean`: an actionable card that can't be used now, which doesn't swipe    | `false`    |
| `swipe`      | `'reveal' \| 'dismiss' \| 'reveal-dismiss'`: what swiping it does, below     | `'reveal'` |
| `revealed`   | `'start' \| 'end'`: the side whose actions are open, with `v-model:revealed` | —          |
| `mouseSwipe` | `boolean`: a mouse swipes it too, below                                      | `false`    |

- Events: `click`, with the `MouseEvent`. **A listener makes a card without `href` a button.** It isn't called while the card is disabled. `dismiss`, with the side, `'start'` or `'end'`, whose actions were behind the card swiped away.
- Slots: `default`, the content: the blocks below, or anything else. `swipe-start` and `swipe-end`, behind the card's start and end: an action, or what shows what a swipe away does.
- Fallthrough attributes, such as `class`, `target`, `rel`, or `aria-label`, go to the root: a link card's `<a>`, or the `<div>` of the others. With something behind it, `class` and `style` go to the `<div>` around the card instead, which the layout places.

`RioCardHeader`:

| Prop           | Type                                               | Default      |
| -------------- | -------------------------------------------------- | ------------ |
| `headline`     | `string`: the card's subject                       | —            |
| `subhead`      | `string`: as a byline or a place                   | —            |
| `headingLevel` | `1` to `6`: makes the headline an `<h1>` to `<h6>` | —, a `<div>` |

- Slots: `leading`, a thumbnail before the text, as an avatar or a logo; `headline` and `subhead`, in place of the props; and `trailing`, after the text, as an icon button that opens an overflow menu.

`RioCardMedia`, `RioCardContent`, and `RioCardActions` take only a `default` slot: media, supporting text, and buttons.

### A container, a link, or a button

The spec's two kinds of card, "a non-actionable container that holds actions like buttons and links" and one "directly actionable without any buttons or links", are three in Rio:

- **Without `href` or a click listener, the card is a container**: a `<div>` without a role, not a tab stop, with no hover, state layer, ripple, or focus ring, as the spec's non-actionable card. The buttons, links, and other controls in it act on their own, and Tab goes through them.
- **With `href`, it is a link**: an `<a>`, which a click, Enter, or Space follows. `attachCard` gives it Space, as the spec's keyboard table has Space or Enter "Confirm action": Space going down follows the link, as Enter does, without scrolling the page. A click listener is called before the browser follows it, and can call `preventDefault()` to stop it. With a router, give the card the router's `href` and `navigate`, as for a [button](button.md#links).
- **With a click listener, and without `href`, it is a button**: a `<div role="button" tabindex="0">` (Rio's choice: a `<button>` holds only phrasing content, and a card holds headings and `<div>` blocks). `attachCard` gives it a button's keys: Enter clicks it as the key goes down, and Space as it comes up; Space going down doesn't scroll the page. On either card, keys held with a modifier, and keys that come from an element inside the card, are left alone.
- **A link or a button card hovers, rings, and ripples**: under a pointer that can hover, it rises a level and shows the state layer; focused from the keyboard, it shows the focus ring; pressed, it ripples, back at its resting level. The cursor is a pointer, and a link card's text isn't underlined.
- **Don't put buttons, links, or other controls in a link or a button card**, as the spec's accessibility page asks ("An action shouldn’t be placed on an actionable surface"). Rio doesn't stop it, but a press on such a control presses the card too; HTML allows no link or button inside an `<a>`; and assistive technology takes a button card's content as presentational, so a control in it isn't announced as one.
- **A click listener on a container card would make it a button.** To listen to clicks in a container card, listen on an element inside it.

### Assistive technology

- **A button card is a button, and a link card a link**, as the spec allows ("the button or link role"). A container card has no role, as the spec has it.
- **A link or a button card is named by all the text in it**, and its images' `alt`, as any link or button is. WAI-ARIA makes a button's content presentational: assistive technology reads a button card as one button, its text run together, and its headline isn't a heading. A link card keeps its headings.
- **Name a button card by its header, and describe it by its content**: give the card `aria-labelledby` with the header's `id`, and `aria-describedby` with the content's, as the Actionable example does. `RioCardHeader` and `RioCardContent` pass `id`, and other attributes, to their root. An `aria-label` would do worse: it replaces the name, and as a button's content is presentational, the subhead and the supporting text would be lost to assistive technology.

  ```vue
  <RioCard aria-labelledby="hike-header" aria-describedby="hike-content" @click="open(hike)">
    <RioCardHeader id="hike-header" headline="Glacier hike" subhead="Iceland" />
    <RioCardContent id="hike-content">A day on the ice with a guide.</RioCardContent>
  </RioCard>
  ```

- **The headline is a `<div>` unless `headingLevel` makes it a heading** (Rio's choice: the level depends on where the card sits in the page's outline, which only the app knows). Give a container card's headline a `headingLevel`, so that assistive technology finds the card by its heading, first in its reading order, as in the spec's example.
- **Images that only decorate take `alt=""`, or `aria-hidden="true"` on an `<svg>`**, as the spec recommends and the Media example does.

### Disabled

- **`disabled` applies to a link or a button card.** A container card's does nothing: its controls take their own.
- **A disabled button card leaves the tab order**: it has no `tabindex`, and `aria-disabled="true"`. Its clicks are canceled (`preventDefault()`) and don't reach the listener, and its keys do nothing.
- **A disabled link card keeps no `href`**, so nothing can follow it, and has `role="link"` and `aria-disabled="true"`, as a disabled link [button](button.md#links) does. Without `href`, it leaves the tab order too.
- **It neither hovers nor ripples, shows no state layer, and keeps the default cursor.**
- **Its text and icons are on-surface at 38%** (`--rio-state-disabled-state-layer-opacity`), the subhead and the supporting text too. Images keep their colors.
- **A filled card's container is its color at 38%, translucent, so the page shows through** (Rio's choice, after the spec's state figure, which draws it so, as measured under Spec).

  > **Deviation from the spec.** The token `md.comp.filled-card.disabled.container.color` is on surface, at an opacity of 0.38 (`md.comp.filled-card.disabled.container.opacity`): read as written, a dark card. Rio follows the state figures, whose disabled card is fainter than an enabled one.

- **Sources disagree on that container**: the spec page's token data gives on surface, and Compose's `FilledCardTokens.DisabledContainerColor` (v0_210) surface variant, which its public `CardDefaults.cardColors()` lays at 0.38 over the container. In Rio's 2025 color scheme, surface variant is surface container highest (MCU's 2025 color spec defines it so), so that would leave the container as it is.
- **An elevated card's container is surface, still at level 1** (Rio's choice, as Compose's public `CardDefaults.elevatedCardColors()`, which lays the token's surface at 0.38 over surface).
- **An outlined card's outline is outline at 12% over surface container low, opaque** (Rio's choice, as Compose's public `CardDefaults.outlinedCardBorder(enabled = false)`, with the token `md.comp.outlined-card.disabled.outline.opacity`, 0.12).
- **There is no `softDisabled`**, as buttons have: a disabled card is always out of the tab order.

### Swiping

```vue
<RioCard v-model:revealed="revealed">
  …
  <template #swipe-start>
    <RioIconButton v-model="trip.favorite" label="Favorite" toggle variant="standard">…</RioIconButton>
  </template>
</RioCard>

<RioCard swipe="dismiss" @dismiss="remove(trip)">
  …
  <template #swipe-end><RioIcon :icon="{ type: 'svg', path: mdiDeleteOutline }" /></template>
</RioCard>
```

- **What's behind a side, in `swipe-start` or `swipe-end`, makes the card swipe toward the other side**: the start's shows as it moves toward the end. A side with nothing behind it doesn't move. `swipe` says what the swipe does:
  - `'reveal'`, the default: the card stops at what's behind it, which stays open until a swipe back, or until the app closes it (`v-model:revealed`), as in the spec's video. Put the card's one action there ("A card should only have one swipe action assigned to it").
  - `'dismiss'`: past halfway, the card swipes away, fading over the second half of the way, and `dismiss` reports the side. The app takes it out; a card it keeps comes back. What's behind it then only shows what the swipe does, so it takes no presses or focus.
  - `'reveal-dismiss'`: both, the second past the actions, as lists do ([list.md](list.md)).
- **Touch, a pen, and a trackpad's two-finger sideways scroll swipe; a mouse only with `mouse-swipe`** (Rio's choice), as in a desktop app: on a page, a mouse's press and drag selects text, and the spec asks for "a single-pointer alternative, like selecting the same actions from a menu" anyway. Rio doesn't draw that menu: put the card's swipe actions in its own menu, as the example does, and they reach a mouse, the keyboard, and assistive technology. A trackpad's press and drag is a mouse's. While a mouse drags the card, the cursor grabs and no text is selected. A press in a field whose own drag selects text or sets a value, as a text field or a range, stays the field's, whatever presses it.
- **A swipe starts once the pointer has moved 8px, further sideways than up or down**; one that sets off up or down scrolls the page (Rio's choice, `attachDrag`'s threshold, held to the row). Sideways, the card takes the press: a row of such cards that scrolls sideways, as a carousel, scrolls only from between them.
- **What inside the card takes a press comes first**, as a slider, a switch's handle, or a text field; **and the card comes before what drags or scrolls around it**, as a carousel, a bottom sheet's content, or swiped tab panels (Rio's choice).
- **A trackpad's sideways scroll moves the card as it would scroll the row** (Rio's choice). The card takes a scroll once it has gone 4px further sideways than up or down, and leaves the page one that goes up or down, one with a modifier key, Shift included, and one that goes on from a scroll elsewhere in the page. One scroll takes the card as far as the next stop each way, and 16px past actions it opens. 100ms after the scroll stops coming, as the fingers lift or stop, the card goes to the nearest stop, with no fling: the scroll doesn't say when the fingers lift. Over a card that swipes, a trackpad's sideways scroll swipes the card, not a row around it that scrolls sideways, and the app can't turn that off.
- **Let go, the card goes to the nearest of its stops**: its place, its actions open, or away (Rio's choice, as MDC-Android's list items and `ItemTouchHelper`; Compose's `SwipeToDismissBox` swipes away past 56dp). Let go faster than 125px a second, it goes to the next stop its way (Rio's choice: Compose's `SwipeToDismissBox`, 125dp a second, in code that isn't public); from its place, a quick swipe opens its actions rather than swiping it away, as MDC-Android's list items do.
- **It goes at most 16px past its actions, and springs back to them with the theme's fast spatial spring**, which overshoots a little in the expressive scheme, as MDC-Android settles its list items' actions with the same curve. Back to its place, or away, it moves with the standard scheme's fast spatial spring, which doesn't, so the other side's actions never show. Under reduced motion, it goes there at once.
- **The actions' container is surface container, rounded as the card at its edge and running under the card's corners; an outlined card's has the outline; what's in it sits at the top, 8px in** (Rio's choice, after the spec's video, whose filled container after the tap is the app's: style what you put there).
- **What's behind it takes presses and the focus only while open**, in the page's order: the start's before the card's content, the end's after it.
- **With something behind it, the card sits in a `<div>` that holds it and what's behind it**, `attachSwipe`'s root. It takes the card's place in the layout, and `class` and `style`.

### The blocks

- **The card is a column**: what's in it stacks in order, as wide as the card. Its corners are medium (12px), and clip what's inside, so media follow them. Content taller than a height the app sets is cut off, not scrolled, as the spec truncates it.
- **Only an outlined card has a border**, its 1px outline. Media and the blocks reach a filled or an elevated card's very edges, and sit inside an outlined card's outline.
- **`RioCardMedia` holds media to the card's edges.** An `<img>`, `<video>`, `<picture>` and the `<img>` in it, or `<svg>` directly in it fills its width, at its own aspect ratio. Given a height of the app's own, an image or a video covers it, cropped (`object-fit: cover`): the rule sits in `:where()`, so the app's class wins.
- **`RioCardHeader` holds the headline over the subhead, 16px in from the sides and the top**, with a leading thumbnail 16px before them, and the trailing element 16px after. The headline is title medium on on-surface, and the subhead body medium on on-surface-variant, right under it.
- **An icon button in the trailing slot is pulled 8px toward the edge, and 4px into the padding above and below it** (Rio's choice), so its 24px icon lines up 16px from the edge, as the text does at the start. Anything else there keeps the 16px.
- **`RioCardContent` holds supporting text, body medium on on-surface-variant, 16px in.**
- **`RioCardActions` holds buttons at the end of a row, 8px apart, 16px in**, wrapping onto more rows when they don't fit. Right to left, the end is the left.
- **16px between one block and the next**: content or actions right after a header or content lose their top padding, so 16px separate them, not 32px. Media, and anything else, keep their own spacing.
- **Anything else can go in the card**, in the default slot: a [divider](divider.md), a list, chips, or a slider. Text there is on-surface, in the page's font.
- **The type and the padding follow MDC-Android's documented card layout** (Rio's choice): a title in TitleMedium, secondary and supporting text in BodyMedium on the secondary text color, 16dp of padding around them, and 16dp above the supporting text. The 16dp at the sides is also the spec's measurement.
- **The rest is Rio's own** (Rio's choice): the subhead right under the headline, where MDC-Android's example leaves 8dp; the actions 16px in, at the end, where its example sets them 8dp in, at the start (the end follows the spec's measurement drawing); and the trailing icon button's pull.
- **Rio has no collection.** The app lays cards out, as in a grid with an 8px gap, the measurement table's "8dp max". Their text starts at the start, as the table's "Start-aligned".

### Variants and states

- **Filled by default** (Rio's choice, as Compose's `Card` is filled: the spec sets no default, as the variant "depends on style alone"; MDC-Android's default style is outlined).
- **Each variant's container, outline, and elevations are the tokens'**: elevated, surface container low at level 1, level 2 hovered; filled, surface container highest at level 0, level 1 hovered; outlined, surface with a 1px outline on outline-variant, at level 0, level 1 hovered, and its outline on-surface while focused from the keyboard.
- **The shadows and the outline change on `fast-effects`** (Rio's choice: the spec gives the change no motion).
- **Pressed, a card is back at its resting level**, as the tokens give it (elevated, level 1; filled and outlined, level 0), though the pointer still hovers it.
- **Sources disagree on pressed elevation**: section 6 of [foundations.md](../foundations.md) says some components, "such as buttons and cards, also rise in elevation when pressed", while the card tokens put pressed at the resting level. Rio follows the tokens.
- **An outlined card rises a level when hovered**, as its token has it. Compose's public `CardDefaults.outlinedCardElevation()` keeps it at its resting level, its hovered elevation defaulting to its `defaultElevation`.
- **The text is on-surface** (Rio's choice: the tokens give no content color, and Compose's public defaults give `contentColorFor` the container, on-surface for each).
- **The state layer is the text's on-surface**, at the system opacities (section 6 of [foundations.md](../foundations.md)); the ripple shows pressed. The focus ring is 3px secondary, 2px outside.
- **Icons take the color of the text around them** (Rio's choice): the tokens' primary, 24dp icon matches nothing in the anatomy, and Compose's public cards don't use it.
- In forced colors mode, every card has a 1px border in the text color, so each shows its edge. A disabled card's text and border are in the disabled text color (`GrayText`).

### Values and their sources

- The containers, the outline, the elevations, the shape, the state layer, and the focus indicator come from the spec's tokens (`md.comp.elevated-card.*`, `md.comp.filled-card.*`, `md.comp.outlined-card.*`), which Compose's token files repeat.
- The disabled filled container follows the spec's state figures; the disabled elevated container and outlined outline, and the text color, follow Compose's public defaults (`CardDefaults.elevatedCardColors()`, `outlinedCardBorder()`, and `contentColorFor`). Both are Rio's choice.
- The blocks' type and padding follow MDC-Android's documented card layout and the spec's measurement table, as Rio's choice; their other spacing is Rio's own.

### Not yet

- **The dragged state, and the pick-up-and-move gesture**, with the single-pointer alternative the spec requires, as a menu to move the card.
- **Expanding a card** into a detail view with a container transform.
- **Selectable cards**: MDC-Android's cards can be checkable; the spec has none.
- **A card collection**: a grid, a list, or a carousel of cards is the app's layout, and so is a card laid out horizontally, with its media beside the text.

## Sources

- [M3 Cards – Overview](https://m3.material.io/components/cards/overview)
- [M3 Cards – Specs](https://m3.material.io/components/cards/specs), its state and measurement drawings, and its token data (`md.comp.elevated-card.*`, `md.comp.filled-card.*`, `md.comp.outlined-card.*`)
- [M3 Cards – Guidelines](https://m3.material.io/components/cards/guidelines)
- [M3 Cards – Accessibility](https://m3.material.io/components/cards/accessibility)
- Compose Material3 @ androidx `079e2e3`: [`Card.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Card.kt) (public `Card`, and `CardDefaults`: `cardColors()`, `elevatedCardColors()`, `outlinedCardBorder()`, and `outlinedCardElevation()`), [`ColorScheme.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ColorScheme.kt) (public `contentColorFor`), and the token files [`ElevatedCardTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ElevatedCardTokens.kt) and [`FilledCardTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FilledCardTokens.kt) (v0_210), and [`OutlinedCardTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/OutlinedCardTokens.kt) (v0_192)
- Material Components for Android, [`docs/components/Card.md`](https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md): the outlined default style, checkable cards, and the example card's layout
- Swiping: Compose Material3 @ androidx `079e2e3`, [`SwipeToDismissBox.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SwipeToDismissBox.kt) (`DismissVelocityThreshold`, 125dp, and `SwipeToDismissBoxDefaults.positionalThreshold`, 56dp); Material Components for Android @ `2dd36cd`, [`ListItemLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/ListItemLayout.java) (the stops, the settling curve, and the fade) and [`dimens.xml`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/res/values/dimens.xml) (`m3_list_max_swipe_overshoot`, 16dp); and [WCAG 2.2, 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- [HTML: the `button` element](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) (phrasing content) and [WAI-ARIA 1.2: `button`](https://www.w3.org/TR/wai-aria-1.2/#button) (children presentational)
