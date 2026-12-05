# Search

`RioSearch` from `@rio-m3e/vue`, built on `createSearch` and `attachSearch` from `@rio-m3e/core` and `@rio-m3e/styles/search.css`. A search bar opens the search view, which shows suggestions or results: below the bar from medium windows up, and over the whole window in compact ones. Statements are labeled Spec, Recommendations, and In Rio, as in [foundations.md](../foundations.md).

> Last verified: 2026-12-04.

## Examples

<script setup>
import FullScreen from './demos/search/FullScreen.vue';
import Suggestions from './demos/search/Suggestions.vue';
</script>

### Suggestions as you type

Type a letter: the view lists the fruits that hold it. Down moves to them; Enter searches for what was typed. In a window narrower than 600px, the view covers the window.

<Demo><Suggestions /></Demo>

::: details Code
<<< ./demos/search/Suggestions.vue
:::

### Full-screen, with recent searches

A menu button before the text and a voice button after it. The view lists recent searches before anything is typed.

<Demo><FullScreen /></Demo>

::: details Code
<<< ./demos/search/FullScreen.vue
:::

## Spec

### Configurations

- In M3 Expressive, "Search bar and search view are now collectively named search". "The search bar grows wider when focused", and "Gaps can separate results into groups".
- **Styles**: "Search can be contained (recommended) or divided". "Contained: Has an expressive look and feel. It uses a filled container to separate a search bar from a list of suggestions or results". "Divided (baseline): Doesn’t have the latest visual style, motion, or flexibility", and in M3 Expressive "Not recommended. Use contained."
- **Layouts**: "two layout options: full-screen and docked", in both styles.
- **Anatomy**: "Search bar container / Leading icon / Supporting text / Trailing icon and avatar (optional) / Input text / Container for search suggestions or results". "The container is empty by default. Use the list component to add content."
- The leading icon is "A navigational icon button, such as a menu or arrow" or "A non-functional search icon". "A search bar should have one or two trailing icons or icon buttons", as voice search, a location or profile, or an overflow menu.

### Measurements

| Part                                        | Value                                                       |
| ------------------------------------------- | ----------------------------------------------------------- |
| Search bar height                           | 56dp, corner full                                           |
| Search bar width                            | 360dp to 720dp                                              |
| Leading and trailing margin                 | 24dp unfocused, 12dp focused                                |
| From the container to an icon's 48dp target | 4dp (16dp to the text with no trailing icon)                |
| From an icon's target to the text           | 4dp                                                         |
| Between trailing targets                    | 0dp                                                         |
| Icon, avatar                                | 24dp, 30dp in a 48dp target                                 |
| Docked view                                 | 360dp to 720dp wide, 240dp to two thirds of the screen high |
| Docked: bar to suggestions or results       | 2dp; their container corner medium (12dp)                   |
| Full-screen view                            | the whole window                                            |

- Values are from the spec's tokens (`md.comp.search-bar.*`, `md.comp.search-view.*`, contained) and its measurement drawings. "In M3 Expressive, the search bar expands when focused. The margins change from 24dp to 12dp."

### Color

| Element                       | Role                     |
| ----------------------------- | ------------------------ |
| Search bar container          | surface container high   |
| Leading icon, input text      | on surface               |
| Trailing icons, hinted text   | on surface variant       |
| Full-screen view (contained)  | surface container low    |
| Docked suggestions or results | surface container high   |
| Hover, pressed state layers   | on surface, 0.08 and 0.1 |
| Focus indicator               | secondary, 3dp           |
| Input text, hinted text       | body large               |

### Behavior

- "When focused, a search bar expands to show search suggestions or results in a list". Focused search can "Show historical suggestions before typing / Show suggestions or results as someone is typing / Wait to show suggestions or results until a search is queried".
- A search runs as someone will "Type a query and press Enter" or "Select a suggestion or result without querying a search".
- "The back icon releases focus, dismisses any suggestions or results, and returns the search bar to its original state." "Focused search can show an optional clear icon to remove input text".
- Docked "opens a list below the search bar, with a scrim covering main content". "Search results appear in a list below the bar, and scroll beneath the bar."
- The contained style moves on the fast spatial spring (`md.comp.search-bar.contained.motion.spring`).

### Accessibility

- "When search suggestions and results appear, the screen reader must announce the change."
- "Initial focus lands on the first interactive element. This is often a leading icon button or text field." "If there’s no leading icon, focus lands on the text field".
- Keyboard: "Tab or Shift + Tab: Navigate between interactive elements"; "Space or Enter: Activate the search text field for input"; "Arrows: Navigate between search result items".
- Icon buttons are labeled as icon buttons are. "Search suggestions and results use the list component. Screen readers automatically announce the results as a list."
- The roles named are Android's text field and iOS's search field; there is no web role.

## Recommendations

