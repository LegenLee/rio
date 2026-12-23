---
machineTranslatedFrom: ko
---

<script setup>
import Primary from '/demos/components/tabs/Primary.vue';
import Secondary from '/demos/components/tabs/Secondary.vue';
import Scrollable from '/demos/components/tabs/Scrollable.vue';
import IconOnly from '/demos/components/tabs/IconOnly.vue';
</script>

# Tabs

Tabs divide content of the same level, and switch between its parts.

## Basic usage

Put `RioTab`s in a `RioTabs` and `RioTabPanel`s in a `RioTabPanels`, and wrap it all in a `RioTabGroup`.  
A tab and a panel with the same `value` are linked. Bind the selected tab's `value` with the `v-model` of `RioTabGroup`.  
A tab's default slot takes an icon.

<Demo><Primary /></Demo>

::: details
<<< @/demos/components/tabs/Primary.vue
:::

::: info
`RioTabGroup` has no element of its own. It can't take `class` or `style`, so wrap it in another element, or set them on the components inside.
:::

### Without panels {#without-panels}

If you need only the tabs, bind `v-model` on `RioTabs`, without a `RioTabGroup`.

```vue
<RioTabs v-model="view" label="View">
  <RioTab value="day" label="Day" />
  <RioTab value="week" label="Week" />
</RioTabs>
```

## Swiping {#swipe}

The panels in `RioTabPanels` sit side by side, and a swipe with touch or a trackpad moves between them.  
If a panel has content that moves sideways, such as a map, set `:swipeable="false"`. The panels still slide when a tab is pressed.

```vue
<RioTabPanels :swipeable="false">...</RioTabPanels>
```

With `RioTabPanel`s alone, without `RioTabPanels`, only the selected panel shows, without motion.

## Secondary tabs {#secondary}

`variant="secondary"` goes below primary tabs, to divide what is within the content once more.  
A secondary tab's icon goes beside its text.

<Demo><Secondary /></Demo>

::: details
<<< @/demos/components/tabs/Secondary.vue
:::

## Tab width {#width}

By default, tabs share the full width equally. With `align` at `center` or `start`, they are all as wide as the widest, and gather at the center or the start.

If there are many tabs or their text is long, set `scrollable`. Each tab then fits its text, and tabs that don't fit can be scrolled to sideways. Selecting a tab scrolls it to the center.

<Demo><Scrollable /></Demo>

::: details
<<< @/demos/components/tabs/Scrollable.vue
:::

## Icons only {#icon-only}

`icon-only` hides the text and shows only the icons. `label` shows as a tooltip while the tab is hovered or focused. If you don't need tooltips, set `:tooltips="false"`.

<Demo><IconOnly /></Demo>

::: details
<<< @/demos/components/tabs/IconOnly.vue
:::

## Badge

`badge` adds a badge to a tab. It goes after the text, or on the icon if the icon is above the text or alone.

