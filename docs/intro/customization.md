---
machineTranslatedFrom: ko
---

<script setup>
import NestedTheme from '/demos/intro/customization/NestedTheme.vue';
import StaticColors from '/demos/intro/customization/StaticColors.vue';
import Icons from '/demos/intro/customization/Icons.vue';
</script>

# Customization

Rio supports Material 3's theming from a seed color, and through it, developers can set the fonts and icons they want.

## Theme

You can change the app's theme in `createRio()`, the plugin's initialization function.

### Changing the seed color

Material 3 supports generating color palettes from a seed color, and the palettes are made of the seed color's tones.  
To change the theme's seed color, write the initialization function as below.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    sourceColor: '#5cffd1', // a hex color
  },
});
```

### Changing role colors

To change Material 3's role colors, write it as below.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    keyColors: {
      primary: '#2e7d32',
      secondary: '#ffcc00',
    },
  },
});
```

### Adding custom colors {#adding-custom-colors}

To add colors of your own besides Material 3's, write it as below.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    // Add the colors to use in the `staticColors` block
    staticColors: {
      success: '#2e7d32',
      // Set `harmonize` to `false` not to blend in the seed color
      warning: {
        color: '#ffcc00',
        harmonize: false,
      },
    },
  },
});
```

You can use the colors you added in components that take a `color` prop, and through the generated CSS variables.

<<< @/demos/intro/customization/StaticColors.vue

<Demo><StaticColors /></Demo>

### Using colors {#using-colors}

To use the theme's colors on elements you make in the app, set the `--rio-color-<role>` variables.  
The colors change to suit light or dark mode automatically.

```css
.notice {
  color: var(--rio-color-on-primary-container);
  background: var(--rio-color-primary-container);
}
```

Turn on `color` in the `utilities` option of `createRio()`, and you can set colors with the `bg-<role>` and `text-<role>` classes. Colors added with `staticColors` are supported too.  
`bg-<role>` changes not only the background but also the color of the text on it. If you need another, add a `text-<role>` to the classes.

```js
createRio({ utilities: { color: true } });
```

```html
<div class="bg-primary-container">...</div>
<p class="text-on-surface-variant">...</p>
```

::: warning
The color utility classes have none for `background` and `surface-variant`. Use `bg-surface` and `bg-surface-container-highest`, which have the same colors.
:::

For the precedence of utility classes and what to watch out for, see [`utilities`](#utilities-options).

If you use Tailwind CSS 4, import the `@rio-m3e/vue/tailwind.css` stylesheet before `tailwindcss`. You can then set colors by their role's name, as in `bg-primary-container`.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

```html
<div class="bg-primary-container text-on-primary-container">...</div>
```

::: warning
Don't use Tailwind CSS and the `color` of `utilities` together. Tailwind's `bg-<role>`, which has the same name, sets the background alone, but Rio's class changes the color of the text too. `utilities: true` includes `color` as well.
:::

In JavaScript, you can get a role's variable name with `colorVar()`, and the list of every role with the constant `COLOR_ROLES`.

```js
import { COLOR_ROLES, colorVar } from '@rio-m3e/vue';

colorVar('onPrimaryContainer'); // '--rio-color-on-primary-container'
COLOR_ROLES; // ['background', 'onBackground', 'surface', …]
```

`colorVar()` doesn't take colors added with `staticColors`. Use the variable's name directly, as in `--rio-color-success`.

```js
const primary = `var(${colorVar('primary')})`; // 'var(--rio-color-primary)'
const success = 'var(--rio-color-success)';
```

### Color variants and contrast

Of the 2025 Material 3 color variants, Rio supports `tonal-spot`, `vibrant`, `neutral`, and `expressive`, and uses `tonal-spot` by default.  
To change the color variant and the contrast, write it as below.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    variant: 'expressive',
    contrast: 0.5,
  },
});
```

### Fonts {#fonts}

To use a font of the app's own, such as Noto Sans or Pretendard, instead of the default Roboto, write it as below.

