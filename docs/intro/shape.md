# Shape

The theme writes the M3 corner radius scale as CSS variables on the page's root: ten steps, from none to full. Corners set with them follow the theme's `shapes`, as Rio's components do. [Foundations](../foundations.md#_4-shape-corners-with-a-radius-scale) has the spec's scale and where Rio's values come from. For shapes beyond rounded corners, or morphs between them, see the [Shape library](./shape-library.md).

<script setup>
import Corners from './demos/shape/Corners.vue';
import Full from './demos/shape/Full.vue';
import Nested from './demos/shape/Nested.vue';
import Scale from './demos/shape/Scale.vue';
</script>

## Round the corners

`--rio-shape-corner-<step>` holds a radius for `border-radius`:

```css
.card {
  border-radius: var(--rio-shape-corner-medium);
}
```

| Step                  | Radius | In Rio's components                                  |
| --------------------- | ------ | ---------------------------------------------------- |
| none                  | 0      | A full-screen dialog                                 |
| extra-small           | 4px    | Text fields, plain tooltips, snackbars               |
| small                 | 8px    | Chips                                                |
| medium                | 12px   | Cards, rich tooltips                                 |
| large                 | 16px   | FABs, a modal side sheet's inner corners             |
| large-increased       | 20px   | Medium FABs                                          |
| extra-large           | 28px   | Dialogs, large FABs, a bottom sheet's top corners    |
| extra-large-increased | 32px   |                                                      |
| extra-extra-large     | 48px   |                                                      |
| full                  | 9999px | Badges, the search bar, a bottom sheet's drag handle |

<Demo><Scale /></Demo>

::: details Code
<<< ./demos/shape/Scale.vue
:::

The spec's guidelines keep large and full corners off dense containers, such as cards full of information.

## Fully round

`full` rounds any element into a pill, or a circle if it is square. It is 9999px, which a transition handles badly: from 9999px to 12px, the corners stay fully round for about half the change and then jump. A shape that changes between round and another step takes half its height instead, as Rio's buttons do:

```css
.toggle {
  block-size: 56px;
  border-radius: calc(56px / 2);
  transition: border-radius var(--rio-motion-default-spatial);
}

.toggle.selected {
  border-radius: var(--rio-shape-corner-medium);
}
```

<Demo><Full /></Demo>

::: details Code
<<< ./demos/shape/Full.vue
:::

Corners take the spatial motion tokens, as `default-spatial`, which hold a curve for CSS transitions. Rio's components spring their corners in JavaScript on the same tokens. With Rio's components on the page, reduced motion makes spatial motion instant everywhere, this transition included.

## Corners that differ

An element can round each corner to its own step. Use the logical properties, `border-start-start-radius` and the others, so the shape follows the writing direction and flips right to left:

- **One side only**: a filled text field rounds its top corners and leaves the bottom ones square.
- **A group**: the spec gives items grouped close together, as a split button's or a menu's, small inner corners, and the outer ones their own step.

```css
.item {
  border-radius: var(--rio-shape-corner-extra-small);
}

.item:first-child {
  border-start-start-radius: var(--rio-shape-corner-large);
  border-start-end-radius: var(--rio-shape-corner-large);
}
```

<Demo><Corners /></Demo>

::: details Code
<<< ./demos/shape/Corners.vue
:::

## Corners inside corners

The spec's guidelines don't give a shape inside another the outer radius again: inside, the radius is the outer one less the padding between them, so the two curves run alongside each other.

```css
.card {
  padding: 12px;
  border-radius: var(--rio-shape-corner-extra-large);
}

.card > .media {
  border-radius: calc(var(--rio-shape-corner-extra-large) - 12px);
}
```

<Demo><Nested /></Demo>

::: details Code
<<< ./demos/shape/Nested.vue
:::

## What the theme changes

The theme's `shapes` resizes steps, in px: `createRio({ theme: { sourceColor: '#6750a4', shapes: { medium: 16 } } })`. Every corner set with that step follows, the app's and Rio's components alike. `none` and `full` don't change.

## In TypeScript

`shapeVar` from `@rio-m3e/vue` gives a step's variable, and `SHAPE_CORNERS` lists the ten:

```ts
import { shapeVar } from '@rio-m3e/vue';

shapeVar('medium'); // '--rio-shape-corner-medium'
```
