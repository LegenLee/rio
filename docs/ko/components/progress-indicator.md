<script setup>
import Linear from '/demos/components/progress-indicator/Linear.vue';
import Circular from '/demos/components/progress-indicator/Circular.vue';
import Wavy from '/demos/components/progress-indicator/Wavy.vue';
import Known from '/demos/components/progress-indicator/Known.vue';
import InButton from '/demos/components/progress-indicator/InButton.vue';
</script>

# 진행 표시기

진행 표시기는 업로드나 다운로드 같은 작업이 얼마나 진행되었는지, 또는 진행 중임을 표시하는 데 사용됩니다.

## 선형 {#linear}

`RioLinearProgress`는 진행률을 가로 막대로 표시합니다. `value`에는 0부터 `max`까지의 값을 지정합니다. `max`의 기본값은 1입니다.  
`value`를 지정하지 않으면 진행률을 알 수 없는 작업으로 표시합니다.

<Demo><Linear /></Demo>

::: details
<<< @/demos/components/progress-indicator/Linear.vue
:::

## 원형 {#circular}

`RioCircularProgress`는 진행률을 원으로 표시합니다. `size`로 크기를 지정할 수 있습니다.

<Demo><Circular /></Demo>

::: details
<<< @/demos/components/progress-indicator/Circular.vue
:::

예시의 마지막처럼 `thickness`로 선의 두께를 바꿀 수 있습니다. 선형에서도 사용할 수 있습니다.

## 물결 모양 {#wavy}

`wavy`를 지정하면 진행된 부분을 물결로 표시합니다. 오래 걸리는 작업처럼 표현을 강조하고 싶은 곳에 사용합니다.

<Demo><Wavy /></Demo>

::: details
<<< @/demos/components/progress-indicator/Wavy.vue
:::

물결은 높이를 더 차지합니다. 두께가 4px일 때 선형은 4px에서 10px로, 원형은 40px에서 48px로 커집니다.

## 진행률을 나중에 알 때 {#unknown}

처음에는 `value`를 `undefined`로 두고, 진행률을 알게 되면 값을 지정해 주세요. 하나의 진행 표시기가 자연스럽게 이어집니다.

<Demo><Known /></Demo>

::: details
<<< @/demos/components/progress-indicator/Known.vue
:::

## 버튼 안에 넣기 {#button}

버튼의 `icon` 슬롯에 작은 원형을 넣어 버튼의 동작이 진행 중임을 표시할 수 있습니다. 버튼 안에서는 `--rio-progress-color`로 텍스트와 같은 색상을 사용하고, `--rio-progress-track-color`로 트랙을 숨겨 주세요.

<Demo><InButton /></Demo>

::: details
<<< @/demos/components/progress-indicator/InButton.vue
:::

## 색상

`color`로 진행된 부분과 트랙의 색상을 바꿀 수 있습니다.

```vue
<RioLinearProgress :value="0.6" color="tertiary" aria-label="Uploading photos" />
```

## 접근성 {#accessibility}

스크린 리더는 진행 표시줄로 읽고, `value`가 있으면 진행률도 읽습니다. "사진 업로드 중"처럼 어떤 작업인지 알 수 있는 이름을 `aria-label`이나 `aria-labelledby`로 지정해 주세요.

버튼의 `icon` 슬롯에 넣은 진행 표시기는 스크린 리더가 읽지 않습니다. 예시처럼 버튼의 텍스트를 바꿔 진행 중임을 알려 주세요.

## 스펙

Material 3가 규정하는 진행 표시기 명세입니다.

### 치수

| 요소                    | 선형      | 원형  |
| ----------------------- | --------- | ----- |
| 두께                    | 4px       | 4px   |
| 크기                    | 높이 4px  | 40px  |
| 크기(물결)              | 높이 10px | 48px  |
| 진행된 부분과 트랙 사이 | 4px       | 4px   |
| 끝 표시                 | 4px       | -     |
| 물결의 진폭             | 3px       | 1.6px |
| 물결의 파장             | 40px      | 15px  |

원형은 24~240px에서 사용할 수 있습니다. 선형은 상위 요소의 너비를 채웁니다.

### 색상

