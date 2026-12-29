<script setup>
import Input from '/demos/components/time-picker/Input.vue';
import Scroll from '/demos/components/time-picker/Scroll.vue';
import Dialog from '/demos/components/time-picker/Dialog.vue';
import HourCycle from '/demos/components/time-picker/HourCycle.vue';
import Disabled from '/demos/components/time-picker/Disabled.vue';
</script>

# 시간 선택기

시간 선택기는 다이얼, 스크롤, 직접 입력 중 하나로 시와 분을 정하는 데 사용됩니다.

## 기본 사용

선택한 시간은 `v-model`에 연결됩니다.  
연결된 값은 `19:05`처럼 24시간제 `HH:MM` 형식의 문자열입니다.  
화면 안에 바로 배치할 때는 아래의 두 컴포넌트를 사용할 수 있습니다.

### 직접 입력 {#input}

`RioTimeInput`은 시와 분을 키보드로 입력합니다.

<Demo><Input /></Demo>

::: details
<<< @/demos/components/time-picker/Input.vue
:::

### 스크롤 {#scroll}

`RioTimeScroll`은 시와 분을 위아래로 스크롤하여 고릅니다. 키보드 버튼을 누르면 직접 입력으로 전환됩니다.

<Demo><Scroll /></Demo>

::: details
<<< @/demos/components/time-picker/Scroll.vue
:::

::: info
버튼의 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `keyboard`, `swipe`, `clock`으로 등록하거나 각 슬롯에 넣어 주세요.
:::

## 대화상자로 열기 {#dialog}

대화상자로 열어야 할 경우 `RioTimePickerDialog`를 사용할 수 있습니다.  
대화상자의 열림 상태는 `v-model:open`에 연결되며, 고른 시간은 확인 버튼을 눌러야 반영됩니다.  
`picker`로 시간을 고르는 방식을 정할 수 있습니다. 기본값은 다이얼(`dial`) 방식이며, `scroll`을 지정하면 스크롤 방식으로 고릅니다.

<Demo><Dialog /></Demo>

::: details
<<< @/demos/components/time-picker/Dialog.vue
:::

직접 입력하는 화면으로 열려면 `initial-mode="input"`을 지정해 주세요.

다이얼은 기본으로 시와 분 영역 아래에 놓이며, 창의 높이가 560px보다 낮으면 옆에 놓입니다. `layout`에 `vertical`이나 `horizontal`을 지정하여 위치를 고정할 수 있습니다.

## 12시간제와 24시간제 {#hour-cycle}

12시간제와 24시간제는 앱의 언어를 따릅니다. `hour-cycle`에 `12`나 `24`를 넘겨 직접 정할 수도 있습니다. 24시간제에서는 오전과 오후 버튼이 사라집니다.

<Demo><HourCycle /></Demo>

::: details
<<< @/demos/components/time-picker/HourCycle.vue
:::

`locale`로 선택기 하나의 언어만 바꿀 수도 있습니다. 앱 전체의 언어를 설정하는 방법은 [다국어화](../intro/localization.md)를 확인해 주세요.

## 색상

`color`로 선택한 시간과 다이얼의 바늘, 오전과 오후 버튼 등의 색상을 바꿀 수 있습니다.

```vue
<RioTimeInput v-model="time" color="tertiary" />
```

## 비활성화 {#disabled}

`RioTimeInput`이나 `RioTimeScroll`에 `disabled`를 지정하면 포커스를 받지 않고 값을 바꿀 수 없습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/time-picker/Disabled.vue
:::

`RioTimePickerDialog`에는 `disabled`가 없습니다. 대신 대화상자를 여는 버튼을 비활성화해 주세요.

## 접근성 {#accessibility}

스크린 리더는 시와 분, 오전과 오후를 앱의 언어로 읽습니다. 읽는 텍스트는 `messages`로 바꿀 수 있습니다.  
`RioTimeInput`과 `RioTimeScroll`에는 무엇의 시간인지 알 수 있도록 `role="group"`과 `aria-label`을 지정해 주세요.

```vue
<RioTimeInput v-model="time" role="group" aria-label="Start time" />
```

