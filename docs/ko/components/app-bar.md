<script setup>
import Small from '/demos/components/app-bar/Small.vue';
import Flexible from '/demos/components/app-bar/Flexible.vue';
import ScrollBehavior from '/demos/components/app-bar/ScrollBehavior.vue';
import Search from '/demos/components/app-bar/Search.vue';
import Overflow from '/demos/components/app-bar/Overflow.vue';
</script>

# 앱 바

앱 바는 화면 위에 현재 페이지의 제목과 주요 동작을 표시하는 데 사용됩니다.

## 기본 사용

`headline`에는 제목을, `subtitle`에는 부제목을 지정합니다. `leading` 슬롯에는 메뉴나 뒤로 가기 버튼을, `trailing` 슬롯에는 페이지의 동작을 넣을 수 있습니다.  
`align="center"`를 지정하면 제목을 가운데에 정렬할 수 있습니다.

<Demo column><Small /></Demo>

::: details
<<< @/demos/components/app-bar/Small.vue
:::

제목은 `<h1>` 요소로 그려집니다. 페이지에 다른 `<h1>`이 있다면 `heading-level`로 단계를 바꾸어 다른 heading 요소로 그릴 수 있습니다.  
로고처럼 텍스트가 아닌 제목은 `headline` 슬롯에 넣을 수 있습니다.

## 큰 제목 {#flexible}

`variant`로 제목을 더 크게 표시할 수 있습니다. 제목은 버튼 아래의 줄에 놓이며, 내용이 길면 줄바꿈되어 앱 바의 높이가 함께 늘어나게 됩니다.

- `medium-flexible`: 제목을 크게 보여 줄 때 사용합니다.
- `large-flexible`: 페이지의 제목을 강조할 때 사용합니다.

<Demo column><Flexible /></Demo>

::: details
<<< @/demos/components/app-bar/Flexible.vue
:::

## 스크롤 {#scrolling}

내용이 앱 바 아래로 스크롤되면 앱 바의 배경색이 바뀝니다. `scroll-behavior`로 스크롤할 때의 동작을 고를 수 있습니다.

- `pinned`: 항상 자리를 지킵니다. 기본값입니다.
- `hide`: 아래로 스크롤하면 숨고, 위로 스크롤하면 다시 나타납니다.
- `collapse`: 아래로 스크롤하면 큰 제목이 `small`의 크기로 줄어들고, 맨 위로 돌아오면 다시 커집니다. `medium-flexible`과 `large-flexible`에서 사용할 수 있습니다.

<Demo column><ScrollBehavior /></Demo>

::: details
<<< @/demos/components/app-bar/ScrollBehavior.vue
:::

앱 바는 문서의 스크롤을 따릅니다. 다른 요소의 스크롤을 따르려면 위의 예시처럼 스크롤되는 요소를 `scroll-target`에 따로 넘겨 주세요.

### 배치 {#placement}

앱 바는 스스로 위치를 고정하지 않습니다. 따라서 배치할 때 아래 방법 중 하나로 배치하길 권장드립니다.

- **스크롤되는 요소 위에 놓기**: 위의 예시처럼 세로 플렉스 박스의 첫 줄에 앱 바를, 그 아래에 `flex: 1`로 나머지를 채우는 메인 영역을 놓습니다. 앱 바가 숨거나 줄어들면 그만큼 내용이 넓어집니다.
- **스크롤되는 요소 안에 놓기**: 앱 바를 맨 앞에 놓고 `position: sticky`로 고정합니다.

  ```css
  .app-bar {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
  }
  ```

- **창에 고정하기**: `position: fixed`로 고정하고, 내용이 가려지지 않도록 앱 바의 높이만큼 위쪽 여백을 주세요.

::: warning
`hide`는 CSS의 `translate` 속성으로 앱 바를 움직입니다. 앱 바의 위치는 `translate` 대신 `inset`이나 `transform`으로 지정해 주세요.
:::

## 검색 앱 바 {#search}

`variant="search"`를 지정하고 `search` 슬롯에 [검색](./search.md)을 넣으면 제목 자리에 검색 바를 표시합니다.

<Demo column><Search /></Demo>

::: details
<<< @/demos/components/app-bar/Search.vue
:::

검색 바의 텍스트는 가운데에 놓입니다. 앞쪽에 맞추려면 `align="start"`를 지정해 주세요.

