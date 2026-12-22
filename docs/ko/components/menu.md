<script setup>
import Basic from '/demos/components/menu/Basic.vue';
import Selection from '/demos/components/menu/Selection.vue';
import Submenu from '/demos/components/menu/Submenu.vue';
import Badge from '/demos/components/menu/Badge.vue';
import Grouped from '/demos/components/menu/Grouped.vue';
import Vibrant from '/demos/components/menu/Vibrant.vue';
import Context from '/demos/components/menu/Context.vue';
</script>

# 메뉴

메뉴는 버튼 등을 눌렀을 때 그 옆에 동작이나 선택지 목록을 잠시 보여 줍니다.

## 기본 사용

메뉴를 여는 버튼은 앱에서 만들고, `anchor`에 그 버튼의 템플릿 ref를 넘겨 주세요. 메뉴가 열렸는지 여부는 `v-model:open`으로 연결합니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/menu/Basic.vue
:::

항목에는 아래의 내용을 넣을 수 있습니다.

- `icon`, `trailing-icon` 슬롯: 앞뒤의 아이콘
- `supporting-text` 슬롯: 텍스트 아래의 설명
- `trailing-text` 슬롯: 단축키 등 뒤쪽의 텍스트

항목을 나누려면 `RioMenuDivider`로 구분선을 넣거나, `RioMenuGroup`으로 묶고 `label`로 이름을 지정해 주세요.

## 선택

`selection`을 지정하면 `value`가 있는 항목을 선택할 수 있으며, 선택한 값은 `v-model`로 연결합니다.

- `single`: 하나만 선택할 수 있고, 선택하면 메뉴가 닫힙니다.
- `multiple`: 여러 개를 선택할 수 있고, 선택해도 메뉴가 닫히지 않습니다. `v-model`의 값은 배열입니다.

<Demo><Selection /></Demo>

::: details
<<< @/demos/components/menu/Selection.vue
:::

`icon` 슬롯은 `selected`를 받으므로, 선택된 항목에만 체크 표시를 그릴 수 있습니다.

## 하위 메뉴 {#submenu}

`RioSubMenu`는 하위 메뉴를 여는 항목입니다. 항목의 텍스트는 `label`에, 하위 메뉴의 항목은 기본 슬롯에 넣어 주세요.  
하위 메뉴는 자신만의 `selection`과 `v-model`을 가질 수 있습니다.

<Demo><Submenu /></Demo>

::: details
<<< @/demos/components/menu/Submenu.vue
:::

하위 메뉴가 있음을 알리는 화살표는 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `submenu`에 등록하거나 `trailing-icon` 슬롯에 넣어 표시할 수 있습니다.

## 배지

`badge`로 항목의 텍스트 뒤에 배지를 붙일 수 있습니다.  
`badge`의 자세한 속성은 [배지](./badge.md) 페이지에서 참고해 주세요.

<Demo><Badge /></Demo>

::: details
<<< @/demos/components/menu/Badge.vue
:::

## 그룹 띄우기 {#grouped}

`layout="grouped"`를 지정하면 `RioMenuGroup`마다 배경을 따로 그리고 사이를 띄웁니다. 이때는 모든 항목을 `RioMenuGroup` 안에 넣어 주세요.

<Demo><Grouped /></Demo>

::: details
<<< @/demos/components/menu/Grouped.vue
:::

## 색상

`variant="vibrant"`를 지정하면 `tertiary` 계열의 색상으로 메뉴를 더 강조합니다.

<Demo><Vibrant /></Demo>

::: details
<<< @/demos/components/menu/Vibrant.vue
:::

## 위치 {#placement}

`side`로 메뉴가 열리는 방향을, `align`으로 맞출 가장자리를, `offset`으로 버튼과의 간격을 정할 수 있습니다.  
지정한 방향에 자리가 부족하면 반대쪽이나 옆으로 열리고, 어디에도 맞지 않으면 메뉴 안에서 스크롤됩니다.

```vue
<RioMenu v-model:open="open" :anchor="button" side="top" align="end" :offset="4">...</RioMenu>
```

### 컨텍스트 메뉴 {#context-menu}