```js
import { createRio } from '@rio-m3e/vue';

const typeface = "'Noto Sans KR', sans-serif";

createRio({
  theme: {
    typefaces: {
      brand: typeface, // Changes the font of display, headline, and title-large
      plain: typeface, // Changes the font of title-medium through body and label
    },
  },
});
```

To use a variable font, such as Roboto Flex or Google Sans Flex, write it as below.

```js
import { createRio } from '@rio-m3e/vue';

const typeface = "'Roboto Flex', 'Roboto', 'Noto Sans', sans-serif";

createRio({
  theme: {
    typescale: 'variable',
    typefaces: {
      brand: typeface, // Changes the font of display, headline, and title-large
      plain: typeface, // Changes the font of title-medium through body and label
    },
  },
});
```

### Dark mode

By default, Rio switches to dark mode as CSS's `color-scheme` says.  
To limit the theme to one mode, write it as below.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    // `"light"` for light only, `"dark"` for dark only, `"light dark"` to follow the system setting
    colorScheme: 'dark',
  },
});
```

To switch dark mode from the app itself, write it as below.

```js
// theme.js
import { ref, computed } from 'vue';

// Import dark into a Vue component, and change it there
export const dark = ref(false);
export const colorScheme = computed(() => (dark.value ? 'dark' : 'light'));

// rio.js
import { createRio } from '@rio-m3e/vue';
import { colorScheme } from './theme.js';

createRio({
  theme: () => ({
    colorScheme: colorScheme.value,
  }),
});
```

### Nested themes {#nested-themes}

With the `RioThemeProvider` component, Rio can give a part of the page a theme of its own, for example to change the colors of certain elements only, or to turn dark mode off for them.

<<< @/demos/intro/customization/NestedTheme.vue

<Demo><NestedTheme /></Demo>

By default, `RioThemeProvider` inherits the app's theme. If you didn't pass a `theme` to `createRio()`, though, in most cases you need to give the provider a `sourceColor`.

## Icons {#icons}

Rio doesn't ship icons. Instead, it provides an API for adding SVG or font icons.  
You can add and use most icon libraries, but we recommend `Material Design Icons` and `Material Symbols`, which are confirmed to work.

### Material Design Icons (SVG)

Install the icons with the command below.

::: code-group

```sh [npm]
npm install @mdi/js
```

```sh [pnpm]
pnpm install @mdi/js
```

```sh [yarn]
yarn add @mdi/js
```

:::

After installing them, register the icons with the plugin as below.

```js
import { createApp } from 'vue';
import {
  mdiArrowLeft,
  mdiCalendar,
  mdiCheck,
  mdiChevronDown,
  mdiChevronLeft,
  mdiChevronRight,
  mdiClockOutline,
  mdiClose,
  mdiDotsVertical,
  mdiDragHorizontalVariant,
  mdiGestureSwipeVertical,
  mdiKeyboardOutline,
  mdiMenu,
  mdiMenuDown,
  mdiMenuOpen,
  mdiMagnify,
  mdiMenuRight,
  mdiPencil,
} from '@mdi/js';
import { createRio } from '@rio-m3e/vue';
import App from './App.vue';

const svg = (path) => ({ type: 'svg', path });
// The icon aliases Rio uses internally
const icons = {
  aliases: {
    dropdown: svg(mdiMenuDown),
    previous: svg(mdiChevronLeft),
    next: svg(mdiChevronRight),
    edit: svg(mdiPencil),
    calendar: svg(mdiCalendar),
    keyboard: svg(mdiKeyboardOutline),
    clock: svg(mdiClockOutline),
    swipe: svg(mdiGestureSwipeVertical),
    remove: svg(mdiClose),
    menu: svg(mdiChevronDown),
    check: svg(mdiCheck),
    submenu: svg(mdiMenuRight),
    close: svg(mdiClose),
    'expand-rail': svg(mdiMenu),
    'collapse-rail': svg(mdiMenuOpen),
    more: svg(mdiDotsVertical),
    search: svg(mdiMagnify),
    back: svg(mdiArrowLeft),
    reorder: svg(mdiDragHorizontalVariant),
    'collapse-sheet': svg(mdiChevronDown),
  },
};

