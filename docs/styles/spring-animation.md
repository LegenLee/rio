---
machineTranslatedFrom: ko
---

<script setup>
import Schemes from '/demos/styles/spring-animation/Schemes.vue';
import Interruption from '/demos/styles/spring-animation/Interruption.vue';
</script>

# Spring animation

Rio moves and transitions its components with springs, following [Material 3 Expressive's motion physics system](https://m3.material.io/styles/motion/overview).  
Material 3 Expressive's springs keep moving from their current position and velocity, even when the destination changes along the way.

## Motion tokens {#motion-tokens}

Motion tokens come in six combinations of speed (`fast`, `default`, `slow`) and type (`spatial`, `effects`).

- `spatial`: motion that moves an element, such as its position, size, rotation, and corner radius. It can go slightly past the target and come back.
- `effects`: motion that changes how an element looks, such as its color and opacity. It doesn't go past the target.

A spring is defined by its damping ratio and stiffness. With a damping ratio of 1, it stops without bouncing, and the further below 1, the more it bounces.

| Token             | expressive (damping ratio / stiffness) | standard (damping ratio / stiffness) | Where Rio uses it                                                                                     |
| ----------------- | -------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `fast-spatial`    | 0.6 / 800                              | 0.9 / 1400                           | Corner morphs, `RioButtonGroup`'s widths, `RioSwitch`'s handle, swiping `RioList` items and `RioCard` |
| `default-spatial` | 0.8 / 380                              | 0.9 / 700                            | When `RioDialog`, `RioBottomSheet`, and `RioSideSheet` open and close, `RioNavigationRail` expanding  |
| `slow-spatial`    | 0.8 / 200                              | 0.9 / 300                            | When a full-screen `RioDialog` opens                                                                  |
| `fast-effects`    | 1 / 3800                               | 1 / 3800                             | Colors and shadows on press and hover                                                                 |
| `default-effects` | 1 / 1600                               | 1 / 1600                             | The opacity of `RioDialog` and sheets, `RioAppBar`'s background color as the page scrolls             |
| `slow-effects`    | 1 / 800                                | 1 / 800                              | When a full-screen `RioDialog` opens                                                                  |

## Motion schemes

You can choose the motion scheme with the theme's `motion`.

- `expressive` (default): `spatial` springs go slightly past the target and come back.
- `standard`: `spatial` springs don't bounce and stop sooner.

`effects` springs are the same in both schemes.

<Demo><Schemes /></Demo>

::: details
<<< @/demos/styles/spring-animation/Schemes.vue
:::

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    motion: 'standard',
  },
});
```

To change the motion scheme of a particular area only, use `RioThemeProvider`.

```vue
<RioThemeProvider :theme="{ motion: 'standard' }">
  <RioButtonGroup>...</RioButtonGroup>
