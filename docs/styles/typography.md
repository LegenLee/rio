---
machineTranslatedFrom: ko
---

<script setup>
import Scale from '/demos/styles/typography/Scale.vue';
import Emphasized from '/demos/styles/typography/Emphasized.vue';
</script>

# Typography

Rio provides [Material 3's type scale](https://m3.material.io/styles/typography/type-scale-tokens) as CSS variables.  
The typefaces and line heights follow the app's theme.

## Type scale

The type scale provides 15 styles: five roles, `display`, `headline`, `title`, `body`, and `label`, each in `large`, `medium`, and `small`.

<Demo><Scale /></Demo>

::: details
<<< @/demos/styles/typography/Scale.vue
:::

| Style             | Typeface | Size / line height | Weight | Letter spacing | Where Rio uses it                                                                            |
| ----------------- | -------- | ------------------ | ------ | -------------- | -------------------------------------------------------------------------------------------- |
| `display-large`   | `brand`  | 57 / 64            | 400    | -0.25          | The hour and minute of `RioTimePickerDialog` and `RioTimeInput`                              |
| `display-medium`  | `brand`  | 45 / 52            | 400    | 0              | `RioScrollField`'s values                                                                    |
| `display-small`   | `brand`  | 36 / 44            | 400    | 0              | The title of a large-flexible `RioAppBar`                                                    |
| `headline-large`  | `brand`  | 32 / 40            | 400    | 0              | The largest `RioButton`, `RioDatePickerDialog`'s headline                                    |
| `headline-medium` | `brand`  | 28 / 36            | 400    | 0              | The title of a medium-flexible `RioAppBar`                                                   |
| `headline-small`  | `brand`  | 24 / 32            | 400    | 0              | Large `RioButton`, large `RioFab`, `RioDialog`'s headline                                    |
| `title-large`     | `brand`  | 22 / 28            | 400    | 0              | `RioAppBar`'s title, medium `RioFab`, the headlines of `RioBottomSheet` and `RioSideSheet`   |
| `title-medium`    | `plain`  | 16 / 24            | 500    | 0.15           | Medium `RioButton`, `RioFab`, `RioCard`'s headline                                           |
| `title-small`     | `plain`  | 14 / 20            | 500    | 0.1            | `RioTabs`' tabs, the subhead of a rich `RioTooltip`                                          |
| `body-large`      | `plain`  | 16 / 24            | 400    | 0.5            | `RioTextField`, `RioList` items, `RioSearch`                                                 |
| `body-medium`     | `plain`  | 14 / 20            | 400    | 0.25           | `RioDialog`'s body, `RioSnackbar`, the supporting text of `RioList` items, rich `RioTooltip` |
| `body-small`      | `plain`  | 12 / 16            | 400    | 0.4            | `RioBaselineTextField`'s supporting text, plain `RioTooltip`                                 |
| `label-large`     | `plain`  | 14 / 20            | 500    | 0.1            | `RioButton`, chips, `RioMenu`'s items                                                        |
| `label-medium`    | `plain`  | 12 / 16            | 500    | 0.5            | The labels of `RioNavigationBar` and `RioNavigationRail`                                     |
| `label-small`     | `plain`  | 11 / 16            | 500    | 0.5            | `RioTextField`'s supporting text, `RioBadge`, the overline of `RioList` items                |

The values in the table are in px, and the line heights are those for Latin script.  
The CSS variables hold them in rem (16px = 1rem), so they follow the browser's font size setting.

## Emphasized styles

Some components (for example, `RioScrollField`'s selected value) set their text in a bolder style. These are called **emphasized styles**: the existing styles with a bolder font.

You can use them, together with the baseline styles, on text that has to stand out, such as selected items, key actions, and headings.

<Demo><Emphasized /></Demo>

::: details
<<< @/demos/styles/typography/Emphasized.vue
:::

## Typefaces

The type scale uses two typefaces.

- `brand`: the typeface of heading styles, such as `display`, `headline`, and `title-large`.
- `plain`: the typeface of body styles, such as `title-medium` onward, `body`, and `label`.

Both default to `Roboto, system-ui, sans-serif`.

You can change the typefaces with the theme's `typefaces`, and the changed typefaces apply to Rio's components and the app's elements that use these variables alike.

::: info
As explained in [Getting started](../intro/getting-started.md#install-the-font), Rio doesn't include fonts itself, so you need to install them yourself.
:::

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    typefaces: {
      brand: "'Noto Sans', sans-serif",
      plain: "'Noto Sans', sans-serif",
    },
  },
});
```

For the `typefaces` option, see [Customization](../intro/customization.md#fonts).

### Variable fonts

If you use a variable font such as Roboto Flex, set the theme's `typescale` to `'variable'`.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    typescale: 'variable',
  },
});
```

