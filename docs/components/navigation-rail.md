# Navigation rail

`RioNavigationRail`, `RioNavigationRailItem`, and `RioNavigationRailSection` from `@rio-m3e/vue`, built on `createNavigationRail`, `createNavigationRailItem`, `createNavigationRailSection`, and `attachNavigationRail` from `@rio-m3e/core` and `@rio-m3e/styles/navigation-rail.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-01.

## Examples

<script setup>
import Adaptive from './demos/navigation-rail/Adaptive.vue';
import Centered from './demos/navigation-rail/Centered.vue';
import Expandable from './demos/navigation-rail/Expandable.vue';
import Modal from './demos/navigation-rail/Modal.vue';
</script>

### Collapsed and expanded

The menu button expands the rail beside the content, and the FAB extends with it. The Labels section shows only in the expanded rail.

<Demo><Expandable /></Demo>

::: details Code
<<< ./demos/navigation-rail/Expandable.vue
:::

### Modal

Expanded, a modal rail shows its content in a dialog that slides in from the window's leading edge, over the page and above a scrim, while the rail itself is collapsed in its place. A press on a destination, Escape, or a click on the scrim collapses it. Hidden while collapsed, it takes no room, and something else opens it.

<Demo><Modal /></Demo>

::: details Code
<<< ./demos/navigation-rail/Modal.vue
:::

### Centered, in a color

<Demo><Centered /></Demo>

::: details Code
<<< ./demos/navigation-rail/Centered.vue
:::

### A navigation bar in compact windows

The same destinations draw a rail in a window 600px wide or wider, and a navigation bar in a narrower one. Narrow the window to see it switch.

<Demo><Adaptive /></Demo>

::: details Code
<<< ./demos/navigation-rail/Adaptive.vue
:::

## Spec

### Variants and configurations

- "Navigation rails let people switch between UI views on mid-sized devices". A rail "can display navigation items, a menu, and a floating action button (FAB) in a vertical orientation."
- Two variants, collapsed and expanded, "which can easily transform into each other when the menu button is selected." M3 Expressive (May 2025): "A collapsed and expanded navigation rail have been introduced to replace the baseline nav rail. The expanded nav rail is meant to replace the navigation drawer." "The baseline navigation rail is no longer recommended".
- "The collapsed nav rail runs along the leading edge of the window, and should contain 3–7 navigation items. It should not be hidden."
- "The expanded navigation rail can be standard or modal, and should always open from a menu icon. An expanded rail can reveal secondary destinations not visible when collapsed." "The standard configuration is placed beside body content." "The modal configuration overlaps the body content".
- Configurations: the expanded layout, standard (the default) or modal; and the expanded behavior, "Hide when collapsed": "In immersive experiences, the expanded navigation rail can be hidden entirely, appearing only when the menu icon is selected."
- Anatomy: the container; a menu (optional); a FAB or an extended FAB (optional); the icon; the active indicator; the label text; a large badge and its label (optional); a small badge (optional).
- For the web, the spec lists navigation rails as unavailable.

### Measurements

| Attribute                                               | Value                                     |
| ------------------------------------------------------- | ----------------------------------------- |
| Collapsed rail                                          | 96dp wide                                 |
| Expanded rail                                           | 220dp to 360dp wide                       |
| Above the content                                       | 44dp                                      |
| Under the menu and the FAB, before the destinations     | 40dp at least                             |
| Collapsed destination                                   | 64dp high, 4dp apart, 6dp above and below |
| Collapsed active indicator                              | 56×32dp, full corners                     |
| Collapsed: the indicator to the label                   | 4dp                                       |
| Expanded destination and active indicator               | 56dp high, none apart                     |
| Expanded indicator: before the icon and after the label | 16dp                                      |
| Expanded: the icon to the label                         | 8dp                                       |
| Expanded: the rail's leading edge to the icon           | 36dp                                      |
| Icon                                                    | 24dp                                      |
| Expanded section header: above and below                | 12dp and 8dp                              |
| Modal rail                                              | large corners, level 2                    |

The measurements come from the tokens (`md.comp.nav-rail.*`): the containers' widths and top space (`collapsed.container.width`, `expanded.container.width.minimum` and `maximum`, `collapsed.top-space`), `item.header-space-minimum`, `collapsed.item.vertical-space`, `item.container.height` and `item.container.vertical-space`, the vertical and horizontal items' indicators and icon-to-label spaces, `item.active-indicator.leading-space` and `trailing-space`, and the modal's `expanded.modal.container.shape` and `elevation`. The section header's spaces and the 36dp come from the measurements figure. The tokens also have a narrow collapsed rail, 80dp wide (`collapsed.narrow.container.width`), which the spec's pages don't show.

### Colors and type

| Element                                      | Token                               |
| -------------------------------------------- | ----------------------------------- |
| Container, collapsed and expanded            | surface                             |
| Modal container                              | surface container                   |
| Active indicator                             | secondary container                 |
| Active icon                                  | on secondary container              |
| Active label, under the icon                 | secondary, label-medium             |
| Active label, beside the icon                | on secondary container, label-large |
| Inactive icon and label                      | on surface variant                  |
| State layer                                  | on secondary container              |
| Large and small badge, the large one's label | error, on error                     |

- The color figure names the container "Surface container (optional)"; the tokens give surface (`collapsed.container.color`, `expanded.container.color`).
- "Active label on vertical items changed from on surface variant to secondary".

### States and behavior

- "The navigation item’s target area always spans the full width of the nav rail, even if the item container hugs its contents."
- "When a destination is tapped, the destination screen uses a top level transition pattern. In addition, the icon becomes filled and the active indicator expands from the center of the icon."
- "When the navigation rail transitions from collapsed to expanded, the contents of the page should automatically adjust to fit." "The contents of the navigation rail also expand to fill the space. For example, the FAB should transition into an extended FAB."
- The overview's first video shows two rails expanding and collapsing. Expanding, the labels under the icons fade out, the active indicator grows from its leading edge around the icon and the label, the icons move to the middle of the shorter rows, and the labels beside the icons fade in a moment later as they slide along the line. Collapsing, the labels fade between each other at once and the icons move back. The labels don't move with the rows: each fades where its layout puts it.
- Predictive back, on Android, "only applies to the modal expanded navigation rail."
- Compose's KDoc of `ModalWideNavigationRail`: collapsed, it "behaves like a collapsed [WideNavigationRail]", and expanded, it expands from the collapsed rail unless it hides: "For a dismissible [ModalWideNavigationRail], that enters from offscreen instead of expanding from the collapsed rail, set [hideOnCollapse] to true."
- Compose's KDoc of `WideNavigationRail`: "The header will always be at the top", and with a header, "the items will be arranged on the remaining space below it, except for the center arrangement which considers the entire height of the container".

### Accessibility

- "Initial focus lands directly on the first interactive item, whether it’s the menu, the FAB, or the first navigation item." "From the FAB or menu, Tab brings the person to the navigation items. Tab or Arrows then navigate between items." "Use space/enter to activate the focused navigation item".
- "The accessibility label for a navigation item is typically the same as the adjacent text label. When the visible UI text is ambiguous, accessibility labels need to be more descriptive."
- Badges, from the badge's spec: "The accessibility label for a badge item will be read after its navigation destination. Any numerical badges will have their number read, while non-counting badges will simply announce New notification."
- "When someone sets their device to show a larger text size, the navigation rail items should grow vertically to accommodate larger labels while retaining the default padding. It’s okay for scaled text to wrap in navigation items." "ensure the full label is always visible on-screen at up to 2x text sizing."

## Recommendations

- Use the rail in medium windows and wider: "Compact windows should always use a navigation bar." "Never use the navigation rail and navigation bar simultaneously." "If there are more than five destinations, consider using a modal expanded nav rail instead."
- "The navigation rail should be placed on the leading edge of the window." "Don’t make it horizontal." "In adaptive layouts, the navigation rail should be placed outside any panes".
- "Navigation rail items can be aligned as a group to the top or center of a layout. On tablets, use center alignment to make it easier to reach items." "The menu icon and FAB should always be top-aligned."
- "When the navigation rail is expanded, the menu icon should change to represent that it can be collapsed."
- "When nested within another component, such as the navigation rail, the FAB's resting elevation should be level 0." "Avoid placing the FAB below navigation items". Use caution with a logo at the top, and "Don’t use a logo as a menu button".
- "Use the active indicator only for the current open page". "Use a filled icon for the active destination and outlined icons for inactive destinations." "If an icon doesn’t have a filled style, use the semibold icon weight instead."
- "All navigation items require a one word label text." "Avoid wrapping long labels when possible." "Don’t truncate or display an ellipsis in place of label text". "Don’t reduce the type size".
- "In compact nav rails, the badge is placed in the upper right corner of the icon. In expanded nav rails, the badge should be placed next to the label text."
- "The container fill can be turned off so the nav rail appears directly on the surface. When doing this, make sure all items have a minimum of 3:1 color contrast." A divider "can help separate the rail from app content".
- "Destinations in the navigation rail should remain visible and fixed when scrolling vertically." Content scrolling horizontally under the rail calls for a divider or level 1.
- "Don’t use more than two colors for destinations or low-contrast colors in the navigation rail."

## In Rio

### API

```vue
<RioNavigationRail v-model="destination" v-model:expanded="expanded" menu label="Mail">
  <template #fab="{ expanded }">
    <RioFab label="Compose" :extended="expanded">
      <RioIcon :icon="{ type: 'svg', path: mdiPencil }" />
    </RioFab>
  </template>
  <RioNavigationRailItem value="inbox" label="Inbox" :badge="3">
    <RioIcon :icon="{ type: 'svg', path: mdiInboxOutline }" />
    <template #active-icon><RioIcon :icon="{ type: 'svg', path: mdiInbox }" /></template>
  </RioNavigationRailItem>
  <RioNavigationRailSection label="Labels">
    <RioNavigationRailItem value="work" label="Work">
      <RioIcon :icon="{ type: 'svg', path: mdiLabelOutline }" />
    </RioNavigationRailItem>
  </RioNavigationRailSection>
