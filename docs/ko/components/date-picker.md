<script setup>
import Docked from '/demos/components/date-picker/Docked.vue';
import Modal from '/demos/components/date-picker/Modal.vue';
import Dialog from '/demos/components/date-picker/Dialog.vue';
import Range from '/demos/components/date-picker/Range.vue';
import Limits from '/demos/components/date-picker/Limits.vue';
import Language from '/demos/components/date-picker/Language.vue';
import Disabled from '/demos/components/date-picker/Disabled.vue';
</script>

# 날짜 선택기

날짜 선택기는 달력에서 고르거나 직접 입력하여 날짜나 기간을 정하는 데 사용됩니다.

## 기본 사용

`RioDatePicker`는 날짜를 입력하는 필드와 그 아래에 열리는 달력을 함께 제공합니다.  
날짜는 `v-model`에 연결되며, `2026-12-24`와 같은 `YYYY-MM-DD` 형식의 문자열입니다. 달력에서 고른 날짜는 확인 버튼을 눌러야 반영됩니다.

<Demo><Docked /></Demo>

::: details
<<< @/demos/components/date-picker/Docked.vue
:::

::: info
버튼의 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `calendar`, `edit`, `previous`, `next`, `dropdown`, `close`로 등록하거나 각 슬롯에 넣어 주세요.
:::

`clearable`을 지정하면 달력에 날짜를 지우는 버튼을 추가합니다.

## 대화상자로 열기 {#modal}

대화상자로 열어야 할 경우 `variant="modal"`을 지정하면 달력을 대화상자로 엽니다.  
생년월일처럼 먼 날짜를 고를 때는 `initial-mode="input"`을 지정하여 직접 입력하는 화면으로 열 수 있습니다.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/date-picker/Modal.vue
:::

### 필드 없이 열기 {#dialog}

필드가 필요하지 않다면 `RioDatePickerDialog`를 사용해 주세요.  
대화상자의 열림 상태는 `v-model:open`에 연결됩니다.

<Demo><Dialog /></Demo>

::: details
<<< @/demos/components/date-picker/Dialog.vue
:::

### 전체 화면 {#full-screen}

휴대폰에서 대화상자가 화면 전체를 채우게 하려면 `RioDatePickerDialog`의 `variant`나 `RioDatePicker`의 `dialog-variant`를 지정해 주세요.

- `basic`(기본값): 항상 일반 대화상자로 엽니다.
- `full-screen`: 항상 화면 전체를 채웁니다.
- `adaptive`: 화면의 너비가 600px보다 좁으면 전체 화면으로, 넓으면 일반 대화상자로 엽니다.

```vue
<RioDatePickerDialog v-model="date" v-model:open="open" variant="adaptive" />
```

## 기간 선택 {#range}

`RioDateRangePickerDialog`는 시작일과 종료일을 고르는 대화상자입니다. 두 날짜는 `v-model:start`와 `v-model:end`에 각각 연결됩니다.

<Demo><Range /></Demo>

::: details
<<< @/demos/components/date-picker/Range.vue
:::

`variant`의 기본값은 `adaptive`입니다. 종료일 없이 시작일만 고르고 확인을 누를 수도 있습니다.

## 날짜 범위 제한 {#limits}

`min`과 `max`로 날짜의 범위를 정할 수 있습니다.  
주말처럼 특정한 날짜를 제외하려면 `is-date-disabled`에 날짜를 받아 `true`나 `false`를 돌려주는 함수를 넘겨 주세요.

<Demo><Limits /></Demo>

::: details
<<< @/demos/components/date-picker/Limits.vue
:::

## 언어 {#language}

달과 요일 이름, 날짜 형식, 한 주의 시작 요일은 앱의 언어를 따릅니다. 컴포넌트의 `locale`에 언어를 넘겨 컴포넌트의 언어를 바꿀 수 있습니다.  
별개로 한 주의 시작 요일을 바꾸려면 `first-day-of-week`에 1(월요일)부터 7(일요일)까지의 숫자를 넘겨 주세요.

<Demo><Language /></Demo>

::: details
<<< @/demos/components/date-picker/Language.vue
:::

앱 전체의 언어를 설정하는 방법은 [다국어화](../intro/localization.md)를 확인해 주세요.

## 기본형 필드 {#baseline}

Expressive 이전의 필드 모습이 필요하다면 `baseline-field`를 지정해 주세요.

