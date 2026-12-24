<script setup>
import Counter from '/demos/intro/getting-started/Counter.vue';
</script>

# 시작하기

Rio는 Google의 Material 3 Expressive 디자인 시스템과 컴포넌트를 제공하는 디자인 라이브러리입니다.  
런타임은 **Node.js 22** 이상 버전, 웹 프레임워크는 **Vue 3.5** 이상 버전을 지원합니다.

## 설치

Rio는 Vite, Rsbuild와 같은 번들러를 사용하는 Vue 앱에 설치할 수 있습니다.  
번들러가 없는 Vue 앱은 [CDN 설치](#cdn-installation)를 확인해 주세요.

### 프로젝트에 추가

Vue 프로젝트에 아래의 명령어를 입력하여 설치해 주세요.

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

### 글꼴 설치 {#install-the-font}

Rio는 기본적으로 **Roboto**가 설치되었다면 **Roboto**를 사용합니다. 컴포넌트의 원활한 표시를 위해 **Roboto**를 설치하시길 권장드립니다. 글꼴에 대한 자세한 내용은 [사용자 지정](./customization.md)을 확인해 주세요.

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

설치 후 Vue 앱 소스에 아래의 내용을 추가합니다.

```js
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
```

### Vue 플러그인 등록

`createRio()`로 플러그인을 만든 뒤 Vue 앱에 등록해 주세요.

```js
// main.js
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import App from './App.vue';

const rio = createRio();

createApp(App).use(rio).mount('#app');
```

## 컴포넌트 사용 {#use-the-components}

컴포넌트를 수동으로 import하여 바로 사용하실 수 있습니다.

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

## CDN 설치 {#cdn-installation}

번들러가 없는 Vue 앱의 경우 HTML의 `head` 블록에 아래의 내용을 추가해 주세요.  
CDN 주소의 `{released-version}` 블록은 사용하실 버전을 작성해 주세요.

### `importmap`으로 설치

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

### `script` 태그로 설치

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

### 컴포넌트 사용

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

## 서버 사이드 렌더링

Rio는 플러그인 레벨에서 CSS 변수와 `color-scheme`가 작성된 CSS 문자열을 제공합니다.  
SSR 환경에서 생성될 HTML의 `head` 블록에 아래의 예시처럼 스타일시트를 넣을 수 있습니다.

```js
const rio = createRio({ locale: 'en' });
const head = `<style>${rio.css}</style>`;
```
