# @rio-m3e/tokens

Design tokens for [Rio](https://github.com/LegenLee/rio), a Material 3 Expressive implementation: color schemes from a source color, elevation, motion, shape, typography, and states, as `--rio-*` CSS variables.

With [`@rio-m3e/vue`](https://www.npmjs.com/package/@rio-m3e/vue), `createRio({ theme })` does this for you, and the rest an app uses, as `colorVar`, `createThemeCss`, or `sourceColorsFromImage`, comes from `@rio-m3e/vue` too. Without it:

```ts
import { attachThemeSheet, createThemeCss } from '@rio-m3e/tokens';

// A stylesheet of its own, in Rio's `rio.theme` cascade layer, so the page's own styles win over it
const theme = attachThemeSheet(document, createThemeCss({ sourceColor: '#6750a4' }));

theme.update(createThemeCss({ sourceColor: '#006a6a' })); // writes another theme in its place
theme.detach(); // takes it off
```

- `createThemeCss(theme)` returns the stylesheet, for server rendering or a static file too, and `createThemeVariables(theme)` the variables as an object. `createPageThemeCss(theme, language)` returns the page's, as `createRio` writes it: the default theme without one, beneath a theme the page writes itself.
- `attachTheme(element, theme)` writes a theme inline on an element, for a part of the page.
- A theme takes `sourceColor`, `variant`, `contrast`, `keyColors`, `staticColors`, `colorScheme`, `motion`, `shapes`, `typefaces`, `languageHeight`, and `typescale` ([the theme's options](https://legenlee.github.io/rio/guide/getting-started#the-theme)).
- `languageHeightOf(locale)` gives the line heights for the script of a language, taller for Korean, Chinese, Japanese, Arabic, or Thai than for Latin.
- `sourceColorsFromImage(image)` reads an image's source colors, best first, for a theme made from what the app shows, as an album cover; `sourceColorsFromPixels(bytes)` reads RGBA bytes, on a server or in a worker too.

How to use the variables in an app's own styles, with `colorVar`, `typescaleVar`, `elevationVar`, and `shapeVar` for their names in TypeScript, is in [Color](https://legenlee.github.io/rio/guide/color), [Typography](https://legenlee.github.io/rio/guide/typography), [Elevation](https://legenlee.github.io/rio/guide/elevation), and [Shape](https://legenlee.github.io/rio/guide/shape). What each token means, and where its value comes from, is in [Foundations](https://legenlee.github.io/rio/foundations).

## License

Licensed under the Apache License 2.0. It bundles [material-color-utilities](https://github.com/material-foundation/material-color-utilities) by Google LLC, also under the Apache License 2.0; see `NOTICE`.
