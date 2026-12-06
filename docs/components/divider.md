# Divider

`RioDivider` from `@rio-m3e/vue`, built on `createDivider` from `@rio-m3e/core` and `@rio-m3e/styles/divider.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-05.

## Examples

<script setup>
import Basic from './demos/divider/Basic.vue';
import Vertical from './demos/divider/Vertical.vue';
</script>

### Basic

From the top: full width, inset at the start, and inset at both ends (middle).

<Demo><Basic /></Demo>

::: details Code
<<< ./demos/divider/Basic.vue
:::

### Vertical

Down a row: full height between the text and the media, and inset at both ends after them.

<Demo><Vertical /></Demo>

::: details Code
<<< ./demos/divider/Vertical.vue
:::

## Spec

### Configurations

| Configuration | Use                                                                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Full width    | "Use full-width dividers to separate larger sections of unrelated content. They can be used directly on a surface or inside other components like cards or lists." |
| Inset         | "Use inset dividers to separate related content within a section."                                                                                                 |
| Vertical      | "A vertical divider can be used to arrange content on a larger screen, such as separating paragraph text from video or imagery media."                             |

- "Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships." "The divider can be used in two ways": full width and inset.
- Anatomy: "A divider is a simple line."
- "Full-width dividers can also separate interactive areas from non-interactive areas."
- "Inset dividers are equally indented from both sides of the screen by default." Figures' captions: "Inset dividers separate related content, such as emails in a list. They should be used with anchoring elements such as icons or avatars, and align with the leading edge of the screen." "Inset dividers can be placed in the middle of a layout to separate elements such as body text from selection chips".
- "If dividers are used both ways in a UI, they must reinforce the hierarchy of information within different sections." "To separate a different kind of content, use a full-width divider"; "To separate nested content items, use inset dividers".
- In cards, figures' captions: "Use full-width dividers for content that can be expanded", and "Use inset dividers, which don’t run the full width of a card, to separate related content".
- Since M2: "Color: New color mappings and compatibility with dynamic color", and "Configurations: Ability to have vertical dividers".
- For the web, the spec lists Material Web's divider.

### Measurements

| Attribute                               | Value |
| --------------------------------------- | ----- |
| Thickness                               | 1dp   |
| Divider full-width                      | 100%  |
| Divider inset left margin               | 16dp  |
| Divider inset right margin              | 0dp   |
| Divider middle-inset left margin        | 16dp  |
| Divider middle-inset right margin       | 16dp  |
| Space between divider & supporting-text | 4dp   |
| Divider right margin                    | 8dp   |
| Divider bottom margin                   | 8dp   |

- The thickness is the token's (`md.comp.divider.thickness`); the other rows are the measurement table's, in its words.
- The measurement drawing shows only a 1dp line of unbounded width (∞). Nothing shows what the table's last three rows measure.

### Color

- Outline variant (`md.comp.divider.color`), in the light and the dark scheme.

### Accessibility

- "Dividers are decorative elements, which have no contrast minimums." A figure's caption: "Decorative elements have no contrast minimums".

## Recommendations

- From the overview: "Make dividers visible but not bold", "Only use dividers if items can’t be grouped with open space", and "Use dividers to group things, not separate individual items".
- A Do: "Use full-width divider lines to separate interactive and non-interactive areas of a container such as a card". A caution: "Use full-width dividers sparingly. Too many divider lines will make an interface look cluttered."
- A Do: "Use a combination of inset and full-width dividers to reflect the hierarchy of information".
- "List items with repetitive formats may not require an inset divider, in which using only the margin between items is acceptable." A Do: "Content may not require a divider line".

## In Rio

### API

```vue
<RioDivider />
<RioDivider inset="start" />
<RioDivider orientation="vertical" inset="middle" />
<RioDivider role="separator" />
```

| Prop          | Type                                                                                       | Default        |
| ------------- | ------------------------------------------------------------------------------------------ | -------------- |
| `orientation` | `'horizontal' \| 'vertical'`                                                               | `'horizontal'` |
| `inset`       | `'none' \| 'start' \| 'middle'`: full width, 16px in at the start, or 16px in at both ends | `'none'`       |

- No slots: the divider is an empty `<div>`.
- Fallthrough attributes, such as `class` or `role`, go to the `<div>`.

### Lines and insets

- **A 1px line on outline-variant**, as the tokens give it.
- **Horizontal, it runs across what holds it**, in a row of its own in a block or a flex column.
- **`inset="start"` leaves 16px at the start, and `inset="middle"` 16px at both ends**, the measurement table's inset and middle-inset margins. The table's left margin is the start (Rio's choice): right to left, `inset="start"` leaves its 16px at the right, as the guidelines align inset dividers "with the leading edge of the screen".
- **Sources disagree on the inset**: the guidelines say "Inset dividers are equally indented from both sides of the screen by default", and Material Web's `inset` is indented at both ends. The measurement table's inset has a 16dp left margin and a 0dp right one, and calls the one indented at both ends the middle inset. Rio follows the table, in its names too: `start` and `middle`. Neither is the default, which is full width.
- **No inset at the end alone**, which the spec doesn't list. Material Web has one, `inset-end`.
- **`--rio-divider-inset` sets another inset** in place of the 16px, as one that lines up with text after an icon (Rio's choice: the table gives only 16dp), as `style="--rio-divider-inset: 72px"`; it applies to `start` and `middle`, and down a vertical divider too.
- **Between a list's items, the list item draws its own** with `divider` ([Lists](list.md)), inset as the list's measurements give it, or lined up with its text by itself: a `RioList` is a `<ul>`, which holds only its items.
- **The table's last three rows are left out** (Rio's choice): 4dp between a divider and supporting text, an 8dp right margin, and an 8dp bottom margin, with nothing to show what they measure. The space around a divider is its container's.

### Vertical

- **`orientation="vertical"` runs it down a flex row**, as high as the row (`align-self: stretch`), 1px wide. Elsewhere it has no height of its own.
- **Its insets run down it** (Rio's choice: the spec gives a vertical divider none): `inset="start"` leaves 16px at its top, and `inset="middle"` 16px at its top and its bottom.

### Assistive technology

- **A divider is decorative by default**: a `<div>` without a role, which assistive technology passes over, as the spec calls dividers "decorative elements" (Rio's choice, as Material Web's dividers: "Dividers are decorative by default and not announced by assistive technology.").
- **An app that wants a divider announced gives it `role="separator"`**, as Material Web advises, and a vertical one `aria-orientation="vertical"` too, since a separator is horizontal unless it says otherwise. Both go to the `<div>` as they are. Rio doesn't set `aria-orientation` itself: ARIA allows it only with a role that takes it.
- In forced colors mode, the line is drawn in the text color.

### Related

- **The menu keeps its own divider**, `RioMenuDivider` ([menu.md](menu.md)): a separator between a menu's items, 1px on surface variant, after the baseline menu.
- **A card can hold dividers** in its default slot ([card.md](card.md)), between its blocks.

## Sources

- [M3 Divider – Overview](https://m3.material.io/components/divider/overview)
- [M3 Divider – Specs](https://m3.material.io/components/divider/specs), its measurement table and drawing, and its token data (`md.comp.divider.*`)
- [M3 Divider – Guidelines](https://m3.material.io/components/divider/guidelines)
- [M3 Divider – Accessibility](https://m3.material.io/components/divider/accessibility)
- [M3 Cards – Guidelines](https://m3.material.io/components/cards/guidelines): dividers in cards
- Material Web, [`docs/components/divider.md`](https://github.com/material-components/material-web/blob/main/docs/components/divider.md) (decorative by default, `role="separator"` to announce one, and `inset`, `inset-start`, and `inset-end`) and [`divider/internal/_divider.scss`](https://github.com/material-components/material-web/blob/main/divider/internal/_divider.scss) (the 16px insets): implementation reference, not spec
- Compose Material3 @ androidx `079e2e3`: [`DividerTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/DividerTokens.kt) (v0_117): outline variant, 1dp
- [WAI-ARIA 1.2: `separator`](https://www.w3.org/TR/wai-aria-1.2/#separator) (horizontal by default)
