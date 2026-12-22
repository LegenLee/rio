<script setup>
import Filter from '/demos/components/chip/Filter.vue';
import Single from '/demos/components/chip/Single.vue';
import Menu from '/demos/components/chip/Menu.vue';
import Removable from '/demos/components/chip/Removable.vue';
import Input from '/demos/components/chip/Input.vue';
import Actions from '/demos/components/chip/Actions.vue';
import Baseline from '/demos/components/chip/Baseline.vue';
import Colors from '/demos/components/chip/Colors.vue';
import Disabled from '/demos/components/chip/Disabled.vue';
</script>

# 칩

칩은 필터, 입력한 정보, 추천 답장처럼 화면의 내용에 따라 달라지는 선택지나 동작을 작은 단위로 보여 줍니다.

## 필터 칩 {#filter}

`RioFilterChip`은 내용을 걸러 내는 조건을 켜고 끄는 칩입니다.  
칩은 `RioChipSet`으로 묶어 사용해 주세요. `selection="multiple"`을 지정하고 각 칩에 `value`를 넣으면, 선택한 값의 배열을 세트의 `v-model`로 받을 수 있습니다.

<Demo><Filter /></Demo>

::: details
<<< @/demos/components/chip/Filter.vue
:::

세트의 `selection`을 사용하지 않는다면 칩마다 `v-model`을 연결해 켜짐 여부를 받을 수 있습니다.

::: info
체크 표시, 삭제, 펼치기 화살표 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `check`, `remove`, `dropdown`으로 등록하거나 각 칩의 슬롯에 넣어 주세요.
:::

### 단일 선택 {#single}

`selection="single"`을 지정하면 칩 중 하나만 선택할 수 있습니다. `required`를 지정하면 항상 하나는 선택된 상태를 유지합니다.

<Demo><Single /></Demo>

::: details
<<< @/demos/components/chip/Single.vue
:::

### 메뉴 칩 {#menu}

`menu`를 지정한 칩은 누르면 선택되는 대신 메뉴를 엽니다.  
칩과 [`RioMenu`](./menu.md)의 `v-model:open`에 같은 값을 연결하고, 조건이 적용되었는지에 따라 칩의 켜짐 여부를 직접 지정해 주세요.

<Demo><Menu /></Demo>

::: details
<<< @/demos/components/chip/Menu.vue
:::

### 삭제 가능한 칩 {#removable}

`removable`을 지정하면 칩의 끝에 삭제 버튼이 생깁니다.  
삭제 버튼을 누르면 `remove` 이벤트만 발생하므로, 앱에서 목록과 선택한 값을 함께 정리해 주세요.

<Demo><Removable /></Demo>

::: details
<<< @/demos/components/chip/Removable.vue
:::

## 입력 칩 {#input}

`RioInputChip`은 받는 사람이나 태그처럼 사용자가 입력한 정보를 나타내는 칩입니다. 칩을 누르면 `click`, 삭제 버튼을 누르면 `remove` 이벤트가 발생합니다.  
칩을 눌러서 할 동작이 없다면 `remove-only`를 지정해 주세요. 칩의 어느 곳을 눌러도 `remove` 이벤트가 발생합니다.

<Demo><Input /></Demo>

::: details
<<< @/demos/components/chip/Input.vue
:::

`icon` 대신 `avatar` 슬롯에 이미지를 넣으면 칩 앞에 프로필 사진 등을 원형으로 보여 줍니다.

## 도움 칩과 제안 칩 (기본형) {#assist-and-suggestion}

