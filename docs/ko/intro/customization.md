<script setup>
import NestedTheme from '/demos/intro/customization/NestedTheme.vue';
import StaticColors from '/demos/intro/customization/StaticColors.vue';
import Icons from '/demos/intro/customization/Icons.vue';
</script>

# 사용자 지정

Rio는 Material 3의 시드 색상 기반 테마 기능을 지원하며, 이를 통해 개발자가 원하는 글꼴과 아이콘을 지정할 수 있습니다.

## 테마

`createRio()` 플러그인 초기화 함수에서 앱 테마를 변경할 수 있습니다.

### 시드 색상 변경

Material 3는 시드 색상을 기반으로 한 색상 팔레트 생성을 지원하며, 팔레트는 시드 색상의 톤으로 생성됩니다.  
테마 시드 색상을 변경하려면 초기화 함수를 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    sourceColor: '#5cffd1', // hex 색상
  },
});
```

### 역할 색상 변경

Material 3 역할 색상을 변경하려면 아래와 같이 작성해 주세요.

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

### 사용자 색상 추가 {#adding-custom-colors}

Material 3 색상 이외에도 사용자 색상을 추가하려면 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    // 사용할 색상을 `staticColors` 블록에 추가
    staticColors: {
      success: '#2e7d32',
      // 시드 색상을 섞지 않으려면 `harmonize`를 `false`로
      warning: {
        color: '#ffcc00',
        harmonize: false,
      },
    },
  },
});
```

추가한 사용자 색상은 `color` prop을 받는 컴포넌트와 생성된 CSS 변수에서 사용할 수 있습니다.

<<< @/demos/intro/customization/StaticColors.vue

<Demo><StaticColors /></Demo>

### 색상 사용 {#using-colors}

앱에서 만든 요소에 테마의 색상을 사용하려면 `--rio-color-<role>` 변수를 지정해 주세요.  
사용하는 색상은 자동으로 라이트/다크 모드에 맞게 변경됩니다.

```css
.notice {
  color: var(--rio-color-on-primary-container);
  background: var(--rio-color-primary-container);
}
```

`createRio()`의 `utilities` 옵션에서 `color`를 켜면 `bg-<role>`, `text-<role>` 클래스로 색상을 지정할 수 있습니다. `staticColors`로 추가한 색상도 지원합니다.  
`bg-<role>`은 배경뿐만 아니라 그 위의 텍스트 색상도 같이 변경합니다. 필요한 경우 별도의 `text-<role>`을 클래스에 추가해 주세요.

```js
createRio({ utilities: { color: true } });
```

```html
<div class="bg-primary-container">...</div>
<p class="text-on-surface-variant">...</p>
```

::: warning
색상 유틸리티 클래스에는 `background`와 `surface-variant`에 대응하는 클래스가 없습니다. 색상이 같은 `bg-surface`와 `bg-surface-container-highest`를 사용해 주세요.
:::

유틸리티 클래스의 우선순위와 주의할 점은 [`utilities`](#utilities-options)를 확인해 주세요.

Tailwind CSS 4를 사용한다면 `tailwindcss`보다 먼저 `@rio-m3e/vue/tailwind.css` 스타일시트를 불러온 뒤, `bg-primary-container`처럼 역할의 이름으로 색상을 지정할 수 있습니다.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

```html
<div class="bg-primary-container text-on-primary-container">...</div>
```

::: warning
Tailwind CSS와 `utilities`의 `color`는 함께 사용하지 마세요. 이름이 같은 Tailwind의 `bg-<role>`은 배경만 지정하지만, Rio의 클래스가 글자의 색상까지 바꿉니다. `utilities: true`도 `color`를 포함합니다.
:::

JavaScript에서는 `colorVar()`로 역할의 변수 이름을 가져올 수 있으며, 상수 `COLOR_ROLES`로 전체 역할 목록을 가져올 수 있습니다.

```js
import { COLOR_ROLES, colorVar } from '@rio-m3e/vue';

colorVar('onPrimaryContainer'); // '--rio-color-on-primary-container'
COLOR_ROLES; // ['background', 'onBackground', 'surface', …]
```

`staticColors`로 추가한 색상은 `colorVar()`에 넣을 수 없습니다. `--rio-color-success`처럼 변수의 이름을 직접 사용해 주세요.

```js
const primary = `var(${colorVar('primary')})`; // 'var(--rio-color-primary)'
const success = 'var(--rio-color-success)';
```

### 색상 변형, 대비

Rio는 2025년 Material 3 색상 변형 중 `tonal-spot`, `vibrant`, `neutral`, `expressive`를 지원하며, 기본으로 `tonal-spot`을 사용합니다.  
색상 변형과 대비를 변경하려면 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    variant: 'expressive',
    contrast: 0.5,
  },
});
```

### 글꼴 {#fonts}

기본으로 지정된 Roboto 말고 Noto Sans, Pretendard 같은 별도의 앱 글꼴을 사용하려면 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

const typeface = "'Noto Sans KR', sans-serif";

createRio({
  theme: {
    typefaces: {
      brand: typeface, // display, headline, title-large까지의 글꼴을 변경
      plain: typeface, // title-medium부터 body, label까지의 글꼴을 변경
    },
  },
});
```