With a variable font, the following changes apply.

- Letter spacing becomes 0 everywhere.
- The emphasized `title-medium`, `title-small`, and `label` styles take a weight of 600.

Without `typefaces`, it uses the default, `"Roboto Flex", Roboto, "Noto Sans", system-ui, sans-serif`.

## Line heights by language

Material 3 divides scripts into four language heights, and Rio's theme applies the line heights of the language height that fits the app's language to every style.

| Language height | Scripts                                                               |
| --------------- | --------------------------------------------------------------------- |
| `small`         | Latin (except Vietnamese), Greek, Cyrillic, Hebrew                    |
| `medium`        | Most scripts, such as Hangul, Han, Kana, Arabic, Thai, and Vietnamese |
| `large`         | Burmese, Telugu                                                       |
| `extra-large`   | Nastaliq                                                              |

The app's language is decided in the order below.

1. `createRio`'s `locale`
2. The document's `lang` attribute
3. The browser's language
4. English

To set the line heights yourself, set the theme's `languageHeight`.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    languageHeight: 'medium',
  },
});
```

::: info
Urdu (`ur`) is set as `medium`, for Arabic script. To set it in Nastaliq, name the script, as in `ur-Aran`, or set `languageHeight` to `'extra-large'`.
:::

To set the line heights of a particular area separately, use `RioThemeProvider`.

```vue
<RioThemeProvider :theme="{ languageHeight: 'large' }">
  <p lang="my">...</p>