- Use a search bar to search the contents of a view; a search app bar when search is the product's main, global function; a search icon button when search is secondary.
- "Docked layout: Best for medium and expanded windows"; "Full-screen layout: Default for compact breakpoints". "Search suggestions or results should swap from full-screen in compact windows to docked in larger breakpoints."
- "When search results are queried, the input text should remain visible, but not in focus."
- "The hinted search text should be used as the accessibility label describing the search bar."
- "Avoid using a surface container high color on a surface container background." "To ensure proper contrast, use surface container roles that are more than one step apart."
- Use at most two trailing icons, or an avatar and one icon button.
- In the contained style, keep the bar's shape the same focused and unfocused.
- Search bars in a search app bar "should always include the word Search", as "Search inbox".

## In Rio

### API

```vue
<RioSearch v-model="query" v-model:open="open" placeholder="Search mail" @search="search">
  <template #trailing>
    <RioIconButton label="Search by voice" variant="standard">
      <RioIcon :icon="{ type: 'svg', path: mdiMicrophone }" />
    </RioIconButton>
  </template>
  <RioList>
    <RioListItem v-for="item in suggestions" :key="item" @click="choose(item)">{{ item }}</RioListItem>
  </RioList>
</RioSearch>
```

| Prop          | Type                                                   | Default          |
| ------------- | ------------------------------------------------------ | ---------------- |
| `modelValue`  | `string`: the query, with `v-model`                    | `''`             |
| `open`        | `boolean`: whether the view shows, with `v-model:open` | `false`          |
| `placeholder` | `string`: the hinted text, which names the search      | "Search"         |
| `layout`      | `'adaptive' \| 'docked' \| 'full-screen'`              | `'adaptive'`     |
| `disabled`    | `boolean`                                              | `false`          |
| `locale`      | `string`: the language of its own words                | the provided one |
| `messages`    | `Partial<SearchMessages>`: replaces them               | —                |