Roboto Flex나 Google Sans Flex 같은 가변 글꼴을 사용하려면 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

const typeface = "'Roboto Flex', 'Roboto', 'Noto Sans', sans-serif";

createRio({
  theme: {
    typescale: 'variable',
    typefaces: {
      brand: typeface, // display, headline, title-large까지의 글꼴을 변경
      plain: typeface, // title-medium부터 body, label까지의 글꼴을 변경
    },
  },
});
```

### 다크 모드

Rio의 다크 모드 전환은 기본적으로 CSS의 `color-scheme`를 따릅니다.  
테마 전환을 제한하려면 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    // 라이트만 지정하려면 `"light"`, 다크만 지정하려면 `"dark"`, 시스템 설정을 따르려면 `"light dark"`
    colorScheme: 'dark',
  },
});
```

앱에서 직접 다크 모드를 전환하려면 아래와 같이 작성해 주세요.

```js
// theme.js
import { ref, computed } from 'vue';

// dark를 Vue 컴포넌트에 import하여 직접 변경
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

### 중첩 테마 {#nested-themes}

Rio는 `RioThemeProvider` 컴포넌트로 특정 요소에만 색상을 변경하거나 다크 모드를 끄는 등 별도의 테마를 부여하는 기능을 제공합니다.

<<< @/demos/intro/customization/NestedTheme.vue

<Demo><NestedTheme /></Demo>

`RioThemeProvider`는 기본적으로 앱의 테마를 상속합니다. 그러나 `createRio()`에 `theme`를 넘기지 않았다면 대부분의 경우 Provider에 `sourceColor`를 지정해야 합니다.

## 아이콘 {#icons}

Rio는 아이콘을 기본적으로 제공하지 않습니다. 대신 SVG 또는 폰트 아이콘을 추가할 수 있는 API를 제공하고 있습니다.  
대부분의 아이콘 라이브러리를 추가하여 사용하실 수 있으나, 동작이 확인된 `Material Design Icons`, `Material Symbols`를 추가하여 사용하길 권장드립니다.

### Material Design Icons (SVG)

아래의 명령어로 아이콘을 설치합니다.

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

설치 후 아래와 같이 플러그인에 아이콘을 등록합니다.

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
// Rio에서 내부적으로 사용하는 아이콘 별칭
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

아이콘을 직접 그릴 경우 Vue SFC에서 아래와 같이 작성합니다.

<<< @/demos/intro/customization/Icons.vue

<Demo><Icons /></Demo>

### Material Symbols

아래의 내용을 `index.html`의 `head` 블록에 추가합니다.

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
  // 별칭과 RioIcon의 `icon`에 넣은 문자열을 아이콘으로 그릴 수 있게.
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

전역 스타일시트에 아래의 내용을 추가합니다.

```css
.material-symbols-outlined.material-symbols-filled {
  font-variation-settings: 'FILL' 1;
}
```

아이콘을 직접 그릴 경우 Vue SFC에서 아래와 같이 작성합니다.  
`icon` prop에 이름을 넣어 아이콘을 그릴 수 있습니다.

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

옵션은 일반 값 말고도 ref나 getter 함수로도 넘길 수 있습니다.

#### 파라미터

- `RioOptions`

| 옵션             | 타입                              | 기본값                             | 설명                                                                                                                               |
| ---------------- | --------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `theme`          | `object \| false`                 | 기본 테마                          | 앱 테마([`theme`](#theme-options) 참고). 지정하지 않으면 모든 옵션이 기본값인 테마를, `false`면 테마를 쓰지 않음.                  |
| `reset`          | `boolean`                         | `false`                            | `html`과 `body`의 `margin`과 `padding`을 없앰([시작하기](./getting-started.md#reset-styles) 참고).                                 |
| `utilities`      | `object \| boolean`               | `false`                            | 앱의 요소에 쓰는 유틸리티 클래스([`utilities`](#utilities-options) 참고). `true`면 이후 버전에 추가되는 것까지 모든 클래스를 추가. |
| `locale`         | `string`                          | 문서 언어 → 브라우저 언어 → `'en'` | 앱 언어. `'ko'`, `'en-GB'` 같은 언어 태그                                                                                          |
| `fallbackLocale` | `string`                          | `'en'`                             | Rio에 메시지가 없는 언어일 때 대신 쓸 언어                                                                                         |
| `messages`       | `Record<string, PartialMessages>` | -                                  | 언어 태그별 메시지. Rio에 없는 언어를 추가하거나 Rio의 메시지를 변경.                                                              |
| `icons`          | `object`                          | -                                  | 앱 아이콘([`icons`](#icons-options) 참고)                                                                                          |

#### 반환 타입

- `RioPlugin`

| 속성           | 타입       | 설명                                                                                                                                 |
| -------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `install(app)` | `Function` | `app.use()`가 호출하는 설치 함수                                                                                                     |
| `css`          | `string`   | 서버 렌더링용 스타일시트. 테마와 `reset`, `utilities`의 스타일이 들어 있음. `theme: false`이고 둘 다 사용하지 않으면 빈 문자열로 옴. |

### `theme` {#theme-options}

| 옵션             | 타입                                                               | 기본값                 | 설명                                                                                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sourceColor`    | `string`                                                           | `'#6750a4'`            | 입력한 시드 색상(`#rgb`, `#rrggbb`)을 기반으로 각 역할 색상 팔레트 생성.                                                                                                                                                |
| `keyColors`      | `{ primary?: string, … }`                                          | `sourceColor`에서 파생 | 생성된 색상 팔레트에서 `primary`, `secondary`, `tertiary`, `neutral`, `neutralVariant`, `error` 역할 색상을 제공.                                                                                                       |
| `staticColors`   | `Record<string, string \| { color: string, harmonize?: boolean }>` | -                      | 사용자가 추가하는 색상. `--rio-color-<name>`, `--rio-color-on-<name>`, `--rio-color-<name>-container`, `--rio-color-on-<name>-container` 변수를 생성. `harmonize`가 `true`면 시드 색상으로 조금 물들며 기본값은 `true`. |
| `variant`        | `'tonal-spot' \| 'vibrant' \| 'neutral' \| 'expressive'`           | `'tonal-spot'`         | 색상 변형                                                                                                                                                                                                               |
| `contrast`       | `number`                                                           | `0`                    | 색상 대비. `-1`(낮음)부터 시작하여 `0`(표준), `1`(높음) 사이까지의 값을 받음.                                                                                                                                           |
| `colorScheme`    | `'light dark' \| 'light' \| 'dark' \| false`                       | `'light dark'`         | 라이트/다크 모드. root에 CSS `color-scheme`를 추가. `false`면 추가하지 않음.                                                                                                                                            |
| `typefaces`      | `{ brand?: string, plain?: string }`                               | Roboto                 | 글꼴(`font-family` 값). `brand`는 display, headline, title-large, `plain`은 title-medium부터 body, label까지의 글꼴. `typescale: 'variable'`이면 기본값은 Roboto Flex.                                                  |
| `typescale`      | `'static' \| 'variable'`                                           | `'static'`             | 타입 스케일. `variable`로 지정할 경우 기본 글꼴은 Roboto Flex, 자간은 0, 강조된 title-medium과 title-small, label의 굵기가 600으로 변경됨.                                                                              |
| `languageHeight` | `'small' \| 'medium' \| 'large' \| 'extra-large'`                  | 앱 언어를 따름         | 문자 높이에 맞춘 줄 높이. 라틴, 그리스, 키릴, 히브리 문자는 `small`, 베트남어와 한글, 한자, 가나, 아랍, 타이 문자 등 대부분은 `medium` 등                                                                               |
| `motion`         | `'expressive' \| 'standard'`                                       | `'expressive'`         | 모션 스킴. `'standard'`는 튀지 않는 스프링 모션을 제공.                                                                                                                                                                 |
| `shapes`         | `{ medium?: number, … }`                                           | -                      | 모서리 반경 단계별 크기(px). 단계는 `extra-small`, `small`, `medium`, `large`, `large-increased`, `extra-large`, `extra-large-increased`, `extra-extra-large`.                                                          |

