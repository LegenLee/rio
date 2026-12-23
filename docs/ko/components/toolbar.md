<script setup>
import Docked from '/demos/components/toolbar/Docked.vue';
import Floating from '/demos/components/toolbar/Floating.vue';
import Vertical from '/demos/components/toolbar/Vertical.vue';
import WithFab from '/demos/components/toolbar/WithFab.vue';
import HideOnScroll from '/demos/components/toolbar/HideOnScroll.vue';
import Overflow from '/demos/components/toolbar/Overflow.vue';
</script>

# 툴바

툴바는 현재 페이지에서 자주 쓰는 동작을 한곳에 모으는 데 사용됩니다.

## 기본 사용

`RioToolbar` 안에 [아이콘 버튼](./icon-button.md)이나 [버튼](./button.md) 등을 넣어 사용합니다.  
기본형은 창의 아래쪽에서 전체 너비를 채우는 고정형 툴바입니다.

<Demo><Docked /></Demo>

::: details
<<< @/demos/components/toolbar/Docked.vue
:::

툴바는 스스로 위치를 고정하지 않습니다. 툴바를 배치할 땐 `position: fixed`로 창의 아래쪽에 고정하거나, 창의 높이를 채우는 세로 플렉스 박스의 마지막 줄에 배치해 주세요.

## 플로팅 툴바 {#floating}

`type="floating"`을 지정하면 내용만큼의 너비를 가진 툴바가 콘텐츠 위에 떠 있는 모습으로 표시됩니다. 배치할 땐 창의 가장자리에서 16px 이상 떨어뜨려 놓아 주세요.  
`variant="vibrant"`는 툴바를 더 눈에 띄는 색상으로 표시합니다. 편집 모드처럼 페이지의 상태가 바뀌었음을 알릴 때 사용할 수 있습니다.  
`flat`을 지정하여 플로팅 툴바의 그림자를 없앨 수 있습니다.

<Demo><Floating /></Demo>

::: details
<<< @/demos/components/toolbar/Floating.vue
:::

### 세로 툴바 {#vertical}

플로팅 툴바에 `orientation="vertical"`을 지정하면 세로로 배치합니다.

<Demo><Vertical /></Demo>

::: details
<<< @/demos/components/toolbar/Vertical.vue
:::

### FAB와 함께 사용 {#fab}

`fab` 슬롯에 [FAB](./fab.md)를 넣으면 플로팅 툴바의 옆에 놓입니다. FAB의 색상과 크기는 툴바에 맞춰집니다.  
`collapse-on-scroll`을 지정하면 아래로 스크롤할 때 툴바가 FAB 안으로 줄어들고, 위로 스크롤하면 다시 펼쳐집니다.

<Demo><WithFab /></Demo>

::: details
<<< @/demos/components/toolbar/WithFab.vue
:::

스크롤과 관계없이 직접 접고 펼치려면 `expanded`를 사용해 주세요.

::: warning
`fab` 슬롯을 사용하면 `class`와 `style`은 툴바와 FAB를 함께 감싼 요소에 적용됩니다.
:::

## 스크롤할 때 숨기기 {#hide-on-scroll}

`hide-on-scroll`을 지정하면 아래로 스크롤할 때 툴바가 창 밖으로 숨고, 위로 스크롤하면 다시 나타납니다.  
툴바는 문서의 스크롤을 따릅니다. 다른 요소의 스크롤을 따르려면 해당 요소를 `scroll-target`에 넘겨 주세요.

<Demo><HideOnScroll /></Demo>

::: details
<<< @/demos/components/toolbar/HideOnScroll.vue
:::

::: warning
플로팅 툴바는 CSS의 `translate` 속성으로 움직입니다. 툴바의 위치는 `translate` 대신 `inset`이나 `transform`으로 지정해 주세요.
:::

`collapse-on-scroll`을 함께 지정하면 숨지 않고 FAB 안으로 줄어들기만 합니다.

## 버튼이 넘칠 경우 {#overflow}

`overflow`를 지정하면 자리가 부족할 때 뒤쪽 버튼부터 "옵션 더보기" 메뉴로 옮깁니다. 메뉴에서 항목을 선택하면 해당하는 버튼을 누른 것과 같이 동작합니다.  
아래 예시의 오른쪽 아래 모서리를 끌어서 너비를 바꿔 직접 확인하실 수 있습니다.

