# Tabs

`RioTabs`, `RioTab`, `RioTabGroup`, `RioTabPanels`, and `RioTabPanel` from `@rio-m3e/vue`, built on `createTabs`, `createTab`, `createTabGroup`, `createTabPanels`, `createTabPanel`, `attachTabs`, and `attachTabPanels` from `@rio-m3e/core` and `@rio-m3e/styles/tabs.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-04.

## Examples

<script setup>
import Primary from './demos/tabs/Primary.vue';
import Scrollable from './demos/tabs/Scrollable.vue';
import Secondary from './demos/tabs/Secondary.vue';
</script>

### Primary tabs and their panels

The panels slide to the selected tab's. On a touch screen, in the browser's touch emulation, or with a trackpad, swipe them to move between the tabs.

<Demo><Primary /></Demo>

::: details Code
<<< ./demos/tabs/Primary.vue
:::

### Secondary tabs

<Demo><Secondary /></Demo>

::: details Code
<<< ./demos/tabs/Secondary.vue
:::

### Scrollable tabs

<Demo><Scrollable /></Demo>

::: details Code
<<< ./demos/tabs/Scrollable.vue
:::

## Spec

### Variants and configurations

- "Tabs organize groups of related content that are at the same level of hierarchy." Two variants: "Primary tabs are placed at the top of the content pane under an app bar." "Secondary tabs are used within a content area to further separate related content and establish hierarchy." They "use a simpler style of indicator, but their function is identical to primary tabs."
- Fixed tabs "display all tabs in a set simultaneously". Scrollable tabs "can use longer text labels and a larger number of tabs."
- A tab is a label, an icon and a label, or, with caution, an icon alone. Primary tabs stack the icon over the label; the measurements put a secondary tab's icon beside its label.
- Badges, small or large, on primary or secondary tabs.
- For the web, the spec lists tabs as available.

### Anatomy and measurements

A container with a divider, and the tabs: a label, an optional icon, an optional badge, and the active indicator.

| Attribute                  | Value                     |
| -------------------------- | ------------------------- |
| Container, label only      | 48dp high                 |
| Container, icon and label  | 64dp high                 |
| Icon                       | 24dp                      |
| Divider                    | 1dp, inside the container |
| Primary active indicator   | 3dp high                  |
| Secondary active indicator | 2dp high                  |
| Active indicator shape     | 3, 3, 0, 0                |
| Active indicator, at least | 24dp                      |
| Inline icon to text        | 8dp                       |
| Inline text to badge       | 4dp                       |
| Badge over a stacked icon  | 6dp                       |
| Label                      | title small               |

- "Tabs are divided into equal sections, with labels and icons positioned vertically centered. The divider is included in the height, placed inside the container."
- "Primary tab active indicators are inset 2dp on each side, have a fully rounded corner radius, and a minimum length of 24dp." The figures draw it as wide as the label, and a badge beside it; the secondary indicator spans the tab.
- Scrollable tabs: "The width of each tab is defined by the length of its text label."
- "Labels can use a second line if needed, with truncated text."

### Colors

| Element                        | Primary                           | Secondary          |
| ------------------------------ | --------------------------------- | ------------------ |
| Container                      | surface                           | surface            |
| Active indicator               | primary                           | primary            |
| Selected label and icon        | primary                           | on surface         |
| Other labels and icons         | on surface variant                | on surface variant |
| Hovered, focused, pressed ones | on surface                        | on surface         |
| State layer, selected          | primary                           | on surface         |
| State layer, others            | on surface; primary while pressed | on surface         |
| Focus indicator                | secondary, 3dp, inside            | the same           |

- The state layers are 8% hovered, 10% focused or pressed. The tokens give no disabled state.
- The divider's own tokens, surface variant, are deprecated for the divider component's; the figures and the video draw it in outline variant.

### Behavior and accessibility

- "To differentiate an active tab from an inactive tab, apply an underline and color change to the active tab’s text and icon." "The selected indicator becomes active and shifts into position once the touch has been engaged". The spec's videos slide it to the next tab, its leading end first, stretching on the way.
- "To navigate between tabs, users can swipe left or right within the content area." Scrollable tabs: "users swipe the set left or right. Users can also use arrow/tab to navigate through."
- The guidelines' videos of a swipe in the content area and of a tap on a tab, measured frame by frame (motion mockups, not a device's recording):
  - While the content is dragged, the indicator moves with it, every frame, its leading end ahead, so it stretches, and takes the width of the tab it comes to on the way.
  - The labels' and icons' colors cross over in about 200ms, starting early in the drag, while the finger is down.
  - A tap slides the content to the new panel, starting as the finger lifts. No video jumps more than one tab, and none says how tall the panels are.
- "When a screen scrolls up and down through content, tabs can either be fixed to the top of the screen, or scroll off the screen. If they scroll off the screen, they will return when the user scrolls upward."
- Initial focus: "On arrow/tab in a tab menu, the active indicator appears on the first interactive element".
- Keyboard: Arrow, "Focus lands on the next available navigation destination"; Space or Enter, "Activates the focused navigation destination". The videos move the focus with the arrows, and the selection only with Space or Enter.
- The labeling figure gives a tab the role Tab, named by its text, or with an icon alone, by a label that says what it holds.
- The spec doesn't give a tab's least or most width, its padding, how a scrollable row comes to the selected tab, a disabled state, or right to left.

## Recommendations

- "Use tabs to group related content, not sequential content." "Tabs control the UI region displayed below them."
- "Secondary tabs should always be placed below primary tabs."
- "Avoid using more than four tabs at once. At five or more tabs, the container becomes cramped." "When a set of tabs cannot fit on screen, use scrollable tabs."
- "The container should always extend the full width of the window and be divided into equal sections, one for each tab." "For fixed tabs, the maximum width for each tab should be determined by the width of the widest tab. The group of tabs should use a fluid margin and align to the center or leading edge of the body region."
- With scrollable tabs, "the first visible tab should be offset by 52dp from the left side of the device for both web and mobile." "It's not recommended to loop a tab set where it scrolls infinitely."
- Keep labels short. "Don’t truncate labels unless required". "Use icons that are globally recognized when using icons alone". "Don’t use tabs with both icons and text labels on only some tabs, but not others".
- "Don't use Space/Enter for navigating tabs. Space/Enter is only used for completing actions."
- "Limit badge content to four characters, including a "+"." "Once the user views the relevant content in the tab, the badge value should update or the badge should disappear entirely."
- "Use caution when placing other swipeable content (such as interactive maps or list items) in the content area." "Don’t scroll tabs behind an app bar."
- "Don't apply density to tabs by default — this lowers their targets below our best practice of 48x48 CSS pixels. Instead, give people a way to choose a higher density, like selecting a denser layout or changing the theme."

## In Rio

### API

```vue
<RioTabGroup v-model="shelf">
  <RioTabs label="Pantry">
    <RioTab value="vegetables" label="Vegetables" :badge="3">
      <RioIcon :icon="{ type: 'svg', path: mdiCarrot }" />
    </RioTab>
    <RioTab value="fruits" label="Fruits">
      <RioIcon :icon="{ type: 'svg', path: mdiFruitCherries }" />
    </RioTab>
  </RioTabs>
  …
  <RioTabPanels>
    <RioTabPanel value="vegetables">…</RioTabPanel>
    <RioTabPanel value="fruits">…</RioTabPanel>
  </RioTabPanels>
