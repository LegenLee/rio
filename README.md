# Rio

Rio is a Vue implementation of Material 3 Expressive.  
It's the UI library I'm writing to replace the Vuetify framework in the [Nozomi](https://github.com/LegenLee/nozomi) project.  
See the docs site [here](https://legenlee.github.io/rio/).

Development status: early. Before 1.0, any minor version may break the API.

## Disclaimer

Material Design and Material 3 are trademarks of Google LLC. This project is not affiliated with,
endorsed by, or connected to Google in any way.

## Roadmap

### v0.1

- [x] Foundations: color (with material-color-utilities), elevation, motion, shape, typography, and states
- [x] Button
- [x] Icon button
- [x] Switch

### v0.2

- [x] Button group
- [x] Split button
- [x] Docs site with live examples

### v0.3

- [x] Menu, with submenus
- [x] Tooltip
- [x] Dialog

### v0.4

- [x] Checkbox and radio button
- [x] Text field

### v0.5

- [x] Link buttons
- [x] Select
- [x] Date picker
- [x] Time picker

### v0.6 (Form controls)

- [x] Form value for the switch
- [x] Slider
- [x] Scroll time picker
- [x] Date range picker
- [x] Chips
- [x] List, List Items
- [x] Loading progress bars
- [x] Loading indicator with shape morphs
- [x] Scroll fields

### v0.6.3

- [x] Icons
- [x] Language-specific line heights and variable font axes

### v0.7 (Layouts)

- [x] App bar
- [x] FABs
- [x] Navigation drawer + Bottom Navigation bar
- [x] Navigation Button (rail)
- [x] Cards
- [x] Sheets
- [x] Toolbars
- [x] Full-screen dialogs (date-picker, default dialog)
- [x] Tabs
- [x] Snackbar
- [x] Badge
- [x] Search (Is it really necessary?)
- [x] Divider

### v0.8

- [x] Density
- [x] Theme provider (Vue)

### v0.9

- [x] Carousel

### v0.10

- [x] Fix & Refactor something I messed up

### Later version (Maybe)

- [ ] Do something
- [ ] Implement whatever I forgot
- [ ] React and Svelte support

## Installation

Rio supports **Vue 3.5 or later**.  
Installing `@rio-m3e/vue` installs `@rio-m3e/core`, `@rio-m3e/styles`, and `@rio-m3e/tokens` as its dependencies, and `@rio-m3e/vue` re-exports the tokens and core functions an app can use, such as `createMorph` or `colorVar`.

### pnpm

```sh
pnpm add @rio-m3e/vue
```

### npm

```sh
npm install @rio-m3e/vue
```

### CDN

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{version}/dist/browser/rio-vue.css"
/>
<script src="https://cdn.jsdelivr.net/npm/vue@3.5/dist/vue.global.prod.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{version}/dist/browser/rio-vue.global.js"></script>

<div id="app">
  <rio-button @click="count++">Pressed {{ count }}</rio-button>
</div>

<script>
  const { createApp, ref } = Vue;
  const { createRio, RioComponents } = RioVue;

  createApp({ setup: () => ({ count: ref(0) }) })
    .use(createRio({ theme: { sourceColor: '#6750a4' } }))
    .use(RioComponents)
    .mount('#app');
</script>
```

## Registering the Vue plugin

Set Rio up with `createRio()`, then register it as a Vue plugin.

```js
// main.js
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import App from './App.vue';

const rio = createRio({
  theme: { sourceColor: '#6750a4' }, // follows the system's light or dark mode
  locale: 'en', // only to fix one: otherwise the page's <html lang>, then the browser's
});

createApp(App).use(rio).mount('#app');
```

## Fonts

Rio's default font is **Roboto**. Install **Roboto** so the components look as they should.

```sh
pnpm add @fontsource/roboto
```

Then add the following where you create the Vue app.

```js
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
```

## Icons

Rio ships no icons.  
It officially supports `Material Design Icons` and `Material Symbols`, as below.

### Material Design Icons (SVG)

Install the icons with this command.

```sh
pnpm add @mdi/js
```

Then register them with the plugin as below.

```js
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

const svg = (path) => ({ type: 'svg', path });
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

app.use(createRio({ icons })).mount('#app');
```

To draw an icon yourself, write it in a Vue SFC as below.  
To draw the icon registered for an alias, give the alias to the `alias` prop, as in `<RioIcon alias="check" />`.

```vue
<script setup>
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

### Material Symbols

Add the following to the `head` of `index.html`.

```html
<!-- All icons -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&display=block"
/>

<!-- Only the icons you use -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&icon_names=arrow_back,arrow_drop_down,arrow_right,calendar_today,check,chevron_left,chevron_right,close,drag_handle,edit,favorite,keyboard,keyboard_arrow_down,menu,menu_open,more_vert,schedule,search,swipe_vertical&display=block"
/>
```

Register the icons with the plugin as below.

```js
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

app.use(createRio({ icons })).mount('#app');
```

Add the following to your global stylesheet.

```css
.material-symbols-outlined.material-symbols-filled {
  font-variation-settings: 'FILL' 1;
}
```

To draw an icon yourself, write it in a Vue SFC as below.  
`resolve` turns a name in the `icon` prop into the icon of that name, as in `<RioIcon icon="favorite" />`, and `-filled` after a name draws it filled, as in `<RioIcon icon="favorite-filled" />`. To draw the icon registered for an alias, give the alias to the `alias` prop instead.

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

## CSS cascade layers

Rio's styles are in cascade layers under `rio`, so styles outside any layer can override Rio's.  
To keep a global stylesheet such as `reset.css` from overriding Rio's styles, wrap it in a layer and put that layer before Rio's.  
See [here](https://legenlee.github.io/rio/guide/getting-started#rio-s-css-and-the-app-s) for details.

```css
/* style.css */
@layer reset {
  * {
    box-sizing: border-box;
  }

  html,
  body {
    margin: 0;
    padding: 0;
  }
}
```

Declaring the order in a `style` at the top of `index.html`'s `head`, as below, is recommended.

```html
<head>
  <style>
    @layer reset, rio;
  </style>
</head>
```

### Tailwind CSS 4.3 integration

Rio provides a stylesheet for integrating with Tailwind CSS 4.3.  
As in the example below, add `@rio-m3e/vue/tailwind.css` to the stylesheet you import globally to bring in Rio's theme tokens.  
Moving the global stylesheets you already use into a layer, as in [the example above](#css-cascade-layers), is recommended: here into the `base` layer, as in the example below.

```css
/* style.css */
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';

/* Your reset styles, if you had any, go here */
@layer base {
  * {
    box-sizing: border-box;
  }

  html,
  body {
    margin: 0;
    padding: 0;
  }
}
```

Write the CSS layers at the top of `index.html`'s `head`, as below.

```html
<head>
  <style>
    @layer theme, base, rio, components, utilities;
  </style>
</head>
```

## Components

For live examples of the components, their API, and their specs, see [here](https://legenlee.github.io/rio/components/button).

## Development

### Development setup

- [Node.js](https://nodejs.org) v24 or later (runtime)
- [pnpm](https://pnpm.io) v11 (package manager)
- [Visual Studio Code](https://code.visualstudio.com/) (editor)

### Required Visual Studio Code extensions

- [Vue](https://marketplace.visualstudio.com/items?itemName=Vue.volar)
- [Oxc](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) (formatter and linter)

### Commands

```sh
pnpm install
pnpm exec playwright install chromium   # first time only
pnpm dev                                # playground
pnpm test --run
```

The working branch is `dev`, and pull requests go to `dev`. The rules are in
[docs/conventions.md](/docs/conventions.md), and how M3E was read and carried over is in
[docs/foundations.md](/docs/foundations.md).

## License

    Copyright © 2026 LegenLee

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.

`@rio-m3e/tokens` bundles [material-color-utilities](https://github.com/material-foundation/material-color-utilities)
by Google LLC, also under the Apache License 2.0. See [NOTICE](https://github.com/LegenLee/rio/blob/main/NOTICE).

## README Translations

- [English](/README.md)
- [Korean / 한국어](/i18n/README.ko.md)
