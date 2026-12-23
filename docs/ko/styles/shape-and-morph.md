<script setup>
import CornerMorph from '/demos/styles/shape-and-morph/CornerMorph.vue';
import ButtonGroups from '/demos/styles/shape-and-morph/ButtonGroups.vue';
import ShapeMorph from '/demos/styles/shape-and-morph/ShapeMorph.vue';
import CustomShape from '/demos/styles/shape-and-morph/CustomShape.vue';
</script>

# 도형과 변형

Rio의 컴포넌트는 Material 3 Expressive의 도형과 모션에 맞춰 상태에 따라 도형을 바꿉니다.  
예시로 로딩 인디케이터가 사용하는 도형 순서를 직접 정의하거나, 요소를 Material 3 Expressive의 도형대로 자를 수도 있습니다.

## 모서리 변형

Rio의 컴포넌트는 누르거나 선택할 때 모서리 반경을 스프링 모션으로 바꿉니다.  
모서리 변형은 컴포넌트의 동작이며, 앱의 요소에 사용할 수 있는 API는 현재 제공하지 않습니다.

<Demo><CornerMorph /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/CornerMorph.vue
:::

| 컴포넌트                                               | 모서리가 바뀌는 때                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| `RioButton`, `RioIconButton`                           | 누를 때, 토글 버튼이 선택될 때(round는 square에 가깝게, square는 round로) |
| `RioSplitButton`                                       | 누를 때, 메뉴 버튼이 메뉴를 열 때                                         |
| `RioFilterChip`, `RioInputChip`                        | 누를 때, 선택될 때                                                        |
| `RioList`의 항목                                       | 마우스를 올릴 때, 키보드로 포커스할 때, 누를 때, 끌 때                    |
| `RioTimePickerDialog`, `RioTimeInput`의 오전/오후 버튼 | 선택될 때                                                                 |

모서리는 `fast-spatial` 스프링으로 움직입니다.  
테마의 `motion`이 `'standard'`면 튀지 않는 스프링을 사용하며, 시스템의 모션 줄이기 설정(CSS의 `prefers-reduced-motion`)이 켜져 있으면 바로 바뀝니다.

## 버튼 그룹 애니메이션

`RioButtonGroup`은 `variant`에 따라 버튼을 누를 때 다르게 움직입니다.

- `standard`: 누른 버튼이 너비의 15%만큼 넓어지고 양옆 버튼이 그만큼 좁아져, 그룹 전체의 너비가 유지됩니다.
- `connected`: 버튼의 너비는 그대로이며, 버튼끼리 맞닿은 안쪽 모서리가 누를 때 좁아지고 선택되면 완전히 둥글어집니다.

<Demo><ButtonGroups /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/ButtonGroups.vue
:::

너비와 모서리는 `fast-spatial` 스프링으로 움직이며, 모션 줄이기 설정이 켜져 있으면 `standard`의 너비 변화는 일어나지 않습니다.

## 도형 라이브러리

Rio는 `RioLoadingIndicator`가 사용하는 Material 3 Expressive의 도형 35가지를 제공합니다.  
도형 이름은 상수 `MATERIAL_SHAPES`로 가져올 수 있습니다.

<Demo><ShapeMorph /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/ShapeMorph.vue
:::

### 도형 그리기

`materialShape()`는 (0, 0)부터 (1, 1)까지의 정사각형에 맞춘 도형을 반환합니다.  
SVG로 도형을 그리려면 아래의 예시처럼 `cubicsPath()`를 사용해 주세요.

```vue
<script setup>
import { cubicsPath, materialShape } from '@rio-m3e/vue';

const path = cubicsPath(materialShape('cookie-9-sided').cubics);
</script>

<template>
  <svg viewBox="0 0 1 1" width="96" height="96">
    <path :d="path" fill="currentColor" />
  </svg>
</template>
```

CSS `clip-path`로 그리려면 아래의 예시와 같이 `cubicsShape()`를 사용해 주세요. `clip-path`로 그린 도형은 요소의 크기에 맞춰 늘어납니다.  
CSS `shape()`를 지원하는 브라우저에서만 동작합니다.

```vue
<script setup>
import { cubicsShape, materialShape } from '@rio-m3e/vue';

const clover = cubicsShape(materialShape('clover-4-leaf').cubics);
</script>

<template>
  <img class="avatar" :style="{ clipPath: clover }" src="/avatar.png" alt="" />
</template>
```

### 도형 변형

`createMorph()`로 두 도형 사이의 변형을 만들 수 있습니다.  
`cubics()`에 0(시작 도형)부터 1(끝 도형) 사이의 값을 넣으면 그 사이의 도형을 가져옵니다.

```js
import { createMorph, cubicsPath, materialShape } from '@rio-m3e/vue';

const morph = createMorph(materialShape('circle'), materialShape('heart'));

cubicsPath(morph.cubics(0)); // 원
cubicsPath(morph.cubics(0.5)); // 원과 하트의 중간
cubicsPath(morph.cubics(1)); // 하트
```

