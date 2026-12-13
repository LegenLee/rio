# Chips

`RioFilterChip`, `RioInputChip`, `RioBaselineAssistChip`, `RioBaselineFilterChip`, `RioBaselineInputChip`, `RioBaselineSuggestionChip`, and `RioChipSet` from `@rio-m3e/vue`, built on `createAssistChip`, `createFilterChip`, `createInputChip`, `createSuggestionChip`, `createChipSet`, and `attachChipSet` from `@rio-m3e/core` and `@rio-m3e/styles/chip.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-12.

## Examples

<script setup>
import Assist from './demos/chip/Assist.vue';
import Baseline from './demos/chip/Baseline.vue';
import Disabled from './demos/chip/Disabled.vue';
import Filter from './demos/chip/Filter.vue';
import Input from './demos/chip/Input.vue';
import Menu from './demos/chip/Menu.vue';
import Removable from './demos/chip/Removable.vue';
import Single from './demos/chip/Single.vue';
import Suggestion from './demos/chip/Suggestion.vue';
</script>

### Assist

Tab into the set once, then move between the chips with the arrow keys.

<Demo><Assist /></Demo>

::: details Code
<<< ./demos/chip/Assist.vue
:::

### Filter

<Demo><Filter /></Demo>

::: details Code
<<< ./demos/chip/Filter.vue
:::

### Filter, one at a time

<Demo><Single /></Demo>

::: details Code
<<< ./demos/chip/Single.vue
:::

### Filter, removable

Press a chip's X, or focus its toggle and press Backspace or Delete, to remove it.

<Demo><Removable /></Demo>

::: details Code
<<< ./demos/chip/Removable.vue
:::

### Filter with a menu

<Demo><Menu /></Demo>

::: details Code
<<< ./demos/chip/Menu.vue
:::

### Input

Press a chip's X, or focus a chip and press Backspace or Delete, to remove it.

<Demo><Input /></Demo>

::: details Code
<<< ./demos/chip/Input.vue
:::

### Suggestion

<Demo><Suggestion /></Demo>

::: details Code
<<< ./demos/chip/Suggestion.vue
:::

### Disabled

The soft-disabled chip stays focusable.

<Demo><Disabled /></Demo>

::: details Code
<<< ./demos/chip/Disabled.vue
:::

### Baseline filter and input chips

The style from before M3 Expressive: the corners stay 8px, selected or pressed, and an unselected chip's leading icon is primary.

<Demo><Baseline /></Demo>

::: details Code
<<< ./demos/chip/Baseline.vue
:::

## Spec

### Variants

| Variant    | Purpose                                                         | Example                   |
| ---------- | --------------------------------------------------------------- | ------------------------- |
| Assist     | Smart or automated actions that can span multiple apps          | Add to calendar           |
| Filter     | Filters for a collection                                        | A platform selector       |
| Input      | Discrete pieces of information entered by a person              | A contact in the To field |
| Suggestion | Narrow a person's intent with dynamically generated suggestions | A suggested reply         |

- **Expressive and baseline**: "Filter chips and input chips have new colors and shapes in the expressive update. Assist and suggestion chips are no longer recommended, and should be replaced with extra-small buttons." The "baseline chips are still available to use, but don't have the latest color update and corner shapes": all four variants, the only style assist and suggestion chips come in.
- "Chip elevation defaults to 0 but can be elevated if they need more visual separation." Input chips have no elevated tokens.
- Anatomy: container, label text, leading icon or image (optional), and trailing icon ("required for input chips, optional for filter chips"). Tapping a filter chip "appends a leading checkmark icon"; a filter chip's trailing icon can "open a menu or remove the chip".

### Measurements

| Attribute                    | Expressive (filter and input)                                                                                                      | Baseline                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Height                       | 32dp                                                                                                                               | 32dp                                                                            |
| Shape                        | 12dp corner radius (`corner-medium`); fully rounded while selected; 8dp (`corner-small`) while pressed; people chips fully rounded | 8dp corner radius (`corner-small`); people chips, with an avatar, fully rounded |
| Icon size                    | 18dp                                                                                                                               | 18dp                                                                            |
| Left and right padding       | 16dp; 8dp on a side with an icon in the figures, 4dp in the table; 12dp before an input chip's label                               | 16dp; 8dp on a side with an icon; 12dp before an input chip's label             |
| Padding between elements     | 4dp                                                                                                                                | 8dp                                                                             |
| Input chip avatar            | 24dp, fully rounded; 4dp left padding                                                                                              | 24dp, 12dp corner radius; 4dp left padding                                      |
| Input chip close icon target | Min 48dp                                                                                                                           | Min 48dp                                                                        |
| Label text                   | label-large                                                                                                                        | label-large                                                                     |
| Outline                      | 1dp; none while selected, and on elevated chips                                                                                    | 1dp; none while selected, and on elevated chips                                 |

- "People chips are fully rounded in both selected and unselected states." The states figure shows them at 8dp while pressed, as the other chips.

### Colors

| Part                  | Assist          | Filter, unselected                        | Filter, selected       | Input              | Suggestion         |
| --------------------- | --------------- | ----------------------------------------- | ---------------------- | ------------------ | ------------------ |
| Container             | —               | —                                         | secondary-container    | —                  | —                  |
| Outline               | outline-variant | outline-variant                           | —                      | outline-variant    | outline-variant    |
| Label                 | on-surface      | on-surface-variant                        | on-secondary-container | on-surface-variant | on-surface-variant |
| Leading icon          | primary         | primary; on-surface-variant in expressive | on-secondary-container | on-surface-variant | primary            |
| Trailing icon         | —               | on-surface-variant                        | on-secondary-container | on-surface-variant | —                  |
| State layer           | on-surface      | on-surface-variant                        | on-secondary-container | on-surface-variant | on-surface-variant |
| Outline while focused | on-surface      | on-surface-variant                        | —                      | on-surface-variant | on-surface-variant |

- **Expressive** filter and input chips take the colors above, but for an unselected filter chip's leading icon, on-surface-variant, and the disabled outline, on-surface at 10%.
- **Elevated**: surface-container-low (secondary-container when selected), level 1; level 2 while hovered. A selected flat filter chip rises to level 1 while hovered.
- **Pressed**: the state layer of an unselected filter chip is on-secondary-container, and of a selected one on-surface-variant.
- **Disabled**: the label and the icons on-surface at 38%; the outline on-surface at 12% (10% on an expressive chip); a selected or elevated container on-surface at 12%, at level 0. An input chip's avatar is at 38%.
- The state layer opacities are the system ones: 8% hovered, 10% focused and pressed, 16% dragged (level 4).
- The focus indicator is secondary, 3dp, 2dp out.
- "The leading icon color for unselected chips can be customized through theming. While the default color role is primary, the on surface variant color role is a good alternative when the icon style requires less emphasis."

### Behavior and accessibility

- **Keyboard**:

  | Keys                | Actions                                           |
  | ------------------- | ------------------------------------------------- |
  | Tab                 | Moves focus to enabled chip or chip group         |
  | Space or Enter      | Activates, selects, or deselects the focused chip |
  | Backspace or Delete | Removes currently focused input chip              |
  | Arrows              | Moves focus between chips                         |

- "A chip that performs an action should present the same semantics as a button to a platform's accessibility API."
- The accessibility label is the chip's label text; images and icons in the chip are hidden. A remove icon is labeled "Remove {chip content}". The labeling table gives these roles:

  | Element                                 | Label                                          | Web                | Android Views      | Compose            |
  | --------------------------------------- | ---------------------------------------------- | ------------------ | ------------------ | ------------------ |
  | Image or icon in the chip               | Hidden                                         | —                  | —                  | —                  |
  | Basic chip (one action)                 | "{chip content}"                               | gridcell           | button             | button             |
  | Selectable chip                         | "{chip content}"                               | gridcell           | radio button       | checkbox           |
  | Remove icon (no other action)           | "Remove {chip content}"                        | —                  | —                  | —                  |
  | Two actions (such as select and remove) | "{chip content}", then "Remove {chip content}" | button or checkbox | button or checkbox | button or checkbox |

- "If a chip only has a remove icon, the entire chip and icon are one focusable element. If a chip has a second action, like select, then the chip content and remove icon are two separate focusable elements."
- "Secondary actions (such as a trailing icon button for Remove) must have a 48x48dp interaction target that doesn't interfere with the chip's primary action … apply a minimum width of 88dp to the chip, or 42dp to the label text."
- "Keep an 8dp minimum space between chips. Chips must also have a minimum 48dp target size, regardless of placement or density."
- Overflowing chips break to the next line; a set one row high can scroll horizontally.
- The label needs 3:1 contrast with the background.

## Recommendations

- Chips are dynamic and contextual; buttons are persistent and progress a task. Don't replace major actions with chips, and don't use them for the final step.
- Show chips in a set, never one on its own.
- Choose the variant by purpose and author: an action (assist) or a filter (filter); content the product makes (suggestion) or the person enters (input).
- Keep labels to 20 characters or fewer; write assist chips as verbs, filter chips as nouns, and avoid negative filters ("Exclude images").
- Elevate chips only on images or busy backgrounds, not on the page; don't use elevation to show a press.
- Don't mix single-select and multi-select chip sets on a page.
- In compact windows, the whole chip should do what its trailing icon does, since the icon's target is too small on its own.
- Show that chips are interactive: a label before the set ("Select type"), page context ("Filter results"), the outline color role instead of outline variant, or an interactive label or leading icon.
- With too many chips for one row, give a way to show them all, such as a "Show all" filter chip that reflows the list, or a menu of the options; don't use the menu with chips that have a second action.
- Don't apply density by default.

## In Rio

### API

```vue
<RioChipSet v-model="sizes" selection="multiple" aria-label="Size">
  <RioFilterChip value="s">
    <template #selected-icon><RioIcon :icon="{ type: 'svg', path: mdiCheck }" /></template>
    Small
  </RioFilterChip>
