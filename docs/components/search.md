---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/search/Basic.vue';
import FullScreen from '/demos/components/search/FullScreen.vue';
import Disabled from '/demos/components/search/Disabled.vue';
</script>

# Search

A search opens a search view when its search bar is pressed, and shows suggestions or results for what is typed.

## Basic usage

Bind the search text with `v-model`, and whether the search view is open with `v-model:open`.  
Put the suggestions or results to show in the search view in the default slot, usually as a `RioList`.  
Pressing Enter emits the `search` event with the search text.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/search/Basic.vue
:::

Submitting a search doesn't close the search view. You can show the results in the search view, or close it by setting `open` to `false`, as in the example.

::: info
Register the search, back, and clear icons as the app's [icon aliases](../intro/customization.md#icons-options) `search`, `back`, and `close`, or put them in the `leading`, `back-icon`, and `clear-icon` slots.
:::

## Layout {#layout}

`layout` sets how the search view opens.

- `adaptive`: opens as `full-screen` in windows narrower than 600px, and as `docked` in wider ones. This is the default.
- `docked`: opens the suggestions or results below the search bar, from its place.
- `full-screen`: covers the whole window.

## Adding buttons {#slots-example}

The `leading` slot can take a menu button, for example, in place of the search icon, and the `trailing` slot a voice search button or a profile photo.  
What is in `trailing` shows in both the search bar and the search view.

<Demo><FullScreen /></Demo>

::: details
<<< @/demos/components/search/FullScreen.vue
:::

## In an app bar {#app-bar}

To put a search bar at the top of a page, put it in the `search` slot of an [app bar](./app-bar.md#search).

## Disabling

With `disabled`, pressing the search bar doesn't open the search view.  
Buttons in the `leading` and `trailing` slots aren't disabled. If you need to, set `disabled` on them too.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/search/Disabled.vue
:::

## Accessibility {#accessibility}

`placeholder` is both the hint text on the screen and the search's name, which screen readers read. Make it say what is searched, as in "Search mail".

The search bar is read as a button that opens a dialog, and the search view as a dialog with a search region. When suggestions or results appear, screen readers announce "Suggestions below".

### Keyboard

| Key          | Action                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------- |
| Tab          | Moves between the search bar and its buttons, and between the elements in the search view |
| Space, Enter | Opens the search view from the search bar                                                 |
| Enter        | Submits the search from the input                                                         |
| ↑ ↓          | Moves between the input and the suggestions or results                                    |
| Escape       | Closes the search view                                                                    |

Rio's own choices, besides these, are below.

- ↓ on the search bar opens the search view too.
- Submitting a search moves the focus from the input to the suggestions or results. On a phone, the on-screen keyboard closes.
- Closing the search view returns the focus to the element that had it before the view opened.

> **Differs from the recommendations.** Material 3 recommends putting the focus on the search view's first element, which is usually the back button. Rio puts it on the input, so that users can type right away.

## Specs

These are Material 3's specs for search. Only the `contained` style, which the spec recommends, is provided.

### Dimensions

| Element                                     | Size                                     |
| ------------------------------------------- | ---------------------------------------- |
| Search bar height                           | 56px                                     |
| Search bar width                            | 360 to 720px                             |
| Icon                                        | 24px                                     |
| Buttons' touch target                       | 48px                                     |
| Between the search bar's edge and buttons   | 4px                                      |
| Text type scale                             | body-large                               |
| Between the `docked` search bar and results | 2px                                      |
| `docked` results' corners                   | 12px                                     |
| `docked` search view's height               | From 240px to 2/3 of the window's height |
| `full-screen` search bar's side margins     | 12px                                     |

> **Differs from the spec.** The search bar is at least 360px wide, but in an app bar it narrows down to 312px, by the app bar's rule. A `docked` search view is then as wide as the search bar too.

### Colors

| Element                                | Color                    |
| -------------------------------------- | ------------------------ |
| Search bar                             | `surface-container-high` |
| Leading icon and typed text            | `on-surface`             |
| Trailing icons and hint text           | `on-surface-variant`     |
| `docked` results' background           | `surface-container-high` |
| `full-screen` search view's background | `surface-container-low`  |
| State layer                            | `on-surface`             |

## Recommendations

This is the usage that Material 3's [search guidelines](https://m3.material.io/components/search/guidelines) recommend.

- If search is central to the app, use a [search app bar](./app-bar.md#search), and if it is secondary, a search [icon button](./icon-button.md).
- Use `full-screen` in narrow windows and `docked` in wide ones. `adaptive` follows this recommendation.
- At the end, put up to two icon buttons, or only one along with a profile photo.
- You can show recent searches before the user types, and suggestions or results while they type.
- On a `surface-container` background, the search bar is hard to make out, so use another background.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Shadow**: the elevation token is level 3, but as the spec's text describes, no shadow is drawn.
- **When there isn't enough room**: if part of the search bar is hidden or there is too little room below it as a `docked` search view opens, the page scrolls by only as much as needed.
- **Korean input**: characters still being composed go to `v-model` right away, so suggestions can show even before a character is complete.
- **The results' role**: suggestions and results don't become a combobox's options, and are read as the elements you put in.
- **Motion**: the search view fades in on `fast-effects`, and `docked`'s results come down on the `fast-spatial` spring. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, only the opacity changes.

## API

### `RioSearch`

`class` and `style` go to the search's root element, and other attributes, such as `name` and `autocomplete`, and event listeners go to the search view's `<input>`.

#### Props

| Name          | Type                                      | Default            | Description                                                                                           |
| ------------- | ----------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------- |
| `modelValue`  | `string`                                  | `''`               | The search text. If not bound with `v-model`, the search keeps the value itself.                      |
| `open`        | `boolean`                                 | `false`            | Whether the search view is open. If not bound with `v-model:open`, the search keeps the value itself. |
| `placeholder` | `string`                                  | `'Search'`         | The hint text and the search's name. The default follows the app's language.                          |
| `layout`      | `'adaptive' \| 'docked' \| 'full-screen'` | `'adaptive'`       | How the search view opens                                                                             |
| `disabled`    | `boolean`                                 | `false`            | Disables it                                                                                           |
| `locale`      | `string`                                  | The app's language | The language of the buttons' names and announcements                                                  |
| `messages`    | `Partial<SearchMessages>`                 | -                  | The search's [messages](../intro/localization.md#messages)                                            |

#### Events

| Name                | Value     | Description                           |
| ------------------- | --------- | ------------------------------------- |
| `update:modelValue` | `string`  | When the search text changes          |
| `update:open`       | `boolean` | When the search view opens or closes  |
| `search`            | `string`  | When a search is submitted with Enter |

#### Slots

| Name         | Value               | Description                                                                                                                                           |
| ------------ | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`    | -                   | The suggestions or results to show in the search view                                                                                                 |
| `leading`    | -                   | The search bar's leading icon or button. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `search` is used. |
| `trailing`   | `{ open: boolean }` | Trailing buttons or a profile photo. In the search view, `open` is `true`.                                                                            |
| `back-icon`  | -                   | The back button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `back` is used.                    |
| `clear-icon` | -                   | The clear button's icon. If left empty, the icon registered as the [alias](../intro/customization.md#icons-options) `close` is used.                  |

## Sources

- Material 3 search: [Specs](https://m3.material.io/components/search/specs), [Guidelines](https://m3.material.io/components/search/guidelines), [Accessibility](https://m3.material.io/components/search/accessibility)
- Motion and announcements: Compose Material 3 [`SearchBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SearchBar.kt)