CSS `transition`으로 도형을 바꾸려면 변형의 양 끝을 `cubicsShape()`로 넣어 주세요.  
두 도형의 `cubics`를 그대로 넣으면 도형이 한 번에 바뀌거나 엉뚱한 도형을 거쳐 바뀝니다.

```vue
<script setup>
import { createMorph, cubicsShape, materialShape } from '@rio-m3e/vue';

const morph = createMorph(materialShape('circle'), materialShape('heart'));
const from = cubicsShape(morph.cubics(0));
const to = cubicsShape(morph.cubics(1));
</script>

<template>
  <div class="like" :style="{ '--from': from, '--to': to }" />
</template>

<style>
.like {
  clip-path: var(--from);
  transition: clip-path var(--rio-motion-default-spatial);
}

.like:hover {
  clip-path: var(--to);
}
</style>
```

### 사용자 도형 추가

라이브러리에서 제공하는 기본 도형 말고도 직접 도형을 만들어 사용할 수 있습니다.  
만든 도형은 `createMorph()`, `cubicsPath()`, `cubicsShape()`, `RioLoadingIndicator`의 `shapes`에 그대로 넣을 수 있습니다.

<Demo><CustomShape /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/CustomShape.vue
:::

`roundedPolygon()`에 꼭짓점 수를 넣으면 정다각형을, 꼭짓점 좌표를 넣으면 그 꼭짓점을 차례로 잇는 다각형을 만듭니다.  
`rounding`의 `radius`는 모서리의 둥글기, `smoothing`은 0부터 1 사이의 값으로 모서리의 곡선이 변으로 이어지는 부드러움입니다.

```js
import { roundedPolygon } from '@rio-m3e/vue';

// 둥근 오각형
const pentagon = roundedPolygon({ numVertices: 5, rounding: { radius: 0.3 } });

// 꼭짓점을 직접 지정한 삼각형, 꼭짓점마다 다른 둥글기
const triangle = roundedPolygon({
  vertices: [0, 0, 1, 0, 0.5, 1],
  perVertexRounding: [{ radius: 0.1 }, { radius: 0.1 }, { radius: 0.3 }],
});
```

별, 원, 사각형, 알약 도형은 `starPolygon()`, `circlePolygon()`, `rectanglePolygon()`, `pillPolygon()`, `pillStarPolygon()`으로 만들 수 있습니다.

꼭짓점 수로 만든 도형은 (-1, -1)부터 (1, 1) 사이에 놓입니다.  
`cubicsPath()`, `cubicsShape()`로 그리기 전에 `normalizePolygon()`으로 (0, 0)부터 (1, 1)까지의 정사각형에 맞춰 주세요.

```js
import { cubicsPath, normalizePolygon } from '@rio-m3e/vue';

const path = cubicsPath(normalizePolygon(pentagon).cubics);
```

#### SVG path로 만들기

`featuresFromSvgPath()`와 `polygonFromFeatures()`로 SVG path를 도형으로 바꿀 수 있습니다.

```js
import { featuresFromSvgPath, normalizePolygon, polygonFromFeatures } from '@rio-m3e/vue';

const ticket = normalizePolygon(
  polygonFromFeatures(
    featuresFromSvgPath('M 0 0 H 10 V 4 A 1 1 0 0 0 10 6 V 10 H 0 V 6 A 1 1 0 0 0 0 4 Z'),
  ),
);
```

SVG path는 아래의 조건을 지켜 주세요.

- 시작점과 끝점이 같은 위치에 있는 닫힌 도형이어야 합니다.
- 도형의 선은 교차할 수 없으며, 두 번째 도형과 구멍은 무시됩니다.
- `-1.45-1.32`처럼 붙어 있는 숫자와 `1e-5` 같은 지수 표기는 읽지 못하므로, 숫자를 띄워서 넣어 주세요.

SVG path를 읽는 작업은 개발할 때만 사용하길 권장합니다.  
배포할 때는 `serializeFeatures()`로 미리 문자열로 바꿔 두고, 앱에서는 더 빠른 `parseFeatures()`로 읽어 주세요.

```js
import {
  featuresFromSvgPath,
  parseFeatures,
  polygonFromFeatures,
  serializeFeatures,
} from '@rio-m3e/vue';

// 개발할 때 한 번 실행하여 나온 문자열을 저장
serializeFeatures(featuresFromSvgPath('M 0 0 H 10 …'));

// 앱에서는 저장한 문자열을 읽어서 사용
const ticket = polygonFromFeatures(parseFeatures('V1n0,0,3.33…'));
```

### 로딩 인디케이터의 도형 변경

`RioLoadingIndicator`의 `shapes`에 도형 이름을 두 개 이상 넣으면 그 도형들을 차례로 거치며 변형합니다.

```vue
<RioLoadingIndicator :shapes="['circle', 'heart', 'cookie-9-sided']" aria-label="Loading" />
```
