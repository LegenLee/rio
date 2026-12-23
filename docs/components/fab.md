---
machineTranslatedFrom: ko
---

<script setup>
import Sizes from '/demos/components/fab/Sizes.vue';
import Extended from '/demos/components/fab/Extended.vue';
import Colors from '/demos/components/fab/Colors.vue';
import Scrolling from '/demos/components/fab/Scrolling.vue';
</script>

# FAB

A FAB (floating action button) is for the screen's single most important action, such as composing or creating something.

## Basic usage

`size` offers three sizes. The default is `small`.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/fab/Sizes.vue
:::

The app decides where the FAB goes. To fix it to the bottom right of the screen, write it as below.

```css
.fab {
  position: fixed;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}
```

## Extended FAB {#extended}

With `extended`, it also shows the `label`'s text next to the icon.  
A FAB without an icon always shows its text, even without `extended`.

<Demo><Extended /></Demo>

::: details
<<< @/demos/components/fab/Extended.vue
:::

### Shrinking on scroll {#shrink-on-scroll}

With `shrink-on-scroll`, an extended FAB shrinks to its icon on scrolling down, and extends again on scrolling up.

<Demo><Scrolling /></Demo>

::: details
<<< @/demos/components/fab/Scrolling.vue
:::

If a particular element scrolls instead of the whole page, pass that element to `scroll-target`, as in the example.

## Color

`color` sets the FAB's color, and `variant` how it uses that color.

- `tonal` (default): the background is the color's container, such as `primary-container`.
- `filled`: the background is the color itself, such as `primary`.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/fab/Colors.vue
:::

## Tooltip

Wrap a FAB that shows only its icon in a `RioTooltip` to show its name.

```vue
<RioTooltip text="Compose">
  <RioFab label="Compose">
    <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
  </RioFab>
</RioTooltip>
```

## Links

With `href`, it looks the same but is drawn as an `<a>` element. To use it with a router, see [Button](./button.md#links).

## Accessibility {#accessibility}

`label` is required: it is the FAB's name, which screen readers read.

An extended FAB that shrank on scroll also extends again on keyboard focus, to show its text (Rio's choice).

## Specs

These are Material 3's specs for FABs.

### Dimensions

| Element                             | `small`      | `medium`    | `large`        |
| ----------------------------------- | ------------ | ----------- | -------------- |
| Size                                | 56px         | 80px        | 96px           |
| Corners                             | 16px         | 20px        | 28px           |
| Icon                                | 24px         | 28px        | 36px           |
| Extended FAB side padding           | 16px         | 26px        | 28px           |
| Extended FAB, between icon and text | 8px          | 12px        | 16px           |
| Extended FAB type scale             | title-medium | title-large | headline-small |

### Colors

| `variant` | Background          | Icon and text          |
| --------- | ------------------- | ---------------------- |
| `tonal`   | `primary-container` | `on-primary-container` |
| `filled`  | `primary`           | `on-primary`           |

If `color` is `'secondary'` or `'tertiary'`, that color takes the place of `primary`. The elevation is level 3, and rises to level 4 on hover.

## Recommendations

This is the usage that Material 3's [FAB guidelines](https://m3.material.io/components/floating-action-button/guidelines) and [extended FAB guidelines](https://m3.material.io/components/extended-fab/guidelines) recommend.

- Put only one FAB on a screen. Don't use it for actions that are hard to undo, such as deleting, or for minor ones.
- On small screens, place it at the bottom right, 16px from the edges of the screen. Don't put it inside other elements, such as cards.
- When its action isn't available, hide the FAB, with `v-if` for example, instead of disabling it.
- Keep an extended FAB's text to one or two words.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Disabling**: following the spec's recommendation, there is no `disabled`.
- **Color**: the spec's six color styles are combinations of `color` and `variant`, and `'error'` and colors added to the theme work too.
- **Motion**: the width moves on the `fast-spatial` spring, and the text fades in and out on `fast-effects`. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, the width changes at once.

::: info
To open several actions from a FAB, use a [FAB menu](./fab-menu.md).
:::

## API

### `RioFab`

Other attributes, such as `class`, go to the FAB's root element, a `<button>`, or an `<a>` with `href`.

#### Props

| Name             | Type                              | Default        | Description                                                                                                             |
| ---------------- | --------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `label`          | `string`                          | (required)     | The name screen readers read, and an extended FAB's text                                                                |
| `size`           | `'small' \| 'medium' \| 'large'`  | `'small'`      | Size                                                                                                                    |
| `variant`        | `'tonal' \| 'filled'`             | `'tonal'`      | How it uses the color                                                                                                   |
| `color`          | `AccentColor`                     | `'primary'`    | Color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. |
| `extended`       | `boolean`                         | `false`        | Shows the text next to the icon.                                                                                        |
| `shrinkOnScroll` | `boolean`                         | `false`        | Shrinks the extended FAB on scrolling down, and extends it on scrolling up.                                             |
| `scrollTarget`   | `HTMLElement \| null`             | The whole page | The scrolling element that `shrinkOnScroll` follows                                                                     |
| `type`           | `'button' \| 'submit' \| 'reset'` | `'button'`     | Its role in a form. Ignored if there is an `href`.                                                                      |
| `href`           | `string`                          | -              | The address to go to. With it, drawn as a link.                                                                         |

#### Events

| Name    | Value        | Description             |
| ------- | ------------ | ----------------------- |
| `click` | `MouseEvent` | When the FAB is pressed |

#### Slots

| Name      | Description                             |
| --------- | --------------------------------------- |
| `default` | The icon. Screen readers don't read it. |

## Sources

- Material 3 FAB: [Specs](https://m3.material.io/components/floating-action-button/specs), [Guidelines](https://m3.material.io/components/floating-action-button/guidelines), [Accessibility](https://m3.material.io/components/floating-action-button/accessibility)
- Material 3 extended FAB: [Specs](https://m3.material.io/components/extended-fab/specs), [Guidelines](https://m3.material.io/components/extended-fab/guidelines), [Accessibility](https://m3.material.io/components/extended-fab/accessibility)