</RioThemeProvider>
```

For the `motion` option, see [Customization](../intro/customization.md#theme-options).

The motion of `RioSplitButton`'s menu icon, and that of a swiped item returning to its place, use the `standard` scheme's springs whatever the theme.

## Reduced motion {#reduced-motion}

With the system's reduced motion setting (CSS's `prefers-reduced-motion`) on, `spatial` motion ends at once, but `effects` motion stays.  
On a page with Rio's components, turning the reduced motion setting on changes the `spatial` tokens' variables to `0ms`.  
So the app's `transition`s written with these variables end at once too.

## Use in CSS

The `--rio-motion-<token>` variables hold the duration and the `cubic-bezier()` of a curve that mimics the spring, so they go straight into `transition` and `animation`.

```css
.panel {
  transition: translate var(--rio-motion-default-spatial);
}
```

Each token has the variables below.

| Variable                              | Value (expressive's `fast-spatial`)         | Description                |
| ------------------------------------- | ------------------------------------------- | -------------------------- |
| `--rio-motion-fast-spatial`           | `350ms cubic-bezier(0.42, 1.67, 0.21, 0.9)` | Duration and curve         |
| `--rio-motion-fast-spatial-duration`  | `350ms`                                     | Duration                   |
| `--rio-motion-fast-spatial-easing`    | `cubic-bezier(0.42, 1.67, 0.21, 0.9)`       | Curve                      |
| `--rio-motion-fast-spatial-damping`   | `0.6`                                       | The spring's damping ratio |
| `--rio-motion-fast-spatial-stiffness` | `800`                                       | The spring's stiffness     |

Whatever the theme's scheme, the `spatial` tokens also provide the `standard` scheme's springs as `--rio-motion-standard-<token>-damping` and `--rio-motion-standard-<token>-stiffness`.

::: warning
A `transition` can't carry its velocity over when the target changes along the way. If the motion has to follow a press or a drag, as Expressive's springs do, use [springs in JavaScript](#moving-a-number-with-a-spring).
:::

You can compare a `transition` and a spring in the example below.  
Press the button during the `transition` to see the difference clearly.

<Demo><Interruption /></Demo>

::: details
<<< @/demos/styles/spring-animation/Interruption.vue
:::

### Adding a transition to Rio's components

Buttons, icon buttons, chips, switches, and the inner buttons of split buttons notice through `transition` that their spring targets changed. If you set `transition` on one of these components, put `var(--rio-spring-targets)` at the end of the list.  
Also, on an element without this variable, the whole `transition` declaration is ignored.

```css
.favorite {
  transition:
    opacity var(--rio-motion-fast-effects),
    var(--rio-spring-targets);
}
```

## Use in Tailwind CSS

Rio doesn't provide motion utilities of its own.  
If you use it with Tailwind CSS 4, put the `-duration` and `-easing` variables in `duration-(<variable>)` and `ease-(<variable>)`.

```html
<div
  class="transition-[translate] duration-(--rio-motion-default-spatial-duration) ease-(--rio-motion-default-spatial-easing)"
>
  ...
</div>
```

## Use in JavaScript

You can get a token's variable name with `motionVar()`, and each scheme's spring and curve values with `getMotionSpring()` and `getMotionCurve()`.  
You can get the full lists of tokens and schemes with the constants `MOTION_TOKENS`, `SPATIAL_MOTION_TOKENS`, and `MOTION_SCHEMES`.

```js
import { MOTION_TOKENS, getMotionCurve, getMotionSpring, motionVar } from '@rio-m3e/vue';

motionVar('fast-spatial'); // '--rio-motion-fast-spatial'
motionVar('fast-spatial', 'easing'); // '--rio-motion-fast-spatial-easing'
getMotionSpring('expressive', 'fast-spatial'); // { dampingRatio: 0.6, stiffness: 800 }
getMotionCurve('expressive', 'fast-spatial'); // { easing: 'cubic-bezier(0.42, 1.67, 0.21, 0.9)', duration: 350 }
MOTION_TOKENS; // ['fast-spatial', 'default-spatial', …, 'slow-effects']
```

You can get the names of the `standard` scheme's spring variables with `standardSpringVar()`.

```js
import { standardSpringVar } from '@rio-m3e/vue';

standardSpringVar('fast-spatial', 'damping'); // '--rio-motion-standard-fast-spatial-damping'
```

### Moving a number with a spring {#moving-a-number-with-a-spring}

- `createSpring()` moves a single number with a spring and passes the value to `onUpdate` on every frame.
- When you change the target with `to()`, it keeps moving from its current position and velocity.
- `readSpringParams()` reads a token's spring from the theme applied to the element. That includes the theme's motion scheme and `RioThemeProvider`.
- `getMotionSpring()` returns only a given scheme's values. Use it when you need the values of a particular scheme.

```vue
<script setup>
import { RioButton, createSpring, prefersReducedMotion, readSpringParams } from '@rio-m3e/vue';
import { onBeforeUnmount, ref, useTemplateRef } from 'vue';

const panel = useTemplateRef('panel');
const open = ref(false);
const offset = ref(0);
const spring = createSpring({ value: 0, onUpdate: (value) => (offset.value = value) });