Material 3는 다이얼과 스크롤에 직접 입력하는 방법을 반드시 함께 제공하도록 요구합니다. Rio의 선택기에는 전환 버튼이 항상 포함되어 있습니다.

### 키보드

| 키                   | 동작                                                  |
| -------------------- | ----------------------------------------------------- |
| Tab                  | 시, 분, 오전과 오후 순으로 이동                       |
| 방향 키(오전과 오후) | 오전과 오후를 바꿈                                    |
| Space, Enter(다이얼) | 시나 분에서 다이얼로 이동하고, 다이얼에서 숫자를 선택 |
| → ↓, ← ↑(다이얼)     | 시계 방향이나 반대 방향으로 이동                      |
| ↑ ↓(스크롤)          | 위나 아래의 값을 선택                                 |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 스크롤에서 Space나 Enter를 누르면 직접 입력으로 전환됩니다.
- 직접 입력에서는 Enter를 누르거나 필드를 떠날 때 시간을 반영합니다. 대화상자에서는 Enter로 시간을 확정합니다.
- 다이얼에서 마우스나 터치로 시를 고르면 분으로 넘어가지만, 키보드로 고르면 그대로 남습니다.

## 스펙

Material 3가 규정하는 시간 선택기 명세입니다.

### 치수

| 요소             | 화면 안             | 대화상자  |
| ---------------- | ------------------- | --------- |
| 시와 분의 너비   | 100px               | 100px     |
| 시와 분의 높이   | 120px(스크롤 136px) | 120px     |
| 오전과 오후 버튼 | 40 × 40px           | 56 × 56px |
| 다이얼           | -                   | 256px     |
| 다이얼의 손잡이  | -                   | 48px      |

- 다이얼을 세로로 배치한 24시간제에서는 시와 분의 너비가 132px입니다.
- 다이얼을 가로로 배치하면 오전과 오후 버튼은 시와 분의 아래에 100 × 40px로 놓입니다.

### 색상

| 요소                                    | 색상                                              |
| --------------------------------------- | ------------------------------------------------- |
| 대화상자의 배경                         | `surface-container`                               |
| 시와 분, 다이얼의 배경                  | `surface-container-lowest`                        |
| 시와 분의 텍스트                        | `on-surface`                                      |
| 고르거나 입력하고 있는 시나 분의 텍스트 | `primary`                                         |
| 입력하고 있는 시나 분의 외곽선          | `primary` 2px                                     |
| 다이얼의 손잡이와 바늘                  | `primary`                                         |
| 손잡이 위의 숫자                        | `on-primary`                                      |
| 오전과 오후 버튼                        | `surface-container-lowest` / `on-surface-variant` |
| 선택된 오전과 오후 버튼                 | `primary-container` / `on-primary-container`      |

올바르지 않은 시나 분은 배경이 `error-container`, 텍스트가 `on-error-container`, 외곽선이 `error`로 그려집니다.  
비활성화된 시와 분은 텍스트가 `on-surface` 38%, 배경이 `surface-container-lowest` 38%로 그려집니다.

## 권장 사항