<Demo><Overflow /></Demo>

::: details
<<< @/demos/components/toolbar/Overflow.vue
:::

`max-items`로 화면에 보일 버튼의 최대 개수를 정할 수 있습니다.

버튼 대신 다른 항목을 메뉴에 넣는 방법은 [버튼 그룹](./button-group.md#overflow-item)과 같습니다. 툴바에 넣은 [버튼 그룹](./button-group.md)은 나뉘지 않으므로, 메뉴로 옮기려면 그룹 전체를 `RioOverflowItem`으로 감싸 주세요.

## 접근성 {#accessibility}

스크린 리더가 어떤 툴바인지 읽을 수 있도록 `aria-label`로 이름을 지정해 주세요.

숨거나 FAB 안으로 줄어든 툴바는 키보드로 포커스하면 다시 나타납니다. `expanded`를 `false`로 지정해 접은 툴바의 항목은 포커스를 받지 않습니다.

### 키보드

| 키           | 동작                           |
| ------------ | ------------------------------ |
| Tab          | 툴바 안의 항목 사이를 이동     |
| ← →          | 가로 툴바에서 항목 사이를 이동 |
| ↑ ↓          | 세로 툴바에서 항목 사이를 이동 |
| Space, Enter | 포커스한 항목을 누름           |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 방향 키는 끝에서 누르면 반대쪽 끝으로 이동합니다.
- Home과 End로 처음과 마지막 항목으로 이동합니다.
- 텍스트 필드나 슬라이더처럼 방향 키를 직접 사용하는 항목에서는 툴바가 포커스를 옮기지 않습니다. Tab으로 이동해 주세요.

## 스펙

Material 3가 규정하는 툴바 명세입니다.

### 치수

| 요소                 | `docked` | `floating`             |
| -------------------- | -------- | ---------------------- |
| 높이                 | 64px     | 64px(세로 툴바는 너비) |
| 양 끝의 여백         | 16px     | 8px                    |
| 항목 사이            | 4~32px   | 4px                    |
| 모서리               | 0        | 50%                    |
| 위계                 | 0단계    | 3단계                  |
| 창 가장자리와의 간격 | -        | 16px(세로 툴바는 24px) |

48px보다 작은 아이콘 버튼은 48px의 자리를 차지하며, 여백과 간격은 이 자리를 기준으로 합니다.

FAB와 함께 사용할 때의 치수는 아래와 같습니다.

| 요소            | 펼침  | 접힘  |
| --------------- | ----- | ----- |
| FAB             | 56px  | 80px  |
| FAB의 아이콘    | 24px  | 28px  |
| FAB의 위계      | 1단계 | 2단계 |
| 툴바와 FAB 사이 | 8px   | -     |

### 색상

| 요소                       | `standard`               | `vibrant`               |
| -------------------------- | ------------------------ | ----------------------- |
| 배경                       | `surface-container`      | `primary-container`     |
| 아이콘                     | `on-surface-variant`     | `on-primary-container`  |
| 켜진 `tonal` 버튼의 배경   | `secondary-container`    | `surface-container`     |
| 켜진 `tonal` 버튼의 아이콘 | `on-secondary-container` | `on-surface`            |
| FAB의 배경                 | `secondary-container`    | `tertiary-container`    |
| FAB의 아이콘               | `on-secondary-container` | `on-tertiary-container` |

## 권장 사항

Material 3의 [툴바 가이드라인](https://m3.material.io/components/toolbars/guidelines)이 권장하는 사용법입니다.

- 여러 페이지에서 똑같이 쓰는 동작은 고정형 툴바에, 현재 콘텐츠와 관련된 동작은 플로팅 툴바에 넣어 주세요.
- 툴바와 [내비게이션 바](./navigation-bar.md)를 동시에 표시하지 마세요.
- 가장 중요한 동작 하나만 `filled` 아이콘 버튼이나 FAB로 강조해 주세요.
- 고정형 툴바는 창의 아래쪽에만 놓아 주세요.
- 세로 툴바는 너비가 600px보다 좁은 창에서 사용하지 말고, 넓은 아이콘 버튼을 넣지 마세요.
- 플로팅 툴바에는 `square` 모양의 아이콘 버튼을 넣지 마세요.
- 스크롤할 때 툴바를 접으려면 화면의 끝 쪽에 놓아 주세요. 가운데에 놓으면 접힌 뒤 FAB가 가운데에서 벗어납니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **고정형 툴바의 배치**: 창의 너비가 600px보다 좁으면 항목을 전체 너비에 고르게 펼치고, 넓으면 32px 간격으로 가운데에 모읍니다.
- **넘치는 플로팅 툴바**: `overflow`를 지정한 플로팅 툴바는 자신을 넣은 요소의 가장자리에서 16px 떨어진 곳까지만 넓어집니다.
- **스크롤**: `hide-on-scroll`은 스크롤한 만큼 움직이고, 도중에 멈추면 가까운 쪽까지 이동합니다. `collapse-on-scroll`은 40px을 스크롤하면 접히거나 펼쳐집니다.
- **밀도**: 툴바 안의 아이콘 버튼은 상위 요소의 `--rio-density`를 따르지 않고 기본 크기로 놓입니다.
- **모션**: 툴바는 `fast-spatial` 스프링으로 접히고 펼쳐집니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 크기는 바로 바뀌고 투명도만 서서히 바뀝니다.

## API

### `RioToolbar`

`aria-label` 등 나머지 속성은 툴바의 루트 요소에 적용됩니다. `fab` 슬롯을 사용하면 `class`와 `style`은 툴바와 FAB를 함께 감싼 요소에 적용됩니다.

#### Props

| 이름               | 타입                         | 기본값         | 설명                                                                                 |
| ------------------ | ---------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `type`             | `'docked' \| 'floating'`     | `'docked'`     | 툴바의 종류                                                                          |
| `variant`          | `'standard' \| 'vibrant'`    | `'standard'`   | 색상                                                                                 |
| `orientation`      | `'horizontal' \| 'vertical'` | `'horizontal'` | 플로팅 툴바의 방향                                                                   |
| `flat`             | `boolean`                    | `false`        | 플로팅 툴바의 그림자를 없앰.                                                         |
| `hideOnScroll`     | `boolean`                    | `false`        | 아래로 스크롤할 때 숨김.                                                             |
| `collapseOnScroll` | `boolean`                    | `false`        | `fab`이 있을 때, 아래로 스크롤하면 FAB 안으로 줄어듦. `hideOnScroll`보다 우선.       |
| `expanded`         | `boolean`                    | `true`         | `fab`이 있을 때의 펼침 여부                                                          |
| `scrollTarget`     | `HTMLElement`                | 문서           | 스크롤을 따를 요소                                                                   |
| `overflow`         | `boolean`                    | `false`        | 자리가 부족한 버튼을 메뉴로 옮김.                                                    |
| `maxItems`         | `number`                     | -              | `overflow`일 때 보이는 버튼의 최대 개수. 넘으면 "옵션 더보기" 버튼도 이 개수에 포함. |
| `locale`           | `string`                     | 앱 언어        | "옵션 더보기" 버튼의 언어                                                            |
| `messages`         | `Partial<OverflowMessages>`  | -              | "옵션 더보기" 버튼의 [메시지](../intro/localization.md#messages)                     |

#### 슬롯

| 이름        | 설명                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| `default`   | 버튼, 아이콘 버튼, 텍스트 필드 등 툴바의 항목                                                                             |
| `fab`       | 플로팅 툴바 옆의 `RioFab`. 고정형 툴바에는 표시되지 않음.                                                                 |
| `more-icon` | "옵션 더보기" 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `more`로 등록한 아이콘을 사용. |

`RioOverflowItem`의 슬롯은 [버튼 그룹](./button-group.md#overflow-item)을 참고해 주세요.

## 출처

- Material 3 툴바: [스펙](https://m3.material.io/components/toolbars/specs), [가이드라인](https://m3.material.io/components/toolbars/guidelines), [접근성](https://m3.material.io/components/toolbars/accessibility)
- 스크롤 동작과 FAB: Compose Material 3 [`FloatingToolbar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingToolbar.kt)