`anchor`에 요소 대신 화면의 좌표를 넘기면 그 자리에 메뉴가 열립니다. 마우스 오른쪽 버튼으로 여는 메뉴에 사용할 수 있습니다.  
`element`에 누른 요소를 함께 넘기면 페이지를 스크롤해도 메뉴가 그 요소를 따라갑니다.

<Demo><Context /></Demo>

::: details
<<< @/demos/components/menu/Context.vue
:::

## 밀도 {#density}

항목이 많은 데스크톱 화면에서는 `density`를 낮춰 항목의 높이를 줄일 수 있습니다. 하위 메뉴에도 함께 적용됩니다.

| `density` | 항목의 높이 | 간격을 포함한 높이(터치 영역) |
| --------- | ----------- | ----------------------------- |
| `0`       | 44px        | 48px                          |
| `-1`      | 40px        | 44px                          |
| `-2`      | 36px        | 40px                          |
| `-3`      | 32px        | 36px                          |

## 접근성 {#accessibility}

메뉴를 여는 버튼에 `aria-haspopup="menu"`와 `:aria-expanded="open"`을 지정하면 스크린 리더가 메뉴를 여는 버튼으로 읽게 되고, 버튼에서 위아래 방향 키로도 메뉴를 열 수 있게 됩니다.  
메뉴의 `label`은 스크린 리더가 읽는 메뉴의 이름이며, 보통 버튼과 같은 텍스트를 넣습니다.

단축키가 있는 항목에는 `aria-keyshortcuts`를 지정해 스크린 리더가 인식할 수 있게 해 주세요.

```vue
<RioMenuItem aria-keyshortcuts="Control+X">
  Cut
  <template #trailing-text>Ctrl+X</template>
</RioMenuItem>
```

### 키보드

| 키           | 동작                                    |
| ------------ | --------------------------------------- |
| Space, Enter | 닫힌 메뉴를 열거나 포커스한 항목을 선택 |
| ↑ ↓          | 닫힌 메뉴를 열거나 항목 사이를 이동     |
| ← →          | 하위 메뉴를 닫거나 엶                   |
| 글자         | 그 글자로 시작하는 다음 항목으로 이동   |
| Escape       | 메뉴를 닫음                             |

비활성화된 항목도 포커스를 받지만 선택할 수는 없습니다.

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 위아래 방향 키는 메뉴의 끝에서 반대쪽 끝으로 이어집니다.
- Home과 End로 처음과 마지막 항목으로 이동합니다.
- Tab을 누르면 메뉴를 닫고 버튼의 다음 요소로 이동합니다.
- 항목을 선택하거나 Escape를 누르면 메뉴가 닫히고 포커스가 메뉴를 연 버튼으로 돌아갑니다.

> **권장 사항과 다른 점.** Material 3는 메뉴가 열리면 첫 번째 항목에 포커스를 두도록 권장합니다. Rio는 선택된 항목이 있으면 그 항목에 포커스를 두어, 키보드 사용자가 지금의 선택에서 시작할 수 있게 합니다.

## 스펙

Material 3가 규정하는 메뉴 명세입니다.

### 치수

| 요소                            | 크기 |
| ------------------------------- | ---- |
| 메뉴 모서리                     | 16px |
| 항목 높이                       | 44px |
| 항목 좌우 여백                  | 16px |
| 항목 안의 요소 사이             | 12px |
| 아이콘                          | 20px |
| 항목 모서리                     | 4px  |
| 항목 모서리(선택, 메뉴의 양 끝) | 12px |
| 띄운 그룹 사이                  | 2px  |

텍스트와 뒤쪽 텍스트는 label-large, 설명은 body-small이며 메뉴의 위계는 레벨 2입니다.

### 색상

| 요소                                   | `standard`              | `vibrant`                   |
| -------------------------------------- | ----------------------- | --------------------------- |
| 배경                                   | `surface-container-low` | `tertiary-container`        |
| 텍스트                                 | `on-surface`            | `on-tertiary-container`     |
| 아이콘, 설명, 뒤쪽 텍스트, 그룹의 이름 | `on-surface-variant`    | `on-tertiary-container`     |
| 선택된 항목의 배경                     | `tertiary-container`    | `tertiary`                  |
| 선택된 항목의 내용                     | `on-tertiary-container` | `on-tertiary`               |
| 비활성화된 항목의 내용                 | `on-surface` 38%        | `on-tertiary-container` 38% |
| 구분선                                 | `outline-variant`       | `outline-variant`           |