- Event: `search`, with the query, as Enter or the keyboard's search key submits it. The query stays in the input, and the focus moves out of it (see Focus and keyboard). **The view stays open**: the app closes it, as the examples do, or leaves it open with results.
- Slots: the default one holds the suggestions or results, usually a `RioList`. `leading`, before the text in the bar: a search icon by default (the registered `search` icon), or an icon button. `trailing`, after it, in the bar and in the view, with `open` telling which. `back-icon` and `clear-icon` take the view's buttons' icons, in place of the registered `back` and `close`.
- `class` and `style` go to the root; every other attribute, such as `name` or `autocomplete`, and every listener go to the view's input.
- **The contained style only** (Rio's choice): the spec recommends it, and calls the divided one "Not recommended".

### The bar and the view

- **The bar is a button over the whole width between its icons**, showing the query, or else the hinted text. A press, Enter, Space, or Down on it opens the view, Down as on Compose's bar. With a query it is named by the hinted text and described by the query. Disabled, its icon and text dim to 38% (Rio's choice: the tokens give no disabled state).
- **The view is a modal `<dialog>`**, in the top layer, with its own bar: a back button, the input, a clear button while there is a query, and the trailing elements. The rest of the page is inert, and doesn't scroll, while it is open.
- **`layout="adaptive"` docks the view from 600px up and covers the window below that**, as the guidelines lay out, switching as the window changes. `docked` and `full-screen` keep one.
- **Docked**, opening first scrolls the page, as little as it takes, to bring the bar into view with room for 240px of suggestions or results below it (Rio's choice), so a bar scrolled partly away, or low in the window, isn't left without them. The view's bar then lies over the page's, at its place and width, and the suggestions or results open 2px below it, on surface container high with corner-medium corners, at least 240px high where the window has room. The whole view is at most two thirds of the window high, and stops 16px above its bottom edge; past that, the suggestions or results scroll. With none, the bar shows alone: they count as there when the slot shows text, or something drawn or named, as an image with its `alt`, but not an empty list. A scrim at 32% covers the rest (Compose's, as the spec gives none), and a click on it closes the view. **The view follows the bar**: it is placed again as the bar changes size, after each render, and as the window resizes. It doesn't follow a bar that moves without changing size, which is rare, as the page doesn't scroll while the view is open.
- **Full-screen**, the view covers the window on surface container low, its bar 12px from the sides, as the tokens' margin for the focused bar, and 4px below the top's safe area. The suggestions or results fill the rest, 8px below the bar, and scroll. The 4px and the 8px are Rio's choice, after Compose's internal paddings.
- A `RioList`'s items in the view show the view's container, as in Compose's samples, rather than the list's surface; a selected item keeps its own.
- **In a search app bar**, `RioAppBar`'s `variant="search"` with the search in its `search` slot, the app bar sets the bar's color, centers its text, leaves out its search icon, and sets its width ([app-bar.md](app-bar.md#search-app-bar)).

  > **Deviation from the spec.** The spec's docked view is 360dp to 720dp wide. A docked view lies over its bar at the bar's width, and a search app bar's search follows the app bar's rule, which keeps it at 312dp in windows from 600px to about 830px wide: there the view is 312px wide too.

- The bar stays as wide as it is when the view opens. The spec's bar that "grows wider when focused" isn't in yet.

### Focus and keyboard

- **Opening focuses the input, with the caret at the end**, as Compose does, so typing goes on there.

  > **Deviation from a recommendation.** The accessibility page puts the first focus on the first interactive element, "often a leading icon button or text field", which in the view is the back button. Rio focuses the input, so that a search that opens is ready for typing; Tab and Shift+Tab reach the back button.

- **Down in the input moves the focus to the first of the suggestions or results**, in their order: a list's first item, as in Compose, or what comes before it, as a chip, and **Up on it moves the focus back to the input**. Between them, a `RioList`'s own keys apply, which wrap around elsewhere; with several lists, Up on the first item of a later one stays that list's. Tab and Shift+Tab go round the view. While an IME composes, Down in the input is the IME's.
- **Submitting, with Enter or the keyboard's search key, keeps the query in the input and takes the focus out of it**, as the guidelines ask ("the input text should remain visible, but not in focus"): to the suggestions or results' container while they show, from which Down goes to the first of them and Up back to the input, or else to the view itself. Either shows the focus ring inside its edge for the keyboard. Tab and Shift+Tab still go round the view from there. On a phone, the on-screen keyboard closes. The view stays open.
- Escape, the back button, or a click on the scrim closes the view, and the focus goes back to where it was: the bar, when the view opened from it. When nothing had it, as when the app opened the view, the bar takes it. The query stays.
- The clear button empties the query and gives the focus back to the input.
- **The query follows the text as an IME composes it**, as in a [text field](text-field.md): a search follows each syllable.

### Assistive technology

- The bar is a button with `aria-haspopup="dialog"` and `aria-expanded`, pointing at the view (`aria-controls`). The view is named by the hinted text, and its input is a `type="search"` input in a form with `role="search"`, a search landmark, named the same.
- **The suggestions or results are the app's own elements, in their own roles** (Rio's choice): a list, its items with their buttons or links, groups, chips. Rio doesn't make the input a combobox over a list box: the spec puts lists, not options, in the view, and the arrow keys move the focus into them. Their container is a region named "Search results" (`messages.search.results`; Rio's choice), which a screen reader announces as the focus lands on it after a search.
- **A status announces "Suggestions below"** (`messages.search.suggestions`; Rio's choice, the words of Compose's internal string `m3c_suggestions_available`) as suggestions or results appear, and, when the view opens with them, a moment after it opens, once the status is in the page. It clears as they go.

### Motion

- The view fades in on `fast-effects`, and its suggestions or results 50ms after it (Rio's choice: the 50ms is the delay of Compose's private `AnimationForContentFadeInSpec`); docked, they slide down 16px from under the bar on `fast-spatial`, as the contained style's spring, while the scrim fades in. Closing fades them out, where the browser can animate leaving the top layer. Under reduced motion they only fade.

### Values and their sources

- **Elevation**: the tokens give the bar and the view level 3, but the overview says "Lower elevation and no shadow by default", and Compose draws none. Rio draws no shadow.
- **The full-screen bar's margins**: the tokens give 12dp, Compose 8dp. Rio uses the tokens.
- **The docked view's height**: the spec gives 240dp to two thirds of the screen; Compose's contained docked view goes up to half the window. Rio follows the spec, and measures two thirds with the bar in it.
- The scrim's 32% is Compose's public `SearchBarDefaults.dockedDropdownScrimColor`. The 50ms delay of the content's fade comes from Compose's private `AnimationForContentFadeInSpec`, and the full-screen view's 4px and 8px from its internal paddings: Rio's choice, as the spec gives none.

### Not yet

- **The divided style**, with a divider under the view's bar.
- **The bar growing wider when focused**, from 24dp margins to 12dp.
- **Hiding on scroll**, and **predictive back**, an Android gesture.

## Sources

- [M3 Search – Overview](https://m3.material.io/components/search/overview)
- [M3 Search – Specs](https://m3.material.io/components/search/specs), its measurement drawings, and its token data (`md.comp.search-bar.*`, `md.comp.search-view.*`)
- [M3 Search – Guidelines](https://m3.material.io/components/search/guidelines)
- [M3 Search – Accessibility](https://m3.material.io/components/search/accessibility)
- [M3 App bars – Guidelines](https://m3.material.io/components/app-bars/guidelines): the word "Search" in a search app bar's hint
- Compose Material 3 `SearchBar.kt` @ [079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SearchBar.kt): `SearchBarDefaults` (no elevation, the docked dropdown's 2dp gap, 12dp corners, and 32% scrim), the contained full-screen layout, the focus moving down into the results, and the content's fade (`#L4230-L4240`)
- Compose Material 3 `Strings.kt` and `strings.xml` @ 079e2e3: "Suggestions below" (`m3c_suggestions_available`)