### `utilities` {#utilities-options}

앱의 요소에 Rio의 스타일을 적용하는 유틸리티 클래스입니다. `true`로 지정한 유틸리티만 추가됩니다.

| 옵션         | 타입      | 기본값  | 클래스                                                | 설명                                                                      |
| ------------ | --------- | ------- | ----------------------------------------------------- | ------------------------------------------------------------------------- |
| `typography` | `boolean` | `false` | `typography-<style>`, `typography-emphasized-<style>` | 글꼴과 자간([타이포그래피](../styles/typography.md#utility-classes) 참고) |
| `elevation`  | `boolean` | `false` | `elevation-0` ~ `elevation-5`                         | 그림자([위계](../styles/elevation.md#utility-classes) 참고)               |
| `rounded`    | `boolean` | `false` | `rounded-<step>`                                      | 모서리([모서리 둥글기](../styles/corner-radius.md#utility-classes) 참고)  |
| `color`      | `boolean` | `false` | `bg-<role>`, `text-<role>`                            | 배경과 글자의 색상([색상 사용](#using-colors) 참고)                       |

클래스는 테마의 변수를 사용하므로 `RioThemeProvider` 안에서는 Provider의 테마를 따릅니다.  
앱의 인라인 스타일과 CSS 레이어 없이 작성한 스타일은 유틸리티 클래스보다 우선합니다.

::: warning
유틸리티 클래스는 Rio의 컴포넌트에서 `variant`, `shape`, `size`, `color`로 지정되는 스타일을 덮을 수 있습니다. 따라서 컴포넌트에는 유틸리티 클래스를 사용하지 않는 것을 권장합니다.
:::

### `icons` {#icons-options}

| 옵션      | 타입                                                 | 설명                                                                             |
| --------- | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| `aliases` | `Partial<Record<IconAlias, RioIconValue \| string>>` | Rio의 컴포넌트 또는 앱 개발자가 별칭으로 등록된 아이콘을 그릴 때 사용.           |
| `resolve` | `(name: string) => RioIconValue \| undefined`        | 들어온 이름을 아이콘으로 바꿈. `RioIcon`의 `icon`에 넣은 문자열도 이름으로 취급. |

#### 파라미터

- `RioIconValue`

| 형태                                    | 설명                                                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `{ type: 'svg', path, viewBox? }`       | SVG path 데이터(`@mdi/js` 등). `path`는 문자열이나 문자열 배열이며, `viewBox`의 기본값은 `'0 0 24 24'`. |
| `{ type: 'ligature', name, className }` | 아이콘 글꼴의 합자(Material Symbols). `className`은 아이콘 글꼴을 적용하는 클래스.                      |
| `{ type: 'class', className }`          | 아이콘 글꼴 스타일시트가 그리는 클래스(`'mdi mdi-home'` 등)                                             |
| Vue 컴포넌트                            | 컴포넌트를 그대로 그림.                                                                                 |

### 별칭(`IconAlias`)

::: info
`previous`, `next`, `submenu`, `collapse-rail`, `back` 별칭으로 그린 아이콘은 가장 가까운 상위 요소의 `dir`이 `rtl`일 때 좌우가 반전됩니다. 이 점을 유의하여 왼쪽에서 오른쪽 방향의 아이콘을 등록해 주세요.
:::

| 별칭                           | 쓰이는 곳                                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `dropdown`                     | `RioSelect`의 화살표, 메뉴가 있는 `RioFilterChip`의 화살표, `RioDatePicker`, `RioDatePickerDialog`의 월-연도 펼치기 화살표 버튼   |
| `previous`, `next`             | `RioDatePicker`, `RioDatePickerDialog`의 이전 달, 다음 달 화살표 버튼                                                             |
| `edit`, `calendar`             | `RioDatePickerDialog`, `RioDateRangePickerDialog`의 직접 입력 전환, 달력 전환 버튼, `RioDatePicker`의 달력 버튼                   |
| `keyboard`, `clock`, `swipe`   | `RioTimePickerDialog`의 직접 입력 전환, 다이얼 전환, 스크롤 필드 전환, `RioTimeScroll`은 직접 입력 전환, 스와이프                 |
| `remove`                       | `RioInputChip`과 제거할 수 있는 `RioFilterChip`의 제거 버튼                                                                       |
| `menu`                         | `RioSplitButton`의 메뉴 버튼                                                                                                      |
| `check`                        | 선택된 `RioFilterChip`과 `RioInputChip`의 체크 표시                                                                               |
| `submenu`                      | 하위 메뉴가 있는 항목의 화살표                                                                                                    |
| `close`                        | 전체 화면 `RioDialog`, `RioDatePickerDialog`와 `RioSideSheet`, `RioSnackbar`, `RioFabMenu`의 닫기 버튼, `RioSearch`의 지우기 버튼 |
| `expand-rail`, `collapse-rail` | `RioNavigationRail`을 펼치고 접는 메뉴 버튼                                                                                       |
| `more`                         | 오버플로 메뉴를 여는 버튼                                                                                                         |
| `search`, `back`               | `RioSearch`의 아이콘과 검색 뷰의 뒤로 버튼, `RioSideSheet`의 뒤로 버튼                                                            |
| `reorder`                      | 순서를 바꿀 수 있는 목록 항목의 손잡이                                                                                            |
| `collapse-sheet`               | Standard `RioBottomSheet`의 접기 버튼                                                                                             |
