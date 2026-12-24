<script setup>
import Variants from '/demos/components/text-field/Variants.vue';
import Icons from '/demos/components/text-field/Icons.vue';
import Supporting from '/demos/components/text-field/Supporting.vue';
import Validation from '/demos/components/text-field/Validation.vue';
import TextArea from '/demos/components/text-field/TextArea.vue';
import Baseline from '/demos/components/text-field/Baseline.vue';
import Disabled from '/demos/components/text-field/Disabled.vue';
</script>

# 텍스트 필드

텍스트 필드는 이름이나 이메일처럼 사용자가 직접 입력하는 텍스트를 받습니다.

## 기본 사용

필드의 이름은 `label`로 지정할 수 있으며, 입력한 텍스트는 `v-model`에 연결됩니다.  
`variant`로 필드의 모습을 고를 수 있습니다. 기본값은 `filled`입니다.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/text-field/Variants.vue
:::

`type`, `placeholder`, `autocomplete`처럼 HTML `<input>`이 받는 속성도 그대로 사용할 수 있습니다. `type="number"`를 지정하면 `v-model`의 값은 숫자가 됩니다.

너비는 `class`나 `style`로 지정해 주세요.

## 아이콘과 앞뒤 텍스트 {#icons}

`leading-icon`과 `trailing-icon` 슬롯에 아이콘이나 [아이콘 버튼](./icon-button.md)을 넣을 수 있습니다.  
`prefix`와 `suffix`에는 통화 기호나 단위처럼 입력한 텍스트의 앞뒤에 붙일 텍스트를 넣을 수 있습니다. 해당 텍스트는 `v-model`에 영향을 주지 않습니다.

<Demo><Icons /></Demo>

::: details
<<< @/demos/components/text-field/Icons.vue
:::

## 보조 텍스트와 오류 {#supporting-text}

`supporting-text`로 필드 아래에 설명을 넣을 수 있습니다.  
`error`를 지정하면 필드가 오류 색상으로 변경되고, 표시 중인 보조 텍스트 대신 `error-text`를 보여 줍니다.  
오류 아이콘은 `trailing-icon` 슬롯에 직접 지정해야 합니다.

<Demo><Supporting /></Demo>

::: details
<<< @/demos/components/text-field/Supporting.vue
:::

`maxlength`를 지정하면 입력할 수 있는 글자 수를 제한하고, 입력한 글자 수를 필드 아래에 표시합니다.

보조 텍스트가 없는 필드는 오류 텍스트가 나타날 때 아래의 내용이 밀립니다. `reserve-space`를 지정하면 필드 아래에 보조 텍스트 한 줄만큼 미리 공간을 비워 두어 이를 방지할 수 있습니다.

```vue
<RioTextField v-model="email" label="Email" type="email" required reserve-space />
```

## 폼 검증 {#validation}

`required`, `type="email"`, `pattern`처럼 브라우저가 검사하는 규칙에 맞지 않으면, 브라우저의 말풍선 대신 필드 아래에 오류를 표시합니다.  
오류는 사용자가 입력을 마치고 필드를 떠나거나 폼을 제출할 때 나타납니다.

<Demo><Validation /></Demo>

::: details
<<< @/demos/components/text-field/Validation.vue
:::

`error`와 `error-text`를 함께 지정하면 브라우저의 오류보다 우선합니다. 브라우저의 말풍선을 그대로 사용하려면 `:validation-messages="false"`를 지정해 주세요.

## 여러 줄 입력 {#multiline}

`multiline`을 지정하면 여러 줄을 입력할 수 있습니다. 높이는 `rows`로 정한 줄 수만큼 높아지며, 넘치면 필드 안에서 스크롤됩니다.  
`grow`를 함께 지정하면 입력한 만큼 높이가 늘어납니다. `max-rows`로 최대 줄 수를 정할 수 있습니다.

<Demo><TextArea /></Demo>

::: details
<<< @/demos/components/text-field/TextArea.vue
:::

## 기본형 텍스트 필드 {#baseline}

