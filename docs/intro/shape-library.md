# Shape library

M3 Expressive adds a library of 35 shapes, from a circle and a square to cookies, clovers, and bursts, and morphs any shape into another. Rio ports the engine Google built them on, androidx graphics-shapes, and passes it on from `@rio-m3e/vue`: functions that give a shape's outline as cubic curves, to draw with SVG or to clip with CSS. The loading indicator is built on it. [Foundations](../foundations.md#the-shape-library-and-shape-morphing) has where the port comes from and where it differs from Android.

The spec's guidelines use the library sparingly, for mostly visual elements rather than text-heavy containers. Material components round their rectangular shapes, such as buttons and dialogs, with the [corner radius scale](./shape.md) instead.

<script setup>
import Clip from './demos/shape-library/Clip.vue';
import Custom from './demos/shape-library/Custom.vue';
import Gallery from './demos/shape-library/Gallery.vue';
import Progress from './demos/shape-library/Progress.vue';
import WithCss from './demos/shape-library/WithCss.vue';
import WithJavaScript from './demos/shape-library/WithJavaScript.vue';
</script>

## Draw a shape

`materialShape(name)` gives one of the 35 shapes, named in `MATERIAL_SHAPES`, fitted to the square from (0, 0) to (1, 1). `cubicsPath` writes its outline as SVG path data, so an `<svg>` whose `viewBox` is that square draws it at the size of the `<svg>`:

```vue
<script setup lang="ts">
import { cubicsPath, materialShape } from '@rio-m3e/vue';

const cookie = cubicsPath(materialShape('cookie-9-sided').cubics);
</script>

<template>
  <svg viewBox="0 0 1 1" width="96" height="96" aria-hidden="true">
    <path :d="cookie" />
  </svg>
</template>
```

Each shape is built the first time it's asked for. After that, `materialShape` returns the same frozen polygon.

<Demo><Gallery /></Demo>

::: details Code
<<< ./demos/shape-library/Gallery.vue
:::

## Clip a picture

To cut a photo, or any element, into a shape, put the outline in an SVG `<clipPath>` with `clipPathUnits="objectBoundingBox"`. The path's 0 to 1 then spans the element it clips, whatever its size, and `clip-path: url(#id)` applies it. Vue's `useId` gives each clip path an id no other on the page has. Keep the element square, or the shape stretches with it.

<Demo><Clip /></Demo>

::: details Code
<<< ./demos/shape-library/Clip.vue
:::

In browsers that have CSS `shape()`, `clip-path` can take the outline itself, with no SVG. `cubicsShape(materialShape('cookie-9-sided').cubics)` writes it in percentages of the element's box, as [With CSS](#with-css) does for a morph.

## Shapes of your own

The shape functions build a shape from options. By default, each is centered on (0, 0) and 2 across. `normalizePolygon` fits a shape into the square from (0, 0) to (1, 1), where the Material shapes are:

- `circlePolygon`, `rectanglePolygon`, and `pillPolygon`: a circle, a rectangle, and a pill.
- `starPolygon` and `pillStarPolygon`: stars, whose vertices alternate between two radii.
- `roundedPolygon`: a regular polygon with `numVertices` vertices, or a polygon through the `vertices` given.
- `polygonFromFeatures`: a shape from its features, such as the ones `featuresFromSvgPath` reads from an SVG path. An icon's path works.

A vertex's `rounding` takes a `radius`, on the shape's own scale, and a `smoothing` from 0 to 1, which eases the curve into the edges.

<Demo><Custom /></Demo>

::: details Code
<<< ./demos/shape-library/Custom.vue
:::

`featuresFromSvgPath` reads only the first shape in a path. It needs the numbers separated, which a minified path may not do: `-1.45-1.32` doesn't read. It is meant for development. Keep its result as text with `serializeFeatures`, and in the app, make the polygon from `parseFeatures`, which is faster:

```ts
import { mdiShield } from '@mdi/js';
import {
  featuresFromSvgPath,
  parseFeatures,
  polygonFromFeatures,
  serializeFeatures,
} from '@rio-m3e/vue';

// Once, while developing
serializeFeatures(featuresFromSvgPath(mdiShield)); // 'V1n3,5,6,3.6666666666666665,…'

// In the app
const shield = polygonFromFeatures(parseFeatures('V1n3,5,6,3.6666666666666665,…'));
```

## Morph between shapes

`createMorph(start, end)` pairs the curves of two shapes by where they lie and which way they turn. It splits curves where one shape has more of them than the other. After that, `cubics(progress)` gives the shape in between: 0 is the start shape, and 1 the end shape. The pairing is the costly part, and `cubics` only interpolates. So make the morph once, as in `setup` rather than in a `computed`, and call `cubics` as often as you draw.

<Demo><Progress /></Demo>

::: details Code
<<< ./demos/shape-library/Progress.vue
:::

- A progress a little past 0 or 1 exaggerates the change, for an overshoot. Far past them, the shape comes apart.
- `cubics(0)` and `cubics(1)` are the two shapes, with their curves split as the morph pairs them. Where the two ends have to match curve for curve, as in [With CSS](#with-css), take them from the morph rather than from the shapes.
- `morph.bounds()` gives the box around the two shapes. `morph.maxBounds()` gives a square that holds them in any rotation, for a shape that turns as it morphs.

## Animate a morph

A shape changes with the spatial motion tokens, as a corner does. In the expressive scheme they overshoot a little. Rio's components that move, such as a button, bring a stylesheet that sets the spatial tokens to 0ms under reduced motion, so a morph that reads them jumps to its end.

### With CSS

CSS `shape()` describes a shape in percentages of the element's box. Between two `shape()`s made of the same commands, CSS interpolates point by point, as `cubics(progress)` does. Written as `shape()`, the morph's two ends give `clip-path` two values that a transition morphs between, with no script while it runs. An easing that overshoots carries the shape past the end and back, as a progress past 1 does. `cubicsShape` writes cubics as `shape()`. Give it the morph's ends, whose curves the morph has paired, rather than the two shapes' own `cubics`: between different numbers of curves, CSS changes the shape at once, and between the same number, it pairs them in order and passes through other shapes than the morph's.

<Demo><WithCss /></Demo>

::: details Code
<<< ./demos/shape-library/WithCss.vue
:::

`shape()` in `clip-path` reached every engine in 2026: Chrome 135, Safari 18.4, and Firefox 148 ([MDN's compatibility data](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/basic-shape/shape#browser_compatibility)). An older browser drops the declaration and shows the element whole, unclipped. The JavaScript route below works in every browser.

### With JavaScript

Where `shape()` isn't available, or to draw into an SVG or a canvas, a frame loop moves the progress and draws `cubics(progress)` on each frame. The example reads the spatial token's duration and easing from the theme's CSS variables, which `motionVar` names, so it follows the motion scheme and reduced motion. A Web Animation with no target applies the easing. A press midway turns the shape back from where it is.

<Demo><WithJavaScript /></Demo>

::: details Code
<<< ./demos/shape-library/WithJavaScript.vue
:::

An `<svg>` hides what falls outside its box, so the example sets `overflow: visible`: the overshoot carries the shape a little past the square.
