<script setup>
import MultiBrowse from '/demos/components/carousel/MultiBrowse.vue';
import Hero from '/demos/components/carousel/Hero.vue';
import Uncontained from '/demos/components/carousel/Uncontained.vue';
import Actionable from '/demos/components/carousel/Actionable.vue';
</script>

# 캐러셀

캐러셀은 이미지처럼 시각적인 항목을 가로로 넘겨 보는 데 사용됩니다. 항목은 스크롤에 따라 커지고 작아집니다.

## 기본 사용

`RioCarousel` 안에 `RioCarouselItem`을 넣고, 항목의 기본 슬롯에 이미지를 넣어 사용합니다.

<Demo><MultiBrowse /></Demo>

::: details
<<< @/demos/components/carousel/MultiBrowse.vue
:::

캐러셀의 높이는 정해져 있지 않으므로 예시처럼 `block-size`로 지정해 주세요. 항목의 높이는 캐러셀의 높이에서 위아래 여백 8px를 뺀 만큼입니다.

::: warning
캐러셀의 너비는 항목에 맞춰 늘어나지 않습니다. 가로 플렉스 박스 안에 넣을 때는 `flex: 1`이나 `inline-size`로 너비를 지정해 주세요.
:::

## 레이아웃 {#layout}

`layout`으로 항목을 배치하는 방식을 고를 수 있습니다.

- `multi-browse`: 큰 항목과 중간 항목, 작은 항목을 한 번에 보여 줍니다. 여러 항목을 훑어볼 때 사용하며, 기본값입니다.
- `hero`: 큰 항목 하나와 그 뒤의 작은 항목을 보여 줍니다. 항목 하나를 강조할 때 사용합니다.
- `centered-hero`: 큰 항목을 가운데에, 작은 항목을 양옆에 보여 줍니다.
- `uncontained`: 모든 항목을 같은 너비로 보여 줍니다. 항목에 텍스트를 넣을 때 사용합니다.

<Demo><Hero /></Demo>

::: details
<<< @/demos/components/carousel/Hero.vue
:::

`uncontained`의 항목은 캐러셀의 가장자리에서 잘리며, 원하는 위치에서 스크롤을 멈출 수 있습니다. 나머지 레이아웃은 한 항목씩 넘어갑니다.

<Demo><Uncontained /></Demo>

::: details
<<< @/demos/components/carousel/Uncontained.vue
:::

## 항목의 너비 {#item-width}

`item-width`로 큰 항목의 너비를 정할 수 있습니다. `uncontained`에서는 모든 항목의 너비가 됩니다.  
`multi-browse`, `hero`, `centered-hero`에서는 항목들이 캐러셀에 꼭 맞도록 큰 항목이 지정한 너비보다 좁아질 수 있습니다.

```vue
<RioCarousel :item-width="240" label="Places">...</RioCarousel>
```

지정하지 않으면 186px이며, `hero`와 `centered-hero`에서는 들어갈 수 있는 만큼 넓어집니다.

## 누를 수 있는 항목 {#actionable}

항목에 `href`를 지정하면 링크가 되고, `href` 없이 `click` 이벤트를 받으면 버튼이 됩니다. `disabled`를 지정하면 누를 수 없게 됩니다.

항목 위에 텍스트를 놓는다면 작은 항목에서는 보이지 않게 해 주세요. 항목에 놓인 요소의 CSS에서 `--rio-carousel-open`으로 항목이 얼마나 펼쳐졌는지 알 수 있습니다. 가장 작을 때는 `0`, 가장 클 때는 `1`입니다.

<Demo><Actionable /></Demo>

::: details
<<< @/demos/components/carousel/Actionable.vue
:::

## 전체 보기 {#show-all}

세로로 스크롤되는 페이지에 캐러셀을 넣을 때는 옆으로 스크롤하지 않고도 모든 항목을 볼 수 있는 방법을 함께 제공해야 합니다. Material 3는 캐러셀 아래에 모든 항목을 보여 주는 페이지로 가는 버튼을 두도록 권장합니다.

```vue
<RioCarousel label="Places" class="places">...</RioCarousel>
<RioButton variant="text" href="/places">Show all</RioButton>
```

## 접근성 {#accessibility}

캐러셀은 목록으로 읽습니다. `label`로 캐러셀의 이름을 지정해 주세요.

항목에 이미지만 있다면 항목에 `aria-label`로 이름을 지정하고, 이미지에는 `alt=""`를 지정해 주세요. 누를 수 있는 항목에 텍스트가 있다면 그 텍스트를 이름으로 읽습니다.

### 키보드

| 키           | 동작                                    |
| ------------ | --------------------------------------- |
| Tab          | 항목 사이를 이동                        |
| ← →          | 옆의 항목으로 이동                      |
| ↑ ↓          | 캐러셀을 벗어나 앞이나 뒤의 요소로 이동 |
| Space, Enter | 포커스한 항목을 누름                    |

누를 수 없는 항목도 포커스를 받으므로, 키보드로 모든 항목을 볼 수 있습니다(Rio의 선택).

> **스펙과 다른 점.** 스펙은 포커스 링을 항목의 바깥쪽에 그립니다. Rio의 캐러셀은 바깥으로 넘친 부분을 자르므로, 포커스 링이 잘리지 않도록 항목의 안쪽에 그립니다.