</RioTabGroup>
```

`RioTabGroup`: `v-model`, the selected tab's value. It renders no element of its own: it ties the `RioTabs` and the `RioTabPanel`s inside it, wherever they sit. Attributes on it go nowhere, and Vue warns of them.

`RioTabs`:

| Prop         | Type                                                                 | Default     |
| ------------ | -------------------------------------------------------------------- | ----------- |
| `v-model`    | `string \| number`: the selected tab's value, outside a group        | —           |
| `variant`    | `'primary' \| 'secondary'`                                           | `'primary'` |
| `scrollable` | `boolean`: each tab as wide as its label, the row scrolling          | `false`     |
| `align`      | `'fill' \| 'center' \| 'start'`: how fixed tabs share the row, below | `'fill'`    |
| `iconOnly`   | `boolean`: the icons alone, the labels naming the tabs               | `false`     |
| `tooltips`   | `boolean`: with `iconOnly`, each tab's label in a tooltip            | `true`      |
| `color`      | `AccentColor`: a color of the theme, below                           | —           |
| `density`    | `Density`: 0 to -3, below                                            | —           |
| `label`      | `string`: names the tab list                                         | —           |
| `locale`     | `string`: for the badges' counts                                     | provided    |
| `messages`   | `Partial<TabsMessages>`: what a small badge says                     | Rio's       |

- `class` and `style` go to the row; every other attribute, as `aria-labelledby`, and every listener go to the tab list inside it.

`RioTab`:

| Prop           | Type                                                                                                                                           | Default |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `value`        | `string \| number`, required: identifies the tab and its panel                                                                                 | —       |
| `label`        | `string`, required: its label, and its name                                                                                                    | —       |
| `badge`        | `boolean \| number \| string \| ItemBadgeProps`: a small badge, a large one's count, or the badge's own `value`, `max`, `color`, and `variant` | —       |
| `disabled`     | `boolean`: native, not focusable, passed over by the keys                                                                                      | `false` |
| `softDisabled` | `boolean`: `aria-disabled`, still reached by the keys                                                                                          | `false` |

- The default slot is the icon. Events and attributes go to the tab, a `<button>`, inside a tooltip's trigger too. `click` is emitted only for a tab that isn't disabled or soft-disabled.

`RioTabPanels`: holds the panels side by side, in the order of their tabs, inside a `RioTabGroup`.

| Prop        | Type                                                                    | Default |
| ----------- | ----------------------------------------------------------------------- | ------- |
| `swipeable` | `boolean`: a swipe across the panels, or a trackpad, moves between them | `true`  |

`RioTabPanel`: `value`, the tab it belongs to; the default slot is its content. In a `RioTabPanels`, or anywhere else in the group.

### Behavior

- **The WAI-ARIA tabs pattern**: a `tablist` of `tab`s, each controlling its `tabpanel` (`aria-controls`, `aria-labelledby`), the selected tab `aria-selected`. The spec draws the tabs' roles only; Rio takes the pattern for them.
- **`RioTabGroup` holds the selection and ties each tab to its panel** (Rio's choice), so the panels can sit anywhere under it, as under an app bar's tabs. A panel shows while its tab is selected, and is `hidden` otherwise; its content stays, with its scroll and what was typed in it. In a `RioTabPanels`, the panels sit side by side and slide, below. `RioTabs` on its own takes `v-model` and ties its tabs to nothing, for an app that draws its own panels.
- **A press selects a tab.** With the keyboard, **the Tab key stops at the selected tab alone, and then at its panel**; **the arrow keys move the focus between the tabs**, wrapping around at the ends, the way the line goes right to left too, and Home and End go to the first and the last; **Space or Enter selects the focused tab**, as the spec has it. With none selected, the first tab in the row that isn't `disabled` takes the stop.

  > **Deviation from the spec.** The spec lets the Tab key move between the tabs too: "Users can also use arrow/tab to navigate through." Its first focus goes to the first tab: "On arrow/tab in a tab menu, the active indicator appears on the first interactive element". Rio keeps the WAI-ARIA tabs pattern's single stop instead: the Tab key lands on the selected tab, which is the first only when nothing else is selected, and goes from there to its panel, so the content is a key press away, however many tabs there are, and the arrow keys move between the tabs.

- **A tab is a label, an icon over its label (primary), an icon beside it (secondary), or with `iconOnly`, an icon alone**, which its label names. Give every tab an icon, or none, as the guidelines ask.
- **A badge goes after the label, 4px from it, or on an icon over its label or alone, 6px over it**, drawn by [the badge](badge.md), with its 999+ limit and the language's digits. Given as an object, it takes the badge's own `value`, `max`, `color`, and `variant`: `:badge="{ value: 120, max: 99 }"` shows `99+`; with another color, keep the badge guidelines' 3:1 contrast in mind. Its text is read after the tab's name, as on a navigation bar's destination: "Flights, 3", or for a small badge, "Flights, New notification".
- **Fixed tabs are equal parts of the row with `align="fill"`, the default**, as the spec's figures and Compose have them. With `align="center"` or `"start"`, each is as wide as the widest, together in the middle or at the start, as the guidelines put fixed tabs; the divider still spans the row. The tab keeps its 16px padding, and a label takes a second line, between its words, or inside a word too long for the room, past which it ends with an ellipsis (Rio's choice: Compose's and MDC Android's tabs break a word that doesn't fit, and MDC's, as the spec, stop at two lines).
- **Scrollable tabs are as wide as their labels and 16px on either side, and at least 90px, the first 52px in**, with as much room after the last (Rio's choice: the guidelines give the 52dp only; the rest is Compose's). The row scrolls without a scrollbar, as the spec draws it. **Selecting a tab brings it to the middle of the row**, as far as the row scrolls, smoothly. As the row first shows, or as a row hidden at first, as in a closed dialog, gets its size, it goes there at once (Rio's choice, so a page doesn't open with its row scrolling: Compose's private `ScrollableTabData.onLaidOut` animates that first scroll too).
- **Each tab draws its own indicator**, so a server-rendered page shows the selected one, and it stays in place as the row changes size. Primary: 3px, rounded at the top, as wide as the label, and a badge beside it, less 2px each side, at least 24px. Secondary: 2px across the tab.
- **The row is on surface, with the divider in outline variant**, 1px inside its bottom edge, under the indicator.
- A tab's state layer and its content take their colors apart, as the tokens give them: an unselected primary tab's label is on surface while pressed, and its state layer primary.
- With icons beside the labels, secondary tabs need room: four in a phone's width leave their labels none to spare. Use two or three there, or scrollable tabs.
- **Icon-only tabs show their labels in plain tooltips** as they are hovered or focused (Rio's choice, as Compose's samples give them; `tooltips` turns them off). The label names the tab already, with a badge's text after it, so the tooltip doesn't describe it again, and is hidden from assistive technology.
- **A disabled tab, as a button: `disabled` is native**, out of the Tab key's stop and passed over by the arrow keys, and **`softDisabled` stays among the tabs the keys reach**, `aria-disabled`; a press, Space, or Enter selects neither, and neither emits `click`. Its content, and while it is selected its indicator, take on-surface at the disabled opacity, without a state layer (Rio's choice: the spec's tokens give no disabled tab; a selected radio button or checkbox that is disabled dims the same way). A selected tab made `disabled` stays selected, its panel showing, and the Tab key stops at the first tab that isn't `disabled`. Rendered on a server, a row whose selected tab is `disabled`, or whose selection matches no tab, has no stop for the Tab key until the page hydrates: as each tab renders there, the selected one may still be to come, so none before it takes the stop. Its badge keeps its colors (Rio's choice: what it counts holds whether or not the tab can be chosen, and the spec gives no disabled badge).

  > **Deviation from the spec.** The spec's arrow keys move to "the next available navigation destination". A `softDisabled` tab stays among the tabs they reach, as a soft-disabled button stays focusable; see [button.md](button.md) for the deviation note. `disabled` follows the spec.

- **`color` takes a color of the theme in place of primary: the selected tab's content and state layer, a pressed tab's state layer, and the active indicator** (Rio's choice; section 7 of [foundations.md](../foundations.md)): `'secondary'`, `'tertiary'`, `'error'`, or the name of a static color the theme adds. A name the theme doesn't have leaves the spec's colors. Secondary tabs, whose selected content is on surface, take it in the indicator.
- **`density` takes 4px off the tabs' height per step**, from 48px to 36px (Rio's choice; section 9 of [foundations.md](../foundations.md)); a tab with its icon over its label goes from 64px to 56px, at `-2`, where it stops, so the icon, the label, and the indicator still fit. Each tab keeps a 48px target, which reaches past a shorter row; a scrollable row clips what reaches past it, so there a tab's target is as tall as the tab (Rio's choice). Without it, the tabs take `--rio-density` from around them.

### Sliding and swiping panels

- **In a `RioTabPanels`, the panels sit side by side, each as wide as the box, and slide to the selected one**: smoothly as the browser scrolls, at once under reduced motion, and at once as the box first shows or changes size. One three or more panels away comes from the panel beside it, so it doesn't sweep past the rest (Rio's choice, as Compose's `animateScrollToPage`).
- **A swipe across them, or a trackpad's sideways scroll, moves between them**, as the guidelines have it, one panel at a time, with the browser's momentum and snapping (Rio's choice, as on the date picker). `swipeable="false"` turns that off, for content that takes sideways moves itself, as the guidelines caution with "interactive maps or list items"; the panels still slide.
- **While a swipe moves them, the indicator follows**, every frame, from one tab to the next as far as the panels are from one panel to the next: its leading end on a sine and its trailing end on one less a cosine, so it stretches on the way, as MDC-Android's tabs follow their pager with their elastic indicator, the M3 default (Rio's choice: the spec's video shows the stretch, but its two ends follow no one curve).
- **The tab of the panel most in view shows as selected**, its colors crossing over as a selected tab's do, once the panels are past halfway, as MDC-Android's tabs do (Rio's choice: the spec's video starts the crossover early in the drag). **The selection, and `v-model`, follow once the panels come to rest** on another panel; let go short of halfway, they go back, and nothing changes. Assistive technology hears the selection only.
- **The box is as tall as the selected panel**, which it measures as its content changes (Rio's choice: the spec says nothing of it, and Compose's and Android's pagers are as tall as their layout). While a swipe shows a taller panel beside it, the panel is cut short at the box's bottom, until it is selected. Up and down, the page scrolls. The box scrolls sideways, so it is a scroll container: an element in a panel with `position: sticky`, as a list's section header, sticks within the box, not the page.
- **The panels whose tabs aren't selected are `inert`**, rather than `hidden`, as they show while they slide: the keyboard and assistive technology reach only the selected one.
- **Left and Right in a panel don't move the panels**, as the browser would scroll them with the focus there: the tabs move between them (Rio's choice, keeping the arrows to the tab list, as the WAI-ARIA pattern does). An element inside that scrolls sideways, or takes the keys itself, keeps them.

### Motion

- **The indicator moves to the selected tab, its two ends on two springs**: the end leading the way on the theme's default spatial spring, the other on its slow spatial one, so it stretches on the way and gathers as it lands. The spec's videos, measured frame by frame, move both ends from the same moment, critically damped, the leading one 1.4 to 2.3 times as stiff (Rio's choice: the theme's springs, which the expressive scheme lets bounce a little). Turned back part way, it goes on from where it is. Under reduced motion, it moves at once.
- **The labels' and icons' colors crossfade**: on `default-effects` toward the selected one, and `fast-effects` away (Rio's choice, as Compose's private `TabTransition` does on those springs).
- A scrollable row scrolls smoothly to the selected tab, and at once under reduced motion.

### Values and their sources

- The measurements, colors, and states come from the spec's token tables (`md.comp.primary-navigation-tab.*`, `md.comp.secondary-navigation-tab.*`), read on the spec page with each variant selected, and from its measurements figure.
- Compose's tabs at androidx `079e2e3` differ from the spec in places: the secondary indicator is 3dp and primary's color, a stacked tab is 72dp high where the token gives 64dp, the indicator's four corners are rounded, and a tab's unselected color defaults to its selected one. Rio follows the spec.

### Not yet

- **Tabs that scroll off with the content** and come back as it scrolls up.

## Sources

- [M3 Tabs – Overview](https://m3.material.io/components/tabs/overview)
- [M3 Tabs – Specs](https://m3.material.io/components/tabs/specs) (token tables read with each variant selected)
- [M3 Tabs – Guidelines](https://m3.material.io/components/tabs/guidelines), and its videos, measured frame by frame: the indicator's two ends as it moves
- [M3 Tabs – Accessibility](https://m3.material.io/components/tabs/accessibility)
- [WAI-ARIA Authoring Practices: Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- Swiping between the panels, implementation reference, not spec: Material Components for Android @ `2dd36cd`, [`TabLayoutMediator.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/tabs/TabLayoutMediator.java) and [`TabLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/tabs/TabLayout.java) (the indicator and the selected tab following the pager), and [`ElasticTabIndicatorInterpolator.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/tabs/ElasticTabIndicatorInterpolator.java); Compose Foundation @ androidx `079e2e3`, [`PagerState.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/foundation/foundation/src/commonMain/kotlin/androidx/compose/foundation/pager/PagerState.kt) (`animateScrollToPage`'s jump to a page beside a far one)
- Implementation reference, not spec: Compose Material3 @ androidx `079e2e3`: [`Tab.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Tab.kt) (and its private `TabTransition`), [`TabRow.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/TabRow.kt) (`PrimaryScrollableTabRow`, `TabRowDefaults`, and the private [`ScrollableTabData`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/TabRow.kt#L1225-L1253)), and the token files [`PrimaryNavigationTabTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/PrimaryNavigationTabTokens.kt) and [`SecondaryNavigationTabTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SecondaryNavigationTabTokens.kt)
