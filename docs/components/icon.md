---
machineTranslatedFrom: ko
---

<script setup>
import Basic from '/demos/components/icon/Basic.vue';
import Sizes from '/demos/components/icon/Sizes.vue';
import InSlot from '/demos/components/icon/InSlot.vue';
import Colors from '/demos/components/icon/Colors.vue';
import Alias from '/demos/components/icon/Alias.vue';
</script>

# Icon

An icon shows an SVG icon, or one from an icon font, that the app brings.

## Basic usage

Set the icon to draw with `icon`. Rio doesn't come with icons, so you need to install an icon library separately. The examples use `@mdi/js`.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/icon/Basic.vue
:::

For how to install an icon library and register it in the app, see [Customization](../intro/customization.md#icons).

## Kinds of icons {#types}

`icon` takes the icons below.

- SVG: path data. `viewBox` is `0 0 24 24` by default.
- Ligature: an icon font that draws an icon by its name, as Material Symbols does.
- Class: an icon font that draws an icon with a class from its stylesheet
- Vue component: a component that an icon library provides
- String: a name that the app's registered [`resolve`](../intro/customization.md#icons-options) turns into an icon

```vue
<RioIcon :icon="{ type: 'svg', path: mdiHome }" />
<RioIcon :icon="{ type: 'ligature', name: 'home', className: 'material-symbols-outlined' }" />
<RioIcon :icon="{ type: 'class', className: 'mdi mdi-home' }" />
<RioIcon :icon="HomeIcon" />
<RioIcon icon="home" />
```

## Size {#size}

`size` sets the size. The default is 24px.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/icon/Sizes.vue
:::

An icon in a component's slot shows at the size the component gives it. `size` takes precedence over the component's size.

<Demo><InSlot /></Demo>

::: details
<<< @/demos/components/icon/InSlot.vue
:::

## Color

An icon follows the color of the text around it. To change only the icon's color, set the CSS `color` on it.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/icon/Colors.vue
:::

## Drawing by alias {#alias}

With `alias`, it draws the icon that the app registered for that [alias](../intro/customization.md#icons-options). Use it when you want the same icons as Rio's components.  
In right-to-left languages, aliases that have a direction, such as `previous` and `back`, are mirrored. Icons set with `icon` aren't.

<Demo column><Alias /></Demo>

::: details
<<< @/demos/components/icon/Alias.vue
:::

## Accessibility {#accessibility}

Screen readers don't read icons. If an icon alone carries a meaning, name the element around it.

```vue
<span role="img" aria-label="Starred">
  <RioIcon :icon="{ type: 'svg', path: mdiStar }" />
</span>
```

For an icon that can be pressed, use an [icon button](./icon-button.md), and name it with `label`.

## Specs

These are Material 3's specs for icons.

### Dimensions

| Element                                | Size       |
| -------------------------------------- | ---------- |
| Default size                           | 24px       |
| Dense layouts on desktop               | 20px       |
| Beside large text, or on large screens | 40px, 48px |
| Live area of a 24px icon               | 20px       |
| Padding around a 24px icon             | 2px        |
| Target size of a 24px icon             | 48px       |

Where a mouse and keyboard are the main input, a 20px icon's target size can be 40px.

## Recommendations

This is the usage that Material 3's [icon guidelines](https://m3.material.io/styles/icons/applying-icons) recommend.

- Use icons of one style throughout the app, and don't mix weights.
- Give 24px icons a weight of at least 200.
- Use icons whose meaning is clear, and show text along with icons that are hard to understand.
- If an icon smaller than 20px is complex or stands for a key action, show text along with it.
- Match an icon beside text to the text's size and weight.
- For icons whose familiar picture differs by region, such as a shopping cart, use the one that suits the region.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Size in a slot**: with `size`, the icon's place grows along with it, but components with a fixed height, such as buttons and chips, keep their height.
- **Icon font size**: the `font-size` of the font's class doesn't apply. Set the size with `size`.
- **Ligature names**: a ligature's name isn't part of the page's text, so it can't be selected or searched for.
- **Material Symbols' axes**: the weight and fill aren't changed. Set `font-variation-settings` on the font's class.
- **Position beside text**: the middle of the icon lines up with the middle of the text's lowercase letters.
- **Without an icon**: nothing is drawn for an alias that isn't registered, or a name that `resolve` doesn't find.

## API

### `RioIcon`

Other attributes, such as `class`, go to the icon's root element.

#### Props

| Name    | Type                     | Default | Description                                                                                                          |
| ------- | ------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------- |
| `icon`  | `RioIconValue \| string` | -       | The [icon](../intro/customization.md#icons-options) to draw. A string is a name that `resolve` turns into an icon.   |
| `alias` | `IconAlias`              | -       | The [alias](../intro/customization.md#icons-options) of an icon registered in the app. Takes precedence over `icon`. |
| `size`  | `number`                 | -       | The size in px. Without it, the size the component gives it in a component's slot, and 24px elsewhere.               |

#### CSS variables

| Name              | Default | Description                                                                                                              |
| ----------------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--rio-icon-size` | `24px`  | The icon's size. Set on a parent element, it applies to the icons inside. `size` and a component's size take precedence. |

## Sources

- Material 3 icons: [Overview](https://m3.material.io/styles/icons/overview), [Designing icons](https://m3.material.io/styles/icons/designing-icons), [Applying icons](https://m3.material.io/styles/icons/applying-icons)