## 스펙

Material 3가 규정하는 캐러셀 명세입니다. 스펙의 레이아웃 중 `full-screen`과 항목마다 비율이 다른 `uncontained`는 제공하지 않습니다.

### 치수

| 요소             | `multi-browse`, `hero`, `centered-hero` | `uncontained` |
| ---------------- | --------------------------------------- | ------------- |
| 양 끝의 여백     | 16px                                    | 시작 쪽 16px  |
| 위아래 여백      | 8px                                     | 8px           |
| 항목 사이        | 8px                                     | 8px           |
| 작은 항목의 너비 | 40~56px                                 | -             |
| 모서리           | 28px                                    | 28px          |

### 색상

| 요소              | 값           |
| ----------------- | ------------ |
| 항목의 배경       | `surface`    |
| 상태 레이어       | `on-surface` |
| 위계(기본 → 호버) | 0 → 1        |
| 비활성화된 항목   | 불투명도 38% |

## 권장 사항

Material 3의 [캐러셀 가이드라인](https://m3.material.io/components/carousel/guidelines)이 권장하는 사용법입니다.

- 텍스트가 많이 필요한 항목에는 `multi-browse`를 사용하지 말고 `uncontained`를 사용해 주세요.
- 항목의 텍스트는 짧게 쓰고, 좁은 화면에서는 두 줄을 넘지 않게 해 주세요.
- 너비가 600px보다 좁은 창에서는 텍스트가 있는 항목을 한 번에 세 개까지만 보여 주세요.
- 캐러셀의 안이나 옆에 화살표 같은 요소를 추가하지 말고, 캐러셀 위에 버튼을 놓지 마세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **항목의 배치**: 항목의 크기와 위치는 Compose Material 3의 캐러셀과 같은 방식으로 계산합니다.
- **이미지**: 항목이 작아질 때 이미지를 축소하지 않고, 가운데를 기준으로 양옆을 자릅니다.
- **마우스**: 마우스로 끌어서 스크롤할 수 있습니다. 놓으면 가까운 항목으로 이동하고, 빠르게 튕기면 그 방향의 다음 항목으로 이동합니다. `uncontained`는 놓은 위치에 멈춥니다.
- **오른쪽에서 왼쪽으로 쓰는 언어**: 첫 항목이 오른쪽에 놓이며, 스크롤 방향도 뒤집힙니다.
- **모션**: [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 모든 항목을 큰 항목의 너비로 표시하고, 스크롤해도 크기가 바뀌지 않습니다.

## API

### `RioCarousel`

`class`, `id` 등 나머지 속성은 캐러셀의 루트 요소에 적용됩니다.

#### Props

| 이름        | 타입                                                           | 기본값           | 설명                                                                                         |
| ----------- | -------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------- |
| `layout`    | `'multi-browse' \| 'hero' \| 'centered-hero' \| 'uncontained'` | `'multi-browse'` | 항목을 배치하는 방식                                                                         |
| `itemWidth` | `number`                                                       | `186`            | 큰 항목의 너비(px). `hero`와 `centered-hero`에서 지정하지 않으면 들어갈 수 있는 만큼 넓어짐. |
| `label`     | `string`                                                       | -                | 스크린 리더가 읽는 이름                                                                      |

#### 슬롯

| 이름      | 설명              |
| --------- | ----------------- |
| `default` | `RioCarouselItem` |

### `RioCarouselItem`

`class`와 `style`은 항목을 감싼 `<li>`에, `aria-label` 등 나머지 속성과 이벤트 리스너는 포커스를 받는 내부 요소에 적용됩니다.

#### Props

| 이름       | 타입      | 기본값  | 설명                               |
| ---------- | --------- | ------- | ---------------------------------- |
| `href`     | `string`  | -       | 이동할 주소. 지정하면 링크로 그림. |
| `disabled` | `boolean` | `false` | 누를 수 있는 항목을 비활성화       |

#### 이벤트

| 이름    | 값           | 설명                                                                                                  |
| ------- | ------------ | ----------------------------------------------------------------------------------------------------- |
| `click` | `MouseEvent` | 항목을 누를 때. `href` 없이 이 이벤트를 받으면 항목이 버튼이 됨. 비활성화된 항목에서는 발생하지 않음. |

#### 슬롯

| 이름      | 설명                             |
| --------- | -------------------------------- |
| `default` | 항목을 채울 이미지와 짧은 텍스트 |

#### CSS 변수

Rio가 항목에 지정하는 변수입니다. 값을 읽는 데에만 사용해 주세요.

| 이름                  | 값      | 설명                                                  |
| --------------------- | ------- | ----------------------------------------------------- |
| `--rio-carousel-open` | `0`~`1` | 항목이 펼쳐진 정도. 가장 작을 때 `0`, 가장 클 때 `1`. |

## 출처

- Material 3 캐러셀: [스펙](https://m3.material.io/components/carousel/specs), [가이드라인](https://m3.material.io/components/carousel/guidelines), [접근성](https://m3.material.io/components/carousel/accessibility)
- 항목의 배치와 스크롤: Compose Material 3 [`Carousel.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Carousel.kt), [`Keylines.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/carousel/Keylines.kt)
