# Rio (리오)

Material 3 Expressive의 Vue 구현체입니다.  
[Nozomi](https://github.com/LegenLee/nozomi) 프로젝트의 Vuetify
프레임워크를 대체하기 위해 작성하는 UI 라이브러리입니다.  
문서 페이지는 [여기](https://legenlee.github.io/rio/)를 확인해주시기 바랍니다.

현재 개발 중에 있는 프로젝트입니다. 1.0 출시 전까지는 마이너 버전이 올라갈 때마다 API가 깨질 수 있습니다.

## 목적

> 염병할 구글이 Material Web을 다 만들지도 않고 유지보수 모드로 전환했다! 아, 통탄스럽구나! 구글 특유의 라이브러리 유기가 또 나왔다! 꼴 받아서 도저히 못 참겠다! 내가 만든다!

네, 그렇습니다.

## 면책 조항

Material Design과 Material 3는 Google LLC의 상표입니다. 이 프로젝트는 Google과 아무 관계가 없고 Google이 보증하는 프로젝트도 아닙니다.

## 로드맵

### v0.1

- [x] 기반: 색(material-color-utilities 사용), 고도, 모션, 모양, 타이포그래피, 상태
- [x] 버튼
- [x] 아이콘 버튼
- [x] 스위치

### v0.2

- [x] 버튼 그룹
- [x] 분할 버튼
- [x] 예제가 있는 문서 사이트

### v0.3

- [x] 메뉴 (하위 메뉴 포함)
- [x] 툴팁
- [x] 다이얼로그

### v0.4

- [x] 체크박스와 라디오 버튼
- [x] 텍스트 필드

### v0.5

- [x] 링크 버튼
- [x] 셀렉트
- [x] 날짜 선택기
- [x] 시간 선택기

### v0.6 (폼 제어)

- [x] 스위치의 폼 값
- [x] 슬라이더
- [x] 스크롤 시간 선택기
- [x] 날짜 범위 선택기
- [x] 칩
- [x] 리스트, 리스트 항목
- [x] 로딩 진행 바
- [x] 로딩 표시 (Shape morph)
- [x] 스크롤 필드

### v0.6.3

- [x] 아이콘
- [x] 언어별 줄 높이와 가변 글꼴 축

### v0.7 (레이아웃)

- [x] 앱 바
- [x] FAB
- [x] 네비게이션 서랍 + 하단 네비게이션 바
- [x] 네비게이션 버튼 (레일)
- [x] 카드
- [x] 시트
- [x] 툴바
- [x] 전체화면 다이얼로그 (날짜 선택기, 기본 다이얼로그)
- [x] 탭
- [x] 스낵바
- [x] 뱃지
- [x] 검색 (다들 자체 구현하던데 필요할까)
- [x] 구분선

### v0.8

- [x] 밀도 (Density)
- [x] 테마 제공자 (Vue)

### v0.9

- [x] 캐러셀

### v0.10

- [x] 거지같이 짠 소스 손보기 & 리팩터링

### 다음 버전 (아마도?)

- [ ] 뭔가 해야 함
- [ ] 뭔가 까먹은 거 구현해야 함
- [ ] React, Svelte 지원

## 설치

Rio는 **Vue 3.5 이상**을 지원합니다.  
`@rio-m3e/vue` 설치 시 `@rio-m3e/core`, `@rio-m3e/styles`, `@rio-m3e/tokens` 이 종속성으로 설치되어 `createMorph`나 `colorVar` 등 앱에서 사용할 수 있는 토큰 및 코어 함수를 re-export합니다.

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
  href="https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{버전}/dist/browser/rio-vue.css"
/>
<script src="https://cdn.jsdelivr.net/npm/vue@3.5/dist/vue.global.prod.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@rio-m3e/vue@{버전}/dist/browser/rio-vue.global.js"></script>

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

## Vue 플러그인 등록

`createRio()`로 초기화한 뒤 Vue 플러그인으로 등록합니다.

```js
// main.js
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import App from './App.vue';

const rio = createRio({
  theme: { sourceColor: '#6750a4' }, // 시스템 설정을 따라 라이트·다크 전환
  locale: 'ko', // 언어를 고정할 때 채움, 없으면 페이지의 <html lang>, 그다음 브라우저 언어
});

createApp(App).use(rio).mount('#app');
```

## 글꼴

Rio의 기본 글꼴을 **Roboto**를 사용합니다. 컴포넌트의 원활한 표시를 위해 **Roboto**를 설치하시길 권장드립니다.

```sh
pnpm add @fontsource/roboto
```

설치 후 Vue 어플리케이션 생성 소스에 아래의 내용을 추가합니다.

```js
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
```

## 아이콘

Rio는 아이콘을 제공하지 않습니다.  
공식적으로 `Material Design Icons`, `Material Symbols`을 지원합니다. 사용 방법은 아래와 같습니다.

### Material Design Icons (SVG)

아래의 명령어로 아이콘을 설치합니다.

```
pnpm add @mdi/js
```

설치 후 아래와 같이 플러그인에 아이콘을 등록합니다.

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

아이콘을 직접 그릴 경우 Vue SFC에서 아래와 같이 작성합니다.  
별칭으로 등록한 아이콘은 `alias` prop에 별칭을 넣으면 그려집니다(`<RioIcon alias="check" />`).

```vue
<script setup>
import { mdiHeart, mdiHeartOutline } from '@mdi/js';
import { RioButton, RioIcon, RioIconButton, RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const favorite = ref(false);
const wifi = ref(true);
</script>

<template>
  <RioButton variant="tonal">저장</RioButton>

  <RioIconButton v-model="favorite" label="즐겨찾기에 추가" toggle variant="standard">
    <RioIcon :icon="{ type: 'svg', path: mdiHeartOutline }" />
    <template #selected-icon>
      <RioIcon :icon="{ type: 'svg', path: mdiHeart }" />
    </template>
  </RioIconButton>

  <label><RioSwitch v-model="wifi" /> Wi-Fi</label>
</template>
```

### Material Symbols

아래의 내용을 `index.html` 의 `head` 블록에 추가합니다.

```html
<!-- 전체 아이콘 -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&display=block"
/>

<!-- 필요한 아이콘만 -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:FILL@0..1&icon_names=arrow_back,arrow_drop_down,arrow_right,calendar_today,check,chevron_left,chevron_right,close,drag_handle,edit,favorite,keyboard,keyboard_arrow_down,menu,menu_open,more_vert,schedule,search,swipe_vertical&display=block"
/>
```

아래와 같이 플러그인에 아이콘을 등록합니다.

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

전역 스타일시트에 아래의 내용을 추가합니다.

```css
.material-symbols-outlined.material-symbols-filled {
  font-variation-settings: 'FILL' 1;
}
```

아이콘을 직접 그릴 경우 Vue SFC에서 아래와 같이 작성합니다.  
`icon` prop에 이름을 넣으면 `resolve`가 그 이름의 아이콘을 그리고(`<RioIcon icon="favorite" />`), 이름 뒤에 `-filled`를 붙이면 채운 아이콘을 그립니다(`<RioIcon icon="favorite-filled" />`). 별칭으로 등록한 아이콘은 `alias` prop으로 그립니다.

```vue
<script setup>
import { RioButton, RioIcon, RioIconButton, RioSwitch } from '@rio-m3e/vue';
import { ref } from 'vue';

const favorite = ref(false);
const wifi = ref(true);
</script>

<template>
  <RioButton variant="tonal">저장</RioButton>

  <RioIconButton v-model="favorite" label="즐겨찾기에 추가" toggle variant="standard">
    <RioIcon icon="favorite" />
    <template #selected-icon>
      <RioIcon icon="favorite-filled" />
    </template>
  </RioIconButton>

  <label><RioSwitch v-model="wifi" /> Wi-Fi</label>
</template>
```

## CSS 종속 계층

Rio의 스타일은 `rio` 아래의 종속 계층(Cascade layer)에 있습니다. 따라서 계층 바깥에 있는 스타일이 Rio의 스타일을 덮어쓸 수 있습니다.  
`reset.css` 등 전역 스타일시트가 Rio의 스타일을 덮어쓰는 걸 방지하려면 해당 스타일시트를 계층으로 감싸 Rio의 계층보다 앞에 배치해야 합니다.  
자세한 내용은 [여기](https://legenlee.github.io/rio/guide/getting-started#rio-s-css-and-the-app-s)를 확인해 주시기 바랍니다.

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

아래의 예시처럼 `index.html`의 `head` 블록 상단에 `style`로 선언하길 권장합니다.

```html
<head>
  <style>
    @layer reset, rio;
  </style>
</head>
```

### Tailwind CSS 4.3 통합

Rio는 Tailwind CSS 4.3과 통합할 수 있는 스타일시트를 제공합니다.  
아래의 예시처럼 전역으로 import 하는 스타일시트에 `@rio-m3e/vue/tailwind.css` 를 추가하여 테마 토큰을 통합할 수 있습니다.  
[위의 예시](#css-종속-계층)처럼 기존에 사용하던 전역 스타일시트는 아래의 예시처럼 `base` 레이어로 옮겨두시길 권장합니다.

```css
/* style.css */
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';

/* 기존에 사용하던 reset 스타일이 있었다면 여기에 작성 */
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

CSS 계층은 `index.html`의 `head` 블록 상단에 아래처럼 작성합니다.

```html
<head>
  <style>
    @layer theme, base, rio, components, utilities;
  </style>
</head>
```

## 컴포넌트 목록

실제 동작하는 컴포넌트 예시와 API, 사양 등을 확인하려면 [여기](https://legenlee.github.io/rio/components/button)를 확인해주세요.

## 개발

### 개발 환경 세팅

[Node.js](https://nodejs.org) v24 이상에서 구동 및 빌드가 가능하며 에디터로 [Visual Studio Code](https://code.visualstudio.com/)를 권장합니다.  
패키지 매니저는 pnpm 11을 사용합니다.

### Visual Studio Code 필수 확장 프로그램

- [Vue](https://marketplace.visualstudio.com/items?itemName=Vue.volar)
- [Oxc](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) (포매터와 린터)

### 명령어

```sh
pnpm install
pnpm exec playwright install chromium   # 처음 한 번만 실행
pnpm dev                                # playground
pnpm test --run
```

작업 브랜치는 `dev`이고, PR도 `dev`로 받고 있습니다. 규칙은 [docs/conventions.md](/docs/conventions.md)에, M3E를 어떻게 읽고 옮겼는지는 [docs/foundations.md](/docs/foundations.md)에 있습니다. 해당 문서는 영어로 작성합니다.

## Material Color Utilities 관련

> **새끼… 기열!!**  
> 아, 이 무슨 경우란 말인가! 감히 확장자도 달지 않은 채 자진입대를 감행한 기열 오도九글 때문에 노오도 해병이 악기바리를 거부하는 찐빠가 벌어지고야 말았다([#195](https://github.com/material-foundation/material-color-utilities/issues/195))!  
> "악!! 혹시 해병스크립트(싸제 말로 자바스크립트) 확장자를 붙여서 자진입대 하시려던 것인지 여쭤봐도 되는 의중을 확인하는 것에 허락을 구하는 것을 고려해도 되겠습니까?!?!"  
> 지금부터 이 새끼의 라이브러리에 장난(싸제 말로 번들링)을 실시한다!!  
> **악!!**

네, 그렇습니다.

## 왜 이름이 (츠카츠키) 리오인가요

> 내 마음이다! 내가 내 프로젝트에 리오라고 붙이는 게 뭐가 불만이냐! 꼴 받으면 내 프로젝트 포크해서 이름 바꿔서 내도 된다!

네, 그렇습니다.

## 라이선스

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

`@rio-m3e/tokens`에는 Google LLC의 [material-color-utilities](https://github.com/material-foundation/material-color-utilities)(Apache License 2.0)가 번들되어 있습니다. [NOTICE](https://github.com/LegenLee/rio/blob/main/NOTICE)를 참고해주시기 바랍니다.

## README 번역

- [English](/README.md)
- [Korean / 한국어](/i18n/README.ko.md)
