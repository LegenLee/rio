# @rio-m3e/styles

Plain CSS for the components of [Rio](https://github.com/LegenLee/rio), a Material 3 Expressive implementation. It styles the markup [`@rio-m3e/core`](https://www.npmjs.com/package/@rio-m3e/core) describes, with the `--rio-*` CSS variables that [`@rio-m3e/tokens`](https://www.npmjs.com/package/@rio-m3e/tokens) sets.

Framework adapters such as [`@rio-m3e/vue`](https://www.npmjs.com/package/@rio-m3e/vue) import these files for you. To use them directly, import a component's stylesheet with the shared ones under `base/` that its markup uses, as for a button:

```ts
import '@rio-m3e/styles/base/corner-morph.css';
import '@rio-m3e/styles/base/focus-ring.css';
import '@rio-m3e/styles/base/reduced-motion.css';
import '@rio-m3e/styles/base/ripple.css';
import '@rio-m3e/styles/base/state-layer.css';
import '@rio-m3e/styles/base/touch-target.css';
import '@rio-m3e/styles/button.css';
```

What moves, such as the ripple and the corner morph, is `@rio-m3e/core`'s, as `attachRipple` and `attachCornerMorph`.

`base/` holds the four roles of a component's `color` (`accent.css`), the anchored positions of menus and tooltips, corner morphs, the density scale (`density.css`), the direction of the line (`direction.css`, for the stylesheets that lay out or draw differently right to left), the focus ring, overflow menus, reduced motion, moving items by a drag (`reorder.css`), the ripple, the state layer, swiping an item sideways (`swipe.css`), the least size of what takes a press (`target-size.css`), and the touch target, which reaches it past what shows (`touch-target.css`).

## Cascade layers

Every stylesheet puts its rules in cascade layers under `rio`: the theme (`rio.theme`), what the components share (`rio.base`), and the components (`rio.components`). The app's own styles outside any layer win over Rio's, whatever their specificity. A reset outside any layer wins too, and takes Rio's spacing and colors off: put it in a layer that comes before Rio's, declared before any of Rio's stylesheets loads, in a `<style>` at the start of `index.html`'s `<head>`:

```html
<style>
  @layer reset, rio;
</style>
```

`tailwind.css` is Rio's theme for Tailwind CSS 4: Tailwind's utilities, as `bg-primary` or `rounded-medium`, read Rio's variables, and it declares the order `@layer theme, base, rio, components, utilities;`. More in [Rio's CSS and the app's](https://legenlee.github.io/rio/guide/getting-started#rio-s-css-and-the-app-s).

## License

Licensed under the Apache License 2.0.
