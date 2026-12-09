# @rio-m3e/vue

Vue components for [Rio](https://github.com/LegenLee/rio), a Material 3 Expressive implementation.

Rio is in early development. Before 1.0, any minor version may break the API.

## Install

```sh
pnpm add @rio-m3e/vue
```

It needs Vue 3.5 or later, and installs `@rio-m3e/core`, `@rio-m3e/styles`, and `@rio-m3e/tokens` for you. Import everything from `@rio-m3e/vue`: it passes on what an app uses of the other two, such as a prop's values (`FAB_VARIANTS`), the theme's variables (`colorVar`), and source colors from an image (`sourceColorsFromImage`). Rio loads no fonts: load Roboto yourself, as with `@fontsource/roboto`.

## Set up

Install `createRio` before mounting the app. It writes the theme as `--rio-*` CSS variables and, with `locale`, sets the language for the whole app; without one, components follow the page's `<html lang>`, then the browser's language:

```ts
// main.ts
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import App from './App.vue';

createApp(App)
  .use(createRio({ theme: { sourceColor: '#6750a4' } }))
  .mount('#app');
```

Rio ships no icons. Give them in a component's slot, or once to `createRio`'s `icons` for the icons the components draw on their own, such as a select's arrow ([Icons](https://legenlee.github.io/rio/guide/icons)).

## Use

Each component imports its own styles.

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

## Rio's CSS and the app's

Rio's styles are in cascade layers under `rio`, so the app's own styles outside any layer win over them, whatever their specificity. A CSS reset outside any layer wins too: put it in a layer declared before Rio's, in a `<style>` at the start of `index.html`'s `<head>`, as `@layer reset, rio;`. With Tailwind CSS 4, declare `@layer theme, base, rio, components, utilities;` there, and import Rio's theme before Tailwind, so its utilities, as `bg-primary` or `text-body-large`, read Rio's theme ([Rio's CSS and the app's](https://legenlee.github.io/rio/guide/getting-started#rio-s-css-and-the-app-s)):

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

## Components

Each page has live examples, the API, and how the component follows the spec.

- [App bar](https://legenlee.github.io/rio/components/app-bar): `RioAppBar`
- [Badge](https://legenlee.github.io/rio/components/badge): `RioBadge`
- [Bottom sheet](https://legenlee.github.io/rio/components/bottom-sheet): `RioBottomSheet`
- [Button](https://legenlee.github.io/rio/components/button): `RioButton`
- [Button group](https://legenlee.github.io/rio/components/button-group): `RioButtonGroup`
- [Card](https://legenlee.github.io/rio/components/card): `RioCard`, `RioCardMedia`, `RioCardHeader`, `RioCardContent`, `RioCardActions`
- [Carousel](https://legenlee.github.io/rio/components/carousel): `RioCarousel`, `RioCarouselItem`
- [Checkbox](https://legenlee.github.io/rio/components/checkbox): `RioCheckbox`
- [Chips](https://legenlee.github.io/rio/components/chip): `RioChipSet`, `RioAssistChip`, `RioFilterChip`, `RioInputChip`, `RioSuggestionChip`
- [Date picker](https://legenlee.github.io/rio/components/date-picker): `RioDatePicker`, `RioDatePickerDialog`, `RioDateRangePickerDialog`
- [Dialog](https://legenlee.github.io/rio/components/dialog): `RioDialog`
- [Divider](https://legenlee.github.io/rio/components/divider): `RioDivider`
- [FAB](https://legenlee.github.io/rio/components/fab): `RioFab`
- [FAB menu](https://legenlee.github.io/rio/components/fab-menu): `RioFabMenu`, `RioFabMenuItem`
- [Icon](https://legenlee.github.io/rio/components/icon): `RioIcon`
- [Icon button](https://legenlee.github.io/rio/components/icon-button): `RioIconButton`
- [Lists](https://legenlee.github.io/rio/components/list): `RioList`, `RioListItem`
- [Loading indicator](https://legenlee.github.io/rio/components/loading-indicator): `RioLoadingIndicator`
- [Menu](https://legenlee.github.io/rio/components/menu): `RioMenu`, `RioMenuItem`, `RioMenuGroup`, `RioMenuDivider`, `RioSubMenu`
- [Navigation bar](https://legenlee.github.io/rio/components/navigation-bar): `RioNavigationBar`, `RioNavigationBarItem`
- [Navigation rail](https://legenlee.github.io/rio/components/navigation-rail): `RioNavigationRail`, `RioNavigationRailItem`, `RioNavigationRailSection`
- [Progress indicators](https://legenlee.github.io/rio/components/progress-indicator): `RioLinearProgress`, `RioCircularProgress`
- [Radio button](https://legenlee.github.io/rio/components/radio-button): `RioRadioGroup`, `RioRadio`
- [Scroll fields](https://legenlee.github.io/rio/components/scroll-field): `RioScrollField`
- [Search](https://legenlee.github.io/rio/components/search): `RioSearch`
- [Select](https://legenlee.github.io/rio/components/select): `RioSelect`, `RioSelectOption`
- [Side sheet](https://legenlee.github.io/rio/components/side-sheet): `RioSideSheet`
- [Slider](https://legenlee.github.io/rio/components/slider): `RioSlider`, `RioRangeSlider`
- [Snackbar](https://legenlee.github.io/rio/components/snackbar): `RioSnackbarHost`, `useSnackbar`, `RioSnackbar`
- [Split button](https://legenlee.github.io/rio/components/split-button): `RioSplitButton`
- [Switch](https://legenlee.github.io/rio/components/switch): `RioSwitch`
- [Tabs](https://legenlee.github.io/rio/components/tabs): `RioTabGroup`, `RioTabs`, `RioTab`, `RioTabPanels`, `RioTabPanel`
- [Text field](https://legenlee.github.io/rio/components/text-field): `RioTextField`
- [Time picker](https://legenlee.github.io/rio/components/time-picker): `RioTimePickerDialog`, `RioTimeInput`, `RioTimeScroll`
- [Toolbar](https://legenlee.github.io/rio/components/toolbar): `RioToolbar`
- [Tooltip](https://legenlee.github.io/rio/components/tooltip): `RioTooltip`

`RioOverflowItem` puts content of your own into an overflow menu: in an app bar's trailing buttons, a toolbar, or a button group ([Overflow menu](https://legenlee.github.io/rio/components/toolbar#overflow-menu)).

`RioThemeProvider` gives part of a page a theme of its own, over the page's ([A theme for a part of the page](https://legenlee.github.io/rio/guide/getting-started#a-theme-for-a-part-of-the-page)), `RioLocaleProvider` sets the language for part of a page ([Languages](https://legenlee.github.io/rio/guide/languages)), and the `v-ripple` directive draws the press ripple on an element of your own.

The [docs](https://legenlee.github.io/rio/) start with [Getting started](https://legenlee.github.io/rio/guide/getting-started).

## License

Licensed under the Apache License 2.0.