::: info
검색 앱 바는 `headline`과 `subtitle`을 표시하지 않습니다. 필요한 경우 페이지의 제목은 `<h1>` 요소로 따로 넣어 주세요.
:::

## 버튼이 넘칠 경우 {#overflow}

`overflow`를 지정하면 자리가 부족할 때 `trailing`의 뒤쪽 버튼부터 "옵션 더보기" 메뉴로 옮깁니다. 메뉴에서 항목을 선택하면 해당하는 버튼을 누른 것과 같이 동작합니다.  
`max-items`로 화면에 보일 버튼의 최대 개수를 정할 수 있습니다. 아래 예시는 창의 너비가 600px보다 좁으면 "옵션 더보기"를 포함하여 세 개만 보여 줍니다.

<Demo column><Overflow /></Demo>

::: details
<<< @/demos/components/app-bar/Overflow.vue
:::

버튼 대신 다른 항목을 메뉴에 넣는 방법은 [버튼 그룹](./button-group.md#overflow-item)과 같습니다.

> **권장 사항과 다른 점.** Material 3는 제목을 줄이지 말라고 권장합니다. 예시에서는 앱 바의 자리가 부족하면 제목을 먼저 말줄임표로 줄이고, 그래도 부족할 때 버튼을 메뉴로 옮깁니다. 제목이 줄어들지 않게 하려면 좁은 화면에서 `max-items`를 지정해 주세요.

## 접근성 {#accessibility}

앱 바는 `<header>` 요소로, 제목은 `heading-level`에 맞는 제목 요소로 그리므로 스크린 리더 사용자가 제목 사이를 이동하여 페이지의 제목을 찾을 수 있습니다.  
아이콘 버튼에는 동작을 설명하는 `label`을 지정해 주세요.

`collapse`로 줄어든 앱 바에 표시되는 작은 제목은 원래 제목의 사본이며, 스크린 리더는 읽지 않습니다. `headline` 슬롯에는 링크처럼 포커스를 받는 요소를 넣지 말아 주세요.

### 키보드

| 키           | 동작                               |
| ------------ | ---------------------------------- |
| Tab          | 앞쪽 버튼부터 차례로 포커스를 이동 |
| Space, Enter | 포커스한 버튼을 누름               |

`hide`로 숨은 앱 바는 키보드로 포커스하면 다시 나타납니다(Rio의 선택).

## 스펙

Material 3가 규정하는 앱 바 명세입니다.

### 치수

| 요소                   | `small`      | `medium-flexible` | `large-flexible` |
| ---------------------- | ------------ | ----------------- | ---------------- |
| 높이                   | 64px         | 112px             | 120px            |
| 높이(부제목이 있을 때) | 64px         | 136px             | 152px            |
| 제목 타입 스케일       | title-large  | headline-medium   | display-small    |
| 부제목 타입 스케일     | label-medium | label-large       | title-medium     |
| 좌우 여백              | 4px          | 4px               | 4px              |
| 버튼의 터치 영역       | 48px         | 48px              | 48px             |

`search`의 치수는 아래와 같습니다.

| 요소                | 크기                                                        |
| ------------------- | ----------------------------------------------------------- |
| 높이                | 64px                                                        |
| 검색 바 높이        | 56px                                                        |
| 검색 바와 버튼 사이 | 8px                                                         |
| 검색 바 너비        | 버튼 사이의 전체 너비. 312px를 넘으면 312px와 절반 중 큰 값 |

### 색상

| 요소        | 기본                 | 스크롤                      |
| ----------- | -------------------- | --------------------------- |
| 배경        | `surface`            | `surface-container`         |
| 앞쪽 아이콘 | `on-surface`         | `on-surface`                |
| 제목        | `on-surface`         | `on-surface`                |
| 부제목      | `on-surface-variant` | `on-surface-variant`        |
| 뒤쪽 아이콘 | `on-surface-variant` | `on-surface-variant`        |
| 검색 바     | `surface-container`  | `surface-container-highest` |

## 권장 사항

Material 3의 [앱 바 가이드라인](https://m3.material.io/components/app-bars/guidelines)이 권장하는 사용법입니다.

- 제목 뒤에는 현재 페이지의 동작을 하나, 많아도 두 개만 넣어 주세요. 더 많은 동작은 [툴바](./toolbar.md)에 넣어 주세요.
- 가장 중요한 동작은 `filled`나 `tonal` 아이콘 버튼으로 강조할 수 있습니다. 강조한 버튼은 하나만 두세요.
- `small`에는 짧은 제목을 사용하고, 긴 제목은 `medium-flexible`이나 `large-flexible`에서 두 줄 이내로 표시해 주세요.
- 앱 바는 창의 전체 너비를 채우고, 모서리를 둥글게 하지 마세요.
- 검색 앱 바는 검색이 앱의 핵심인 홈 화면에 사용하고, 안내 텍스트에는 "메일 검색"처럼 검색이라는 단어를 넣어 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **그림자**: 스크롤한 앱 바의 위계 토큰은 2단계지만, 스펙의 설명에 따라 그림자 없이 배경색만 바꿉니다.
- **스크롤이 멈출 때**: `hide`는 스크롤한 만큼 움직이며, 도중에 멈추면 `default-effects` 스프링으로 가까운 쪽까지 이동합니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 이동합니다.
- **앞쪽 버튼이 없을 때**: 제목은 앱 바의 가장자리에서 16px 떨어져 시작합니다.
- **검색 바의 너비**: 720px까지만 넓어집니다. `overflow`를 함께 지정하면 검색 바의 자리를 먼저 확보하고 버튼을 메뉴로 옮깁니다.
- **밀도**: 앱 바 안의 아이콘 버튼은 상위 요소의 `--rio-density`를 따르지 않고 기본 크기로 놓입니다.

## API

### `RioAppBar`

`class`, `aria-label` 등 나머지 속성은 앱 바의 루트 요소인 `<header>`에 적용됩니다.

#### Props

| 이름             | 타입                                                           | 기본값     | 설명                                                                                      |
| ---------------- | -------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------- |
| `variant`        | `'small' \| 'medium-flexible' \| 'large-flexible' \| 'search'` | `'small'`  | 앱 바의 종류                                                                              |
| `headline`       | `string`                                                       | -          | 제목                                                                                      |
| `subtitle`       | `string`                                                       | -          | 부제목                                                                                    |
| `align`          | `'start' \| 'center'`                                          | `'start'`  | 제목의 위치. `variant`가 `'search'`이면 검색 바 텍스트의 위치이며, 기본값은 `'center'`.   |
| `headingLevel`   | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                   | `1`        | 제목 요소의 단계                                                                          |
| `scrollBehavior` | `'pinned' \| 'hide' \| 'collapse'`                             | `'pinned'` | 스크롤할 때의 동작                                                                        |
| `scrollTarget`   | `HTMLElement`                                                  | 문서       | 스크롤을 따를 요소                                                                        |
| `scrolled`       | `boolean`                                                      | -          | 스크롤된 색상으로 표시할지 여부. 지정하지 않으면 스크롤을 따름.                           |
| `overflow`       | `boolean`                                                      | `false`    | 자리가 부족한 뒤쪽 버튼을 메뉴로 옮김.                                                    |
| `maxItems`       | `number`                                                       | -          | `overflow`일 때 보이는 뒤쪽 버튼의 최대 개수. 넘으면 "옵션 더보기" 버튼도 이 개수에 포함. |
| `locale`         | `string`                                                       | 앱 언어    | "옵션 더보기" 버튼의 언어                                                                 |
| `messages`       | `Partial<OverflowMessages>`                                    | -          | "옵션 더보기" 버튼의 [메시지](../intro/localization.md#messages)                          |

#### 슬롯

| 이름        | 값                  | 설명                                                                                                                      |
| ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `leading`   | -                   | 제목 앞의 버튼                                                                                                            |
| `headline`  | `{ copy: boolean }` | `headline` 대신 표시할 제목. `collapse`에서는 두 번 그리며, 사본일 때 `copy`가 `true`. 사본에는 `id`를 넣지 마세요.       |
| `subtitle`  | -                   | `subtitle` 대신 표시할 부제목                                                                                             |
| `trailing`  | -                   | 제목 뒤의 버튼                                                                                                            |
| `search`    | -                   | `variant`가 `'search'`일 때의 `RioSearch`                                                                                 |
| `more-icon` | -                   | "옵션 더보기" 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `more`로 등록한 아이콘을 사용. |

## 출처

- Material 3 앱 바: [스펙](https://m3.material.io/components/app-bars/specs), [가이드라인](https://m3.material.io/components/app-bars/guidelines), [접근성](https://m3.material.io/components/app-bars/accessibility)
- 스크롤 동작과 "옵션 더보기" 메뉴: Compose Material 3 [`AppBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt), [`AppBarRow.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarRow.kt)
