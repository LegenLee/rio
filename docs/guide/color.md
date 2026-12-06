# Color

The theme turns one source color into the M3 color roles, each a CSS variable on the page's root. Styles that use the roles follow the theme: its source color, variant, and contrast, and light or dark. [Getting started](./getting-started.md#the-theme) sets the theme up, and [Foundations](../foundations.md#_1-use-contrast-for-hierarchy-within-a-page) says what the spec gives each role.

<script setup>
import Roles from './demos/color/Roles.vue';
import Schemes from './demos/color/Schemes.vue';
import StaticColor from './demos/color/StaticColor.vue';
import Surfaces from './demos/color/Surfaces.vue';
</script>

The examples on this page follow the site's theme: change it with the palette button in the top bar.

## Use a role

Each role is a variable named after it in kebab-case, as `--rio-color-primary` or `--rio-color-surface-container-high`:

```css
.banner {
  background: var(--rio-color-primary-container);
  color: var(--rio-color-on-primary-container);
}
```

**Text and icons take the "on" role of the color under them**: on-primary on primary, on-primary-container on primary container, on-surface on surface and the surface containers. The theme sets each "on" role's tone for a minimum contrast against its pair, at every variant and contrast level; text in another role has no such floor.

<Demo><Roles /></Demo>

::: details Code
<<< ./demos/color/Roles.vue
:::

In TypeScript, `colorVar` from `@rio-m3e/tokens` gives a role's variable from its name in camelCase, and `COLOR_ROLES` lists all 53 roles:

```ts
import { colorVar } from '@rio-m3e/tokens';

colorVar('surfaceContainerHigh'); // '--rio-color-surface-container-high'
```

## Build hierarchy with surfaces

The spec separates the regions of a page by tone, not by shadow. The page sits on surface, and the regions on it on the surface containers, from lowest to highest emphasis. Text goes in on-surface, and less important text and icons in on-surface-variant. The spec's guidelines give the edges of interactive elements, as a text field's, outline, for 3:1 contrast; decorative edges and dividers take outline-variant.

<Demo><Surfaces /></Demo>

::: details Code
<<< ./demos/color/Surfaces.vue
:::

The container roles name emphasis, not height, as the spec says: a floating element takes a [shadow](./elevation.md) as well as its color.

## Light and dark

Each variable holds a light and a dark value in `light-dark()`, and the `color-scheme` of the element that uses it picks one. The theme's `colorScheme` sets the root's. `color-scheme` on an element changes it for everything inside, as for a player that stays dark on a light page; give the element a background in a surface role, or the page's shows through:

```css
.player {
  color-scheme: dark;
  background: var(--rio-color-surface);
  color: var(--rio-color-on-surface);
}
```

<Demo><Schemes /></Demo>

::: details Code
<<< ./demos/color/Schemes.vue
:::

`color-scheme` also changes the browser's own parts in the element, such as scrollbars and form controls. In script, a variable reads as its `light-dark()` pair; to get the color on screen, read a property that uses it, such as `getComputedStyle(element).color`.

In Vue, `RioThemeProvider` with `colorScheme: 'dark'` does the same for what is inside it, and can give that part a theme of its own as well, as another source color or a static color of its own. It draws no background, so give the part one, as above ([Getting started](./getting-started.md#a-theme-for-a-part-of-the-page)).

## Static colors

A color that keeps its meaning whatever the source color, as green for success, comes from the theme's `staticColors`. Each writes the four variables of an accent color, named after it:

```ts
app.use(createRio({ theme: { sourceColor: '#6750a4', staticColors: { success: '#2e7d32' } } }));
```

```css
.saved {
  background: var(--rio-color-success-container);
  color: var(--rio-color-on-success-container);
}
```

Components take it by name in `color`, as `<RioButton color="success">`; `color` also takes `error` and `tertiary`. This site's theme has `success`:

<Demo><StaticColor /></Demo>

::: details Code
<<< ./demos/color/StaticColor.vue
:::

`staticColorVars('success')` gives the four variables' names in TypeScript. Error is a role already: the spec's guidelines need no static color for a red that means an error. How static colors are made and harmonized, and which components take `color`, is in [Foundations](../foundations.md#_7-add-colors-to-the-scheme).
