<script setup>
import Basic from '/demos/components/search/Basic.vue';
import FullScreen from '/demos/components/search/FullScreen.vue';
import Disabled from '/demos/components/search/Disabled.vue';
</script>

# 검색

검색은 검색 바를 눌러 검색 뷰를 열고, 입력한 검색어의 제안이나 결과를 보여 주는 데 사용됩니다.

## 기본 사용

검색어는 `v-model`에, 검색 뷰의 열림 상태는 `v-model:open`에 연결됩니다.  
기본 슬롯에는 검색 뷰에 보여 줄 제안이나 결과를 넣습니다. 보통 `RioList`를 사용합니다.  
Enter를 누르면 `search` 이벤트가 검색어와 함께 발생합니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/search/Basic.vue
:::

검색어를 제출해도 검색 뷰는 닫히지 않습니다. 결과를 검색 뷰 안에 보여 주거나, 예시처럼 `open`을 `false`로 바꿔 닫을 수 있습니다.

::: info
검색, 뒤로 가기, 지우기 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `search`, `back`, `close`로 등록하거나 `leading`, `back-icon`, `clear-icon` 슬롯에 넣어 주세요.
:::

## 레이아웃 {#layout}

`layout`으로 검색 뷰가 열리는 방식을 고를 수 있습니다.

- `adaptive`: 창의 너비가 600px보다 좁으면 `full-screen`으로, 넓으면 `docked`로 엽니다. 기본값입니다.
- `docked`: 검색 바의 자리에서 그 아래로 제안이나 결과를 펼칩니다.
- `full-screen`: 창 전체를 덮습니다.

## 버튼 추가 {#slots-example}

`leading` 슬롯에는 검색 아이콘 대신 메뉴 버튼 등을, `trailing` 슬롯에는 음성 검색 버튼이나 프로필 사진 등을 넣을 수 있습니다.  
`trailing`의 내용은 검색 바와 검색 뷰에 모두 표시됩니다.

<Demo><FullScreen /></Demo>

::: details
<<< @/demos/components/search/FullScreen.vue
:::

## 앱 바에서 사용 {#app-bar}

