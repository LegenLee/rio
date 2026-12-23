<script setup>
import Basic from '/demos/components/slider/Basic.vue';
import Stops from '/demos/components/slider/Stops.vue';
import Centered from '/demos/components/slider/Centered.vue';
import Range from '/demos/components/slider/Range.vue';
import Sizes from '/demos/components/slider/Sizes.vue';
import Vertical from '/demos/components/slider/Vertical.vue';
import Colors from '/demos/components/slider/Colors.vue';
import Disabled from '/demos/components/slider/Disabled.vue';
</script>

# 슬라이더

슬라이더는 음량이나 밝기처럼 범위 안의 값을 고르고, 그 결과가 바로 적용되는 설정에 사용됩니다.

## 기본 사용

값은 `v-model`에 연결되며, 손잡이를 끄는 동안 계속 바뀝니다.  
`min`과 `max`로 범위를, `step`으로 간격을 정합니다. 기본값은 0부터 100까지 1씩입니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/slider/Basic.vue
:::

끌고 있는 도중이 아니라 조작을 마쳤을 때의 값이 필요하다면 `change` 이벤트를 사용해 주세요.

## 정지점과 값 표시 {#stops}

`stops`를 지정하면 `step`마다 정지점을 그립니다.  
`value-indicator`를 지정하면 손잡이를 누르거나 키보드로 포커스했을 때 값을 보여 줍니다. 값은 손잡이 위에 툴팁으로 그려지기 때문에 위의 요소가 가려질 수 있습니다.

<Demo><Stops /></Demo>

::: details
<<< @/demos/components/slider/Stops.vue
:::

`format`에 함수를 넘기면 표시되는 텍스트를 바꿀 수 있습니다. 스크린 리더도 바뀐 텍스트를 읽습니다.

```vue
<RioSlider v-model="opacity" value-indicator :format="(value) => `${value}%`" />
```

## 가운데에서 시작 {#centered}

`centered`를 지정하면 트랙의 색이 가운데부터 손잡이까지 채워집니다. 스피커 좌우 균형과 같이 가운데가 기본값인 설정에 사용할 수 있습니다.

<Demo><Centered /></Demo>

::: details
<<< @/demos/components/slider/Centered.vue
:::

## 범위 선택 {#range}

`RioRangeSlider`는 손잡이 두 개로 최솟값과 최댓값을 고릅니다. `v-model`의 값은 숫자 두 개로 이루어진 배열입니다.

<Demo><Range /></Demo>

::: details
<<< @/demos/components/slider/Range.vue
:::

## 크기와 아이콘 {#size}

`size`로 다섯 가지 크기를 고를 수 있습니다. 기본값은 `xsmall`입니다.  
`medium` 이상의 슬라이더는 `icon` 슬롯에 넣은 아이콘을 트랙 안에 보여 줍니다. `xsmall`과 `small`, `centered`, `RioRangeSlider`에는 보이지 않습니다.

슬라이더의 너비는 상위 요소의 크기를 따라갑니다.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/slider/Sizes.vue
:::

## 세로 방향 {#vertical}

`vertical`을 지정하면 아래에서 위로 값이 커집니다. 높이는 200px이며, CSS의 `block-size`로 바꿀 수 있습니다.

<Demo><Vertical /></Demo>

::: details
<<< @/demos/components/slider/Vertical.vue
:::

## 색상

`color`로 손잡이와 트랙의 색상을 바꿀 수 있습니다.  
`tertiary`는 다크 모드에서 채워진 트랙과 나머지 트랙의 색상이 비슷해 구분하기 어려울 수 있습니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/slider/Colors.vue
:::

