<script setup>
import Basic from '/demos/components/scroll-field/Basic.vue';
import Options from '/demos/components/scroll-field/Options.vue';
import Loop from '/demos/components/scroll-field/Loop.vue';
import Editing from '/demos/components/scroll-field/Editing.vue';
</script>

# 스크롤 필드

스크롤 필드는 무게나 거리 같은 숫자를 위아래로 스크롤하여 고르는 데 사용됩니다. 시간을 고를 때는 [시간 선택기](./time-picker.md)를 사용해 주세요.

## 기본 사용

`min`과 `max`로 숫자의 범위를, `step`으로 간격을 정합니다. 가운데에 놓인 값이 `v-model`의 값이 됩니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/scroll-field/Basic.vue
:::

## 원하는 값 넣기 {#options}

숫자의 범위 대신 `options`에 고를 수 있는 값의 배열을 넘길 수 있습니다. 숫자와 텍스트를 모두 넣을 수 있습니다.

<Demo><Options /></Demo>

::: details
<<< @/demos/components/scroll-field/Options.vue
:::

표시되는 텍스트만 바꾸려면 `format`에 값을 텍스트로 바꾸는 함수를 넘겨 주세요.

```vue
<RioScrollField v-model="distance" :max="50" :format="(value) => `${value}km`" label="Distance" />
```

## 반복

`loop`를 지정하면 마지막 값 다음에 첫 번째 값이 이어집니다.

<Demo><Loop /></Demo>

::: details
<<< @/demos/components/scroll-field/Loop.vue
:::

## 직접 입력 {#editing}

필드에 포커스를 두고 Space나 Enter를 누르면 값을 직접 입력할 수 있습니다.  
키보드를 쓰지 않는 사용자도 입력할 수 있도록, `v-model:editing`으로 입력 상태를 바꾸는 버튼을 옆에 두세요.

<Demo><Editing /></Demo>

::: details
<<< @/demos/components/scroll-field/Editing.vue
:::

입력한 텍스트가 고를 수 있는 값이면 바로 `v-model`에 반영됩니다. 고를 수 없는 값인 채로 Enter를 누르거나 필드를 떠나면 `v-model:invalid`가 `true`가 됩니다. 오류 텍스트는 예시처럼 필드 아래에 직접 표시해 주세요.

## 크기

필드의 너비는 가장 긴 값의 글자 수에 따라 정해집니다. `size`로 직접 고를 수도 있습니다.

| `size`   | 글자 수  | 너비  |
| -------- | -------- | ----- |
| `small`  | 1~2자    | 100px |
| `medium` | 3자      | 120px |
| `large`  | 4자 이상 | 186px |

더 많은 값을 보여 주려면 CSS의 `block-size`로 높이를 늘려 주세요.

## 색상과 비활성화

