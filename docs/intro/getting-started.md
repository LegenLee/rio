# Getting started

Rio is in early development. Before 1.0, any minor version may break the API.

## Install

```sh
pnpm add @rio-m3e/vue
```

[`@rio-m3e/vue`](https://www.npmjs.com/package/@rio-m3e/vue) needs Vue 3.5 or later, and it installs [`@rio-m3e/core`](https://www.npmjs.com/package/@rio-m3e/core), [`@rio-m3e/styles`](https://www.npmjs.com/package/@rio-m3e/styles), and [`@rio-m3e/tokens`](https://www.npmjs.com/package/@rio-m3e/tokens) for you. Import everything from `@rio-m3e/vue`: it passes on what an app uses of the other two, such as a prop's values in `FAB_VARIANTS` or the theme's `colorVar`. An app with pnpm can't import a package it didn't install itself; install `core` or `tokens` only to build on them without Vue.

This assumes a bundler, such as Vite. For a page without one, loading Rio from a CDN, see [Without a bundler](./without-a-bundler.md).

## Set up Rio

`createRio` sets the theme and the language for the whole app. Install it **before** mounting the app:

```ts
// main.ts
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import App from './App.vue';

const rio = createRio({
  theme: { sourceColor: '#6750a4' }, // follows the system's light or dark mode
  locale: 'en', // only to fix one: otherwise the page's <html lang>, then the browser's
});

createApp(App).use(rio).mount('#app');
```

| Option           | Type                                                                           | Default                     |
| ---------------- | ------------------------------------------------------------------------------ | --------------------------- |
| `theme`          | The theme below, `false` for none, or a ref or getter to one                   | The default theme, below    |
| `locale`         | `string`, a language tag, or a ref or getter to one                            | The page's or the browser's |
| `fallbackLocale` | `string`: for a language Rio has no messages for, the one that fills in        | `'en'`                      |
| `messages`       | Message tables by language: `{ ja: { datePicker: { cancel: 'キャンセル' } } }` | —                           |

The language options are in [Languages](./languages.md).

### The theme

The theme is written as `--rio-*` CSS variables on the page's root as the app installs Rio, in a stylesheet of its own in Rio's theme layer (`rio.theme`, see [Rio's CSS and the app's](#rio-s-css-and-the-app-s)), so the page's own styles win over it, as an app's own `--rio-*` variable or `color-scheme`. Without `theme`, Rio writes the default one, every option at its default but `color-scheme`, which it leaves to the page: its colors take their light values unless the page sets one, as `color-scheme: light dark` to follow the system. It is in a layer inside the theme's, `rio.theme.default`, so a theme the app writes itself in `rio.theme`, as with `createThemeCss`, wins over it, wherever its stylesheet is. `theme: false` writes none, for an app that wants no default beneath its own. Components spring their shapes toward targets that the theme sets, so a theme in place before they mount keeps them from springing at load. Given as a ref or a getter, the theme is written again whenever it changes, and the shapes spring once into the new targets. Unmounting the app takes it off.

| Option           | Type                                                                                                                                                     | Default                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `sourceColor`    | `string`, as `#rgb` or `#rrggbb`: the seed every palette is derived from                                                                                 | `'#6750a4'`, the M3 baseline scheme's primary color |
| `variant`        | `'tonal-spot' \| 'neutral' \| 'vibrant' \| 'expressive'`                                                                                                 | `'tonal-spot'`                                      |
| `contrast`       | `number`, from -1 (reduced) through 0 to 1 (high)                                                                                                        | `0`                                                 |
| `keyColors`      | The primary, secondary, tertiary, neutral, neutral variant, and error key colors, in place of the ones derived from the source: `{ primary: '#ff5722' }` | Derived from the source color                       |
| `staticColors`   | Colors that stay the same whatever the source, by name: `{ success: '#2e7d32' }`                                                                         | None                                                |
| `colorScheme`    | `'light dark' \| 'light' \| 'dark' \| false`                                                                                                             | `'light dark'`                                      |
| `motion`         | `'expressive' \| 'standard'`                                                                                                                             | `'expressive'`                                      |
| `shapes`         | Corner radius steps to resize, in px: `{ medium: 16 }`                                                                                                   | The spec's scale                                    |
| `typefaces`      | Font families: `{ brand: '"Roboto Flex", sans-serif' }`                                                                                                  | Roboto, or Roboto Flex with `typescale: 'variable'` |
| `languageHeight` | Line heights for the script's height: `'small' \| 'medium' \| 'large' \| 'extra-large'`                                                                  | By the app's language                               |
| `typescale`      | `'static'`, for Roboto, or `'variable'`, the spec's variable type scale, for Roboto Flex                                                                 | `'static'`                                          |

The default source color is the M3 baseline scheme's primary color, Material Web's [`md.ref.palette.primary40`](https://github.com/material-components/material-web/blob/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass/_md-ref-palette.scss#L342-L343). The source color is just a seed and **NOT SAME** as the primary color. To keep a color's own hue and chroma(like a brand's color), give it as `keyColors.primary`; its roles still take the scheme's tones, so the primary role is that very color only where its tone happens to match.

A static color writes the four variables an accent color has, named after it: `--rio-color-success`, `--rio-color-on-success`, `--rio-color-success-container`, and `--rio-color-on-success-container`. Its hue turns a little toward the scheme's primary color, to sit well with it, unless it is given as `{ color: '#ff5722', harmonize: false }`, as for a brand color. See [Foundations](../foundations.md#_7-add-colors-to-the-scheme).

Each color variable holds a light and a dark value in `light-dark()`, so the `color-scheme` of the element that uses it picks one. `colorScheme` sets the root's: `'light dark'` follows the system, `'light'` or `'dark'` picks one, and `false` leaves it to the app, as for an app whose own dark mode sets `color-scheme`. An app that then sets none leaves it at `normal`, where every color takes its light value.

Taller scripts, such as Korean, Japanese, Chinese, Arabic, or Thai, need taller lines than Latin. Without `languageHeight`, the theme takes the line heights for the script of the app's language, as [Languages](./languages.md) finds it; see [Foundations](../foundations.md#_5-3-language-height).

Give a theme to one app per page: the theme is the page's root's, so a second app's would win over the first one's, until that app unmounts and takes its own off. For a part of the page in another theme, use `RioThemeProvider` below.

To use the theme in the app's own styles, see [Color](./color.md), [Typography](./typography.md), [Elevation](./elevation.md), and [Shape](./shape.md). What each token means, and where Rio's values come from, is in [Foundations](../foundations.md).

### A theme for a part of the page

`RioThemeProvider` gives what is inside it a theme of its own, over the app's: a section in a brand's colors, a preview of another source color, or a dark panel on a light page.

```vue
<RioThemeProvider :theme="{ sourceColor: '#006a6a' }">
  <RioButton>In teal</RioButton>
</RioThemeProvider>

<RioThemeProvider :theme="{ sourceColor: '#006a6a', colorScheme: 'dark' }">
  <div class="panel">Dark, on a light page</div>
</RioThemeProvider>
```

- **`theme` takes the same options as `createRio`'s, over the theme around it**: what it leaves out, as the shapes, the typefaces, or the motion, stays the app's, or an outer provider's, and an option given as `undefined` counts as left out. Key colors, static colors, shape steps, and typefaces merge by name, so a provider can add a static color and keep the app's. A provider inside another nests over it.
- **It needs a source color**, its own or the one around it, from `createRio`'s `theme` or an outer provider; without one, it writes only its `colorScheme`. The default theme `createRio` writes without a `theme` isn't one it nests over. It knows only the options `createRio` and the providers around it give: over a theme the app writes itself, as with `createThemeCss`, a provider's source color brings the default shapes, typefaces, and motion back, unless it gives those too.
- **Light or dark**: without its own `colorScheme`, the part follows the page's. With `'dark'` or `'light'`, the part takes that one, as a dark panel on a light page; give that panel its own background, as `var(--rio-color-surface)`, since the provider draws none.
- **It lays out as if it weren't there** (`display: contents`): what is inside sits in the flex or grid around it. A menu, a dialog, or a tooltip opened from inside takes the part's theme too, as Rio's overlays stay where they are in the page.
- Without its own `languageHeight`, its line heights follow the language there, a `RioLocaleProvider`'s or the app's.
- The theme is written in the element's `style`, so a server render has it too. A theme changed later is written again. With server rendering, give the language, as [Languages](./languages.md) asks: the server can't find the page's, and the line heights it writes for the provider stay English's after the page loads.

Without Vue, `nestThemeOptions(outer, inner)` in `@rio-m3e/tokens` nests one theme's options over another's, `createThemeStyle(theme)` gives an element's `style`, and `createThemeProvider` in `@rio-m3e/core` gives the element's part, with `@rio-m3e/styles/theme-provider.css`.

### Server rendering

On the server there is no page to write the theme on. `rio.css` holds the same stylesheet the page gets, in Rio's theme layer; put it in the page's `<head>`, so the first paint has Rio's colors:

```ts
const rio = createRio({ theme: { sourceColor: '#6750a4' } });

const head = `<style>${rio.css}</style>`;
```

As the app loads, `createRio` writes the same stylesheet again, and a theme changed later over it. That `<style>` keeps the theme the server rendered, though: an app that takes its theme away as it runs, to the default one or to `false`, removes the `<style>` too, which would win over the default one, or stay where there should be none.

`rio.css` starts by declaring Rio's layers, so in a `<head>` before the app's stylesheets, it puts `rio` first, beneath the app's layers. With Tailwind, or other layers of the app's, declare their order before it (see [Rio's CSS and the app's](#rio-s-css-and-the-app-s)):

```ts
const head = `<style>@layer theme, base, rio, components, utilities;</style><style>${rio.css}</style>`;
```

Without Vue, `@rio-m3e/tokens` does the same: `createPageThemeCss(theme, language)` returns the page's stylesheet, the default theme for none; `attachThemeSheet(document, css)` writes a stylesheet of its own, and its handle writes another in its place (`update`) or takes it off (`detach`); and `createThemeCss(theme)` returns a theme's stylesheet in `rio.theme`. For a part of the page, `attachTheme(element, theme)` writes the variables and the `color-scheme` on an element, inline.

## Rio's CSS and the app's

Rio's stylesheets are in cascade layers, under `rio`: the theme (`rio.theme`), what the components share (`rio.base`), and the components (`rio.components`). A style outside any layer wins over one in a layer, whatever its specificity, so the app's own styles win over Rio's:

```css
/* Wins over the button's own padding, though Rio's selectors are more specific */
.wide {
  padding-inline: 32px;
}
```

- **A reset outside any layer wins too**, as one that sets `* { margin: 0; padding: 0 }` or `button { background: none }`, and takes Rio's spacing and colors off. Put it in a layer that comes before Rio's: `@import 'reset.css' layer(reset);`, with the order below.
- **A layer takes its place where it is first declared**, and Rio's stylesheets declare `rio` as they load, so the app declares the order of its layers and Rio's before any of Rio's stylesheets loads: `@layer reset, rio, app;` in a `<style>` at the start of `index.html`'s `<head>`. Declared after, a layer of the app's comes after Rio's. At the top of a stylesheet `main.ts` imports before Rio, it holds while the app is served in development, but a build that splits the CSS into chunks, as a vendor chunk (`manualChunks`, `advancedChunks`), can link Rio's stylesheets first, in production alone.
- **Rules in `@layer rio { … }`** win over all of Rio's, whatever their specificity, and stay beneath the app's layers declared after `rio`, as Tailwind's utilities: a place for the app's own defaults over Rio's that utilities still override.
- **Change a component's look through its props and Rio's variables**, as `color`, `density`, or `--rio-color-primary` on an element for what is inside, rather than by overriding its properties. Its spring motion reads its targets through `transition`, so a `transition` of the app's on it makes its shape and size jump; and while it is pressed, it writes its corner radius inline, over the app's.

### With Tailwind CSS

Rio's theme for Tailwind CSS 4 comes with `@rio-m3e/vue`. First declare the order of the layers, in a `<style>` at the start of `index.html`'s `<head>`, before any stylesheet:

```html
<head>
  <style>
    @layer theme, base, rio, components, utilities;
  </style>
  <!-- … -->
</head>
```

Then import Rio's theme before Tailwind, in the stylesheet that imports Tailwind:

```css
/* style.css */
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

- **The order puts Rio's layer between Tailwind's reset and its utilities**: Rio's styles win over Tailwind's reset (`base`), and Tailwind's utilities win over Rio's, as `hidden`, `mt-4`, or `w-full` on a component. `tailwind.css` declares the same order, but a layer takes its place where it is first declared, and Rio's stylesheets declare `rio` as they load: a build that splits the CSS into chunks, as a vendor chunk (`manualChunks`, `advancedChunks`), can link them before `style.css`, in production alone. `rio` then comes first, beneath the reset, which takes Rio's spacing and colors off. The `<style>` in `index.html` comes before them all; with server rendering, it goes at the start of the page's `<head>`, before `rio.css` (above).
- **Tailwind's utilities read Rio's theme**: each color role (`bg-primary`, `text-on-surface-variant`, `border-outline-variant`), each corner step but none and full, which Tailwind has (`rounded-medium`, `rounded-extra-large`), the elevation levels above 0 (`shadow-level2`; level 0 is Tailwind's [`shadow-none`](https://tailwindcss.com/docs/box-shadow)), the typefaces (`font-brand`, `font-plain`), each type style's size, line height, tracking, and weight, baseline and emphasized (`text-body-large`, `text-emphasized-title-medium`), and M3's window sizes (`medium:`, `expanded:`, `large:`, `extra-large:`). They read Rio's variables where they are used, so under a `RioThemeProvider` they take its theme. Tailwind's own colors and sizes stay.
- **A type style's utility sets no typeface**: Tailwind's `--text-*` theme variables carry a line height, a letter spacing, and a font weight, but no font family ([Tailwind's font size](https://tailwindcss.com/docs/font-size#customizing-your-theme)). Pair one with its typeface, `font-brand` for display, headline, and title large, and `font-plain` for the rest: `font-plain text-body-large`.
- **A static color's name is the app's**, so add its four roles to Tailwind's theme yourself:

  ```css
  @theme inline {
    --color-success: var(--rio-color-success);
    --color-on-success: var(--rio-color-on-success);
    --color-success-container: var(--rio-color-success-container);
    --color-on-success-container: var(--rio-color-on-success-container);
  }
  ```

- **Dark mode**: Tailwind's `dark:` follows the system by default. Rio's colors do too under a theme of the app's, whose `colorScheme` defaults to `'light dark'`; the default theme leaves `color-scheme` to the page, so without a theme, set `color-scheme: light dark` on `:root` for both to follow the system. For a class that switches it, set `color-scheme` with the class, outside any layer, so Rio's colors follow it too:

  ```css
  @custom-variant dark (&:where(.dark, .dark *));

  :root {
    color-scheme: light;
  }

  .dark {
    color-scheme: dark;
  }
  ```

- **Write an app's own `--rio-*` variables outside any layer**, or in a layer after `rio`, as `components`: in Tailwind's `theme` or `base` layer, Rio's theme wins over them.
- **Keep utilities to a component's place in the layout**, as its margin, width, or `hidden`, and change its look through its props and Rio's variables (above): `transition-*` stops its springs, and `rounded-*` gives way to the radius it writes while pressed.

## Load Roboto

Rio's typefaces default to `Roboto, system-ui, sans-serif`, but Rio doesn't load any font. Load Roboto in the app, or the system font is used. The type scale uses the weights 400, 500, and 700. With [Fontsource](https://fontsource.org/fonts/roboto):

```ts
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
```

For a variable font, give the theme `typescale: 'variable'`, the spec's variable type scale: the typefaces then default to `"Roboto Flex", Roboto, "Noto Sans", system-ui, sans-serif`, and the letter spacing is 0. Load Roboto Flex with its optical size axis, which the browser sets to the font size. Fontsource names it `Roboto Flex Variable`, so pass that name:

```ts
import '@fontsource-variable/roboto-flex/opsz.css';

const stack = '"Roboto Flex Variable", Roboto, "Noto Sans", system-ui, sans-serif';
app.use(
  createRio({
    theme: {
      sourceColor: '#6750a4',
      typescale: 'variable',
      typefaces: { brand: stack, plain: stack },
    },
  }),
);
```

## Use the components

Each component imports its own styles. Rio ships no icons, so bring your own: in a component's slot, as here, or once for the whole app, for the icons the components draw on their own (see [Icons](./icons.md)). This example draws [Material Design Icons](https://pictogrammers.com/library/mdi/) from `@mdi/js` with [`RioIcon`](../components/icon.md):

```vue
<script setup lang="ts">
import { mdiHeart, mdiHeartOutline } from '@mdi/js';
import { RioButton, RioIcon, RioIconButton, RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const favorite = ref(false);
const wifi = ref(true);
</script>

<template>
  <RioButton variant="tonal">Save</RioButton>

  <RioIconButton v-model="favorite" label="Add to favorites" toggle variant="standard">
    <RioIcon :icon="{ type: 'svg', path: mdiHeartOutline }" />
    <template #selected-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiHeart }" />
    </template>
  </RioIconButton>

  <label><RioSwitch v-model="wifi" /> Wi-Fi</label>
</template>
```

Each component has a page with live examples, its API, and how it follows the spec: [Button](../components/button.md), [Button group](../components/button-group.md), [Icon button](../components/icon-button.md), [Split button](../components/split-button.md), and [Switch](../components/switch.md).

### State and `v-model`

A component's value, what the person enters or chooses with it, binds with `v-model`: a text field's text, a slider's number, a date, a selection, the active tab or destination, and whether a switch, a checkbox, a toggle button, or a filter chip is on. Any other state the person changes binds by its name, as `v-model:open` on a dialog or a menu, or `v-model:expanded` on a navigation rail. Each works the same way, as Vue's `defineModel` does:

- **Without a binding, the component keeps the state itself**: a switch turns on and off, a dialog closes on Escape. `@update:model-value` or `@update:open` alone reports each change.
- **With `v-model`, the app's ref holds it**, and follows each change.
- **With the prop and its event**, as `:open="open" @update:open="onOpen"`, the app decides: a change it turns down, by leaving the prop as it is, doesn't stick, as a dialog with unsaved changes might do with Escape. What has already happened can't be turned down: a menu the browser closed on a click outside is closed, and the app follows it.
- **With the prop alone**, as `:open="true"`, the prop sets it, and what the person changes shows until the prop changes again.

What a component only shows, and never asks to change, is a plain prop, as a checkbox's `indeterminate` or `disabled`.

### Type-checking templates

The components are typed for vue-tsc, `strictTemplates` included. `v-model` takes its value's type from the ref it binds, as `ref<'day' | 'week'>()`. The attributes and listeners a component passes on to an element of its own, as `aria-label`, `id`, `name`, or `@focus`, are typed with it, and vue-tsc checks their values: `:aria-expanded` takes a boolean, or `'true'` or `'false'`, not any string.

vue-tsc checks a `data-*` attribute by its camelCased name, which no component declares. Under `strictTemplates`, let them through in the tsconfig vue-tsc checks the app with (`tsconfig.app.json` in a create-vue app):

```json
{
  "vueCompilerOptions": {
    "strictTemplates": true,
    "dataAttributes": ["data-*"]
  }
}
```

## Adding transitions

The button, the icon button, the switch, and the split button's two buttons find out that their spring targets changed through a `transition` that their stylesheets set. If your CSS sets `transition` on one of them, end the list with `var(--rio-spring-targets)`, or the springs stop moving:

```css
.my-button {
  transition:
    opacity 200ms,
    var(--rio-spring-targets);
}
```

Use it only on those elements. Elsewhere, such as on a button group, the variable isn't defined, and the browser drops the whole declaration. [Foundations](../foundations.md#_3-build-motion-with-springs), section 3, explains how the springs work.