createApp(App).use(createRio({ icons })).mount('#app');
```

To draw an icon yourself, write it in a Vue SFC as below.

<<< @/demos/intro/customization/Icons.vue

<Demo><Icons /></Demo>

### Material Symbols

Add the following to the `head` block of `index.html`.

```html
<!-- All icons -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&display=block"
/>

<!-- Only the icons you need -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&icon_names=arrow_back,arrow_drop_down,arrow_right,calendar_today,check,chevron_left,chevron_right,close,drag_handle,edit,favorite,keyboard,keyboard_arrow_down,menu,menu_open,more_vert,schedule,search,swipe_vertical&display=block"
/>
```

Register the icons with the plugin as below.

```js
import { createApp } from 'vue';
import { createRio } from '@rio-m3e/vue';
import App from './App.vue';

const FILLED = '-filled';

const icons = {
  aliases: {
    dropdown: 'arrow_drop_down',
    previous: 'chevron_left',
    next: 'chevron_right',
    edit: 'edit',
    calendar: 'calendar_today',
    keyboard: 'keyboard',
    clock: 'schedule',
    swipe: 'swipe_vertical',
    remove: 'close',
    menu: 'keyboard_arrow_down',
    check: 'check',
    submenu: 'arrow_right',
    close: 'close',
    'expand-rail': 'menu',
    'collapse-rail': 'menu_open',
    more: 'more_vert',
    search: 'search',
    back: 'arrow_back',
    reorder: 'drag_handle',
    'collapse-sheet': 'keyboard_arrow_down',
  },
  // So that the aliases, and the strings given to RioIcon's `icon`, can be drawn as icons
  resolve: (name) => {
    const filled = name.endsWith(FILLED);
    return {
      type: 'ligature',
      name: filled ? name.slice(0, -FILLED.length) : name,
      className: filled
        ? 'material-symbols-outlined material-symbols-filled'
        : 'material-symbols-outlined',
    };
  },
};

