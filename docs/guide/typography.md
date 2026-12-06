# Typography

The theme writes the M3 type scale as CSS variables on the page's root: 15 styles, from display-large to label-small, each in a baseline and an emphasized set. Text set with them follows the theme: its typefaces, the line heights of the app's language, and the variable type scale. Load the fonts as [Getting started](./getting-started.md#load-roboto) does; [Foundations](../foundations.md#_5-set-text-with-a-type-scale) has each style's values and where they come from.

<script setup>
import Article from './demos/typography/Article.vue';
import Emphasized from './demos/typography/Emphasized.vue';
import Scale from './demos/typography/Scale.vue';
</script>

## Set a style

`--rio-typescale-<style>` holds a `font` shorthand: the weight, size, line height, and typeface. Letter spacing isn't part of `font`, so it has a variable of its own, ending in `-tracking`. Set both:

```css
.title {
  font: var(--rio-typescale-title-large);
  letter-spacing: var(--rio-typescale-title-large-tracking);
}
```

<Demo><Scale /></Demo>

::: details Code
<<< ./demos/typography/Scale.vue
:::

`font` resets the font properties it doesn't name, such as `font-style`, so set those after it. Sizes, line heights, and letter spacing are in rem, so the text follows the size the person reading has set in the browser.

## Emphasized styles

`--rio-typescale-emphasized-<style>` is the same style in a heavier weight. The spec's guidelines use it for selection, actions, and headlines, beside the baseline styles; Rio's components use the baseline ones.

```css
.selected {
  font: var(--rio-typescale-emphasized-label-large);
  letter-spacing: var(--rio-typescale-emphasized-label-large-tracking);
}
```

<Demo><Emphasized /></Demo>

::: details Code
<<< ./demos/typography/Emphasized.vue
:::

## One property at a time

Each style also has a variable for each property in its `font`: `-font` for the typeface, `-size`, `-line-height`, and `-weight`. Use them to take part of a style, as a size while the element keeps its own line height:

```css
.count {
  font-size: var(--rio-typescale-label-small-size);
  font-weight: var(--rio-typescale-label-small-weight);
}
```

## The tag and the style

A heading's tag says where it sits in the document, and its style how large it looks: the two are chosen apart. A post's title can be an `h2` in headline-small, and its sections `h3`s in title-medium. Browsers give headings sizes and margins of their own, so set both on them.

<Demo><Article /></Demo>

::: details Code
<<< ./demos/typography/Article.vue
:::

## What the theme changes

The variables keep their names whatever the theme, so these follow it with no change to the app's styles:

- **Typefaces**: display, headline, and title-large use the brand typeface, `--rio-typeface-brand`, and the rest the plain one, `--rio-typeface-plain`. Both are Roboto unless the theme's `typefaces` gives others ([Foundations](../foundations.md#_5-2-typefaces)).
- **Line heights**: taller scripts, such as Korean or Thai, need taller lines. The theme writes the line heights for the app's language into every style ([Languages](./languages.md), [Foundations](../foundations.md#_5-3-language-height)).
- **The variable type scale**: `typescale: 'variable'` in the theme sets the spec's scale for a variable font, as Roboto Flex, in the same variables ([Foundations](../foundations.md#_5-4-variable-fonts)).

## In TypeScript

`typescaleVar` from `@rio-m3e/tokens` gives a style's variables, and `TYPE_STYLES` lists the 15 styles:

```ts
import { typescaleVar } from '@rio-m3e/tokens';

typescaleVar('body-large'); // '--rio-typescale-body-large'
typescaleVar('body-large', { part: 'tracking' }); // '--rio-typescale-body-large-tracking'
typescaleVar('label-large', { emphasized: true }); // '--rio-typescale-emphasized-label-large'
```