페이지 위에 검색 바를 두려면 [앱 바](./app-bar.md#search)의 `search` 슬롯에 넣어 주세요.

## 비활성화

`disabled`를 지정하면 검색 바를 눌러도 검색 뷰가 열리지 않습니다.  
`leading`과 `trailing` 슬롯에 넣은 버튼은 비활성화되지 않습니다. 필요한 경우 버튼에도 `disabled`를 지정해 주세요.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/search/Disabled.vue
:::

## 접근성 {#accessibility}

`placeholder`는 화면에 보이는 안내 텍스트이자 스크린 리더가 읽는 검색의 이름입니다. "메일 검색"처럼 무엇을 검색하는지 알 수 있게 지정해 주세요.

검색 바는 대화상자를 여는 버튼으로 읽고, 검색 뷰는 검색 영역이 있는 대화상자로 읽습니다. 제안이나 결과가 나타나면 스크린 리더가 "아래에 제안이 있습니다"라고 알려 줍니다.

### 키보드

| 키           | 동작                                               |
| ------------ | -------------------------------------------------- |
| Tab          | 검색 바와 버튼 사이, 검색 뷰 안의 요소 사이를 이동 |
| Space, Enter | 검색 바에서 검색 뷰를 엶                           |
| Enter        | 입력란에서 검색어를 제출                           |
| ↑ ↓          | 입력란과 제안이나 결과 사이를 이동                 |
| Escape       | 검색 뷰를 닫음                                     |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 검색 바에서 ↓를 눌러도 검색 뷰가 열립니다.
- 검색어를 제출하면 포커스가 입력란에서 제안이나 결과로 옮겨집니다. 휴대폰에서는 화면 키보드가 닫힙니다.
- 검색 뷰를 닫으면 열기 전에 포커스가 있던 요소로 되돌립니다.

> **권장 사항과 다른 점.** Material 3는 검색 뷰의 첫 번째 요소에 포커스를 두라고 권장하나, 이는 보통 뒤로 가기 버튼입니다. Rio는 바로 입력할 수 있도록 입력란에 포커스를 둡니다.

## 스펙

Material 3가 규정하는 검색 명세입니다. 스펙이 권장하는 `contained` 스타일만 제공합니다.

### 치수

| 요소                              | 크기                        |
| --------------------------------- | --------------------------- |
| 검색 바 높이                      | 56px                        |
| 검색 바 너비                      | 360~720px                   |
| 아이콘                            | 24px                        |
| 버튼의 터치 영역                  | 48px                        |
| 검색 바 가장자리와 버튼 사이      | 4px                         |
| 텍스트 타입 스케일                | body-large                  |
| `docked` 검색 바와 결과 사이      | 2px                         |
| `docked` 결과의 모서리            | 12px                        |
| `docked` 검색 뷰의 높이           | 240px부터 창 높이의 2/3까지 |
| `full-screen` 검색 바의 좌우 여백 | 12px                        |

> **스펙과 다른 점.** 검색 바의 너비는 360px 이상이지만, 앱 바 안에서는 앱 바의 규칙에 따라 312px까지 좁아집니다. 이때 `docked` 검색 뷰의 너비도 검색 바와 같습니다.

### 색상

| 요소                         | 색상                     |
| ---------------------------- | ------------------------ |
| 검색 바                      | `surface-container-high` |
| 앞쪽 아이콘, 입력한 텍스트   | `on-surface`             |
| 뒤쪽 아이콘, 안내 텍스트     | `on-surface-variant`     |
| `docked` 결과의 배경         | `surface-container-high` |
| `full-screen` 검색 뷰의 배경 | `surface-container-low`  |
| 상태 레이어                  | `on-surface`             |

## 권장 사항

Material 3의 [검색 가이드라인](https://m3.material.io/components/search/guidelines)이 권장하는 사용법입니다.

- 검색이 앱의 핵심 기능이면 [검색 앱 바](./app-bar.md#search)를, 부가 기능이면 검색 [아이콘 버튼](./icon-button.md)을 사용해 주세요.
- 좁은 창에서는 `full-screen`을, 넓은 창에서는 `docked`를 사용해 주세요. `adaptive`가 이 권장 사항을 따릅니다.
- 뒤쪽에는 아이콘 버튼을 두 개까지, 프로필 사진이 있다면 하나만 넣어 주세요.
- 입력하기 전에는 최근 검색어를, 입력하는 동안에는 제안이나 결과를 보여 줄 수 있습니다.
- `surface-container` 배경 위에서는 검색 바가 잘 구분되지 않으므로 다른 배경을 사용해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **그림자**: 위계 토큰은 3단계지만, 스펙의 설명에 따라 그림자를 그리지 않습니다.
- **자리가 부족할 때**: `docked` 검색 뷰를 열 때 검색 바의 일부가 가려졌거나 아래의 자리가 부족하면, 필요한 만큼만 페이지를 스크롤합니다.
- **한글 입력**: 조합 중인 글자도 `v-model`에 바로 반영되어, 한 글자를 완성하기 전에도 제안을 보여 줄 수 있습니다.
- **결과의 역할**: 제안이나 결과를 콤보박스의 옵션으로 바꾸지 않고, 넣은 요소 그대로 읽습니다.
- **모션**: 검색 뷰는 `fast-effects`로 나타나고, `docked`의 결과는 `fast-spatial` 스프링으로 내려옵니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 투명도만 바뀝니다.

## API

### `RioSearch`

`class`와 `style`은 검색의 루트 요소에, `name`, `autocomplete` 등 나머지 속성과 이벤트 리스너는 검색 뷰의 `<input>`에 적용됩니다.

#### Props

| 이름          | 타입                                      | 기본값       | 설명                                                                         |
| ------------- | ----------------------------------------- | ------------ | ---------------------------------------------------------------------------- |
| `modelValue`  | `string`                                  | `''`         | 검색어. `v-model`에 연결하지 않으면 검색이 값을 직접 관리.                   |
| `open`        | `boolean`                                 | `false`      | 검색 뷰의 열림 상태. `v-model:open`에 연결하지 않으면 검색이 값을 직접 관리. |
| `placeholder` | `string`                                  | `'검색'`     | 안내 텍스트이자 검색의 이름. 기본값은 앱 언어를 따름.                        |
| `layout`      | `'adaptive' \| 'docked' \| 'full-screen'` | `'adaptive'` | 검색 뷰가 열리는 방식                                                        |
| `disabled`    | `boolean`                                 | `false`      | 비활성화                                                                     |
| `locale`      | `string`                                  | 앱 언어      | 버튼 이름과 안내의 언어                                                      |
| `messages`    | `Partial<SearchMessages>`                 | -            | 검색의 [메시지](../intro/localization.md#messages)                           |

#### 이벤트

| 이름                | 값        | 설명                       |
| ------------------- | --------- | -------------------------- |
| `update:modelValue` | `string`  | 검색어가 바뀔 때           |
| `update:open`       | `boolean` | 검색 뷰가 열리거나 닫힐 때 |
| `search`            | `string`  | Enter로 검색어를 제출할 때 |

#### 슬롯

| 이름         | 값                  | 설명                                                                                                                           |
| ------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `default`    | -                   | 검색 뷰에 보일 제안이나 결과                                                                                                   |
| `leading`    | -                   | 검색 바의 앞쪽 아이콘이나 버튼. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `search`로 등록한 아이콘을 사용. |
| `trailing`   | `{ open: boolean }` | 뒤쪽 버튼이나 프로필 사진. 검색 뷰 안에서는 `open`이 `true`.                                                                   |
| `back-icon`  | -                   | 뒤로 가기 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `back`으로 등록한 아이콘을 사용.        |
| `clear-icon` | -                   | 지우기 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `close`로 등록한 아이콘을 사용.            |

## 출처

- Material 3 검색: [스펙](https://m3.material.io/components/search/specs), [가이드라인](https://m3.material.io/components/search/guidelines), [접근성](https://m3.material.io/components/search/accessibility)
- 모션과 안내 문구: Compose Material 3 [`SearchBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SearchBar.kt)