</RioThemeProvider>
```

::: details Line heights by language height (px)

| Style             | `small` | `medium` | `large` | `extra-large` |
| ----------------- | ------- | -------- | ------- | ------------- |
| `display-large`   | 64      | 73       | 89      | 120           |
| `display-medium`  | 52      | 56       | 71      | 99            |
| `display-small`   | 44      | 47       | 57      | 80            |
| `headline-large`  | 40      | 42       | 50      | 75            |
| `headline-medium` | 36      | 38       | 45      | 66            |
| `headline-small`  | 32      | 35       | 41      | 59            |
| `title-large`     | 28      | 31       | 36      | 53            |
| `title-medium`    | 24      | 27       | 31      | 42            |
| `title-small`     | 20      | 23       | 26      | 36            |
| `body-large`      | 24      | 27       | 31      | 41            |
| `body-medium`     | 20      | 23       | 26      | 35            |
| `body-small`      | 16      | 18       | 21      | 30            |
| `label-large`     | 20      | 23       | 26      | 36            |
| `label-medium`    | 16      | 18       | 21      | 30            |
| `label-small`     | 16      | 18       | 21      | 29            |

:::

Components whose size comes from their vertical padding, such as text fields, list items, menus, and dialogs, grow with the line height.  
Components with a fixed height, such as buttons and chips, keep their height and center their text.

## Use in CSS

The `--rio-typescale-<style>` variables hold the weight, size, line height, and typeface as a value of the `font` shorthand.  
Letter spacing isn't part of `font`, so put the `-tracking` variable in `letter-spacing` too.

```css
.title {
  font: var(--rio-typescale-title-large);
  letter-spacing: var(--rio-typescale-title-large-tracking);
}
```

For emphasized styles, use the `--rio-typescale-emphasized-<style>` variables.

```css
.selected {
  font: var(--rio-typescale-emphasized-label-large);
  letter-spacing: var(--rio-typescale-emphasized-label-large-tracking);
}
```

Each style provides the variables below.

| Variable                                  | Value (`label-large`)                            | Description                     |
| ----------------------------------------- | ------------------------------------------------ | ------------------------------- |
| `--rio-typescale-label-large`             | `500 0.875rem/1.25rem var(--rio-typeface-plain)` | A value of the `font` shorthand |
| `--rio-typescale-label-large-font`        | `var(--rio-typeface-plain)`                      | Typeface                        |
| `--rio-typescale-label-large-size`        | `0.875rem`                                       | Size                            |
| `--rio-typescale-label-large-line-height` | `1.25rem`                                        | Line height                     |
| `--rio-typescale-label-large-weight`      | `500`                                            | Weight                          |
| `--rio-typescale-label-large-tracking`    | `0.00625rem`                                     | Letter spacing                  |

You can also get the typefaces with the `--rio-typeface-brand` and `--rio-typeface-plain` variables.

The `font` shorthand resets properties its value doesn't include, such as `font-style`.  
Set such properties after `font`, or set only the properties you need with the individual variables above.

```css
.count {
  font-size: var(--rio-typescale-label-small-size);
  font-weight: var(--rio-typescale-label-small-weight);
}
```

### Heading tags and styles

A heading tag (`h1` to `h6`) sets the document's structure, and a style sets how large the text looks, so choose the two separately.  
For example, a post's title can use `headline-small` on an `h2`, and its subheadings `title-medium` on an `h3`.  
Browsers give heading tags sizes and margins of their own, so set `margin` along with the style.

```css
.post h2 {
  margin: 0;
  font: var(--rio-typescale-headline-small);
  letter-spacing: var(--rio-typescale-headline-small-tracking);
}
```

## Use with utility classes {#utility-classes}

Turn on `typography` in the `utilities` option of `createRio()`, and you can set styles with the `typography-<style>` and `typography-emphasized-<style>` classes.

```js
createRio({ utilities: { typography: true } });
```

```html
<h2 class="typography-headline-small">...</h2>
<p class="typography-body-medium">...</p>
```

For the precedence of utility classes and what to watch out for, see [Customization](../intro/customization.md#utilities-options).

## Use in Tailwind CSS

If you use Tailwind CSS 4, you need to import the `@rio-m3e/vue/tailwind.css` stylesheet before `tailwindcss`, as in the example below.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

You can set the size, line height, letter spacing, and weight with the `text-<style>` utilities, and for emphasized styles, use `text-emphasized-<style>`.  
`text-<style>` doesn't set the typeface, so use it together with `font-brand` (`display`, `headline`, `title-large`) or `font-plain` (the rest).

```html
<h2 class="font-brand text-headline-small">...</h2>
<p class="font-plain text-body-medium">...</p>
```

## Use in JavaScript

You can get a style's variable name with `typescaleVar()`, and a typeface's variable name with `typefaceVar()`.  
You can get the full lists of styles, type scales, and language heights with the constants `TYPE_STYLES`, `TYPESCALES`, and `LANGUAGE_HEIGHTS`.

```js
import { TYPE_STYLES, typefaceVar, typescaleVar } from '@rio-m3e/vue';

typescaleVar('body-large'); // '--rio-typescale-body-large'
typescaleVar('body-large', { part: 'tracking' }); // '--rio-typescale-body-large-tracking'
typescaleVar('label-large', { emphasized: true }); // '--rio-typescale-emphasized-label-large'
typefaceVar('brand'); // '--rio-typeface-brand'
TYPE_STYLES; // ['display-large', 'display-medium', …, 'label-small']
```

You can get a style's values in px with `getTypeStyle()`, and the language height for a language with `languageHeightOf()`.  
`getTypeStyle()` doesn't follow the theme, so pass the emphasized style, the language height, and the type scale as options.

```js
import { getTypeStyle, languageHeightOf } from '@rio-m3e/vue';

languageHeightOf('ko'); // 'medium'
getTypeStyle('body-large'); // { typeface: 'plain', size: 16, lineHeight: 24, tracking: 0.5, weight: 400 }
getTypeStyle('body-large', { languageHeight: 'medium' }); // { …, lineHeight: 27, … }
```