Expressive 이전의 모습이 필요하다면 `RioBaselineTextField`를 사용해 주세요. 사용법은 `RioTextField`와 같습니다.

<Demo><Baseline /></Demo>

::: details
<<< @/demos/components/text-field/Baseline.vue
:::

[셀렉트](./select.md#baseline)와 [날짜 선택기](./date-picker.md#baseline)의 필드는 `baseline-field`를 지정하면 기본형으로 그립니다.

## 색상

`color`로 포커스 링과 입력 커서의 색상을 바꿀 수 있습니다. `error`가 `true`이거나 브라우저 검증 오류가 표시 중일 땐 `color`를 무시합니다.

```vue
<RioTextField v-model="name" label="Name" color="tertiary" />
```

## 비활성화와 읽기 전용 {#disabled}

- `disabled`: 포커스를 받지 않고, 폼에 값을 제출하지 않습니다.
- `readonly`: 수정할 수는 없지만 포커스를 받고, 폼에 값을 제출합니다. 텍스트를 선택하거나 복사할 수 있습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/text-field/Disabled.vue
:::

다른 컴포넌트와 달리 `soft-disabled` 속성이 없습니다. 대신 `readonly`를 사용해 주세요.

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 필드의 높이를 줄일 수 있습니다. 텍스트의 크기는 바뀌지 않습니다.

| `density` | `label`이 있을 때 | `label`이 없을 때 |
| --------- | ----------------- | ----------------- |
| `0`       | 56px              | 56px              |
| `-1`      | 52px              | 52px              |
| `-2`      | 52px              | 48px              |
| `-3`      | 52px              | 44px              |

기본형 `outlined`를 제외한 필드는 `label`이 있을 경우 `density`를 `-1`까지만 적용합니다.  
여러 줄 필드는 줄 수에 맞춘 높이에서 단계마다 4px씩 줄어듭니다.

## 접근성 {#accessibility}

`label`은 화면에 보이는 필드의 이름이자 스크린 리더가 읽는 이름입니다. `label`을 사용하지 않는다면 `aria-label`로 이름을 지정해 주세요.  
보조 텍스트와 `prefix`, `suffix`는 필드의 설명으로 함께 읽고, 오류는 나타날 때 바로 읽습니다. 글자 수는 "글자 수: 6자 중 3자"처럼 읽으며, `messages`로 바꿀 수 있습니다.

`trailing-icon`에 넣은 버튼에는 "지우기"나 "비밀번호 표시"처럼 동작을 설명하는 이름을 지정해 주세요.

> **스펙과 다른 점.** Material 3는 오류 텍스트에 `alert` 역할을 지정하도록 설명합니다. Rio는 브라우저의 오류를 글자를 입력할 때마다 읽지 않도록, 처음 나타날 때와 오류의 종류가 바뀔 때만 읽게 합니다. `error-text`는 스펙을 따릅니다.

### 키보드

| 키  | 동작        |
| --- | ----------- |
| Tab | 필드로 이동 |

## 스펙

Material 3가 규정하는 텍스트 필드 명세입니다.

### 치수

| 요소                    | Expressive | 기본형 |
| ----------------------- | ---------- | ------ |
| 높이                    | 56px       | 56px   |
| 모서리                  | 12px       | 4px    |
| 좌우 여백               | 16px       | 16px   |
| 아이콘이 있는 쪽 여백   | 16px       | 12px   |
| 아이콘                  | 24px       | 24px   |
| 아이콘과 텍스트 사이    | 16px       | 16px   |
| 필드와 보조 텍스트 사이 | 2px        | 4px    |

입력한 텍스트는 body-large, 위로 옮겨진 이름과 보조 텍스트는 label-small(기본형은 body-small)입니다.

기본형 `filled` 텍스트 필드의 경우, 모서리 둥글기는 컴포넌트 상단에만 적용됩니다.

> **스펙과 다른 점.** Material 3의 스펙은 모서리를 본문에서는 16dp로, 토큰에서는 12dp로 설명합니다. Rio의 텍스트 필드는 현재 스펙 본문 대신 토큰을 따릅니다.

### 색상

| 요소                       | Expressive            | 기본형                               |
| -------------------------- | --------------------- | ------------------------------------ |
| 배경(`filled`)             | `surface-container`   | `surface-container-highest`          |
| 밑줄(`filled`)             | -                     | `on-surface-variant` 1px             |
| 밑줄(`filled`, 포커스)     | -                     | `primary` 2px                        |
| 외곽선(`outlined`)         | `outline-variant` 1px | `outline` 1px                        |
| 외곽선(`outlined`, 포커스) | -                     | `primary` 3px                        |
| 포커스 링                  | `primary` 3px         | -                                    |
| 이름                       | `on-surface-variant`  | `on-surface-variant`                 |
| 이름(포커스)               | `on-surface-variant`  | `primary`                            |
| 입력 커서                  | `primary`             | `primary`                            |
| 입력한 텍스트              | `on-surface`          | `on-surface`                         |
| 앞뒤 텍스트                | `on-surface`          | `on-surface-variant`                 |
| 보조 텍스트, 아이콘        | `on-surface-variant`  | `on-surface-variant`                 |
| 상태 레이어                | `on-surface`          | `on-surface`(`filled`를 호버할 때만) |

오류일 때의 색상은 아래와 같습니다.

- `filled`: 배경은 `error-container`, 필드 안의 텍스트와 아이콘, 입력 커서, 포커스 링은 `on-error-container`, 필드 아래의 오류 텍스트는 `error`로 칠해집니다.
- `outlined`: 이름과 외곽선, 입력 커서, 포커스 링, 오류 텍스트, 뒤쪽 아이콘이 `error`로 칠해집니다.
- 기본형: 이름과 밑줄, 외곽선, 입력 커서, 오류 텍스트, 뒤쪽 아이콘이 `error`로 칠해집니다.

비활성화된 필드는 텍스트와 아이콘이 `on-surface` 38%, 배경이 `on-surface` 10%(기본형은 4%), 외곽선이 `on-surface` 12%입니다.

> **스펙과 다른 점.** Material 3의 토큰은 오류인 `filled` 안의 텍스트와 아이콘에 `error`를 사용합니다. 라이트 모드에서 `error-container`와의 대비가 약 2.4:1로, 스펙이 요구하는 텍스트 4.5:1과 아이콘 3:1에 미치지 못합니다. 따라서 `error-container`와 짝을 이루는 `on-error-container`를 사용합니다.

## 권장 사항

Material 3의 [텍스트 필드 가이드라인](https://m3.material.io/components/text-fields/guidelines)이 권장하는 사용법입니다.

- 모든 필드에 `label`을 지정하고, 잘리지 않도록 짧게 적어 주세요.
- `filled`를 기본으로 사용하고, 필드의 배경이 주변과 잘 구분되지 않는 곳에서는 `outlined`를 사용해 주세요.
- 한 영역 안에서는 `filled`와 `outlined`를 섞지 마세요.
- 보조 텍스트와 오류 텍스트는 되도록 한 줄에 들어가도록 짧게 적어 주세요.
- 오류 텍스트에는 무엇이 잘못되었는지보다 어떻게 고칠 수 있는지 적어 주세요. 오류 아이콘도 함께 보여 주세요.
- 웹에서는 늘어나는 필드(`grow`)보다 높이가 고정된 `multiline`을 사용해 주세요.
- 넓은 화면에서 필드가 화면 전체를 채우지 않게 해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **한글 입력**: 글자를 조합하는 동안에도 `v-model`의 값이 바로 바뀝니다. 조합이 끝난 값만 필요하다면 `compositionend` 이벤트를 사용해 주세요.
- **높이 조절**: 여러 줄 필드는 모서리를 끌어 `rows`보다 크게 늘릴 수 있습니다. `grow`를 지정한 필드는 끌 수 없습니다.
- **필수 표시**: `required`를 지정하면 이름 뒤에 별표를 붙입니다.
- **`novalidate`**: 폼에 `novalidate`를 지정하면 앱의 검증을 우선하여 브라우저의 오류를 표시하지 않습니다.
- **모션**: 이름은 `fast-spatial`로 움직이고 색상은 `fast-effects`로 바뀝니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 이름은 바로 옮겨집니다.

## API

### `RioTextField`, `RioBaselineTextField`

`class`와 `style`은 필드의 루트 요소에, `id`, `type`, `name`, `placeholder` 등 나머지 속성과 이벤트 리스너는 내부의 `<input>`이나 `<textarea>`에 적용됩니다.

#### Props

| 이름                 | 타입                         | 기본값      | 설명                                                                                                     |
| -------------------- | ---------------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `modelValue`         | `string \| number`           | `''`        | 입력한 텍스트. `type="number"`면 숫자. `v-model`에 연결하지 않으면 필드가 값을 직접 관리.                |
| `label`              | `string`                     | -           | 필드의 이름                                                                                              |
| `variant`            | `'filled' \| 'outlined'`     | `'filled'`  | 필드의 모습                                                                                              |
| `prefix`, `suffix`   | `string`                     | -           | 입력한 텍스트의 앞뒤에 붙일 텍스트                                                                       |
| `supportingText`     | `string`                     | -           | 필드 아래의 설명                                                                                         |
| `error`              | `boolean`                    | `false`     | 오류로 표시                                                                                              |
| `errorText`          | `string`                     | -           | `error`일 때 설명 대신 보여 줄 텍스트                                                                    |
| `reserveSpace`       | `boolean`                    | `false`     | 설명, 오류, 글자 수가 표시될 한 줄을 비어 있어도 유지                                                    |
| `validationMessages` | `boolean`                    | `true`      | 브라우저의 검증 오류를 필드 아래에 표시                                                                  |
| `maxlength`          | `number`                     | -           | 최대 글자 수. 지정하면 글자 수를 표시.                                                                   |
| `multiline`          | `boolean`                    | `false`     | 여러 줄을 입력                                                                                           |
| `rows`               | `number`                     | `3`         | 여러 줄 필드의 줄 수. `grow`면 최소 줄 수이며 기본값은 `1`.                                              |
| `grow`               | `boolean`                    | `false`     | 입력한 만큼 높이를 늘림.                                                                                 |
| `maxRows`            | `number`                     | -           | `grow`일 때의 최대 줄 수                                                                                 |
| `color`              | `AccentColor`                | `'primary'` | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |
| `density`            | `0 \| -1 \| -2 \| -3`        | -           | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                |
| `required`           | `boolean`                    | `false`     | 필수 입력. 이름 뒤에 별표를 표시.                                                                        |
| `disabled`           | `boolean`                    | `false`     | 비활성화                                                                                                 |
| `readonly`           | `boolean`                    | `false`     | 읽기 전용                                                                                                |
| `locale`             | `string`                     | 앱 언어     | 글자 수를 읽는 언어                                                                                      |
| `messages`           | `Partial<TextFieldMessages>` | -           | 글자 수를 읽는 [메시지](../intro/localization.md#messages)                                               |

#### 이벤트

| 이름                | 값                 | 설명                      |
| ------------------- | ------------------ | ------------------------- |
| `update:modelValue` | `string \| number` | 사용자가 텍스트를 바꿀 때 |

#### 슬롯

| 이름            | 설명                        |
| --------------- | --------------------------- |
| `leading-icon`  | 앞쪽 아이콘이나 아이콘 버튼 |
| `trailing-icon` | 뒤쪽 아이콘이나 아이콘 버튼 |

#### CSS 변수

| 이름            | 기본값 | 설명                                 |
| --------------- | ------ | ------------------------------------ |
| `--rio-density` | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용. |

## 출처

- Material 3 텍스트 필드: [스펙](https://m3.material.io/components/text-fields/specs), [가이드라인](https://m3.material.io/components/text-fields/guidelines), [접근성](https://m3.material.io/components/text-fields/accessibility)
- Expressive 텍스트 필드의 토큰: [Material 3 텍스트 필드 스펙](https://m3.material.io/components/text-fields/specs)의 토큰 표
- 기본형 텍스트 필드의 토큰: [Material Web `_md-comp-*-text-field.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass)
