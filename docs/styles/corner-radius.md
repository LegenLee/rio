---
machineTranslatedFrom: ko
---

<script setup>
import Steps from '/demos/styles/corner-radius/Steps.vue';
</script>

# Corner radius

Rio provides [Material 3's corner radius scale](https://m3.material.io/styles/shape/corner-radius-scale) as CSS variables.  
These values can be changed in the theme.

## Steps

<Demo><Steps /></Demo>

::: details
<<< @/demos/styles/corner-radius/Steps.vue
:::

| Step                    | Default | Where Rio uses it                                                  | Notes                        |
| ----------------------- | ------- | ------------------------------------------------------------------ | ---------------------------- |
| `none`                  | 0px     | A full-screen `RioDialog`                                          | -                            |
| `extra-small`           | 4px     | `RioBaselineTextField`, a plain `RioTooltip`, `RioSnackbar`        | -                            |
| `small`                 | 8px     | `RioBaselineFilterChip`, `RioBaselineInputChip`                    | -                            |
| `medium`                | 12px    | `RioTextField`, `RioCard`, a rich `RioTooltip`, chips              | -                            |
| `large`                 | 16px    | `RioFab`                                                           | -                            |
| `large-increased`       | 20px    | A medium `RioFab`                                                  | New in Material 3 Expressive |
| `extra-large`           | 28px    | `RioDialog`, a large `RioFab`, the top corners of `RioBottomSheet` |                              |
| `extra-large-increased` | 32px    | -                                                                  | New in Material 3 Expressive |
| `extra-extra-large`     | 48px    | -                                                                  | New in Material 3 Expressive |
| `full`                  | 9999px  | `RioBadge`, `RioSearch`, `RioSwitch`                               |                              |

## Use in CSS

Put the `--rio-shape-corner-<step>` variable in `border-radius`.

```css
.album {
  border-radius: var(--rio-shape-corner-medium);
}
```

### Setting each corner differently

To give each corner a different step, use properties such as `border-start-start-radius`.  
The shape flips to match the direction of the nearest parent's `dir` attribute.

```css
.panel {
  border-start-start-radius: var(--rio-shape-corner-extra-large);
  border-start-end-radius: var(--rio-shape-corner-extra-large);
}
```

### Transitions from full-rounded

`full` is fixed at `9999px`. So a `transition` to another corner can look as if it changes suddenly, all at once.  
If the corners need a `transition` and the element must be pill-shaped, use half the element's height instead of `full`.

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

## Use with utility classes {#utility-classes}

Turn on `rounded` in the `utilities` option of `createRio()`, and you can set an element's corners with the `rounded-<step>` classes.

```js
createRio({ utilities: { rounded: true } });
```

```html
<div class="rounded-medium">...</div>
```

For the precedence of utility classes and what to watch out for, see [Customization](../intro/customization.md#utilities-options).

## Use in Tailwind CSS

If you use Tailwind CSS 4, you need to import the `@rio-m3e/vue/tailwind.css` stylesheet before `tailwindcss`, as in the example below.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

You can set corners with the `rounded-<step>` utilities, and per-corner utilities such as `rounded-t-extra-large` and `rounded-ss-large` work too.  
For `none` and `full`, use Tailwind's `rounded-none` and `rounded-full`.

```html
<div class="rounded-medium">...</div>
```

## Changing the sizes

To change the size of each step, write it as below.  
The unit is px, and you can change the corner values except `none` and `full`.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    shapes: {
      medium: 16,
      large: 20,
    },
  },
});
```

The changed sizes apply to Rio's components and the app's elements that use the same step alike.  
To change them for a particular area only, use `RioThemeProvider`.

```vue
<RioThemeProvider :theme="{ shapes: { medium: 4 } }">
  <RioCard>...</RioCard>
</RioThemeProvider>
```

For the `shapes` option, see [Customization](../intro/customization.md#theme-options).

## Use in JavaScript

You can get a step's variable name with `shapeVar()`, and the list of every step with the constant `SHAPE_CORNERS`.

```js
import { SHAPE_CORNERS, shapeVar } from '@rio-m3e/vue';

shapeVar('medium'); // '--rio-shape-corner-medium'
SHAPE_CORNERS; // ['none', 'extra-small', …, 'full']
```