Material 3의 [시간 선택기 가이드라인](https://m3.material.io/components/time-pickers/guidelines)이 권장하는 사용법입니다.

- 되도록 대화상자보다 화면 안에 배치해 주변의 내용이 보이게 해 주세요.
- 분 단위까지 자유롭게 고를 때만 사용해 주세요. 정해진 시간 중에서 고른다면 [버튼 그룹](./button-group.md)이나 [셀렉트](./select.md)를 사용해 주세요.
- 다이얼은 스톱워치처럼 세밀한 시간을 정하는 데 사용하지 마세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **빈 값**: 시간이 없으면 스크롤과 대화상자는 오전 12:00을 보여 줍니다. 사용자가 고르기 전까지 `v-model`의 값은 바뀌지 않습니다.
- **입력 정리**: 분을 비워 두면 00으로 읽고, 시와 분을 모두 비우면 시간을 지웁니다. 올바르지 않은 시간은 필드 아래에 오류를 표시하고 반영하지 않습니다.
- **오른쪽에서 왼쪽으로 쓰는 언어**: 시와 분의 순서, 다이얼의 방향은 바뀌지 않습니다.
- **비활성화된 오전과 오후 버튼**: 스펙에 비활성화된 모습이 없어 Rio에서 임의로 정했습니다. 텍스트는 `on-surface` 38%, 배경은 `surface-container-lowest` 38%이며, 선택된 버튼의 배경은 `on-surface` 10%입니다.
- **밀도**: 스펙이 시간 선택기에 밀도를 정하지 않으므로 `density`가 없으며, 상위 요소의 `--rio-density`도 따르지 않습니다.
- **지원하지 않는 기능**: 초 단위, 선택할 수 있는 시간의 제한, 분의 간격은 지원하지 않습니다.
- **모션**: 오전과 오후 버튼의 모서리는 스프링으로 움직이며, [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### 공통 Props {#common-props}

세 컴포넌트가 함께 받는 props입니다. 나머지 속성은 선택기의 루트 요소에 적용됩니다.

| 이름         | 타입                          | 기본값      | 설명                                                                                                                                         |
| ------------ | ----------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string`                      | -           | 시간. 24시간제 `HH:MM`. `v-model`에 연결.                                                                                                    |
| `hourCycle`  | `12 \| 24`                    | 언어를 따름 | 12시간제나 24시간제로 고정                                                                                                                   |
| `color`      | `AccentColor`                 | -           | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `locale`     | `string`                      | 앱 언어     | 언어                                                                                                                                         |
| `messages`   | `Partial<TimePickerMessages>` | -           | 선택기의 [메시지](../intro/localization.md#messages)                                                                                         |

### `RioTimeInput`, `RioTimeScroll`

#### Props

| 이름       | 타입      | 기본값  | 설명     |
| ---------- | --------- | ------- | -------- |
| `disabled` | `boolean` | `false` | 비활성화 |

### `RioTimePickerDialog`

#### Props

| 이름          | 타입                                   | 기본값     | 설명                                             |
| ------------- | -------------------------------------- | ---------- | ------------------------------------------------ |
| `open`        | `boolean`                              | `false`    | 대화상자가 열렸는지 여부. `v-model:open`에 연결. |
| `picker`      | `'dial' \| 'scroll'`                   | `'dial'`   | 시간을 고르는 방식                               |
| `initialMode` | `'picker' \| 'input'`                  | `'picker'` | 대화상자가 열릴 때 보여 줄 화면                  |
| `layout`      | `'auto' \| 'vertical' \| 'horizontal'` | `'auto'`   | 다이얼의 위치                                    |

### 이벤트 {#events}

| 이름                | 값                    | 설명                                                             |
| ------------------- | --------------------- | ---------------------------------------------------------------- |
| `update:modelValue` | `string \| undefined` | 사용자가 시간을 바꾸거나 지울 때. 대화상자에서는 확인을 누를 때. |
| `update:open`       | `boolean`             | 대화상자가 열리거나 닫힐 때. `RioTimePickerDialog`만 해당.       |

### 슬롯 {#slots}

채우지 않은 슬롯은 [별칭](../intro/customization.md#icons-options)으로 등록한 아이콘을 사용합니다. `RioTimeInput`에는 슬롯이 없습니다.

| 이름            | 별칭       | 설명                                                           |
| --------------- | ---------- | -------------------------------------------------------------- |
| `keyboard-icon` | `keyboard` | 직접 입력으로 전환하는 버튼의 아이콘                           |
| `swipe-icon`    | `swipe`    | 스크롤로 전환하는 버튼의 아이콘                                |
| `clock-icon`    | `clock`    | 다이얼로 전환하는 버튼의 아이콘. `RioTimePickerDialog`만 해당. |

### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |

## 출처

- Material 3 시간 선택기: [스펙](https://m3.material.io/components/time-pickers/specs), [가이드라인](https://m3.material.io/components/time-pickers/guidelines), [접근성](https://m3.material.io/components/time-pickers/accessibility)
- 스크롤의 간격과 높이: [Compose `TimePicker.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/TimePicker.kt)