createApp(App).use(createRio({ icons })).mount('#app');
```

Add the following to your global stylesheet.

```css
.material-symbols-outlined.material-symbols-filled {
  font-variation-settings: 'FILL' 1;
}
```

To draw an icon yourself, write it in a Vue SFC as below.  
You can draw an icon by giving its name to the `icon` prop.

```vue
<script setup>
import { RioButton, RioIcon, RioIconButton, RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const favorite = ref(false);
const wifi = ref(true);
</script>

<template>
  <RioButton variant="tonal">Save</RioButton>

  <RioIconButton v-model="favorite" label="Add to favorites" toggle variant="standard">
    <RioIcon icon="favorite" />
    <template #selected-icon>
      <RioIcon icon="favorite-filled" />
    </template>
  </RioIconButton>

  <label><RioSwitch v-model="wifi" /> Wi-Fi</label>
</template>
```

## API

### `createRio(options)`

Options can be given as a ref or a getter function, besides a plain value.

#### Parameters

- `RioOptions`

| Option           | Type                              | Default                                                   | Description                                                                                                                                            |
| ---------------- | --------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `theme`          | `object \| false`                 | The default theme                                         | The app's theme (see [`theme`](#theme-options)). Without one, a theme with every option at its default; with `false`, no theme.                        |
| `reset`          | `boolean`                         | `false`                                                   | Removes the `margin` and `padding` of `html` and `body` (see [Getting started](./getting-started.md#reset-styles)).                                    |
| `utilities`      | `object \| boolean`               | `false`                                                   | Utility classes for the app's elements (see [`utilities`](#utilities-options)). With `true`, adds every class, those added in later versions included. |
| `locale`         | `string`                          | The document's language → the browser's language → `'en'` | The app's language. A language tag, such as `'ko'` or `'en-GB'`                                                                                        |
| `fallbackLocale` | `string`                          | `'en'`                                                    | The language to use instead, for a language Rio has no messages for                                                                                    |
| `messages`       | `Record<string, PartialMessages>` | -                                                         | Messages by language tag. Adds languages Rio doesn't have, or changes Rio's messages.                                                                  |
| `icons`          | `object`                          | -                                                         | The app's icons (see [`icons`](#icons-options))                                                                                                        |

#### Return type

- `RioPlugin`

| Property       | Type       | Description                                                                                                                                                        |
| -------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `install(app)` | `Function` | The install function `app.use()` calls                                                                                                                             |
| `css`          | `string`   | The stylesheet for server rendering. Holds the theme and the styles of `reset` and `utilities`. An empty string with `theme: false` and neither of the two in use. |

### `theme` {#theme-options}

| Option           | Type                                                               | Default                    | Description                                                                                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------ | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sourceColor`    | `string`                                                           | `'#6750a4'`                | Generates each role color's palette from the given seed color (`#rgb`, `#rrggbb`).                                                                                                                                                                                |
| `keyColors`      | `{ primary?: string, … }`                                          | Derived from `sourceColor` | Provides the `primary`, `secondary`, `tertiary`, `neutral`, `neutralVariant`, and `error` role colors from the generated color palettes.                                                                                                                          |
| `staticColors`   | `Record<string, string \| { color: string, harmonize?: boolean }>` | -                          | Colors you add. Generates the `--rio-color-<name>`, `--rio-color-on-<name>`, `--rio-color-<name>-container`, and `--rio-color-on-<name>-container` variables. With `harmonize` `true`, the color is tinted slightly toward the seed color; it defaults to `true`. |
| `variant`        | `'tonal-spot' \| 'vibrant' \| 'neutral' \| 'expressive'`           | `'tonal-spot'`             | Color variant                                                                                                                                                                                                                                                     |
| `contrast`       | `number`                                                           | `0`                        | Color contrast. Takes values from `-1` (low) through `0` (standard) to `1` (high).                                                                                                                                                                                |
| `colorScheme`    | `'light dark' \| 'light' \| 'dark' \| false`                       | `'light dark'`             | Light/dark mode. Adds CSS `color-scheme` to the root; with `false`, adds none.                                                                                                                                                                                    |
| `typefaces`      | `{ brand?: string, plain?: string }`                               | Roboto                     | Fonts (`font-family` values). `brand` is the font of display, headline, and title-large; `plain`, of title-medium through body and label. With `typescale: 'variable'`, the default is Roboto Flex.                                                               |
| `typescale`      | `'static' \| 'variable'`                                           | `'static'`                 | Type scale. With `variable`, the default font becomes Roboto Flex, the letter spacing 0, and the weight of emphasized title-medium, title-small, and label 600.                                                                                                   |
| `languageHeight` | `'small' \| 'medium' \| 'large' \| 'extra-large'`                  | Follows the app's language | Line heights for the script's height. `small` for the Latin, Greek, Cyrillic, and Hebrew scripts; `medium` for most, such as Vietnamese and the Hangul, Han, Kana, Arabic, and Thai scripts; and so on                                                            |
| `motion`         | `'expressive' \| 'standard'`                                       | `'expressive'`             | Motion scheme. `'standard'` provides spring motion that doesn't bounce.                                                                                                                                                                                           |
| `shapes`         | `{ medium?: number, … }`                                           | -                          | Sizes for the steps of the corner radius scale (px). The steps are `extra-small`, `small`, `medium`, `large`, `large-increased`, `extra-large`, `extra-large-increased`, and `extra-extra-large`.                                                                 |

### `utilities` {#utilities-options}

Utility classes that apply Rio's styles to the app's elements. Only the utilities set to `true` are added.

| Option       | Type      | Default | Classes                                               | Description                                                                             |
| ------------ | --------- | ------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `typography` | `boolean` | `false` | `typography-<style>`, `typography-emphasized-<style>` | Typeface and letter spacing (see [Typography](../styles/typography.md#utility-classes)) |
| `elevation`  | `boolean` | `false` | `elevation-0` to `elevation-5`                        | Shadow (see [Elevation](../styles/elevation.md#utility-classes))                        |
| `rounded`    | `boolean` | `false` | `rounded-<step>`                                      | Corners (see [Corner radius](../styles/corner-radius.md#utility-classes))               |
| `color`      | `boolean` | `false` | `bg-<role>`, `text-<role>`                            | Background and text colors (see [Using colors](#using-colors))                          |

The classes use the theme's variables, so inside a `RioThemeProvider`, they follow the provider's theme.  
The app's inline styles and styles written without a CSS layer take precedence over utility classes.

::: warning
Utility classes can override the styles that `variant`, `shape`, `size`, and `color` set on Rio's components. So we recommend not using utility classes on components.
:::

### `icons` {#icons-options}

| Option    | Type                                                 | Description                                                                                   |
| --------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `aliases` | `Partial<Record<IconAlias, RioIconValue \| string>>` | Used when Rio's components, or the app's developer, draw an icon registered as an alias.      |
| `resolve` | `(name: string) => RioIconValue \| undefined`        | Turns a given name into an icon. Strings given to `RioIcon`'s `icon` are also taken as names. |

#### Parameters

- `RioIconValue`

| Form                                    | Description                                                                                                                      |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `{ type: 'svg', path, viewBox? }`       | SVG path data (from `@mdi/js`, for example). `path` is a string or an array of strings, and `viewBox` defaults to `'0 0 24 24'`. |
| `{ type: 'ligature', name, className }` | An icon font's ligature (Material Symbols). `className` is the class that applies the icon font.                                 |
| `{ type: 'class', className }`          | Classes an icon font's stylesheet draws (`'mdi mdi-home'`, for example)                                                          |
| A Vue component                         | Draws the component as it is.                                                                                                    |

### Aliases (`IconAlias`)

::: info
When the nearest parent's `dir` is `rtl`, icons drawn by the aliases `previous`, `next`, `submenu`, `collapse-rail`, and `back` are mirrored. Keep this in mind, and register left-to-right icons for them.
:::

| Alias                          | Where it's used                                                                                                                                            |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dropdown`                     | The arrow of `RioSelect`, the arrow of a `RioFilterChip` with a menu, and the month-year expand arrow button of `RioDatePicker` and `RioDatePickerDialog`  |
| `previous`, `next`             | The previous-month and next-month arrow buttons of `RioDatePicker` and `RioDatePickerDialog`                                                               |
| `edit`, `calendar`             | The switch-to-input and switch-to-calendar buttons of `RioDatePickerDialog` and `RioDateRangePickerDialog`, and the calendar button of `RioDatePicker`     |
| `keyboard`, `clock`, `swipe`   | The switches to text input, the dial, and the scroll fields in `RioTimePickerDialog`; in `RioTimeScroll`, the switches to text input and swipe             |
| `remove`                       | The remove button of `RioInputChip` and of a removable `RioFilterChip`                                                                                     |
| `menu`                         | The menu button of `RioSplitButton`                                                                                                                        |
| `check`                        | The check mark of a selected `RioFilterChip` or `RioInputChip`                                                                                             |
| `submenu`                      | The arrow of an item with a submenu                                                                                                                        |
| `close`                        | The close button of a full-screen `RioDialog`, `RioDatePickerDialog`, `RioSideSheet`, `RioSnackbar`, and `RioFabMenu`, and the clear button of `RioSearch` |
| `expand-rail`, `collapse-rail` | The menu button that expands and collapses `RioNavigationRail`                                                                                             |
| `more`                         | The button that opens an overflow menu                                                                                                                     |
| `search`, `back`               | The icon of `RioSearch` and its search view's back button, and the back button of `RioSideSheet`                                                           |
| `reorder`                      | The handle of a reorderable list item                                                                                                                      |
| `collapse-sheet`               | The collapse button of a standard `RioBottomSheet`                                                                                                         |