</RioNavigationRail>
```

| `RioNavigationRail` prop | Type                                                                 | Default                         |
| ------------------------ | -------------------------------------------------------------------- | ------------------------------- |
| `modelValue`             | `string \| number`: the active destination's `value`, with `v-model` | —                               |
| `expanded`               | `boolean`, with `v-model:expanded`                                   | `false`                         |
| `modal`                  | `boolean`: the expanded rail goes over the content                   | `false`                         |
| `hideWhenCollapsed`      | `boolean`: the collapsed rail takes no room and shows nothing        | `false`                         |
| `align`                  | `'top' \| 'center'`: where the destinations sit                      | `'top'`                         |
| `menu`                   | `boolean`: shows the menu button                                     | `false`                         |
| `label`                  | `string`: names the navigation                                       | —                               |
| `color`                  | `AccentColor`: a color of the theme, below                           | —                               |
| `locale`                 | `string`: the language of its text and of badges' counts             | the provided one, or the page's |
| `messages`               | `Partial<NavigationRailMessages>`: replaces its text                 | —                               |

Slots on `RioNavigationRail`: the default slot holds the destinations and sections; `fab` holds a FAB, and gets `{ expanded }` for its `extended`; `expand-icon` and `collapse-icon` replace the menu button's icons.

| `RioNavigationRailItem` prop | Type                                                                                                                                                                     | Default |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| `label`                      | `string`: the destination's name                                                                                                                                         | —       |
| `value`                      | `string \| number`: the destination, in the rail's `v-model`                                                                                                             | —       |
| `href`                       | `string`: makes it a link                                                                                                                                                | —       |
| `badge`                      | `boolean \| number \| string \| ItemBadgeProps`: `true` for a small badge, a count or a label for a large one, or the badge's own `value`, `max`, `color`, and `variant` | —       |
| `color`                      | `AccentColor`: a color of the theme, below                                                                                                                               | —       |

Slots on `RioNavigationRailItem`: the default slot is the icon, outlined; `active-icon`, filled, takes its place while the destination is active. Attributes and listeners go to the `<a>` or the `<button>`, `class` and `style` to the `<li>`. `RioNavigationRailSection` takes a `label`, its header, and its destinations in the default slot.

### Layout

- **The rail is a column of the app's layout, at the window's leading edge**: put it in a flex row beside the content, as high as the window, as in the examples. The rail doesn't fix itself in place (Rio's choice): the layout keeps it on screen as the content scrolls, as the guidelines ask. Its destinations scroll inside it when they don't fit.
- **Collapsed, it is 96px wide**, each destination as wide as the rail. **Expanded beside the content, it is as wide as its content, from 220px to 360px**, and takes the room from the content, which adjusts, as the spec asks. The width animates; to the content's width only where the browser animates to `fit-content` (`interpolate-size`, in Chromium), and elsewhere up to 220px at once and on from there.
- **The destinations move between their two layouts as the spec's video shows**, as measured from it frame by frame. Expanding, the labels under the icons fade out where they are, the active indicator grows from its leading edge around the icon and the label, the icons move to the middle of their rows, and the labels beside the icons fade in from 100ms on, sliding 24px along the line. Collapsing, the labels fade between each other at once, each where it is, the icons move back, and the indicator shrinks back around the icon.
  - The springs are the ones the video follows, and the theme's (`--rio-motion-*-damping` and `-stiffness`): default spatial for the icons and the indicator as the rail expands, fast spatial for the icons as it collapses, and fast effects for the labels. Rio follows the springs themselves, not curves that resemble them. Under reduced motion, nothing moves, and the labels still fade.
  - The layout switches at once, and `attachNavigationRail` moves what shows from where it was to where it is. A rail that hides keeps its destinations expanded, and slides in and out with them. A modal rail's destinations are collapsed in its place, and laid out expanded in its dialog (see Modal, below).
  - Each destination has its label twice, under the icon and beside it, so the two can fade between each other. Assistive technology reads only the one beside the icon.
  - Compose moves a single label instead, with the icon, fading it out and in around the middle of the motion (implementation reference, not spec).
- **The menu button's icon and each destination's icon stay 48px from the leading edge**, and the FAB's leading edge 20px, collapsed or expanded, as the measurements place them; the FAB 4px under the menu button's 56px row. An expanded destination leaves 20px after its indicator, as before it (Rio's choice: the spec measures only the leading side).
- **A collapsed destination's label is as wide as the rail, less 4px each side**, and wraps between words when it has to (Rio's choice); an expanded one stays on one line, as the guidelines would rather it did.
- **`align="center"` centers the destinations in the rail's whole height**, with the menu and the FAB at its top, as Compose's KDoc has it (see Spec). With too little room for that, they stay 40px under the menu and the FAB, the measurements' least, as when top-aligned (Rio's choice: the spec doesn't say which gives way).
- **A section shows only in the expanded rail**, with its header in title-small and on surface variant, in line with the icons (Rio's choice: the spec gives the header's spaces, not its type, and these are the navigation drawer's headline's, `md.comp.navigation-drawer.headline`). The header names the section's list.

### In compact windows

- **A compact window takes a [navigation bar](navigation-bar.md) in place of the rail**, as the guidelines ask ("Compact windows should always use a navigation bar"), and never both at once. **The app switches between the two** (Rio's choice): the switch changes the app's layout, with the content beside the rail or above the bar, and the rail's menu button, FAB, and sections, which the bar doesn't have, go where the app puts them, as the FAB above the bar's end. A medium window can take either: the spec has the bar for compact and medium windows, and the rail from medium up.
- **One list of destinations draws either**: a rail destination takes a bar destination's props and slots (`value`, `label`, `href`, `badge`, `locale`, `color`, the icon and `active-icon`), and both take the active destination with `v-model`, as in the example.
- **`breakpointQuery('compact')` from `@rio-m3e/vue` is the media query for a compact window**, narrower than 600px, for `matchMedia`. Read it once the page has loaded, as the example does: a server has no window, so a server-rendered page shows the rail until then. **To show the right one from the first paint, render both and let CSS hide one**, each in a wrapper that takes no box of its own:

  ```vue
  <div class="window">
    <div class="wide-only">
      <RioNavigationRail v-model="destination" label="Main">…</RioNavigationRail>
    </div>
    <main>…</main>
    <div class="compact-only">
      <RioNavigationBar v-model="destination" label="Main">…</RioNavigationBar>
    </div>
  </div>
  ```

  ```css
  .window {
    display: flex;
  }

  .window > main {
    flex: auto;
  }

  .wide-only,
  .compact-only {
    display: contents;
  }

  @media (width < 600px) {
    .window {
      flex-direction: column;
    }

    .wide-only {
      display: none;
    }
  }

  @media (width >= 600px) {
    .compact-only {
      display: none;
    }
  }
  ```

  The hidden one is out of reach, assistive technology's too, so the page has one navigation at a time.

### Destinations

- **The active destination is the one whose `value` is the rail's `v-model`.** A press on another asks for its value: `v-model` changes, and the app's own `@click` runs after. The active destination is the current page to assistive technology (`aria-current="page"`).
- **`href` makes a destination a link**, followed with Enter or, as the spec lists, Space. **With a router**, give it the router's `href` and `navigate`, and the rail the route, as for [the button's links](button.md#links):

  ```vue
  <RioNavigationRail :model-value="route.name">
    <RouterLink v-slot="{ href, navigate }" :to="{ name: 'inbox' }" custom>
      <RioNavigationRailItem value="inbox" label="Inbox" :href="href" @click="navigate">
        <RioIcon :icon="{ type: 'svg', path: mdiInbox }" />
      </RioNavigationRailItem>
    </RouterLink>
  </RioNavigationRail>
  ```

- **The active destination's icon is `active-icon`'s**, as the spec fills it; without one, the default icon stays.
- **The active indicator expands from its middle**, across the default spatial motion: from the icon's center in the collapsed rail, as the spec describes, and from between the icon and the label in the expanded one (Rio's choice: the spec shows no destination being chosen in an expanded rail, though one is active there, and Compose's wide rail grows it from its leading edge).
- **The whole width takes presses**, as the spec asks; the state layer, the ripple, and the focus ring take the indicator's shape, around the icon collapsed and around the icon and the label expanded.

### Badges

- **`badge` puts one on the icon**: `true` for a small badge, a count or a short label for a large one, drawn by [the badge](badge.md), with its 999+ limit and the language's digits. Given as an object, it takes the badge's own `value`, `max`, `color`, and `variant`: `:badge="{ value: 120, max: 99 }"` shows `99+`; with another color, keep the badge guidelines' 3:1 contrast in mind.
- **It stays on the icon in the expanded rail too**, where it doesn't move as the rail expands and collapses.

  > **Deviation from a recommendation.** The guidelines move the badge in an expanded rail: "In expanded nav rails, the badge should be placed next to the label text." Rio keeps it on the icon, as the spec's color and modal figures draw it in the expanded rail, and as Compose places it. A large badge then covers the start of the label, more so a long one, and an app has no way to put it next to the label instead.

- **Its text is read after the destination's name**, as the spec has it: the destination's name becomes "Inbox, 3", or "Chat, New notification" for a small badge (`newNotification` in the messages).

### The menu button

- **`menu` shows the menu button**: a standard icon button, named "Navigation menu" (`menu` in the messages), that says whether the rail is expanded (`aria-expanded`), and switches it.
- **Its icon changes as the rail expands**, as the guidelines ask: the icons registered for the aliases `expand-rail` and `collapse-rail`, or the `expand-icon` and `collapse-icon` slots (see [Icons](../guide/icons.md)). Right to left, `collapse-rail`'s is mirrored, as it points along the line.
- **Without `menu`**, the app expands the rail some other way, through `v-model:expanded`, as from a top app bar's menu button.

### Modal

- **The modal rail is a `<dialog>` shown with `showModal()`, at the window's leading edge, as high as the window**, over a 32% scrim, as a dialog is: the rest of the page is inert and doesn't scroll, and Tab goes round the rail's elements. Its container is surface container, with large corners, at level 2, as the spec gives.
- **Escape, a click on the scrim, or a press on a destination collapses it** (the last, Rio's choice, so the chosen page shows).
- **The dialog holds its own copy of the rail's content, laid out expanded**, from the rail expanding until the dialog's closing motion ends. The rail is collapsed in its place under the scrim, inert with the rest of the page, and keeps its room in the layout. Rendered on a server, the content is in the rail's place, and in the dialog too when the rail is expanded.
- **It slides in from the window's leading edge, and out again**, its content in the expanded layout throughout, a rail that hides as well.

  > **Deviation from the spec.** A modal rail that doesn't hide expands from the collapsed rail, by Compose's KDoc: "For a dismissible [ModalWideNavigationRail], that enters from offscreen instead of expanding from the collapsed rail, set [hideOnCollapse] to true." Rio slides every modal rail's dialog in from the window's leading edge instead. The dialog holds its own copy of the content, so it opens the same wherever the rail is in the layout, as under a top app bar or in a box in a page, and a server render has the content in the rail's place.

- **While the dialog shows, the content is there twice**, the dialog's before the rail's. Each destination and section, and each component of the app's in the content, is rendered in both, each with its own state: one of the app's in the dialog mounts as it opens and unmounts once it has closed. The ids of Rio's own, as a section's header's, differ between the two.
  - **An `id` the app gives in the content finds the dialog's element**: it is on two elements, and what finds an element by its id, as `getElementById()`, a `<label for>`, or an `aria-*` reference, finds the first. Once the dialog has closed, only the rail's is left.
  - **A template ref stays on the rail's own element or component** (Rio's choice): the dialog's content sets none. So a ref used for what happens in the dialog, as a menu anchored to the FAB pressed there, reaches the rail's element under the scrim: take the dialog's element from the event's target instead.
- **The focus**: as it opens, on its first element, the menu button when there is one; as it closes, back on the element that had it, as a dialog gives it back. Where that can't take it, as when it has gone or hidden since, or the rail was expanded as the page loaded, the focus goes to the menu button in the rail's place, when the rail shows it.
- **The dialog is named after the rail's `label`**, or "Navigation" (`navigation` in the messages).

### Hidden while collapsed

- **`hide-when-collapsed` takes the collapsed rail out of the layout**: no room, and nothing shown or focusable. Expanded beside the content, it takes its room; modal, its dialog slides in over the content while the rail is hidden. Give the app another way to expand it, as the guidelines ask: "the body content can fill in the remaining space as long as the menu icon is still accessible."

### Keyboard

- **Every element stays in the tab order**: the menu button, the FAB, and the destinations, as the spec has Tab move between them.
- **The up and down arrow keys also move between the destinations**, wrapping around at the ends, and Home and End go to the first and the last. Destinations a collapsed rail doesn't show are skipped.
- **Space and Enter choose the focused destination**, as the spec lists, a link's too.

### Colors

- **The spec's colors**, above, with the tokens' surface for the container.
- **`color` takes a color of the theme in place of secondary and secondary container** (Rio's choice; section 7 of [foundations.md](../foundations.md)): the active indicator, icon, and label, and the state layer. On the rail it reaches every destination, and a destination's own `color` comes before it. A name the theme doesn't have leaves the spec's colors. The guidelines' two colors at most still hold.
- In forced colors mode, the active indicator keeps an outline, so the active destination stays visible (Rio's choice).

### Not yet

- **The narrow collapsed rail**, 80dp wide, and the baseline rail, which the spec no longer recommends.
- **Predictive back**, an Android gesture.

## Sources

- [M3 Navigation rail – Overview](https://m3.material.io/components/navigation-rail/overview), and its first video ([`GM3_Expressive_Nav-Rail_Overview_01_IA_v02.mp4`](https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmbs2h57x-GM3_Expressive_Nav-Rail_Overview_01_IA_v02.mp4?alt=media)), measured frame by frame: when each part of a destination moves or fades, which way, and how far
- [M3 Navigation rail – Specs](https://m3.material.io/components/navigation-rail/specs), and the token data it loads (`/_dsm/data/dsdb-m3/2026-11-19_06-20-01/TOKEN_TABLE.5b55bd7cc1ea6e29.json`, `md.comp.nav-rail.*`)
- [M3 Navigation rail – Guidelines](https://m3.material.io/components/navigation-rail/guidelines)
- [M3 Navigation rail – Accessibility](https://m3.material.io/components/navigation-rail/accessibility)
- [M3 Badges – Accessibility](https://m3.material.io/components/badges/accessibility)
- [M3 Navigation drawer – Specs](https://m3.material.io/components/navigation-drawer/specs), and its token data (`/_dsm/data/dsdb-m3/2026-11-19_06-20-01/TOKEN_TABLE.376969f91547be8e.json`, `md.comp.navigation-drawer.headline`)
- Compose Material3 @ androidx `079e2e3`: [`WideNavigationRail.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt) (the public KDoc of `ModalWideNavigationRail`, on how a modal rail opens, and of `WideNavigationRail`, on where a centered rail's destinations sit)
- Implementation reference, not spec: Compose Material3 @ androidx `079e2e3`: [`WideNavigationRail.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt) (`WideNavigationRail`, `ModalWideNavigationRail`, `WideNavigationRailItem`, and their `*Defaults`) and the token files [`NavigationRailCollapsedTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailCollapsedTokens.kt), [`NavigationRailExpandedTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailExpandedTokens.kt), [`NavigationRailVerticalItemTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailVerticalItemTokens.kt), [`NavigationRailHorizontalItemTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailHorizontalItemTokens.kt), and [`NavigationRailColorTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailColorTokens.kt), whose values match the spec's tokens; the expanded item's on secondary container label comes from `WideNavigationRailItemDefaults.colors`