:::info
예시의 `success`는 문서 페이지에서 별도로 테마에 추가한 색상입니다. 색상을 추가하는 방법은 [사용자 지정](../intro/customization.md#adding-custom-colors)을 확인해 주세요.
:::

## 비활성화

슬라이더를 비활성화하는 방법은 아래의 두 가지를 제공합니다.

- `disabled`: 포커스를 받지 않고, 폼에 값을 제출하지 않습니다.
- `soft-disabled`: 값을 바꿀 수는 없지만 포커스를 받고, 폼에 값을 제출합니다. 슬라이더가 비활성화된 이유를 툴팁 등으로 알려 줄 때 사용할 수 있습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/slider/Disabled.vue
:::

## 접근성 {#accessibility}

`RioSlider`의 `id`를 `<label>`의 `for`로 연결하거나 `aria-label`로 이름을 지정해 주세요.  
`RioRangeSlider`는 `aria-label`이나 `aria-labelledby`로 이름을 지정해 주세요. 스크린 리더는 두 손잡이를 각각 "최솟값"과 "최댓값"으로 읽으며, `messages`로 바꿀 수 있습니다.

`soft-disabled`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

### 키보드

| 키                 | 동작                                 |
| ------------------ | ------------------------------------ |
| Tab                | 손잡이로 이동                        |
| 방향 키            | 값을 `step`만큼 바꿈                 |
| Home, End          | 가장 작은 값이나 가장 큰 값으로 바꿈 |
| Page Up, Page Down | 값을 범위의 10분의 1만큼 바꿈        |

> **스펙과 다른 점.** Material 3는 Space와 방향 키를 함께 눌러 값을 크게 바꾸도록 설명합니다. Rio는 HTML 슬라이더와 같이 Page Up과 Page Down을 사용합니다.

## 스펙

Material 3가 규정하는 슬라이더 명세입니다.

### 치수

| 요소        | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| ----------- | -------- | ------- | -------- | ------- | -------- |
| 트랙 높이   | 16px     | 24px    | 40px     | 56px    | 96px     |
| 트랙 모서리 | 8px      | 8px     | 12px     | 16px    | 28px     |
| 손잡이 높이 | 44px     | 44px    | 52px     | 68px    | 108px    |
| 아이콘      | -        | -       | 24px     | 24px    | 32px     |

- 손잡이의 너비는 4px이며, 누르거나 포커스하면 2px로 좁아집니다.
- 손잡이와 트랙 사이는 6px, 손잡이 쪽 트랙의 모서리는 2px입니다.
- 정지점의 지름은 4px입니다. 나머지 트랙의 끝에는 `stops`를 지정하지 않아도 정지점을 그립니다.

### 색상

| 요소                          | 색상                                     |
| ----------------------------- | ---------------------------------------- |
| 손잡이, 채워진 트랙           | `primary`                                |
| 나머지 트랙                   | `secondary-container`                    |
| 채워진 트랙의 정지점과 아이콘 | `on-primary`                             |
| 나머지 트랙의 정지점과 아이콘 | `on-secondary-container`                 |
| 값 표시                       | `inverse-surface` / `inverse-on-surface` |

비활성화된 슬라이더는 손잡이와 채워진 트랙이 `on-surface` 38%, 나머지 트랙이 `on-surface` 12%입니다.

## 권장 사항

Material 3의 [슬라이더 가이드라인](https://m3.material.io/components/sliders/guidelines)이 권장하는 사용법입니다.

- 값을 바꾸는 즉시 결과를 보거나 들을 수 있는 설정에 사용해 주세요.
- 범위 슬라이더는 세로로 놓지 마세요.
- `xlarge`는 슬라이더가 화면의 중심이 될 때만 사용해 주세요.
- 정지점이 너무 촘촘해지지 않게 해 주세요.
- 아이콘에는 슬라이더가 무엇을 조절하는지 나타내는 것을 사용하고, 값이 0일 때는 음소거처럼 다른 아이콘을 보여 주는 것도 고려해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **터치**: 슬라이더 위에서 화면을 위아래로 밀면 값이 바뀌지 않고 페이지가 스크롤됩니다.
- **범위 슬라이더**: 트랙을 누르면 더 가까운 손잡이가 움직입니다. 두 손잡이는 서로를 지나칠 수 없습니다.
- **아이콘의 위치**: 채워진 트랙이 아이콘보다 짧아지면 아이콘은 나머지 트랙으로 옮겨집니다.
- **맞지 않는 값**: 범위나 간격에 맞지 않는 값을 넘기면 가장 가까운 값으로 표시하며, `v-model`의 값은 바꾸지 않습니다.
- **모션**: 손잡이의 너비는 `fast-spatial`로 바뀌며, [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### 공통 Props {#common-props}

`RioSlider`와 `RioRangeSlider`가 함께 받는 props입니다.

| 이름             | 타입                                                     | 기본값     | 설명                                                                                                                                         |
| ---------------- | -------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `min`, `max`     | `number`                                                 | `0`, `100` | 값의 범위                                                                                                                                    |
| `step`           | `number`                                                 | `1`        | 값의 간격                                                                                                                                    |
| `stops`          | `boolean`                                                | `false`    | `step`마다 정지점을 표시                                                                                                                     |
| `valueIndicator` | `boolean`                                                | `false`    | 조작하는 동안 값을 표시                                                                                                                      |
| `format`         | `(value: number) => string`                              | -          | 값을 표시할 텍스트로 바꾸는 함수                                                                                                             |
| `size`           | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'xsmall'` | 크기                                                                                                                                         |
| `vertical`       | `boolean`                                                | `false`    | 세로로 표시                                                                                                                                  |
| `color`          | `AccentColor`                                            | -          | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `locale`         | `string`                                                 | 앱 언어    | 숫자를 표시할 언어                                                                                                                           |
| `disabled`       | `boolean`                                                | `false`    | 비활성화                                                                                                                                     |
| `softDisabled`   | `boolean`                                                | `false`    | 포커스를 받을 수 있는 비활성화                                                                                                               |

### `RioSlider`

`class`와 `style`은 슬라이더의 루트 요소에, `id`, `name`, `aria-label` 등 나머지 속성과 이벤트 리스너는 내부의 `<input>`에 적용됩니다.

#### Props

| 이름         | 타입      | 기본값  | 설명                                                       |
| ------------ | --------- | ------- | ---------------------------------------------------------- |
| `modelValue` | `number`  | `min`   | 값. `v-model`에 연결하지 않으면 슬라이더가 값을 직접 관리. |
| `centered`   | `boolean` | `false` | 가운데부터 색을 채움.                                      |

#### 이벤트

| 이름                | 값       | 설명                                        |
| ------------------- | -------- | ------------------------------------------- |
| `update:modelValue` | `number` | 사용자가 값을 바꿀 때. 끄는 동안 계속 발생. |
| `change`            | `Event`  | 사용자가 조작을 마쳤을 때                   |

#### 슬롯

| 이름   | 설명                                       |
| ------ | ------------------------------------------ |
| `icon` | 트랙 안의 아이콘. 스크린 리더는 읽지 않음. |

### `RioRangeSlider`

`class`, `aria-label` 등 나머지 속성은 슬라이더의 루트 요소에 적용됩니다.

#### Props

| 이름         | 타입                      | 기본값       | 설명                                                                    |
| ------------ | ------------------------- | ------------ | ----------------------------------------------------------------------- |
| `modelValue` | `[number, number]`        | `[min, max]` | 최솟값과 최댓값. `v-model`에 연결하지 않으면 슬라이더가 값을 직접 관리. |
| `name`       | `string`                  | -            | 폼에 제출할 이름. 최솟값, 최댓값 순으로 제출.                           |
| `messages`   | `Partial<SliderMessages>` | -            | 두 손잡이를 읽는 [메시지](../intro/localization.md#messages)            |

#### 이벤트

| 이름                | 값                 | 설명                                        |
| ------------------- | ------------------ | ------------------------------------------- |
| `update:modelValue` | `[number, number]` | 사용자가 값을 바꿀 때. 끄는 동안 계속 발생. |
| `change`            | `Event`            | 사용자가 조작을 마쳤을 때                   |

## 출처

- Material 3 슬라이더: [스펙](https://m3.material.io/components/sliders/specs), [가이드라인](https://m3.material.io/components/sliders/guidelines), [접근성](https://m3.material.io/components/sliders/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-slider*.scss`](https://github.com/material-components/material-web/tree/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/tokens/versions/latest/sass)
- 키보드 동작: [WAI-ARIA 슬라이더 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)
