---
machineTranslatedFrom: ko
---

<script setup>
import Counter from '/demos/intro/getting-started/Counter.vue';
</script>

# Getting started

Rio is a design library that provides the design system and components of Google's Material 3 Expressive.  
It supports **Node.js 22** and later as its runtime, and **Vue 3.5** and later as its web framework.

## Install

Rio installs in Vue apps that use a bundler, such as Vite or Rsbuild.  
For a Vue app without a bundler, see [CDN installation](#cdn-installation).

### Add to a project

Install it in your Vue project with the command below.

::: code-group

```sh [npm]
npm install @rio-m3e/vue
```

```sh [pnpm]
pnpm install @rio-m3e/vue
```

```sh [yarn]
yarn add @rio-m3e/vue
```

:::

### Install the font {#install-the-font}

By default, Rio uses **Roboto** if it is installed. For the components to display properly, we recommend installing **Roboto**. For more on fonts, see [Customization](./customization.md).

::: code-group

```sh [npm]
npm install @fontsource/roboto
```

```sh [pnpm]
pnpm install @fontsource/roboto
```

```sh [yarn]
yarn add @fontsource/roboto
```

:::

After installing it, add the following to your Vue app's source.

```js
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
```

### Register the Vue plugin

Create the plugin with `createRio()`, then register it with your Vue app.

```js
// main.js
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import App from './App.vue';

const rio = createRio();

createApp(App).use(rio).mount('#app');
```

### Reset styles {#reset-styles}

Browsers give `body` a margin of `8px` by default.  
You can turn on the `reset` option to set the `margin` and `padding` of `html` and `body` to 0.

```js
const rio = createRio({ reset: true });
```

If you use a bundler, you can also import a stylesheet instead of using the option.

```js
import '@rio-m3e/vue/reset.css';
```

::: info
The app's styles written without a CSS layer take precedence over `reset`.  
On the other hand, `reset` overrides styles in a layer before `rio`, such as Tailwind CSS's `base`. If you set the margin of `body` in such a layer, don't use `reset`.
:::

## Use the components {#use-the-components}

Import the components by hand, and use them right away.

```vue
<script setup>
import { ref, computed } from 'vue';
import { RioButton } from '@rio-m3e/vue';

const count = ref(0);
const buttonLabel = computed(
  () => `Pressed ${count.value} ${count.value === 1 ? 'time' : 'times'}!`,
);
</script>

<template>
  <RioButton @click="count++">{{ buttonLabel }}</RioButton>
</template>
```

<Demo><Counter /></Demo>

## CDN installation {#cdn-installation}

For a Vue app without a bundler, add the following to the HTML's `head` block.  
In the CDN URLs, replace the `{released-version}` block with the version you use.

### Install with `importmap`

```html
<meta charset="utf-8" />
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{released-version}/dist/browser/rio-vue.css"
/>
<script type="importmap">
  {
    "imports": {
      "vue": "https://cdn.jsdelivr.net/npm/vue@3.5/dist/vue.esm-browser.prod.js",
      "@rio-m3e/vue": "https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{released-version}/dist/browser/rio-vue.js"
    }
  }
</script>

<script type="module">
  import { createApp, ref } from 'vue';
  import { createRio, RioComponents } from '@rio-m3e/vue';

  createApp().use(createRio()).use(RioComponents).mount('#app');
</script>
```

### Install with `script` tags

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{released-version}/dist/browser/rio-vue.css"
/>
<script src="https://cdn.jsdelivr.net/npm/vue@3.5/dist/vue.global.prod.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{released-version}/dist/browser/rio-vue.global.js"></script>

<script>
  const { createApp, ref } = Vue;
  const { createRio, RioComponents } = RioVue;

  createApp().use(createRio()).use(RioComponents).mount('#app');
</script>
```

### Use the components

```js
import { computed, defineComponent, ref } from 'vue';
import { RioButton } from '@rio-m3e/vue';

export default defineComponent({
  components: { RioButton },
  setup() {
    const count = ref(0);
    const buttonLabel = computed(
      () => `Pressed ${count.value} ${count.value === 1 ? 'time' : 'times'}!`,
    );
    return { count, buttonLabel };
  },
  template: `<RioButton @click="count++">{{ buttonLabel }}</RioButton>`,
});
```

<Demo><Counter /></Demo>

## Server-side rendering

At the plugin level, Rio provides a CSS string with the CSS variables and `color-scheme` written in it.  
In an SSR environment, you can put the stylesheet in the `head` block of the generated HTML, as in the example below.

```js
const rio = createRio({ locale: 'en' });
const head = `<style>${rio.css}</style>`;
```

If you use the `reset` and `utilities` options, their styles are in `rio.css` too.