`color`로 직접 입력할 때의 외곽선과 텍스트, 커서의 색상을 바꿀 수 있습니다.  
`disabled`와 `soft-disabled`의 차이는 [버튼](./button.md#disabled)과 같습니다.

## 접근성 {#accessibility}

`label`은 스크린 리더가 읽는 필드의 이름이므로 지정해 주세요. 필드를 여러 개 나란히 둘 때는 예시처럼 화면에도 이름을 표시해 주세요.  
스크린 리더는 필드를 목록 상자로, 값을 그 안의 옵션으로 읽습니다(Rio의 선택).

Material 3는 스크롤 필드에 키보드로 값을 입력하는 방법을 반드시 함께 제공하도록 요구합니다. [직접 입력](#editing)을 여는 버튼이나 별도의 텍스트 필드를 두세요.

### 키보드

| 키           | 동작                  |
| ------------ | --------------------- |
| Tab          | 필드로 이동           |
| ↑ ↓          | 위나 아래의 값을 선택 |
| Space, Enter | 직접 입력을 시작      |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- Home과 End로 처음과 마지막 값을 선택합니다.
- 직접 입력하는 동안 Enter를 누르면 입력을 마치고, Escape를 누르면 입력하기 전의 값으로 되돌립니다.

## 스펙

Material 3가 규정하는 스크롤 필드 명세입니다.

### 치수

| 요소                   | 크기                |
| ---------------------- | ------------------- |
| 최소 높이              | 120px               |
| 최소 너비(2, 3, 4자리) | 100px, 120px, 186px |
| 모서리                 | 16px                |
| 값 사이                | 16px                |
| 외곽선(직접 입력)      | 2px                 |

선택된 값은 display-large의 emphasized 스타일, 나머지 값은 display-medium입니다.

### 색상

| 요소                              | 색상                       |
| --------------------------------- | -------------------------- |
| 배경                              | `surface-container-lowest` |
| 선택된 값                         | `on-surface`               |
| 나머지 값                         | `outline`                  |
| 직접 입력할 때의 외곽선, 값, 커서 | `primary`                  |

비활성화된 필드는 38%의 불투명도로 그립니다.

## 권장 사항

Material 3의 [스크롤 필드 가이드라인](https://m3.material.io/components/scroll-fields/guidelines)이 권장하는 사용법입니다.

- 네 자리 이하의 값에 사용해 주세요. 목록이 아주 길다면 간격을 넓히거나 [텍스트 필드](./text-field.md)를 사용해 주세요.
- 되도록 대화상자가 아닌 화면의 내용과 함께 배치해 주세요.
- 위아래의 값이 잘려 보이게 하여 스크롤할 수 있음을 알려 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **숫자 표시**: 숫자는 앱 언어의 숫자로, 두 자리 이상으로 표시합니다. 예를 들어 5는 `05`로 표시합니다.
- **스크롤**: 터치와 트랙패드로는 자유롭게 스크롤하고, 마우스 휠은 한 칸에 값 하나씩 움직입니다. 가운데를 지나는 값이 바로 `v-model`에 반영됩니다.
- **오류**: 스펙에 오류 색상이 없어 `error`를 사용합니다.
- **긴 목록**: 모든 값을 한 번에 그리므로 값이 수천 개라면 느려질 수 있습니다.
- **모션**: 선택된 값은 `fast-spatial`로 커집니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 크기와 스크롤이 바로 바뀝니다.

## API

### `RioScrollField`

`class` 등 나머지 속성은 필드의 루트 요소에 적용됩니다.

#### Props

| 이름           | 타입                             | 기본값            | 설명                                                                                                     |
| -------------- | -------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------- |
| `modelValue`   | `number \| string`               | 첫 번째 값        | 선택한 값. `v-model`로 연결하지 않으면 필드가 값을 직접 관리.                                            |
| `label`        | `string`                         | -                 | 스크린 리더가 읽는 필드의 이름                                                                           |
| `min`, `max`   | `number`                         | `0`, `100`        | 숫자의 범위                                                                                              |
| `step`         | `number`                         | `1`               | 숫자의 간격                                                                                              |
| `options`      | `(number \| string)[]`           | -                 | 숫자의 범위 대신 사용할 값                                                                               |
| `format`       | `(value) => string`              | -                 | 값을 표시할 텍스트로 바꾸는 함수                                                                         |
| `loop`         | `boolean`                        | `false`           | 끝없이 반복                                                                                              |
| `size`         | `'small' \| 'medium' \| 'large'` | 가장 긴 값에 맞춤 | 크기                                                                                                     |
| `editing`      | `boolean`                        | `false`           | 직접 입력하는지 여부. `v-model:editing`으로 연결.                                                        |
| `invalid`      | `boolean`                        | `false`           | 오류로 표시할지 여부. `v-model:invalid`로 연결.                                                          |
| `name`         | `string`                         | -                 | 폼에 제출할 이름                                                                                         |
| `color`        | `AccentColor`                    | `'primary'`       | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |
| `locale`       | `string`                         | 앱 언어           | 숫자를 표시할 언어                                                                                       |
| `disabled`     | `boolean`                        | `false`           | 비활성화                                                                                                 |
| `softDisabled` | `boolean`                        | `false`           | 포커스를 받을 수 있는 비활성화                                                                           |

#### 이벤트

| 이름                | 값                 | 설명                                |
| ------------------- | ------------------ | ----------------------------------- |
| `update:modelValue` | `number \| string` | 사용자가 값을 바꿀 때               |
| `update:editing`    | `boolean`          | 직접 입력을 시작하거나 마칠 때      |
| `update:invalid`    | `boolean`          | 입력한 텍스트의 오류 여부가 바뀔 때 |

#### CSS 변수

| 이름                             | 기본값 | 설명                    |
| -------------------------------- | ------ | ----------------------- |
| `--rio-scroll-field-item-height` | `52px` | 값 하나가 차지하는 높이 |

## 출처

- Material 3 스크롤 필드: [스펙](https://m3.material.io/components/scroll-fields/specs), [가이드라인](https://m3.material.io/components/scroll-fields/guidelines), [접근성](https://m3.material.io/components/scroll-fields/accessibility)
- 높이와 값의 간격: [Compose `ScrollField.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ScrollField.kt)
- 키보드 동작: [WAI-ARIA 목록 상자 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