</RioChipSet>
```

| Component                   | Props                                                                                                                                                             | Events                                                | Slots                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------ |
| `RioBaselineAssistChip`     | `elevated`, `href`, `disabled`, `softDisabled`, `color`, `density`                                                                                                | `click`                                               | default (label), `icon`                                                  |
| `RioBaselineSuggestionChip` | `elevated`, `href`, `disabled`, `softDisabled`, `color`, `density`                                                                                                | `click`                                               | default (label), `icon`                                                  |
| `RioFilterChip`             | `modelValue` (`v-model`), `value`, `elevated`, `menu`, `open` (`v-model:open`), `removable`, `disabled`, `softDisabled`, `locale`, `messages`, `color`, `density` | `click`, `update:modelValue`, `update:open`, `remove` | default (label), `icon`, `selected-icon`, `dropdown-icon`, `remove-icon` |
| `RioInputChip`              | `removeOnly`, `disabled`, `softDisabled`, `locale`, `messages`, `color`, `density`                                                                                | `click`, `remove`                                     | default (label), `icon`, `avatar`, `remove-icon`                         |
| `RioBaselineFilterChip`     | as `RioFilterChip`                                                                                                                                                | as `RioFilterChip`                                    | as `RioFilterChip`                                                       |
| `RioBaselineInputChip`      | as `RioInputChip`                                                                                                                                                 | as `RioInputChip`                                     | as `RioInputChip`                                                        |
| `RioChipSet`                | `selection` (`'none' \| 'single' \| 'multiple'`), `required`, `modelValue` (`v-model`), `scroll`, `color`, `density`                                              | `update:modelValue`                                   | default (the chips)                                                      |

- **`RioFilterChip` and `RioInputChip` are the expressive chips**, and the `RioBaseline…Chip` components the baseline ones, M3's from before the expressive update, which the spec keeps "still available to use", without the update's colors and corner shapes. The two styles take the same props, events, and slots. Assist and suggestion chips come in the baseline only: in expressive, the guidelines replace them with extra-small buttons. A baseline chip's root carries `data-baseline`, which core's `createFilterChip` and `createInputChip` write with `baseline`, and `createAssistChip` and `createSuggestionChip` always.
- **An expressive chip's corners spring** between their states, 12px, fully rounded while selected, and 8px while pressed, as a button's do (Rio's choice, with `attachCornerMorph` and the fast spatial spring, as Compose springs them in [code that isn't public](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Chip.kt#L4269-L4289)). Fully rounded is half the chip's height, a length the corners can move to and from, so it follows density. A press from the keyboard shows the pressed corners for a moment, as it shows the ripple. A baseline chip's corners keep their radius, and the primitive isn't attached to it. The chip's `transition` ends with `--rio-spring-targets`, as a button's does (see section 3 of [foundations.md](../foundations.md)).
- **`color` takes a color of the theme in place of primary and secondary container: an assist or suggestion chip's icon, a baseline filter chip's unselected icon, and a selected filter chip's container and content** (Rio's choice; section 7 of [foundations.md](../foundations.md)): `'secondary'`, `'tertiary'`, `'error'`, or the name of a static color the theme adds, as `'success'`. A name the theme doesn't have leaves the spec's colors. On `RioChipSet` it reaches every chip inside, and a chip's own `color` comes before it.
- **`density` takes 4px off a chip's height per step**, from 32px to 24px, at `-2`, where it stops (Rio's choice; section 9 of [foundations.md](../foundations.md)). An input chip with an avatar stops at 28px, `-1`, so the 24px avatar fits inside the border. Text and icons keep their sizes, and the 48px targets stay, in a scrolling set too, which leaves room for them above and below. On `RioChipSet` it reaches every chip inside, and a chip's own `density` comes before it; without either, a chip takes `--rio-density` from around it.

- Every boolean defaults to `false`, and `selection` to `'none'`: the spec's defaults, flat and unselected.
- **Rio ships no icons**: the filter chip's checkmark (`selected-icon`), a remove button's X (`remove-icon`), on an input chip or a removable filter chip, and a menu chip's dropdown arrow (`dropdown-icon`) are the app's, as the select's arrow is: in the slots, or registered once for the app as `check`, `remove`, and `dropdown` (see [Icons](../intro/icons.md)). Without either, the chip still works, but shows no checkmark, and its remove button no X; give them, as the examples do.

### The chips

- **Assist and suggestion chips** are buttons, or links with `href`, as `RioButton` is: disabled, a link keeps no `href`. `type` is always `button`, so a chip in a form doesn't submit it.
- **Filter chips** are toggle buttons (`aria-pressed`). While selected, the `selected-icon` slot takes the leading icon's place, as the spec appends a checkmark, or the app's registered `check`; without either, a selected chip shows no icon. A selected chip has no outline.
- **A removable filter chip** (`removable`) has a remove button at its end, as the spec's anatomy gives a filter chip's trailing icon to "open a menu or remove the chip": its toggle and the remove button sit side by side as an input chip's action and remove button do, with the same name, X, measurements, and `remove` event, and the chip is at least 88px wide. A press on the toggle selects the chip; the remove button asks to remove it, and so do Backspace and Delete, as on an input chip (Rio's choice: the spec's key table gives them to input chips). `remove` only asks: the app takes the chip out of its list, and its value out of the set's `v-model`. `class` and `style` go to the chip, and every other attribute to the toggle. A menu chip keeps its dropdown arrow, and no remove button (Rio's choice: the anatomy gives the chip one trailing icon, for one or the other).
- **A menu filter chip** (`menu`) is a menu button (`aria-haspopup="menu"`, `aria-expanded`): a press asks to open or close the menu (`v-model:open`) instead of selecting the chip, and the dropdown icon turns over while open. The app anchors a `RioMenu` to the chip and sets `selected` when a filter applies (Rio's choice).
- **Input chips** hold the chip's action, a button for whatever a press on the chip does (`click`), and a remove button. The remove button is named after the label: "Remove Ada" in English, "Ada 삭제" in Korean (`messages` replaces it). Its X is 18px, with its own state layer in a 24px circle around it, or in a 24px chip as tall as the room inside its border, 22px (Rio's choice), and a 48px target. `remove` asks the app to remove the chip: the chip is the app's, and the app takes it out of its list.
  - **Backspace or Delete** on either button asks to remove it too, unless the event was already handled.
  - **`removeOnly`**: a chip without an action of its own. Its remove button is the one focusable element, and the focus ring goes round the whole chip, as the spec makes the chip and its icon one element. A press anywhere on the chip removes it, as the guidelines let the whole chip do what a too-small trailing icon does (Rio's choice).
  - Backspace or Delete with Alt, Ctrl, or Meta is left to the app (Rio's choice). Held down, they remove chip after chip as the focus moves on, as they delete text.
  - `class` and `style` dress the chip; every other attribute, such as `aria-describedby`, and every listener goes to the action, or to the chip on a remove-only one.
  - A chip with an action of its own is at least 88px wide, as the guidelines ask, so the remove button's 48px target leaves room for the action. The action takes presses 48px tall and as wide as that room, at least 40px: 46px in a chip with a short label, as "Spicy" in the demo, where the targets meet, as the guidelines' 88dp has them. A remove-only chip has one target, and no minimum.
- **Elevated** assist, filter, and suggestion chips trade the outline for a shadow (`elevated`). Input chips aren't elevated, as the tokens have it.
- **Disabled** works as on the button: `disabled` is native and not focusable, and `softDisabled` (`aria-disabled`) stays focusable while presses and removals are blocked. See [button.md](button.md) for the deviation note.
- Each chip's state layer and ripple draw on its state part over the whole chip, in their own color, so a filter chip's press shows the color it leads to (`attachRipple` with a `surface`).

### The chip set

- **`RioChipSet` is a toolbar** (`role="toolbar"`), and its chips are buttons: name it with `aria-label` or `aria-labelledby`. Its chips sit 8px apart and wrap to new rows 16px apart, where the 48px targets of 32px chips meet, neither overlapping nor leaving a gap (Rio's choice: the guidelines ask to "keep an 8dp gap between chips, and maintain 48x48dp target sizes", and the rows in their placement figure are 16dp apart). With density, the rows keep their 16px, and the targets overlap by up to 8px, as stacked checkboxes' do. With `scroll`, they stay on one row that scrolls sideways.

  > **Deviation from the spec.** The labeling table gives chips on the web the `gridcell` role. Rio makes the set a toolbar instead, with a chip that acts as a button, as the same page asks of a chip that performs an action, a filter chip as a toggle button (`aria-pressed`), and an input chip as a button beside its remove button. A grid needs rows and a two-dimensional keyboard model of its own, which the spec's keyboard table doesn't describe; a toolbar gives the table's one tab stop and arrow keys. Material Web's chip set is a toolbar too.

- **One stop in the tab order** (Rio's choice): Tab enters the set at one chip, and the arrow keys move through the chips and their remove buttons, wrapping around at the ends; Home and End go to the first and the last. Right to left, the arrows go the other way. Tab comes back to the chip the focus was last on. Disabled chips are passed over; soft-disabled ones take the focus.
  - Which chip takes the Tab is state: `attachChipSet` reports it (`onTabStopChange`), the set keeps it, and the chips render it as `tabindex`.
- **Removing the chip with the focus** moves the focus to the chip that takes its place, or to the one before it if it was the last (Rio's choice).
- **Selection**, as in `RioButtonGroup`: with `selection`, filter chips that have a `value` take their selection from the set's `v-model`, a value for `single` and an array for `multiple`, and `required` keeps the last one selected; without it, a single selection turned off sets `v-model` to `undefined`, which the ref takes too. Other chips keep their own selection, and menu chips their own `selected`.

### Values and their sources

- The baseline chips' measurements and colors come from the spec's token tables (one set for each variant) and measurements tables, which Material Web's component tokens (`_md-comp-assist-chip.scss` and the others, Material 3 v34.0.21) match.
- The expressive chips' come from the spec's measurements tables and figures, and from Compose Material3's generated `ChipsTokens` (version 37.2.1): the corners, 12dp, fully rounded while selected, and 8dp while pressed, the unselected leading icon on-surface-variant, and the disabled outline at 10%.
- **The expressive measurements table gives 4dp for the left and right padding with an icon**, against the baseline's 8dp. Its figures keep 8dp from the edge to the icon, and 4dp from the icon to the label, as the padding between elements, and so do Compose's public [`FilterChipDefaults`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Chip.kt#L2234-L2266) and [`InputChipDefaults`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Chip.kt#L2638-L2686). Rio follows the figures.
- **An input chip with only a remove icon** has its label 12dp from the edge and 4dp from the icon in the figure. Compose places it 8dp from each, in [code that isn't public](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Chip.kt#L3147-L3184); Rio follows the figure.
- The color roles lists on the specs page name outline for assist and suggestion chips; their token tables, and Material Web's, give outline-variant (`flat-outline-color`). Rio follows the tokens.
- The label is at 16px from the container's edge, or 12px on an input chip: the 1px border, which stays, transparent, on selected and elevated chips, takes its share of the padding, so selecting a chip doesn't move its label.

### Not yet

- **A text field of input chips**, which turns what the person types into chips and selects a chip with Backspace before removing it. The selected input chip's colors in the tokens belong to it.
- **Dragging chips** to reorder them, and the dragged state.
- **Editing input chips** in place.

## Sources

- [M3 Chips – Overview](https://m3.material.io/components/chips/overview)
- [M3 Chips – Specs](https://m3.material.io/components/chips/specs) (each variant's token set read in expanded form, the measurements tables, and the expressive chips' measurements and states figures)
- [M3 Chips – Guidelines](https://m3.material.io/components/chips/guidelines)
- [M3 Chips – Accessibility](https://m3.material.io/components/chips/accessibility)
- Material Web @ 763a973: [`_md-comp-assist-chip.scss`](https://github.com/material-components/material-web/blob/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass/_md-comp-assist-chip.scss), [`_md-comp-filter-chip.scss`](https://github.com/material-components/material-web/blob/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass/_md-comp-filter-chip.scss), [`_md-comp-input-chip.scss`](https://github.com/material-components/material-web/blob/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass/_md-comp-input-chip.scss), [`_md-comp-suggestion-chip.scss`](https://github.com/material-components/material-web/blob/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass/_md-comp-suggestion-chip.scss)
- [Compose Material3 `ChipsTokens.kt` @ 079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ChipsTokens.kt) (the expressive filter and input chips' tokens)
- Implementation reference, not spec: [Compose Material3 `Chip.kt` @ 079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Chip.kt) (`FilterChipDefaults` and `InputChipDefaults`; the corners springing between their states, with the fast spatial spring)
- Implementation reference, not spec: [Material Web `chips/internal`](https://github.com/material-components/material-web/tree/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/chips/internal) (the chip set as a toolbar with one tab stop and the arrow keys, filter chips with `aria-pressed`, the remove button named "Remove" and the label)
- [WAI-ARIA Authoring Practices: Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)
