<script setup>
import Schemes from '/demos/styles/spring-animation/Schemes.vue';
import Interruption from '/demos/styles/spring-animation/Interruption.vue';
</script>

# 스프링 애니메이션

Rio는 [Material 3 Expressive의 모션 물리 시스템](https://m3.material.io/styles/motion/overview)에 따라 컴포넌트를 스프링으로 움직이거나 전환합니다.  
Material 3 Expressive의 스프링은 움직이는 도중 도착점이 바뀌어도 지금의 위치와 속도에서 이어서 움직이는 특징이 있습니다.

## 모션 토큰 {#motion-tokens}

모션 토큰은 빠르기(`fast`, `default`, `slow`)와 종류(`spatial`, `effects`)로 총 여섯 가지 조합이 있습니다.

- `spatial`: 위치, 크기, 회전, 모서리 반경처럼 요소를 움직이는 모션입니다. 목표를 살짝 지나쳤다가 돌아올 수 있습니다.
- `effects`: 색상, 불투명도처럼 요소의 겉모습을 바꾸는 모션입니다. 목표를 지나치지 않습니다.

스프링은 감쇠비와 강성으로 정해집니다. 감쇠비가 1이면 튀지 않고 멈추며, 1보다 작을수록 더 많이 튑니다.

| 토큰              | expressive (감쇠비 / 강성) | standard (감쇠비 / 강성) | Rio에서 쓰이는 곳                                                                               |
| ----------------- | -------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------- |
| `fast-spatial`    | 0.6 / 800                  | 0.9 / 1400               | 모서리 변형, `RioButtonGroup`의 너비, `RioSwitch`의 핸들, `RioList` 항목과 `RioCard`의 스와이프 |
| `default-spatial` | 0.8 / 380                  | 0.9 / 700                | `RioDialog`, `RioBottomSheet`, `RioSideSheet`가 열리고 닫힐 때, `RioNavigationRail`의 펼침      |
| `slow-spatial`    | 0.8 / 200                  | 0.9 / 300                | 전체 화면 `RioDialog`가 열릴 때                                                                 |
| `fast-effects`    | 1 / 3800                   | 1 / 3800                 | 누르거나 마우스를 올렸을 때의 색상과 그림자                                                     |
| `default-effects` | 1 / 1600                   | 1 / 1600                 | `RioDialog`와 시트의 불투명도, 스크롤에 따른 `RioAppBar`의 배경색                               |
| `slow-effects`    | 1 / 800                    | 1 / 800                  | 전체 화면 `RioDialog`가 열릴 때                                                                 |

## 모션 스킴

테마의 `motion`으로 모션 스킴을 고를 수 있습니다.

- `expressive`(기본값): `spatial` 스프링이 목표를 살짝 지나쳤다가 돌아옵니다.
- `standard`: `spatial` 스프링이 튀지 않고 더 빨리 멈춥니다.

`effects` 스프링은 두 스킴이 같습니다.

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

특정 영역의 모션 스킴만 바꾸려면 `RioThemeProvider`를 사용해 주세요.

```vue
<RioThemeProvider :theme="{ motion: 'standard' }">
  <RioButtonGroup>...</RioButtonGroup>
</RioThemeProvider>
```

`motion` 옵션은 [사용자 지정](../intro/customization.md#theme-options)을 확인해 주세요.

`RioSplitButton`의 메뉴 아이콘과 스와이프한 항목이 제자리로 돌아오는 모션은 테마와 관계없이 `standard` 스킴의 스프링을 사용합니다.

## 모션 줄이기 {#reduced-motion}

시스템의 모션 줄이기 설정(CSS의 `prefers-reduced-motion`)이 켜져 있으면 `spatial` 모션은 바로 끝나지만, `effects` 모션은 그대로 남습니다.  
Rio의 컴포넌트가 있는 페이지에서는 모션 줄이기 설정이 켜지면 `spatial` 토큰의 변수가 `0ms`로 바뀝니다.  
따라서 이 변수로 작성한 앱의 `transition`도 함께 바로 끝납니다.

## CSS에서 사용

`--rio-motion-<token>` 변수에는 스프링을 흉내 낸 곡선의 시간과 `cubic-bezier()`가 들어 있어 `transition`과 `animation`에 바로 넣을 수 있습니다.

```css
.panel {
  transition: translate var(--rio-motion-default-spatial);
}
```

각 토큰마다 변수는 아래와 같습니다.

| 변수                                  | 값 (expressive의 `fast-spatial`)            | 설명            |
| ------------------------------------- | ------------------------------------------- | --------------- |
| `--rio-motion-fast-spatial`           | `350ms cubic-bezier(0.42, 1.67, 0.21, 0.9)` | 시간과 곡선     |
| `--rio-motion-fast-spatial-duration`  | `350ms`                                     | 시간            |
| `--rio-motion-fast-spatial-easing`    | `cubic-bezier(0.42, 1.67, 0.21, 0.9)`       | 곡선            |
| `--rio-motion-fast-spatial-damping`   | `0.6`                                       | 스프링의 감쇠비 |
| `--rio-motion-fast-spatial-stiffness` | `800`                                       | 스프링의 강성   |

`spatial` 토큰은 테마의 스킴과 상관없이 `standard` 스킴의 스프링도 `--rio-motion-standard-<token>-damping`, `--rio-motion-standard-<token>-stiffness`로 제공합니다.

::: warning
`transition`은 도중에 목표가 바뀌면 속도를 이어받지 못 합니다. Expressive의 스프링처럼 누르거나 끄는 동작을 따라가야 한다면 [JavaScript의 스프링](#moving-a-number-with-a-spring)을 사용해 주세요.
:::

아래의 예시에서 `transition`과 스프링을 비교해 볼 수 있습니다.  
`transition` 중에 버튼을 눌러 둘의 차이를 확연히 볼 수 있습니다.

<Demo><Interruption /></Demo>

::: details
<<< @/demos/styles/spring-animation/Interruption.vue
:::

### Rio 컴포넌트에 transition 추가

버튼, 아이콘 버튼, 칩, 스위치, 분할 버튼의 내부 버튼 컴포넌트는 `transition`으로 스프링의 목표가 바뀐 것을 알아챕니다. 해당하는 컴포넌트에 `transition`을 지정할 경우 목록 끝에 `var(--rio-spring-targets)`를 넣어 주세요.  
또한, 이 변수가 없는 요소에는 `transition` 선언 전체가 무시됩니다.

```css
.favorite {
  transition:
    opacity var(--rio-motion-fast-effects),
    var(--rio-spring-targets);
}
```

## Tailwind CSS에서 사용

Rio는 모션 유틸리티를 따로 제공하지 않습니다.  
Tailwind CSS 4와 같이 사용할 경우 `duration-(<variable>)`, `ease-(<variable>)`에 `-duration`, `-easing` 변수를 넣어 주세요.

```html
<div
  class="transition-[translate] duration-(--rio-motion-default-spatial-duration) ease-(--rio-motion-default-spatial-easing)"
>
  ...
</div>
```

## JavaScript에서 사용

`motionVar()`로 토큰의 변수 이름을, `getMotionSpring()`과 `getMotionCurve()`로 스킴별 스프링과 곡선 값을 가져올 수 있습니다.  
상수 `MOTION_TOKENS`, `SPATIAL_MOTION_TOKENS`, `MOTION_SCHEMES`로 전체 토큰과 스킴 목록을 가져올 수 있습니다.

```js
import { MOTION_TOKENS, getMotionCurve, getMotionSpring, motionVar } from '@rio-m3e/vue';

motionVar('fast-spatial'); // '--rio-motion-fast-spatial'
motionVar('fast-spatial', 'easing'); // '--rio-motion-fast-spatial-easing'
getMotionSpring('expressive', 'fast-spatial'); // { dampingRatio: 0.6, stiffness: 800 }
getMotionCurve('expressive', 'fast-spatial'); // { easing: 'cubic-bezier(0.42, 1.67, 0.21, 0.9)', duration: 350 }
MOTION_TOKENS; // ['fast-spatial', 'default-spatial', …, 'slow-effects']
```

`standard` 스킴의 스프링 변수 이름은 `standardSpringVar()`로 가져올 수 있습니다.

```js
import { standardSpringVar } from '@rio-m3e/vue';

standardSpringVar('fast-spatial', 'damping'); // '--rio-motion-standard-fast-spatial-damping'
```

### 스프링으로 숫자 움직이기 {#moving-a-number-with-a-spring}

- `createSpring()`은 숫자 하나를 스프링으로 움직이며, 매 프레임 `onUpdate`로 값을 넘깁니다.
- `to()`로 목표를 바꾸면 지금의 위치와 속도에서 이어서 움직입니다.
- `readSpringParams()`는 요소에 적용된 테마에서 토큰의 스프링을 읽어 옵니다. 테마의 모션 스킴과 `RioThemeProvider`이 이에 해당합니다.
- `getMotionSpring()`은 정해진 스킴의 값만 반환합니다. 특정 스킴의 값이 필요할 경우 이 함수를 사용해 주세요.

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
`createSpring()`은 모션 줄이기(`prefers-reduced-motion`) 설정을 확인하지 않습니다.  
`spatial` 모션이라면 위의 예시처럼 `prefersReducedMotion()`이 `true`일 때 `to()` 대신 `jump()`로 바로 옮겨 주세요.
:::

| 옵션        | 타입                      | 기본값 | 설명                                                                                           |
| ----------- | ------------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| `value`     | `number`                  | -      | 시작 값                                                                                        |
| `onUpdate`  | `(value: number) => void` | -      | 움직이는 동안 매 프레임 호출. 멈출 때 목표 값으로 한 번 더 호출.                               |
| `onRest`    | `() => void`              | -      | 스프링이 멈추면 호출                                                                           |
| `precision` | `number`                  | `0.01` | 목표와의 거리가 이 값보다 작고 초당 이 값의 10배보다 느리면 멈춘 것으로 봄. px 단위에 맞춘 값. |

| 메서드, 속성                    | 설명                                                                                           |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| `to(target, params, velocity?)` | 지금 위치에서 `target`으로 움직임. `velocity`(초당 단위)를 주지 않으면 지금의 속도를 이어받음. |
| `jump(value)`                   | 움직이지 않고 바로 옮김                                                                        |
| `stop()`                        | 그 자리에서 멈춤. `onRest`는 호출하지 않음.                                                    |
| `value`, `velocity`             | 지금의 값과 속도                                                                               |
| `target`, `moving`              | 목표 값과 움직이는 중인지 여부                                                                 |

끌기를 놓을 때 `to()`의 `velocity`에 손가락의 속도를 넣으면 놓은 속도 그대로 이어서 움직입니다.

### CSS가 지정한 목표로 움직이기

`attachSpringProperty()`는 CSS가 상태마다 지정한 목표 값을 스프링으로 따라갑니다.  
Rio의 버튼 모서리와 스위치 핸들도 이 방식으로 움직입니다.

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

- 목표(`target`)는 `@property`로 등록한 `<length>` 또는 `<angle>` 변수여야 하며, 값은 px 또는 deg로 읽습니다.
- `transition`에 `<target> 1ms step-end`를 넣어 주세요. 스프링은 이 `transition`으로 목표가 바뀐 것을 알아채는데, 이 값이 없을 경우 애니메이션 없이 바로 바뀝니다.
- `apply`는 움직이는 동안 값을 받고 멈추면 `undefined`를 받습니다. 멈춘 뒤에는 CSS의 목표 값이 그대로 보입니다.
- 움직일 속성은 위의 예시처럼 `var(--knob-x, var(--knob-x-target))`로 목표에서 가져와 주세요. 그렇지 않으면 스프링이 움직이기 전에 새 값이 한 프레임 보입니다.
- `token`으로 스프링을 고를 수 있으며 기본값은 `'fast-spatial'`입니다. `'standard-fast-spatial'`처럼 `standard-`를 붙이면 테마와 관계없이 `standard` 스킴의 스프링을 사용합니다.
- 모션 줄이기 설정이 켜져 있으면 바로 목표로 옮겨집니다.

끌기처럼 값을 직접 정해야 할 때는 `hold(value)`로 스프링을 멈추고 값을 옮기며, `release(velocity)`로 놓은 속도에서 다시 목표로 움직여야 합니다.