`RioBaselineAssistChip`은 일정 추가처럼 내용과 관련된 동작에, `RioBaselineSuggestionChip`은 추천 답장처럼 앱이 만들어 낸 제안에 사용됩니다.  
`href`를 지정하면 `<a>` 요소로 그립니다. 라우터와 함께 쓰는 방법은 [버튼](./button.md#links)을 확인해 주세요.

<Demo><Actions /></Demo>

::: details
<<< @/demos/components/chip/Actions.vue
:::

::: warning
Material 3 Expressive는 도움 칩과 제안 칩 대신 `xsmall` 크기의 [버튼](./button.md)을 사용하도록 권장합니다.
:::

## 기본형 칩 {#baseline}

`RioFilterChip`과 `RioInputChip`은 Material 3 Expressive의 모습을 따릅니다.  
Expressive 이전의 모습이 필요하다면 `RioBaselineFilterChip`과 `RioBaselineInputChip`을 사용해 주세요. 사용법은 같습니다.

<Demo><Baseline /></Demo>

::: details
<<< @/demos/components/chip/Baseline.vue
:::

## 색상

`color`로 선택된 필터 칩의 색상과 도움 칩, 제안 칩의 아이콘 색상을 바꿀 수 있습니다. 입력 칩의 색상은 바뀌지 않습니다. 세트에 지정하면 모든 칩에 적용되며, 칩에 직접 지정한 값은 세트의 값보다 우선합니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/chip/Colors.vue
:::

:::info
예시의 `success`는 문서 페이지에서 별도로 테마에 추가한 색상입니다. 색상을 추가하는 방법은 [사용자 지정](../intro/customization.md#adding-custom-colors)을 확인해 주세요.
:::

이미지처럼 복잡한 배경 위에 놓을 때는 `elevated`를 지정해 외곽선 대신 그림자를 그릴 수 있습니다. 입력 칩은 지원하지 않습니다.

## 비활성화

칩을 비활성화하는 방법은 [버튼](./button.md#disabled)과 같습니다. 비활성화된 칩은 삭제할 수도 없습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/chip/Disabled.vue
:::

## 스크롤

세트의 칩은 자리가 부족하면 다음 줄로 넘어갑니다. `scroll`을 지정하면 한 줄을 유지하고 가로로 스크롤됩니다.

```vue
<RioChipSet scroll aria-label="Filters">...</RioChipSet>
```

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 칩의 높이를 줄일 수 있습니다.

| `density`  | 높이 | 터치 영역 |
| ---------- | ---- | --------- |
| `0`        | 32px | 48px      |
| `-1`       | 28px | 44px      |
| `-2`, `-3` | 24px | 40px      |

`avatar`가 있는 입력 칩은 이미지가 들어갈 수 있도록 `-1`까지만 줄어듭니다.

## 접근성 {#accessibility}

`RioChipSet`에는 `aria-label`이나 `aria-labelledby`로 이름을 지정해 주세요.  
스크린 리더는 필터 칩을 켜짐 여부가 있는 토글 버튼으로 읽습니다. 삭제 버튼은 "Vegan 삭제"처럼 칩의 텍스트를 붙여 읽으며, `messages`로 바꿀 수 있습니다.

`soft-disabled`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

> **스펙과 다른 점.** Material 3는 웹에서 칩에 `gridcell` 역할을 지정하도록 설명합니다. Rio는 세트를 툴바로, 칩을 버튼으로 읽게 합니다. 그리드에는 행과 열을 오가는 조작이 필요하지만, 스펙의 키보드 조작은 툴바의 조작과 같기 때문입니다.

### 키보드

| 키                | 동작                        |
| ----------------- | --------------------------- |
| Tab               | 세트로 이동                 |
| 방향 키           | 칩 사이를 이동              |
| Space, Enter      | 포커스한 칩을 누르거나 선택 |
| Backspace, Delete | 포커스한 입력 칩을 삭제     |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 세트에서는 칩 하나만 Tab으로 포커스할 수 있으며, 다시 돌아오면 마지막으로 포커스한 칩으로 이동합니다.
- 방향 키는 삭제 버튼도 거쳐 가며, 양 끝은 서로 이어집니다. Home과 End로 처음과 마지막 칩으로 이동합니다.
- 삭제할 수 있는 필터 칩도 Backspace와 Delete로 삭제할 수 있습니다.
- 포커스한 칩을 삭제하면 그 자리에 온 칩으로 포커스가 이동합니다.

## 스펙

Material 3가 규정하는 칩 명세입니다.

### 치수

| 요소                  | Expressive  | 기본형 |
| --------------------- | ----------- | ------ |
| 높이                  | 32px        | 32px   |
| 모서리                | 12px        | 8px    |
| 모서리(선택)          | 완전히 둥긂 | 8px    |
| 모서리(누름)          | 8px         | 8px    |
| 아이콘                | 18px        | 18px   |
| 이미지                | 24px        | 24px   |
| 좌우 여백             | 16px        | 16px   |
| 아이콘이 있는 쪽 여백 | 8px         | 8px    |
| 요소 사이             | 4px         | 8px    |
| 외곽선                | 1px         | 1px    |

텍스트는 label-large이며, 터치 영역은 48px 이상이어야 합니다. 이미지가 있는 칩은 선택과 관계없이 완전히 둥급니다.

### 색상

| 요소        | 필터 칩(꺼짐)        | 필터 칩(켜짐)            | 입력 칩              | 도움 칩           | 제안 칩              |
| ----------- | -------------------- | ------------------------ | -------------------- | ----------------- | -------------------- |
| 배경        | -                    | `secondary-container`    | -                    | -                 | -                    |
| 외곽선      | `outline-variant`    | -                        | `outline-variant`    | `outline-variant` | `outline-variant`    |
| 텍스트      | `on-surface-variant` | `on-secondary-container` | `on-surface-variant` | `on-surface`      | `on-surface-variant` |
| 앞쪽 아이콘 | `on-surface-variant` | `on-secondary-container` | `on-surface-variant` | `primary`         | `primary`            |
| 뒤쪽 아이콘 | `on-surface-variant` | `on-secondary-container` | `on-surface-variant` | -                 | -                    |

기본형 필터 칩은 꺼졌을 때 앞쪽 아이콘이 `primary`입니다.  
`elevated`인 칩은 배경이 `surface-container-low`, 위계는 레벨 1이며 호버하면 레벨 2로 올라갑니다.  
비활성화된 칩은 텍스트와 아이콘이 `on-surface` 38%, 외곽선이 `on-surface` 10%(기본형은 12%), 배경이 `on-surface` 12%입니다.

## 권장 사항

Material 3의 [칩 가이드라인](https://m3.material.io/components/chips/guidelines)이 권장하는 사용법입니다.

- 칩은 하나만 두지 말고 세트로 보여 주세요.
- 화면의 주요 동작이나 마지막 단계에는 칩 대신 [버튼](./button.md)을 사용해 주세요.
- 텍스트는 20자 이하로 적어 주세요.
- 필터 칩에는 "이미지 제외"와 같은 부정형 동사 사용을 피해 주세요.
- 한 화면에 단일 선택 세트와 다중 선택 세트를 섞지 마세요.
- `elevated`는 이미지나 복잡한 배경 위에서만 사용해 주세요.
- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **줄 사이의 간격**: 칩 사이는 8px, 줄 사이는 16px입니다. 위아래 칩의 터치 영역이 겹치지 않는 간격입니다.
- **최소 너비**: 삭제 버튼이 따로 있는 칩은 두 터치 영역이 겹치지 않도록 88px 이상으로 그립니다.
- **메뉴와 삭제**: `menu`와 `removable`을 함께 지정하면 삭제 버튼을 그리지 않습니다.
- **모션**: Expressive 칩의 모서리는 `fast-spatial` 스프링으로 움직이며, [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioChipSet`

`aria-label` 등 나머지 속성은 세트의 루트 요소에 적용됩니다.

#### Props

| 이름         | 타입                               | 기본값   | 설명                                                                                               |
| ------------ | ---------------------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `selection`  | `'none' \| 'single' \| 'multiple'` | `'none'` | 선택 방식                                                                                          |
| `modelValue` | `string \| number` 또는 그 배열    | -        | 선택한 값. `selection`이 `'multiple'`이면 배열. `v-model`에 연결하지 않으면 세트가 값을 직접 관리. |
| `required`   | `boolean`                          | `false`  | 마지막으로 남은 선택을 풀 수 없게 함.                                                              |
| `scroll`     | `boolean`                          | `false`  | 줄을 나누지 않고 가로로 스크롤                                                                     |
| `color`      | `AccentColor`                      | -        | 칩의 색상                                                                                          |
| `density`    | `0 \| -1 \| -2 \| -3`              | -        | 칩의 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                     |

#### 이벤트

| 이름                | 값                     | 설명                    |
| ------------------- | ---------------------- | ----------------------- |
| `update:modelValue` | 선택한 값 또는 그 배열 | 사용자가 선택을 바꿀 때 |

#### 슬롯

| 이름      | 설명 |
| --------- | ---- |
| `default` | 칩   |

### `RioFilterChip`, `RioBaselineFilterChip`

`class`와 `style`은 칩의 루트 요소에, 나머지 속성은 칩의 버튼에 적용됩니다.

#### Props

| 이름           | 타입                    | 기본값  | 설명                                                                                                                                         |
| -------------- | ----------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue`   | `boolean`               | `false` | 켜짐 여부. `v-model`에 연결하지 않으면 칩이 값을 직접 관리.                                                                                  |
| `value`        | `string \| number`      | -       | 세트에서 칩을 구분하는 값                                                                                                                    |
| `menu`         | `boolean`               | `false` | 누르면 선택하는 대신 메뉴를 엶.                                                                                                              |
| `open`         | `boolean`               | `false` | 메뉴가 열렸는지 여부. `v-model:open`에 연결.                                                                                                 |
| `removable`    | `boolean`               | `false` | 삭제 버튼을 표시                                                                                                                             |
| `elevated`     | `boolean`               | `false` | 외곽선 대신 그림자를 그림.                                                                                                                   |
| `color`        | `AccentColor`           | -       | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `density`      | `0 \| -1 \| -2 \| -3`   | -       | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                                                    |
| `disabled`     | `boolean`               | `false` | 비활성화                                                                                                                                     |
| `softDisabled` | `boolean`               | `false` | 포커스를 받을 수 있는 비활성화                                                                                                               |
| `locale`       | `string`                | 앱 언어 | 삭제 버튼의 언어                                                                                                                             |
| `messages`     | `Partial<ChipMessages>` | -       | 삭제 버튼의 [메시지](../intro/localization.md#messages)                                                                                      |

#### 이벤트

| 이름                | 값           | 설명                         |
| ------------------- | ------------ | ---------------------------- |
| `click`             | `MouseEvent` | 칩을 누를 때                 |
| `update:modelValue` | `boolean`    | 사용자가 칩을 켜거나 끌 때   |
| `update:open`       | `boolean`    | `menu` 칩을 누를 때          |
| `remove`            | -            | 사용자가 칩을 삭제하려 할 때 |

#### 슬롯

| 이름            | 설명                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `default`       | 칩의 텍스트                                                                                                                 |
| `icon`          | 꺼졌을 때의 앞쪽 아이콘. 스크린 리더는 읽지 않음.                                                                           |
| `selected-icon` | 켜졌을 때의 앞쪽 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `check`로 등록한 아이콘을 사용.      |
| `dropdown-icon` | `menu` 칩의 뒤쪽 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `dropdown`으로 등록한 아이콘을 사용. |
| `remove-icon`   | 삭제 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `remove`로 등록한 아이콘을 사용.          |

### `RioInputChip`, `RioBaselineInputChip`

`class`와 `style`은 칩의 루트 요소에, 나머지 속성은 칩의 버튼에 적용됩니다.

#### Props

| 이름           | 타입                    | 기본값  | 설명                                                      |
| -------------- | ----------------------- | ------- | --------------------------------------------------------- |
| `removeOnly`   | `boolean`               | `false` | 칩의 어느 곳을 눌러도 삭제                                |
| `color`        | `AccentColor`           | -       | 색상. 입력 칩에는 적용되는 곳이 없음.                     |
| `density`      | `0 \| -1 \| -2 \| -3`   | -       | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름. |
| `disabled`     | `boolean`               | `false` | 비활성화                                                  |
| `softDisabled` | `boolean`               | `false` | 포커스를 받을 수 있는 비활성화                            |
| `locale`       | `string`                | 앱 언어 | 삭제 버튼의 언어                                          |
| `messages`     | `Partial<ChipMessages>` | -       | 삭제 버튼의 [메시지](../intro/localization.md#messages)   |

#### 이벤트

| 이름     | 값           | 설명                                                 |
| -------- | ------------ | ---------------------------------------------------- |
| `click`  | `MouseEvent` | 칩을 누를 때. `removeOnly`인 칩에서는 발생하지 않음. |
| `remove` | -            | 사용자가 칩을 삭제하려 할 때                         |

#### 슬롯

| 이름          | 설명                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| `default`     | 칩의 텍스트                                                                                                        |
| `icon`        | 앞쪽 아이콘. 스크린 리더는 읽지 않음.                                                                              |
| `avatar`      | 앞쪽 이미지. `icon`보다 우선.                                                                                      |
| `remove-icon` | 삭제 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `remove`로 등록한 아이콘을 사용. |

### `RioBaselineAssistChip`, `RioBaselineSuggestionChip`

`class` 등 나머지 속성은 칩의 루트 요소인 `<button>`에 적용되며, `href`를 지정하면 `<a>`에 적용됩니다.

#### Props

| 이름           | 타입                  | 기본값  | 설명                                                                                                                                         |
| -------------- | --------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `elevated`     | `boolean`             | `false` | 외곽선 대신 그림자를 그림.                                                                                                                   |
| `href`         | `string`              | -       | 이동할 주소. 지정하면 링크로 그림.                                                                                                           |
| `color`        | `AccentColor`         | -       | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `density`      | `0 \| -1 \| -2 \| -3` | -       | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                                                    |
| `disabled`     | `boolean`             | `false` | 비활성화                                                                                                                                     |
| `softDisabled` | `boolean`             | `false` | 포커스를 받을 수 있는 비활성화                                                                                                               |

#### 이벤트

| 이름    | 값           | 설명         |
| ------- | ------------ | ------------ |
| `click` | `MouseEvent` | 칩을 누를 때 |

#### 슬롯

| 이름      | 설명                                  |
| --------- | ------------------------------------- |
| `default` | 칩의 텍스트                           |
| `icon`    | 앞쪽 아이콘. 스크린 리더는 읽지 않음. |

### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.                                                      |

## 출처

- Material 3 칩: [스펙](https://m3.material.io/components/chips/specs), [가이드라인](https://m3.material.io/components/chips/guidelines), [접근성](https://m3.material.io/components/chips/accessibility)
- 기본형 칩의 토큰: [Material Web `_md-comp-*-chip.scss`](https://github.com/material-components/material-web/tree/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass)
- Expressive 칩의 토큰: [Compose `ChipsTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ChipsTokens.kt)
- 키보드 동작: [WAI-ARIA 툴바 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/)
