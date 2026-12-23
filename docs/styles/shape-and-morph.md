---
machineTranslatedFrom: ko
---

<script setup>
import CornerMorph from '/demos/styles/shape-and-morph/CornerMorph.vue';
import ButtonGroups from '/demos/styles/shape-and-morph/ButtonGroups.vue';
import ShapeMorph from '/demos/styles/shape-and-morph/ShapeMorph.vue';
import CustomShape from '/demos/styles/shape-and-morph/CustomShape.vue';
</script>

# Shape and morph

Rio's components change their shapes with their state, following Material 3 Expressive's shapes and motion.  
You can also, for example, set the order of shapes the loading indicator goes through yourself, or clip an element to a Material 3 Expressive shape.

## Corner morph

Rio's components change their corner radius with spring motion when pressed or selected.  
Corner morphing is the components' behavior, and no API that the app's elements can use is provided for it at the moment.

<Demo><CornerMorph /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/CornerMorph.vue
:::

| Component                                                     | When the corners change                                                                            |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `RioButton`, `RioIconButton`                                  | When pressed, and when a toggle button is selected (round turns nearly square, square turns round) |
| `RioSplitButton`                                              | When pressed, and when the menu button opens the menu                                              |
| `RioFilterChip`, `RioInputChip`                               | When pressed, and when selected                                                                    |
| Items of `RioList`                                            | On hover, on keyboard focus, when pressed, and when dragged                                        |
| The AM/PM buttons of `RioTimePickerDialog` and `RioTimeInput` | When selected                                                                                      |

The corners move on the `fast-spatial` spring.  
With the theme's `motion` at `'standard'`, the spring doesn't bounce, and with the system's reduced motion setting (CSS's `prefers-reduced-motion`) on, the corners change at once.

## Button group animation

`RioButtonGroup` moves differently when a button is pressed, depending on its `variant`.

- `standard`: the pressed button widens by 15% of its width, and the buttons beside it narrow by as much, so the group keeps its overall width.
- `connected`: the buttons keep their widths, and the inner corners where buttons meet narrow when pressed and round fully when selected.

<Demo><ButtonGroups /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/ButtonGroups.vue
:::

The widths and the corners move on the `fast-spatial` spring, and with the reduced motion setting on, the widths in `standard` don't change.

## Shape library

Rio provides the 35 Material 3 Expressive shapes that `RioLoadingIndicator` uses.  
You can get the shapes' names with the constant `MATERIAL_SHAPES`.

<Demo><ShapeMorph /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/ShapeMorph.vue
:::

### Drawing shapes

`materialShape()` returns a shape fitted to the square from (0, 0) to (1, 1).  
To draw a shape in SVG, use `cubicsPath()`, as in the example below.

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

To draw one with CSS `clip-path`, use `cubicsShape()`, as in the example below. A shape drawn with `clip-path` stretches to the element's size.  
It works only in browsers that support CSS `shape()`.

```vue
<script setup>
import { cubicsShape, materialShape } from '@rio-m3e/vue';

const clover = cubicsShape(materialShape('clover-4-leaf').cubics);
</script>

<template>
  <img class="avatar" :style="{ clipPath: clover }" src="/avatar.png" alt="" />
</template>
```

### Morphing shapes

You can make a morph between two shapes with `createMorph()`.  
Give `cubics()` a value from 0 (the start shape) to 1 (the end shape), and it returns the shape in between.

```js
import { createMorph, cubicsPath, materialShape } from '@rio-m3e/vue';

const morph = createMorph(materialShape('circle'), materialShape('heart'));

cubicsPath(morph.cubics(0)); // The circle
cubicsPath(morph.cubics(0.5)); // Halfway between the circle and the heart
cubicsPath(morph.cubics(1)); // The heart
```

To change a shape with a CSS `transition`, give it the morph's two ends through `cubicsShape()`.  
Given the two shapes' own `cubics`, the shape changes all at once, or passes through unexpected shapes on the way.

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

### Adding your own shapes

Besides the shapes the library provides, you can make shapes of your own.  
The shapes you make go straight into `createMorph()`, `cubicsPath()`, `cubicsShape()`, and the `shapes` of `RioLoadingIndicator`.

<Demo><CustomShape /></Demo>

::: details
<<< @/demos/styles/shape-and-morph/CustomShape.vue
:::

Given a number of vertices, `roundedPolygon()` makes a regular polygon; given the vertices' coordinates, a polygon that joins them in order.  
In `rounding`, `radius` is how round the corners are, and `smoothing`, a value from 0 to 1, is how smoothly the corners' curves run into the edges.

```js
import { roundedPolygon } from '@rio-m3e/vue';

// A rounded pentagon
const pentagon = roundedPolygon({ numVertices: 5, rounding: { radius: 0.3 } });

// A triangle through the given vertices, each rounded differently
const triangle = roundedPolygon({
  vertices: [0, 0, 1, 0, 0.5, 1],
  perVertexRounding: [{ radius: 0.1 }, { radius: 0.1 }, { radius: 0.3 }],
});
```

Stars, circles, rectangles, and pills can be made with `starPolygon()`, `circlePolygon()`, `rectanglePolygon()`, `pillPolygon()`, and `pillStarPolygon()`.

A shape made from a number of vertices lies between (-1, -1) and (1, 1).  
Before drawing it with `cubicsPath()` or `cubicsShape()`, fit it to the square from (0, 0) to (1, 1) with `normalizePolygon()`.

```js
import { cubicsPath, normalizePolygon } from '@rio-m3e/vue';

const path = cubicsPath(normalizePolygon(pentagon).cubics);
```

#### From an SVG path

You can turn an SVG path into a shape with `featuresFromSvgPath()` and `polygonFromFeatures()`.

```js
import { featuresFromSvgPath, normalizePolygon, polygonFromFeatures } from '@rio-m3e/vue';

const ticket = normalizePolygon(
  polygonFromFeatures(
    featuresFromSvgPath('M 0 0 H 10 V 4 A 1 1 0 0 0 10 6 V 10 H 0 V 6 A 1 1 0 0 0 0 4 Z'),
  ),
);
```

The SVG path must meet the conditions below.

- It must be a closed shape whose start and end points are in the same place.
- The shape's lines can't cross, and a second shape and holes are ignored.
- Numbers run together, such as `-1.45-1.32`, and exponents, such as `1e-5`, can't be read, so separate the numbers.

We recommend reading SVG paths only during development.  
For production, turn them into strings with `serializeFeatures()` beforehand, and read them in the app with the faster `parseFeatures()`.

```js
import {
  featuresFromSvgPath,
  parseFeatures,
  polygonFromFeatures,
  serializeFeatures,
} from '@rio-m3e/vue';

// Run once during development, and keep the string it returns
serializeFeatures(featuresFromSvgPath('M 0 0 H 10 …'));

// In the app, read the kept string
const ticket = polygonFromFeatures(parseFeatures('V1n0,0,3.33…'));
```

### Changing the loading indicator's shapes

Give `RioLoadingIndicator`'s `shapes` two or more shape names, and it morphs through those shapes in turn.

```vue
<RioLoadingIndicator :shapes="['circle', 'heart', 'cookie-9-sided']" aria-label="Loading" />
```