## 권장 사항

Material 3의 [메뉴 가이드라인](https://m3.material.io/components/menus/guidelines)이 권장하는 사용법입니다.

- 항상 보여야 하는 동작에는 메뉴 대신 툴바를 사용해 주세요.
- 지금 쓸 수 없는 항목은 없애지 말고 비활성화해 주세요.
- 선택된 항목에는 색상 말고도 체크 표시 등을 함께 보여 주세요.
- `vibrant`는 꼭 강조해야 하는 곳에만 사용해 주세요.
- 항목 안에 버튼이나 스위치 등 다른 컨트롤을 넣지 마세요.
- 작은 화면에서는 메뉴 대신 바텀 시트를 사용하는 것도 고려해 주세요.

> **권장 사항과 다른 점.** Material 3는 웹에서 그룹을 띄우는 대신 구분선으로 항목을 나누도록 권장합니다. Rio는 웹에서도 `layout="grouped"`를 제공하지만, 기본값은 권장 사항을 따릅니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **하위 메뉴**: 마우스를 100ms 동안 올려 두거나 클릭하면 열립니다. 열린 하위 메뉴 쪽으로 마우스를 옮길 때는 다른 항목 위를 지나가도 닫히지 않습니다.
- **클릭 이벤트**: 메뉴 안의 클릭은 메뉴를 감싼 앱의 요소로 전달되지 않습니다. 카드나 리스트 항목 안에 메뉴를 넣어도 카드가 함께 눌리지 않습니다.
- **밀도**: 상위 요소의 `--rio-density`는 따르지 않고, 메뉴에 직접 지정한 `density`만 적용합니다.
- **모션**: 메뉴는 `fast-spatial`로 펼쳐집니다. `instant`를 지정하면 바로 열리고 닫히며, [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 서서히 나타나기만 합니다.

## API

### `RioMenu`

#### Props

| 이름         | 타입                                                  | 기본값       | 설명                                                                                               |
| ------------ | ----------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------- |
| `open`       | `boolean`                                             | `false`      | 메뉴가 열렸는지 여부. `v-model:open`으로 연결.                                                     |
| `anchor`     | `HTMLElement`, 컴포넌트 ref 또는 `{ x, y, element? }` | -            | 메뉴가 열리는 기준. 요소나 컴포넌트, 또는 화면의 좌표.                                             |
| `label`      | `string`                                              | -            | 스크린 리더가 읽는 메뉴의 이름                                                                     |
| `variant`    | `'standard' \| 'vibrant'`                             | `'standard'` | 색상                                                                                               |
| `selection`  | `'none' \| 'single' \| 'multiple'`                    | `'none'`     | 선택 방식                                                                                          |
| `modelValue` | `string \| number` 또는 그 배열                       | -            | 선택한 값. `selection`이 `'multiple'`이면 배열. `v-model`로 연결하지 않으면 메뉴가 값을 직접 관리. |
| `side`       | `'top' \| 'bottom' \| 'start' \| 'end'`               | `'bottom'`   | 메뉴가 열리는 방향                                                                                 |
| `align`      | `'start' \| 'center' \| 'end'`                        | `'start'`    | 기준과 맞출 가장자리                                                                               |
| `offset`     | `number`                                              | `0`          | 기준과 메뉴의 간격(px)                                                                             |
| `layout`     | `'standard' \| 'grouped'`                             | `'standard'` | `'grouped'`면 그룹마다 배경을 따로 그림.                                                           |
| `density`    | `0 \| -1 \| -2 \| -3`                                 | `0`          | 밀도                                                                                               |
| `instant`    | `boolean`                                             | `false`      | 펼쳐지는 모션 없이 바로 열고 닫음.                                                                 |
| `locale`     | `string`                                              | 앱 언어      | 항목의 배지에 적힌 숫자의 언어                                                                     |
| `messages`   | `Partial<MenuMessages>`                               | -            | 작은 배지를 읽는 [메시지](../intro/localization.md#messages)                                       |

#### 이벤트

| 이름                | 값                     | 설명                    |
| ------------------- | ---------------------- | ----------------------- |
| `update:open`       | `boolean`              | 메뉴가 열리거나 닫힐 때 |
| `update:modelValue` | 선택한 값 또는 그 배열 | 사용자가 선택을 바꿀 때 |

#### 슬롯

| 이름      | 설명                                                          |
| --------- | ------------------------------------------------------------- |
| `default` | `RioMenuItem`, `RioSubMenu`, `RioMenuGroup`, `RioMenuDivider` |

### `RioMenuItem`

#### Props

| 이름       | 타입                                            | 기본값  | 설명                                                                |
| ---------- | ----------------------------------------------- | ------- | ------------------------------------------------------------------- |
| `value`    | `string \| number`                              | -       | 선택할 수 있는 메뉴에서 항목을 구분하는 값                          |
| `disabled` | `boolean`                                       | `false` | 비활성화. 포커스는 받음.                                            |
| `badge`    | `boolean \| number \| string \| ItemBadgeProps` | -       | 텍스트 뒤의 배지. 객체는 `value`, `max`, `color`, `variant`를 받음. |

#### 이벤트

| 이름    | 값           | 설명                                                   |
| ------- | ------------ | ------------------------------------------------------ |
| `click` | `MouseEvent` | 항목을 선택할 때. 비활성화된 항목에서는 발생하지 않음. |

#### 슬롯

| 이름              | 값                      | 설명                                  |
| ----------------- | ----------------------- | ------------------------------------- |
| `default`         | -                       | 항목의 텍스트                         |
| `icon`            | `{ selected: boolean }` | 앞쪽 아이콘. 스크린 리더는 읽지 않음. |
| `supporting-text` | -                       | 텍스트 아래의 설명                    |
| `trailing-text`   | -                       | 뒤쪽 텍스트                           |
| `trailing-icon`   | -                       | 뒤쪽 아이콘. 스크린 리더는 읽지 않음. |

### `RioSubMenu`

`aria-keyshortcuts` 등 나머지 속성은 하위 메뉴를 여는 항목에 적용됩니다.

#### Props

| 이름         | 타입                                            | 기본값       | 설명                                               |
| ------------ | ----------------------------------------------- | ------------ | -------------------------------------------------- |
| `label`      | `string`                                        | -            | 항목의 텍스트이자 하위 메뉴의 이름                 |
| `disabled`   | `boolean`                                       | `false`      | 비활성화. 포커스는 받지만 하위 메뉴가 열리지 않음. |
| `badge`      | `boolean \| number \| string \| ItemBadgeProps` | -            | 텍스트 뒤의 배지                                   |
| `selection`  | `'none' \| 'single' \| 'multiple'`              | `'none'`     | 하위 메뉴의 선택 방식                              |
| `modelValue` | `string \| number` 또는 그 배열                 | -            | 하위 메뉴에서 선택한 값                            |
| `layout`     | `'standard' \| 'grouped'`                       | `'standard'` | 하위 메뉴의 배치                                   |

#### 이벤트

| 이름                | 값                     | 설명                                |
| ------------------- | ---------------------- | ----------------------------------- |
| `update:modelValue` | 선택한 값 또는 그 배열 | 사용자가 하위 메뉴의 선택을 바꿀 때 |

#### 슬롯

| 이름              | 설명                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| `default`         | 하위 메뉴의 항목                                                                                             |
| `icon`            | 앞쪽 아이콘. 스크린 리더는 읽지 않음.                                                                        |
| `supporting-text` | 텍스트 아래의 설명                                                                                           |
| `trailing-text`   | 뒤쪽 텍스트                                                                                                  |
| `trailing-icon`   | 뒤쪽 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `submenu`로 등록한 아이콘을 사용. |

### `RioMenuGroup`

#### Props

| 이름    | 타입     | 기본값 | 설명                         |
| ------- | -------- | ------ | ---------------------------- |
| `label` | `string` | -      | 항목 위에 보이는 그룹의 이름 |

#### 슬롯

| 이름      | 설명                 |
| --------- | -------------------- |
| `default` | 그룹의 `RioMenuItem` |

### `RioMenuDivider`

항목 사이의 구분선이며, props와 슬롯이 없습니다.

## 출처

- Material 3 메뉴: [스펙](https://m3.material.io/components/menus/specs), [가이드라인](https://m3.material.io/components/menus/guidelines), [접근성](https://m3.material.io/components/menus/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-menus*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
- 키보드 동작: [WAI-ARIA 메뉴 버튼 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
