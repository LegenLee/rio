<script setup>
import Basic from '/demos/components/loading-indicator/Basic.vue';
import Sizes from '/demos/components/loading-indicator/Sizes.vue';
import Shapes from '/demos/components/loading-indicator/Shapes.vue';
import Pull from '/demos/components/loading-indicator/Pull.vue';
</script>

# 로딩 인디케이터

로딩 인디케이터는 여러 도형으로 차례로 변형되며, 언제 끝날지 알 수 없는 짧은 로딩을 표시하는 데 사용됩니다.

## 기본 사용

`aria-label`로 무엇을 불러오거나 기다리는지 지정해 주세요.  
다른 내용 위에 표시할 때 `contained`를 지정하여 원형 배경을 넣을 수 있습니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/loading-indicator/Basic.vue
:::

::: info
진행률을 알 수 있거나 5초 넘게 걸리는 작업에는 [진행 표시기](./progress-indicator.md)를 사용해 주세요.
:::

## 크기 {#size}

`size`로 크기를 지정할 수 있습니다. 기본값은 48px이며, 도형은 크기에 맞춰 같은 비율로 커집니다.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/loading-indicator/Sizes.vue
:::

## 도형 {#shapes}

`shapes`에 도형을 두 개 이상 넣으면 그 도형들로 차례로 변형됩니다. 도형 라이브러리의 이름이나 직접 만든 도형을 넣을 수 있습니다.

<Demo><Shapes /></Demo>

::: details
<<< @/demos/components/loading-indicator/Shapes.vue
:::

사용할 수 있는 도형과 도형을 만드는 방법은 [도형과 변형](../styles/shape-and-morph.md)을 참고해 주세요.

::: warning
직접 만든 도형은 예시처럼 `<script setup>`에서 한 번만 만들어 주세요. 템플릿 안에서 만들면 렌더링할 때마다 도형을 다시 계산합니다.
:::

## 당긴 정도 표시 {#value}

`value`를 지정하면 반복해서 움직이는 대신 값만큼 변형됩니다. 아래로 당겨 새로 고치는 동작에서 얼마나 당겼는지 보여 줄 때 사용할 수 있습니다.

<Demo><Pull /></Demo>

::: details
<<< @/demos/components/loading-indicator/Pull.vue
:::

당기는 동작은 제공하지 않으니 직접 구현해 주세요. 새로 고침이 시작되면 `value`를 `undefined`로 바꿔 반복해서 움직이게 합니다.

## 색상

`color`로 색상을 바꿀 수 있습니다. 버튼처럼 색이 있는 요소 안에서는 `--rio-loading-indicator-color`를 `currentColor`로 지정하면 주변 텍스트의 색상을 따릅니다.

```vue
<RioLoadingIndicator color="tertiary" aria-label="Loading news" />
<RioLoadingIndicator
  style="--rio-loading-indicator-color: currentColor"
  aria-label="Loading news"
/>
```

버튼에 로딩을 표시하려면 버튼의 [`loading-indicator`](./button.md#loading)를 사용해 주세요.

## 접근성 {#accessibility}

스크린 리더는 진행 표시줄로 읽습니다. "뉴스를 불러오는 중"처럼 무엇을 기다리는지 알 수 있는 이름을 `aria-label`이나 `aria-labelledby`로 지정해 주세요.

당겨서 새로 고칠 수 있는 화면에는 앱 바의 버튼이나 메뉴처럼 당기지 않고도 새로 고칠 수 있는 방법을 함께 제공해 주세요.

## 스펙

Material 3가 규정하는 로딩 인디케이터 명세입니다.

### 치수

| 요소          | 크기     |
| ------------- | -------- |
| 크기          | 48px     |
| 도형          | 38px     |
| 크기의 범위   | 24~240px |
| 배경의 모서리 | 원형     |

### 색상

| 요소 | 기본      | `contained`            |
| ---- | --------- | ---------------------- |
| 도형 | `primary` | `on-primary-container` |
| 배경 | -         | `primary-container`    |

## 권장 사항

Material 3의 [로딩 인디케이터 가이드라인](https://m3.material.io/components/loading-indicator/guidelines)이 권장하는 사용법입니다.

- 200ms보다 짧은 로딩에는 아무것도 표시하지 말고, 200ms에서 5초 사이에 사용해 주세요.
- 로딩 인디케이터를 진행 표시기로 바꾸지 마세요. 나중에 진행률을 알 수 있는 작업이라면 처음부터 [진행 표시기](./progress-indicator.md)를 사용해 주세요.
- 불러오는 영역의 가운데나 새 항목이 나타날 빈자리에 놓고, 이미 있는 내용과 겹치지 않게 해 주세요.
- 도형과 뒤의 배경은 대비가 3:1 이상이어야 합니다.
- 넓은 창에서는 주변의 공간에 맞춰 크기를 키워 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **도형의 순서와 모션**: 스펙은 일곱 가지 도형을 사용한다고만 정합니다. 도형의 종류와 순서, 회전은 Compose Material 3를 따랐으며, 650ms마다 다음 도형으로 변형됩니다.
- **`value`의 도형**: `shapes`를 지정하지 않으면 원에서 부드러운 별 모양으로 변형됩니다.
- **모션 줄이기**: [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있어도 진행 중임을 알 수 있도록 계속 움직입니다. 변형이 끝날 때 튕기는 움직임만 없앱니다.

## API

### `RioLoadingIndicator`

`aria-label`, `class` 등 나머지 속성은 루트 요소에 적용됩니다.

#### Props

| 이름        | 타입                                      | 기본값  | 설명                                                                                                                                         |
| ----------- | ----------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `contained` | `boolean`                                 | `false` | 원형 배경을 표시                                                                                                                             |
| `size`      | `number`                                  | `48`    | 크기(px)                                                                                                                                     |
| `shapes`    | `(MaterialShapeName \| RoundedPolygon)[]` | -       | 차례로 변형될 두 개 이상의 도형. 지정하지 않으면 스펙의 도형을 사용.                                                                         |
| `value`     | `number`                                  | -       | 변형된 정도. 0부터 `max`까지. 지정하지 않으면 반복해서 움직임.                                                                               |
| `max`       | `number`                                  | `1`     | `value`의 최댓값                                                                                                                             |
| `color`     | `AccentColor`                             | -       | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |

#### CSS 변수

`color`보다 우선합니다.

| 이름                                      | 기본값 | 설명                 |
| ----------------------------------------- | ------ | -------------------- |
| `--rio-loading-indicator-color`           | -      | 도형의 색상          |
| `--rio-loading-indicator-container-color` | -      | `contained`의 배경색 |

## 출처

- Material 3 로딩 인디케이터: [스펙](https://m3.material.io/components/loading-indicator/specs), [가이드라인](https://m3.material.io/components/loading-indicator/guidelines), [접근성](https://m3.material.io/components/loading-indicator/accessibility)
- 도형의 순서와 모션: Compose Material 3 [`LoadingIndicator.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/LoadingIndicator.kt)
