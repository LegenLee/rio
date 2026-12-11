# Badge

`RioBadge` from `@rio-m3e/vue`, built on `createBadge` from `@rio-m3e/core` and `@rio-m3e/styles/badge.css`. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-11-30.

## Examples

<script setup>
import Colors from './demos/badge/Colors.vue';
import Counts from './demos/badge/Counts.vue';
import Icons from './demos/badge/Icons.vue';
</script>

### On icon buttons

Press the inbox to read the messages, and its badge goes.

<Demo><Icons /></Demo>

::: details Code
<<< ./demos/badge/Icons.vue
:::

### Counts

<Demo><Counts /></Demo>

::: details Code
<<< ./demos/badge/Counts.vue
:::

### Colors

<Demo><Colors /></Demo>

::: details Code
<<< ./demos/badge/Colors.vue
:::

## Spec

### Variants and anatomy

- "Badges show notifications, counts, or status information on navigation items and icons".
- Two variants: "A small badge is a simple circle, used to indicate an unread notification." "A large badge contains label text communicating item count information."
- Anatomy: the small badge; the large badge's container and label.
- "Badge containers are anchored inside the icon bounding box. As the number count increases for large badges, their width expands, but keeps the same placement."
- "The maximum number of characters within large badge label text is four, including a + to indicate more."
- For the web, the spec lists badges as unavailable.

### Measurements

| Attribute                                                                             | Value                |
| ------------------------------------------------------------------------------------- | -------------------- |
| Small badge                                                                           | 6dp, 3dp corners     |
| Large badge, one digit                                                                | 16dp, 8dp corners    |
| Large badge, the most characters                                                      | 16dp high, 34dp wide |
| Small badge: from the icon's top trailing corner to the badge's bottom leading corner | 6dp down, 6dp in     |
| Large badge: the same                                                                 | 14dp down, 12dp in   |
| Large badge: between the container and the text                                       | 4dp                  |

### Colors and type

| Element                    | Token                 |
| -------------------------- | --------------------- |
| Container, small and large | error                 |
| Large badge's label        | on-error, label-small |

### Accessibility

- "The accessibility label for a badge item will be read after its navigation destination. Any numerical badges will have their number read, while non-counting badges will simply announce New notification."
- "When a badge is used to indicate an unread notification, the badge gets hidden once it's selected."

## Recommendations

- "Badges are most commonly used within other components, such as navigation bar, navigation rail, app bars, and tabs." "In navigation bars, hide the badge once the destination has been selected".
- "Change the position of the badge for right-to-left languages". "Badges have fixed positions. Don’t change the position of the badge arbitrarily or place the badge over the icon."
- "Use the default badge color". "Avoid using custom color roles for the badge container and label text. If custom roles are necessary, make sure they have contrast of at least 3:1."
- "Truncate badge labels as needed"; "Don’t let the badge get cut off or collide with another element".
- Use a large badge where it has room, as in a navigation rail, and a small one "when spaces are tightly constrained, such as app bars". "When an icon with a badge is followed by text or another element, place a large badge at the trailing edge", or use a small badge.

## In Rio

### API

```vue
<RioIconButton label="Inbox, 3 unread" variant="standard">
  <RioBadge :value="3"><RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" /></RioBadge>
</RioIconButton>

<RioBadge><RioIcon :icon="{ type: 'svg', path: mdiBellOutline }" /></RioBadge>
```

| Prop      | Type                                                                   | Default                         |
| --------- | ---------------------------------------------------------------------- | ------------------------------- |
| `value`   | `number \| string`: a count or a short label; without it, a dot        | —                               |
| `max`     | `number`: the highest count shown                                      | `999`                           |
| `color`   | `AccentColor`: a color of the theme in place of error, below           | error                           |
| `variant` | `'filled' \| 'tonal'`: on the color itself, or on its container, below | `'filled'`                      |
| `locale`  | `string`: the language counts are written in                           | the provided one, or the page's |

- The default slot is what the badge marks, as an icon. Without it, the badge stands on its own, inline, as in a line of text.