```vue
<RioDatePicker v-model="date" label="Departure" baseline-field />
```

## 색상

`color`로 선택한 날짜와 오늘의 표시, 버튼의 색상을 바꿀 수 있습니다.

```vue
<RioDatePicker v-model="date" label="Departure" color="tertiary" />
```

## 비활성화 {#disabled}

`disabled`를 지정하면 포커스를 받지 않고 폼에 값을 제출하지 않습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/date-picker/Disabled.vue
:::

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `RioDatePicker`의 `density`를 낮춰 필드의 높이를 줄일 수 있습니다. 달력의 크기는 바뀌지 않습니다.

```vue
<RioDatePicker v-model="date" label="Departure" :density="-1" />
```

필드의 높이는 [텍스트 필드](./text-field.md#density)와 같습니다. 상위 요소의 `--rio-density`도 필드에만 적용됩니다.

## 접근성 {#accessibility}

`label`은 화면에 보이는 필드의 이름이자 스크린 리더가 읽는 이름입니다.  
스크린 리더는 달력의 날짜를 숫자만이 아니라 "2026년 12월 24일 목요일"처럼 읽으며, 오늘과 선택한 날짜도 함께 알립니다.

달력을 사용하지 않고도 날짜를 입력할 수 있습니다. 구분 기호나 앞자리의 0은 자유롭게 입력해도 되며, Enter를 누르거나 필드를 떠나면 언어에 맞는 형식으로 정리됩니다.

### 키보드

| 키                         | 동작                                     |
| -------------------------- | ---------------------------------------- |
| 방향 키                    | 하루나 한 주씩 이동                      |
| Enter                      | 날짜를 선택하고 달력을 닫음              |
| Page Up, Page Down         | 이전 달이나 다음 달의 같은 날짜로 이동   |
| Shift + Page Up, Page Down | 이전 연도나 다음 연도의 같은 날짜로 이동 |
| Home, End                  | 그 달의 첫날이나 마지막 날로 이동        |
| Shift + M, Shift + Y       | 달이나 연도를 고르는 버튼으로 이동       |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 필드에서 Alt + ↓를 누르거나 달력 버튼을 누르면 달력을 열고 선택한 날짜로, 없으면 오늘로 포커스를 옮깁니다.
- 필드를 마우스로 누르면 달력이 열리지만, 바로 입력할 수 있도록 포커스는 필드에 남습니다.
- 달력을 닫으면 포커스가 필드로 돌아갑니다.
- 선택할 수 없는 날짜도 포커스를 받지만 선택할 수는 없습니다.
- 기간을 고를 때 Enter로 종료일을 선택하면 기간이 바로 확정됩니다.

## 스펙

Material 3가 규정하는 날짜 선택기 명세입니다.

### 치수

| 요소             | 필드 아래의 달력 | 대화상자 | 기간 선택(전체 화면) |
| ---------------- | ---------------- | -------- | -------------------- |
| 너비             | 360px            | 360px    | 화면 전체            |
| 모서리           | 16px             | 28px     | 0px                  |
| 헤더 높이        | -                | 120px    | 128px                |
| 날짜             | 40px             | 40px     | 40px                 |
| 날짜의 터치 영역 | 48px             | 48px     | 48px                 |

날짜는 body-large, 대화상자의 헤드라인은 headline-large, 전체 화면의 헤드라인은 title-large입니다.

### 색상

| 요소                 | 색상                                             |
| -------------------- | ------------------------------------------------ |
| 배경                 | `surface-container-high`                         |
| 날짜, 요일           | `on-surface`                                     |
| 오늘                 | `primary` 텍스트와 외곽선                        |
| 선택한 날짜          | `primary` / `on-primary`                         |
| 시작일과 종료일 사이 | `secondary-container` / `on-secondary-container` |
| 헤더와 달, 연도 버튼 | `on-surface-variant`                             |

필드 아래의 달력에는 이전 달과 다음 달의 날짜도 `on-surface` 38%로 보이며, 선택할 수 있습니다. 대화상자에는 그 달의 날짜만 보입니다.

## 권장 사항

Material 3의 [날짜 선택기 가이드라인](https://m3.material.io/components/date-pickers/guidelines)이 권장하는 사용법입니다.

- 넓은 화면에서는 필드 아래에 열리는 달력을, 좁은 화면에서는 대화상자나 전체 화면을 사용해 주세요.
- 먼 과거나 미래의 날짜를 고를 때는 직접 입력하는 화면부터 보여 주거나, 필드 아래에 열리는 달력을 사용해 주세요.
- 날짜를 지울 필요가 없다면 `clearable`을 지정하지 마세요. 키보드로 거쳐야 하는 버튼이 줄어듭니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **필드의 모습**: 스펙의 날짜 선택기는 기본형 필드로 그려져 있고 Expressive 필드에 대한 설명이 없습니다. Rio는 [텍스트 필드](./text-field.md)와 같은 Expressive 필드를 사용합니다.
- **기간을 고르는 순서**: 첫 번째로 누른 날짜가 시작일, 그 이후의 날짜를 누르면 종료일이 됩니다. 시작일보다 이른 날짜를 누르면 그 날짜가 새로운 시작일이 됩니다.
- **연도의 범위**: `min`과 `max`가 없으면 1900년부터 2100년까지 고를 수 있습니다. 직접 입력할 때는 제한이 없습니다.
- **열린 채로 비활성화**: 달력이나 대화상자가 열려 있을 때 비활성화되면 취소를 누른 것처럼 닫히며, 고르던 날짜는 반영되지 않습니다.
- **클릭 이벤트**: 달력 안의 클릭은 선택기를 감싼 앱의 요소로 전달되지 않습니다.
- **달력의 종류**: 언어와 관계없이 그레고리력만 지원하며, 필드에는 아라비아 숫자(0~9)만 입력할 수 있습니다.
- **모션**: 대화상자의 달력은 옆으로 밀거나 화살표를 눌러 넘길 수 있습니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 화살표를 눌렀을 때 달이 바로 바뀝니다.

## API

### 공통 Props {#common-props}

세 컴포넌트가 함께 받는 props입니다.

| 이름             | 타입                          | 기본값       | 설명                                                                                                                                         |
| ---------------- | ----------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `min`, `max`     | `string`                      | -            | 선택할 수 있는 첫 날짜와 마지막 날짜. `YYYY-MM-DD`.                                                                                          |
| `isDateDisabled` | `(date: string) => boolean`   | -            | 선택할 수 없는 날짜를 정하는 함수                                                                                                            |
| `initialMode`    | `'calendar' \| 'input'`       | `'calendar'` | 대화상자가 열릴 때 보여 줄 화면                                                                                                              |
| `clearable`      | `boolean`                     | `false`      | 날짜를 지우는 버튼을 표시                                                                                                                    |
| `baselineField`  | `boolean`                     | `false`      | 필드를 Expressive 이전의 모습으로 그림.                                                                                                      |
| `color`          | `AccentColor`                 | -            | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `locale`         | `string`                      | 앱 언어      | 언어                                                                                                                                         |
| `firstDayOfWeek` | `number`                      | 언어를 따름  | 한 주의 시작 요일. 1(월요일)~7(일요일).                                                                                                      |
| `messages`       | `Partial<DatePickerMessages>` | -            | 선택기의 [메시지](../intro/localization.md#messages)                                                                                         |

### `RioDatePicker`

`class`와 `style`은 선택기의 루트 요소에, 나머지 속성과 이벤트 리스너는 필드의 `<input>`에 적용됩니다.

#### Props

| 이름             | 타입                                     | 기본값       | 설명                                                                            |
| ---------------- | ---------------------------------------- | ------------ | ------------------------------------------------------------------------------- |
| `modelValue`     | `string`                                 | -            | 날짜. `v-model`에 연결하지 않으면 선택기가 값을 직접 관리.                      |
| `open`           | `boolean`                                | `false`      | 달력이 열렸는지 여부. `v-model:open`에 연결하지 않으면 선택기가 값을 직접 관리. |
| `label`          | `string`                                 | -            | 필드의 이름                                                                     |
| `variant`        | `'docked' \| 'modal'`                    | `'docked'`   | 달력을 필드 아래에 열지, 대화상자로 열지                                        |
| `dialogVariant`  | `'basic' \| 'full-screen' \| 'adaptive'` | `'basic'`    | `variant`가 `'modal'`일 때 대화상자의 모습                                      |
| `fieldVariant`   | `'filled' \| 'outlined'`                 | `'outlined'` | 필드의 모습                                                                     |
| `supportingText` | `string`                                 | 날짜 형식    | 필드 아래의 설명                                                                |
| `error`          | `boolean`                                | `false`      | 오류로 표시                                                                     |
| `errorText`      | `string`                                 | -            | `error`일 때 설명 대신 보여 줄 텍스트                                           |
| `reserveSpace`   | `boolean`                                | `false`      | `supportingText`를 빈 문자열로 지정해도 필드 아래의 한 줄을 유지                |
| `density`        | `0 \| -1 \| -2 \| -3`                    | -            | 필드의 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                |
| `required`       | `boolean`                                | `false`      | 필수 입력. 이름 뒤에 별표를 표시.                                               |
| `disabled`       | `boolean`                                | `false`      | 비활성화                                                                        |
| `name`           | `string`                                 | -            | 폼에 제출할 이름. `YYYY-MM-DD` 형식으로 제출.                                   |

#### 이벤트

| 이름                | 값                    | 설명                             |
| ------------------- | --------------------- | -------------------------------- |
| `update:modelValue` | `string \| undefined` | 사용자가 날짜를 바꾸거나 지울 때 |
| `update:open`       | `boolean`             | 달력이 열리거나 닫힐 때          |

### `RioDatePickerDialog`

#### Props

| 이름         | 타입                                     | 기본값    | 설명                                             |
| ------------ | ---------------------------------------- | --------- | ------------------------------------------------ |
| `modelValue` | `string`                                 | -         | 날짜. `v-model`에 연결.                          |
| `open`       | `boolean`                                | `false`   | 대화상자가 열렸는지 여부. `v-model:open`에 연결. |
| `variant`    | `'basic' \| 'full-screen' \| 'adaptive'` | `'basic'` | 대화상자의 모습                                  |

#### 이벤트

| 이름                | 값                    | 설명                             |
| ------------------- | --------------------- | -------------------------------- |
| `update:modelValue` | `string \| undefined` | 사용자가 날짜를 바꾸거나 지울 때 |
| `update:open`       | `boolean`             | 대화상자가 열리거나 닫힐 때      |

### `RioDateRangePickerDialog`

#### Props

| 이름           | 타입                                     | 기본값       | 설명                                                     |
| -------------- | ---------------------------------------- | ------------ | -------------------------------------------------------- |
| `start`, `end` | `string`                                 | -            | 시작일과 종료일. `v-model:start`와 `v-model:end`에 연결. |
| `open`         | `boolean`                                | `false`      | 대화상자가 열렸는지 여부. `v-model:open`에 연결.         |
| `variant`      | `'basic' \| 'full-screen' \| 'adaptive'` | `'adaptive'` | 대화상자의 모습                                          |

#### 이벤트

| 이름                         | 값                    | 설명                             |
| ---------------------------- | --------------------- | -------------------------------- |
| `update:start`, `update:end` | `string \| undefined` | 사용자가 기간을 바꾸거나 지울 때 |
| `update:open`                | `boolean`             | 대화상자가 열리거나 닫힐 때      |

### 슬롯 {#slots}

채우지 않은 슬롯은 [별칭](../intro/customization.md#icons-options)으로 등록한 아이콘을 사용합니다. `RioDateRangePickerDialog`에는 `edit-icon`, `calendar-icon`, `close-icon`만 있습니다.

| 이름                         | 별칭               | 설명                                               |
| ---------------------------- | ------------------ | -------------------------------------------------- |
| `calendar-icon`              | `calendar`         | 달력을 여는 버튼과 달력으로 전환하는 버튼의 아이콘 |
| `edit-icon`                  | `edit`             | 직접 입력으로 전환하는 버튼의 아이콘               |
| `previous-icon`, `next-icon` | `previous`, `next` | 이전과 다음 버튼의 아이콘                          |
| `dropdown-icon`              | `dropdown`         | 달과 연도를 고르는 버튼의 화살표                   |
| `close-icon`                 | `close`            | 전체 화면을 닫는 버튼의 아이콘                     |

### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |

## 출처

- Material 3 날짜 선택기: [스펙](https://m3.material.io/components/date-pickers/specs), [가이드라인](https://m3.material.io/components/date-pickers/guidelines), [접근성](https://m3.material.io/components/date-pickers/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-date-*.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass)
- 달력의 동작 참고: [Compose `DatePicker.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/DatePicker.kt)
