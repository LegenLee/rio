# Getting started

Rio is in early development. Before 1.0, any minor version may break the API.

## Install

```sh
pnpm add @rio-m3e/vue
```

`@rio-m3e/vue` needs Vue 3.5 or later, and it installs `@rio-m3e/core`, `@rio-m3e/styles`, and `@rio-m3e/tokens` for you. Import everything from `@rio-m3e/vue`: it passes on what an app uses of the other two, such as a prop's values in `FAB_VARIANTS` or the theme's `colorVar`. An app with pnpm can't import a package it didn't install itself; install `core` or `tokens` only to build on them without Vue.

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

The theme is written as `--rio-*` CSS variables on the page's root as the app installs Rio. Without `theme`, Rio writes the default one, every option at its default, in a stylesheet of its own on `:where(:root)`, beneath the page's own styles: the app's own `--rio-*` variables, as from `createThemeCss`, win over it. Those in a cascade layer (`@layer`), as Tailwind's, don't, since a style outside a layer wins over any inside one: give `createRio` the theme instead, or `theme: false` to write none. The default theme writes no `color-scheme`, leaving the page's: its colors take their light values unless the page sets one, as `color-scheme: light dark` to follow the system. Components spring their shapes toward targets that the theme sets, so a theme in place before they mount keeps them from springing at load. Given as a ref or a getter, the theme is written again whenever it changes, and the shapes spring once into the new targets. Unmounting the app takes it off.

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

The source color is just a seed and **NOT SAME** as the primary color. To keep a color's own hue and chroma(like a brand's color), give it as `keyColors.primary`; its roles still take the scheme's tones, so the primary role is that very color only where its tone happens to match.

A static color writes the four variables an accent color has, named after it: `--rio-color-success`, `--rio-color-on-success`, `--rio-color-success-container`, and `--rio-color-on-success-container`. Its hue turns a little toward the scheme's primary color, to sit well with it, unless it is given as `{ color: '#ff5722', harmonize: false }`, as for a brand color. See [Foundations](../foundations.md#_7-add-colors-to-the-scheme).

Each color variable holds a light and a dark value in `light-dark()`, so the `color-scheme` of the element that uses it picks one. `colorScheme` sets the root's: `'light dark'` follows the system, `'light'` or `'dark'` picks one, and `false` leaves it to the app, as for an app whose own dark mode sets `color-scheme`. An app that then sets none leaves it at `normal`, where every color takes its light value.

Taller scripts, such as Korean, Japanese, Chinese, Arabic, or Thai, need taller lines than Latin. Without `languageHeight`, the theme takes the line heights for the script of the app's language, as [Languages](./languages.md) finds it; see [Foundations](../foundations.md#_5-3-language-height).

Give a theme to one app per page: the theme is the page's root's, so a second app's would replace it, and unmounting either app takes it off. For a part of the page in another theme, use `RioThemeProvider` below.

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

On the server there is no page to write the theme on. `rio.css` holds it as a stylesheet, `:root` with the theme's `color-scheme`, or without a theme, the default one, on `:where(:root)`; put it in the page's `<head>`, so the first paint has Rio's colors:

```ts
const rio = createRio({ theme: { sourceColor: '#6750a4' } });

const head = `<style>${rio.css}</style>`;
```

Without Vue, `@rio-m3e/tokens` does the same: `attachTheme(element, theme)` writes the variables and the `color-scheme` on an element, and its handle writes another theme over them (`update`) or takes them off (`detach`); `createThemeCss(theme)` returns the stylesheet. `attachDefaultTheme(document, options)` and `createDefaultThemeCss(options)` do the same for the default theme.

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