### Placement

- **The badge sits at the upper trailing corner of what it marks**, as the spec measures it: a small badge's lower leading corner 6dp down and 6dp in from that corner, a large badge's 14dp down and 12dp in. A large badge grows toward the trailing side as its text gets longer, its leading edge where it was. Right to left, it sits at the upper left corner, by logical insets.
- **It reaches past what it marks**: a large badge 2dp above and, at one digit, 4dp beyond the trailing edge. Leave it room, as the guidelines ask, so it isn't cut off and doesn't collide with what follows.
- **In an icon button, put it on the icon** inside the button, as in the examples: the spec anchors it to the icon's bounds, not the button's. The button keeps its size.
- A press on the badge goes to what it marks (`pointer-events: none`).

### The text

- **A count in the language's digits**, without grouping, as `١٢` in Arabic. Above `max`, it shows `max` and a plus: `999+` by default (Rio's choice: the spec's four characters at most, a plus included). `max` sets another limit, as `99+`.
- **A string shows as the app gives it**, as a status, such as `New`; keep it to four characters.
- **A count of 0 still shows**: hide the badge with `v-if` when there is nothing to show, as when its destination has been selected.

### Assistive technology

- **The badge is hidden from assistive technology** (`aria-hidden`), and the element it marks says it in its name, after the destination (Rio's choice): `label="Inbox, 3 unread"` on an icon button, `"Notifications, new notification"` for a small badge. An element's name, as an icon button's `aria-label`, takes the place of its content, so a badge inside wouldn't be read; and inside a navigation item, it would come before the destination's name, not after it, as the spec orders them.
- **A navigation rail's or a navigation bar's destination takes a badge of its own** (its `badge`), and joins its text to the destination's name: see [Navigation rail](navigation-rail.md#badges) and [Navigation bar](navigation-bar.md#badges). **So does a tab**, after its label, or on its icon: see [Tabs](tabs.md#behavior), **and a menu item**, after its text: see [Menu](menu.md#badges). Their `badge` is `true`, a count or a label, or the badge's own `value`, `max`, `color`, and `variant` in an object (`ItemBadgeProps`); the component around gives it its `locale`.

### Colors

- **Error and on-error**, the spec's.
- **`color` takes a color of the theme in place of error** (Rio's choice; section 7 of [foundations.md](../foundations.md)): `'primary'`, `'tertiary'`, or the name of a static color the theme adds; the badge takes its main role and its on-color. Keep the guidelines' 3:1 contrast in mind. Only its own `color` reaches it, through its own `--rio-badge-color` and `--rio-badge-on-color`: a badge in a component with a color, as an icon button in a colored button group, stays error. A name the theme doesn't have leaves error.
- **`variant="tonal"` puts it on the color's container** (Rio's choice, as a FAB's `variant` does): error container and on-error container, or `color`'s container and its on-container color, as `color="primary" variant="tonal"` draws the "New" badge in the anatomy of [menus](menu.md), for which the spec has no tokens. A tonal badge stands out less from the surface around it than a filled one, a small one most of all: keep the guidelines' 3:1 contrast in mind there too.
- In forced colors mode, the badge is drawn in the text color, so it doesn't disappear (Rio's choice).

## Sources

- [M3 Badges – Overview](https://m3.material.io/components/badges/overview)
- [M3 Badges – Specs](https://m3.material.io/components/badges/specs), and the token data it loads (`/_dsm/data/dsdb-m3/2026-11-19_06-20-01/TOKEN_TABLE.59a1b3a9a90ca8b3.json`, `md.comp.badge.*`)
- [M3 Badges – Guidelines](https://m3.material.io/components/badges/guidelines)
- [M3 Badges – Accessibility](https://m3.material.io/components/badges/accessibility)
- Implementation reference, not spec: Compose Material3 @ androidx `079e2e3`: [`Badge.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Badge.kt): `BadgedBox` and `Badge`, whose offsets, 6dp and 12dp by 14dp, and 4dp padding match the spec's measurements
