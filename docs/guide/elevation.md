# Elevation

A shadow shows that a surface floats above the one below it, as a menu over the page or a dialog over everything. The theme writes six levels of shadow as CSS variables on the page's root. Within a page, regions stand apart by [surface color](./color.md#build-hierarchy-with-surfaces) instead; [Foundations](../foundations.md#_2-use-elevation-for-layers-that-float-above) has the spec and where Rio's shadows come from.

<script setup>
import Hover from './demos/elevation/Hover.vue';
import Levels from './demos/elevation/Levels.vue';
</script>

## Set a level

`--rio-elevation-level0` to `--rio-elevation-level5` each hold a `box-shadow`:

```css
.popover {
  background: var(--rio-color-surface-container-low);
  box-shadow: var(--rio-elevation-level2);
}
```

Level 0 is no shadow. The spec rests components at levels 0 to 3 and keeps 4 and 5 for interaction, as hover and drag. Each shadow is drawn in the shadow role, `--rio-color-shadow`, which is black in light and dark alike: on a dark page a shadow shows little, and the surface color does more of the work.

<Demo><Levels /></Demo>

::: details Code
<<< ./demos/elevation/Levels.vue
:::

## Give it a surface color

A shadow goes with a surface color: the container roles carry the tone, and the shadow the height. Rio's components pair them this way:

| Component     | Color                  | Level              |
| ------------- | ---------------------- | ------------------ |
| Elevated card | surface container low  | 1, 2 while hovered |
| Menu          | surface container low  | 2                  |
| Rich tooltip  | surface container      | 2                  |
| Dialog        | surface container high | 3                  |
| Snackbar      | inverse surface        | 3                  |
| FAB, tonal    | primary container      | 3, 4 while hovered |

The spec's guidelines keep the levels on a screen few, and change a component's level only in response to an interaction or a system event.

## Rise on interaction

On hover, the spec raises Material's buttons one level, and a FAB from 3 to 4. An element of the app's own does the same with a transition on `fast-effects`, the motion token for color and opacity, as Rio's components use for their shadows:

```css
.card {
  box-shadow: var(--rio-elevation-level1);
  transition: box-shadow var(--rio-motion-fast-effects);
}

@media (hover: hover) {
  .card:hover {
    box-shadow: var(--rio-elevation-level2);
  }
}
```

<Demo><Hover /></Demo>

::: details Code
<<< ./demos/elevation/Hover.vue
:::

`(hover: hover)` keeps a tap on a touch screen from leaving the card raised. Reduced motion leaves effects motion as it is, as it does for Rio's components: only spatial motion, as position and size, becomes instant.

## In TypeScript

`elevationVar` from `@rio-m3e/tokens` gives a level's variable, and `ELEVATION_LEVELS` lists the six:

```ts
import { elevationVar } from '@rio-m3e/tokens';

elevationVar(2); // '--rio-elevation-level2'
```