| 요소                 | 값                    |
| -------------------- | --------------------- |
| 진행된 부분, 끝 표시 | `primary`             |
| 트랙                 | `secondary-container` |

## 권장 사항

Material 3의 [진행 표시기 가이드라인](https://m3.material.io/components/progress-indicators/guidelines)이 권장하는 사용법입니다.

- 5초 넘게 걸리는 작업에 사용해 주세요. 그보다 짧은 작업에는 [로딩 인디케이터](./loading-indicator.md)를 사용하고, 200ms보다 짧은 작업에는 아무것도 표시하지 마세요.
- 함께 불러오는 항목에는 항목마다 넣지 말고 하나만 표시해 주세요.
- 같은 작업에는 앱 전체에서 같은 모양을 사용해 주세요.
- 선형은 불러오는 영역의 가장자리에, 원형은 영역의 가운데나 새 항목이 나타날 자리에 놓아 주세요.
- 선형의 양 끝은 화면의 가장자리에서 4px 이상 띄워 주세요.
- 작은 버튼 안에서는 물결 모양을 사용하지 마세요.
- 진행된 부분과 뒤의 배경은 대비가 3:1 이상이어야 합니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **끝 표시**: 스펙은 트랙의 대비가 충분하면 끝 표시를 없앨 수 있게 하지만, 진행률이 있는 선형에는 항상 표시합니다.
- **원형의 트랙**: 진행률을 알 수 없는 원형에는 트랙을 그리지 않습니다. Compose Material 3와 같습니다.
- **값의 변화**: 값이 바뀌면 500ms 동안 이동합니다.
- **물결의 높이**: 진행률이 10% 이하이거나 95% 이상이면 물결이 평평해집니다. 물결은 1초에 한 파장만큼 움직입니다.
- **오른쪽에서 왼쪽으로 쓰는 언어**: 선형은 오른쪽에서 왼쪽으로 채워지고, 원형은 바뀌지 않습니다.
- **모션 줄이기**: [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 값이 바로 바뀌고 물결이 멈춥니다. 진행률을 알 수 없는 진행 표시기는 진행 중임을 알 수 있도록 계속 움직입니다.

## API

### `RioLinearProgress`, `RioCircularProgress`

`aria-label`, `class` 등 나머지 속성은 루트 요소에 적용됩니다.

#### Props

| 이름        | 타입          | 기본값  | 설명                                                                                                                                         |
| ----------- | ------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`     | `number`      | -       | 진행된 정도. 0부터 `max`까지. 지정하지 않으면 진행률을 알 수 없는 작업으로 표시.                                                             |
| `max`       | `number`      | `1`     | `value`의 최댓값                                                                                                                             |
| `wavy`      | `boolean`     | `false` | 물결 모양으로 표시                                                                                                                           |
| `thickness` | `number`      | `4`     | 선의 두께(px)                                                                                                                                |
| `size`      | `number`      | -       | 원의 크기(px). `RioCircularProgress`만 해당. 지정하지 않으면 `thickness`보다 36px, `wavy`에서는 44px 큼.                                     |
| `color`     | `AccentColor` | -       | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |

#### CSS 변수

`color`보다 우선합니다.

| 이름                         | 기본값 | 설명                         |
| ---------------------------- | ------ | ---------------------------- |
| `--rio-progress-color`       | -      | 진행된 부분과 끝 표시의 색상 |
| `--rio-progress-track-color` | -      | 트랙의 색상                  |

## 출처

- Material 3 진행 표시기: [스펙](https://m3.material.io/components/progress-indicators/specs), [가이드라인](https://m3.material.io/components/progress-indicators/guidelines), [접근성](https://m3.material.io/components/progress-indicators/accessibility)
- 물결과 값의 변화: Compose Material 3 [`WavyProgressIndicator.kt`](https://github.com/androidx/androidx/blob/acea2f5c1fbed47dd06e10a320162576e4cb1fd7/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WavyProgressIndicator.kt)
- 진행률을 알 수 없을 때의 모션: [Material Web `progress`](https://github.com/material-components/material-web/tree/763a97326fc2d0f425366cc3fa87bd0eccfaabdc/progress/internal)