- `true`: shows a small dot.
- A number or text: shows it. Numbers show up to `999+`.
- An object: passes the props of `RioBadge`. For details, see [Badge's API](./badge.md#api).

```vue
<RioTab value="fruits" label="Fruits" :badge="2" />
```

## Color

`color` changes the colors of the selected tab and the active indicator. With `secondary`, only the active indicator's color changes.

```vue
<RioTabs v-model="view" color="tertiary" label="View">...</RioTabs>
```

## Disabling

There are two ways to disable a tab.

- `disabled`: it doesn't take focus, and the arrow keys skip it.
- `soft-disabled`: it can't be selected, but takes focus. Use it, for example, to explain in a tooltip why the tab is disabled.

```vue
<RioTab value="grains" label="Grains" disabled />
<RioTab value="spices" label="Spices" soft-disabled />
```

## Density {#density}

Where content is packed closely, lower `density` to reduce the tabs' height.

| `density` | Text or icon | Icon above the text |
| --------- | ------------ | ------------------- |
| `0`       | 48px         | 64px                |
| `-1`      | 44px         | 60px                |
| `-2`      | 40px         | 56px                |
| `-3`      | 36px         | 56px                |

## Accessibility {#accessibility}

Name the `RioTabs` with `label`, so that screen readers can read which set of tabs it is. A panel is read with the name of its tab.  
With `icon-only`, a tab's `label` is still the name that screen readers read. A badge is read after the tab's name.

The accessibility of `soft-disabled` is the same as a [button](./button.md#accessibility)'s.

### Keyboard

| Key          | Action                                                     |
| ------------ | ---------------------------------------------------------- |
| Tab          | Moves to the selected tab, and pressed again, to the panel |
| ← →          | Moves between the tabs                                     |
| Space, Enter | Selects the focused tab                                    |

Rio's own choices, besides these, are below.

- The left and right arrow keys wrap around from one end to the other.
- Home and End move to the first and last tabs.

> **Differs from the spec.** Material 3 says that Tab moves between the tabs too. In Rio, Tab stops only at the selected tab, following the [WAI-ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), so that users can move straight to the panel however many tabs there are.

## Specs

These are Material 3's specs for tabs.

### Dimensions

| Element                      | `primary`                                                | `secondary`     |
| ---------------------------- | -------------------------------------------------------- | --------------- |
| Height                       | 48px                                                     | 48px            |
| Height (icon and text)       | 64px                                                     | 48px            |
| Icon                         | 24px                                                     | 24px            |
| Between icon and text        | -                                                        | 8px             |
| Between text and badge       | 4px                                                      | 4px             |
| Active indicator's thickness | 3px                                                      | 2px             |
| Active indicator's width     | The content's width less 2px at each side. At least 24px | The tab's width |
| Divider at the bottom        | 1px                                                      | 1px             |
| Text type scale              | title-small                                              | title-small     |

### Colors

| Element                      | `primary`            | `secondary`          |
| ---------------------------- | -------------------- | -------------------- |
| Background                   | `surface`            | `surface`            |
| Active indicator             | `primary`            | `primary`            |
| Selected tab's text and icon | `primary`            | `on-surface`         |
| Other tabs' text and icons   | `on-surface-variant` | `on-surface-variant` |
| Selected tab's state layer   | `primary`            | `on-surface`         |
| Other tabs' state layer      | `on-surface`         | `on-surface`         |
| Divider at the bottom        | `outline-variant`    | `outline-variant`    |

The state layer of `primary`'s other tabs changes to `primary` while they are pressed.

## Recommendations

This is the usage that Material 3's [tabs guidelines](https://m3.material.io/components/tabs/guidelines) recommend.

- Use tabs to divide related content of the same level, not content that goes in order.
- Show at most four tabs at once. For more, set `scrollable`.
- Keep the text short, and put icons in all of the tabs or in none.
- When showing only icons, use ones that anyone can recognize.
- Keep a badge's content within four characters, and remove it once the user has seen the content.
- Lower `density` only where you need to. The touch target becomes smaller than the recommended 48px.

## In Rio

These are Rio's own choices, where the spec doesn't say.

- **Long text**: it shows up to two lines, and beyond that is cut with an ellipsis. With `scrollable`, it doesn't wrap.
- **The size of `scrollable` tabs**: they leave 16px at each side of the text, and are never narrower than 90px. The first tab starts 52px in.
- **Tabs during a swipe**: the active indicator follows the panels, and past halfway the tabs' colors change. `v-model` changes after the panels stop.
- **The panels' height**: `RioTabPanels` is as high as the selected panel.
- **Hidden panels**: panels that aren't selected stay rendered, so typed values and scroll positions stay.
- **Motion**: the active indicator's front edge moves on the `default-spatial` spring and its back edge on `slow-spatial`, so it stretches and then shrinks. With the [reduced motion](../styles/spring-animation.md#reduced-motion) setting on, it changes at once.

## API

### `RioTabGroup`

This component has no element of its own, so it can't take attributes such as `class`.

#### Props

| Name         | Type               | Default | Description                                                                                |
| ------------ | ------------------ | ------- | ------------------------------------------------------------------------------------------ |
| `modelValue` | `string \| number` | -       | The selected tab's `value`. If not bound with `v-model`, the group keeps the value itself. |

#### Events

| Name                | Value              | Description                                      |
| ------------------- | ------------------ | ------------------------------------------------ |
| `update:modelValue` | `string \| number` | When the user selects a tab or swipes the panels |

#### Slots

| Name      | Description                              |
| --------- | ---------------------------------------- |
| `default` | `RioTabs`, `RioTabPanels`, `RioTabPanel` |

### `RioTabs`

`class` and `style` go to the tabs' root element, and other attributes, such as `aria-labelledby`, and event listeners go to the tab list inside.

#### Props

| Name         | Type                            | Default            | Description                                                                                                                                                                        |
| ------------ | ------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string \| number`              | -                  | The selected tab's `value`. In a `RioTabGroup`, the group's value is used. If not bound with `v-model`, the tabs keep the value themselves.                                        |
| `label`      | `string`                        | -                  | The name that screen readers read                                                                                                                                                  |
| `variant`    | `'primary' \| 'secondary'`      | `'primary'`        | The kind of tabs                                                                                                                                                                   |
| `align`      | `'fill' \| 'center' \| 'start'` | `'fill'`           | How the tabs are laid out. Ignored with `scrollable`.                                                                                                                              |
| `scrollable` | `boolean`                       | `false`            | Fits each tab to its text, and scrolls if they don't fit.                                                                                                                          |
| `iconOnly`   | `boolean`                       | `false`            | Shows only the icons                                                                                                                                                               |
| `tooltips`   | `boolean`                       | `true`             | Shows `label` as a tooltip with `iconOnly`                                                                                                                                         |
| `color`      | `AccentColor`                   | -                  | The selected tab's color. `'primary'`, `'secondary'`, `'tertiary'`, `'error'`, or the name of a color added to the theme's `staticColors`. Without it, the spec's colors are used. |
| `density`    | `0 \| -1 \| -2 \| -3`           | -                  | Density. Without it, follows its parent element's `--rio-density`.                                                                                                                 |
| `locale`     | `string`                        | The app's language | The language of the badges' numbers                                                                                                                                                |
| `messages`   | `Partial<TabsMessages>`         | -                  | The [messages](../intro/localization.md#messages) that dot badges are read as                                                                                                      |

#### Events

| Name                | Value              | Description                 |
| ------------------- | ------------------ | --------------------------- |
| `update:modelValue` | `string \| number` | When the user selects a tab |

#### Slots

| Name      | Description |
| --------- | ----------- |
| `default` | `RioTab`    |

#### CSS variables

| Name                | Default | Description                                                                                                   |
| ------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px`  | The minimum size of the touch target. Values above 48px count as 48px. Also applies to the components inside. |
| `--rio-density`     | `0`     | Density. Also applies to the components inside.                                                               |

### `RioTab`

#### Props

| Name           | Type                                            | Default    | Description                                                              |
| -------------- | ----------------------------------------------- | ---------- | ------------------------------------------------------------------------ |
| `value`        | `string \| number`                              | (required) | The value that links the tab and its panel                               |
| `label`        | `string`                                        | (required) | The tab's text                                                           |
| `badge`        | `boolean \| number \| string \| ItemBadgeProps` | -          | The tab's badge. An object takes `value`, `max`, `color`, and `variant`. |
| `disabled`     | `boolean`                                       | `false`    | Disables it                                                              |
| `softDisabled` | `boolean`                                       | `false`    | Disables it, but it can still take focus                                 |

#### Events

| Name    | Value        | Description                                             |
| ------- | ------------ | ------------------------------------------------------- |
| `click` | `MouseEvent` | When the tab is pressed. Not emitted by a disabled tab. |

#### Slots

| Name      | Description                                   |
| --------- | --------------------------------------------- |
| `default` | The tab's icon. Screen readers don't read it. |

### `RioTabPanels`

#### Props

| Name        | Type      | Default | Description                                                |
| ----------- | --------- | ------- | ---------------------------------------------------------- |
| `swipeable` | `boolean` | `true`  | A swipe with touch or a trackpad moves between the panels. |

#### Slots

| Name      | Description   |
| --------- | ------------- |
| `default` | `RioTabPanel` |

### `RioTabPanel`

#### Props

| Name    | Type               | Default    | Description                       |
| ------- | ------------------ | ---------- | --------------------------------- |
| `value` | `string \| number` | (required) | The `value` of the tab to link to |

#### Slots

| Name      | Description                                   |
| --------- | --------------------------------------------- |
| `default` | The content to show while its tab is selected |

## Sources

- Material 3 tabs: [Specs](https://m3.material.io/components/tabs/specs), [Guidelines](https://m3.material.io/components/tabs/guidelines), [Accessibility](https://m3.material.io/components/tabs/accessibility)
- Keyboard behavior: [WAI-ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
