---
machineTranslatedFrom: ko
---

<script setup>
import Levels from '/demos/styles/elevation/Levels.vue';
</script>

# Elevation (shadow)

Rio provides [Material 3's elevation levels](https://m3.material.io/styles/elevation/overview) as CSS variables holding `box-shadow` values.  
The shadow color follows the theme's `shadow` color role, and by default light and dark mode both use the same color.

## Levels

<Demo><Levels /></Demo>

::: details
<<< @/demos/styles/elevation/Levels.vue
:::

| Level    | Where Rio uses it                                                                        | Notes                       |
| -------- | ---------------------------------------------------------------------------------------- | --------------------------- |
| `level0` | A filled or outlined `RioCard`, `RioButton` other than elevated                          | No shadow (`none`)          |
| `level1` | An elevated `RioCard`, an elevated `RioButton`, `RioBottomSheet`, a modal `RioSideSheet` | -                           |
| `level2` | `RioMenu`, a rich `RioTooltip`, a hovered elevated `RioCard` and `RioButton`             | -                           |
| `level3` | `RioDialog`, `RioFab`, `RioSnackbar`, the calendar of `RioDatePicker`                    | -                           |
| `level4` | A hovered `RioFab`, a `RioList` item being dragged                                       | Only for interaction states |
| `level5` | -                                                                                        | Only for interaction states |

## Use in CSS

Put the `--rio-elevation-level<n>` variable in `box-shadow`.

```css
.album {
  box-shadow: var(--rio-elevation-level1);
}
```

### Changing with interaction

To raise an element by one level on hover, write it as below.  
With one of Rio's motions, such as `--rio-motion-fast-effects`, the shadow changes smoothly.

```css
.album {
  box-shadow: var(--rio-elevation-level1);
  transition: box-shadow var(--rio-motion-fast-effects);
}

.album:hover {
  box-shadow: var(--rio-elevation-level2);
}
```

## Use with utility classes {#utility-classes}

Turn on `elevation` in the `utilities` option of `createRio()`, and you can set shadows with the `elevation-<step>` classes.

```js
createRio({ utilities: { elevation: true } });
```

```html
<div class="elevation-1">...</div>
```

For the precedence of utility classes and what to watch out for, see [Customization](../intro/customization.md#utilities-options).

## Use in Tailwind CSS

If you use Tailwind CSS 4, you need to import the `@rio-m3e/vue/tailwind.css` stylesheet before `tailwindcss`, as in the example below.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

You can set shadows with the utilities from `shadow-level1` to `shadow-level5`.  
For `level0`, use Tailwind's `shadow-none`.

```html
<div class="shadow-level1 hover:shadow-level2">...</div>
```

## Use in JavaScript

You can get a level's variable name with `elevationVar()`, and the list of every level with the constant `ELEVATION_LEVELS`.

```js
import { ELEVATION_LEVELS, elevationVar } from '@rio-m3e/vue';

elevationVar(3); // '--rio-elevation-level3'
ELEVATION_LEVELS; // [0, 1, 2, 3, 4, 5]
```