function toggle() {
  open.value = !open.value;
  const target = open.value ? 240 : 0;
  const params = readSpringParams(panel.value, 'default-spatial');
  if (!params || prefersReducedMotion()) spring.jump(target);
  else spring.to(target, params);
}

onBeforeUnmount(() => spring.stop());
</script>

<template>
  <RioButton @click="toggle">Toggle</RioButton>
  <div ref="panel" class="panel" :style="{ translate: `${offset}px` }" />
</template>
```

::: info
`createSpring()` doesn't check the reduced motion (`prefers-reduced-motion`) setting.  
For `spatial` motion, when `prefersReducedMotion()` is `true`, move straight to the target with `jump()` instead of `to()`, as in the example above.
:::

| Option      | Type                      | Default | Description                                                                                                                       |
| ----------- | ------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `value`     | `number`                  | -       | Starting value                                                                                                                    |
| `onUpdate`  | `(value: number) => void` | -       | Called on every frame while moving, and once more with the target value when it stops.                                            |
| `onRest`    | `() => void`              | -       | Called when the spring stops                                                                                                      |
| `precision` | `number`                  | `0.01`  | The spring counts as stopped when it is closer to the target than this and slower than 10 times this per second. Suits px values. |

| Method, property                | Description                                                                                                           |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `to(target, params, velocity?)` | Moves from the current position to `target`. Without `velocity` (in units per second), it keeps the current velocity. |
| `jump(value)`                   | Moves there at once, without animating                                                                                |
| `stop()`                        | Stops where it is. Doesn't call `onRest`.                                                                             |
| `value`, `velocity`             | The current value and velocity                                                                                        |
| `target`, `moving`              | The target value, and whether it is moving                                                                            |

When a drag ends, give the finger's velocity to `to()`'s `velocity`, and the spring carries on at the speed it was let go.

### Moving toward a target set by CSS

`attachSpringProperty()` follows, with a spring, the target value that CSS sets for each state.  
Rio's button corners and switch handle move this way too.

```vue
<script setup>
import { RioButton, attachSpringProperty } from '@rio-m3e/vue';
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

const knob = useTemplateRef('knob');
const on = ref(false);
let spring;

onMounted(() => {
  const el = knob.value;
  spring = attachSpringProperty(el, {
    target: '--knob-x-target',
    apply: (value) =>
      value === undefined
        ? el.style.removeProperty('--knob-x')
        : el.style.setProperty('--knob-x', `${value}px`),
  });
});

onBeforeUnmount(() => spring.detach());
</script>

<template>
  <RioButton @click="on = !on">Toggle</RioButton>
  <div ref="knob" class="knob" :class="{ on }" />
</template>

<style>
@property --knob-x-target {
  syntax: '<length>';
  inherits: false;
  initial-value: 0px;
}

.knob {
  --knob-x-target: 0px;
  translate: var(--knob-x, var(--knob-x-target));
  transition: --knob-x-target 1ms step-end;
}

.knob.on {
  --knob-x-target: 24px;
}
</style>
```

- The target (`target`) must be a `<length>` or `<angle>` variable registered with `@property`, and its value is read in px or deg.
- Put `<target> 1ms step-end` in `transition`. The spring notices through this `transition` that the target changed, and without it, the value changes at once, without animating.
- `apply` receives the value while it moves, and `undefined` when it stops. After it stops, the CSS target value shows as it is.
- Take the animated property from the target, as `var(--knob-x, var(--knob-x-target))` does in the example above. Otherwise the new value shows for a frame before the spring moves.
- You can choose the spring with `token`, and the default is `'fast-spatial'`. With `standard-` in front, as in `'standard-fast-spatial'`, it uses the `standard` scheme's spring whatever the theme.
- With the reduced motion setting on, the value moves straight to the target.

When you need to set the value yourself, as in a drag, stop the spring and move the value with `hold(value)`, and move back toward the target from the speed it was let go with `release(velocity)`.
