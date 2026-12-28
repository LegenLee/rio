<script setup>
import Steps from '/demos/styles/corner-radius/Steps.vue';
</script>

# 모서리 둥글기

Rio는 [Material 3의 모서리 둥글기 단계](https://m3.material.io/styles/shape/corner-radius-scale)를 CSS 변수로 제공합니다.  
이 값은 테마에서 변경이 가능합니다.

## 단계

<Demo><Steps /></Demo>

::: details
<<< @/demos/styles/corner-radius/Steps.vue
:::

| 단계                    | 기본값 | Rio에서 쓰이는 곳                                         | 특이사항                         |
| ----------------------- | ------ | --------------------------------------------------------- | -------------------------------- |
| `none`                  | 0px    | 전체 화면 `RioDialog`                                     | -                                |
| `extra-small`           | 4px    | `RioBaselineTextField`, plain `RioTooltip`, `RioSnackbar` | -                                |
| `small`                 | 8px    | `RioBaselineFilterChip`, `RioBaselineInputChip`           | -                                |
| `medium`                | 12px   | `RioTextField`, `RioCard`, rich `RioTooltip`, 칩          | -                                |
| `large`                 | 16px   | `RioFab`                                                  | -                                |
| `large-increased`       | 20px   | 중간 크기 `RioFab`                                        | Material 3 Expressive에서 추가됨 |
| `extra-large`           | 28px   | `RioDialog`, 큰 `RioFab`, `RioBottomSheet`의 위쪽 모서리  |                                  |
| `extra-large-increased` | 32px   | -                                                         | Material 3 Expressive에서 추가됨 |
| `extra-extra-large`     | 48px   | -                                                         | Material 3 Expressive에서 추가됨 |
| `full`                  | 9999px | `RioBadge`, `RioSearch`, `RioSwitch`                      |                                  |

## CSS에서 사용

`--rio-shape-corner-<step>` 변수를 `border-radius`에 넣어 주세요.

```css
.album {
  border-radius: var(--rio-shape-corner-medium);
}
```

### 모서리별로 다르게 지정

모서리마다 다른 단계를 주려면 `border-start-start-radius` 같은 속성을 사용해 주세요.  
가장 가까운 상위 요소의 `dir` 속성에 따라 모양이 방향에 맞게 뒤집힙니다.

```css
.panel {
  border-start-start-radius: var(--rio-shape-corner-extra-large);
  border-start-end-radius: var(--rio-shape-corner-extra-large);
}
```

### full-rounded 전환

`full`은 `9999px`이 박혀있습니다. 따라서 다른 모서리로 `transition`하면 갑자기 한 번에 바뀌는 것처럼 보일 수 있습니다.  
모서리에 `transition`이 필요하고 요소가 알약 모양이어야 한다면 `full` 대신 요소 높이의 절반을 사용해 주세요.

```css
.toggle {
  block-size: 56px;
  border-radius: calc(56px / 2);
  transition: border-radius var(--rio-motion-default-spatial);
}

.toggle.selected {
  border-radius: var(--rio-shape-corner-medium);
}
```

## 유틸리티 클래스로 사용 {#utility-classes}

`createRio()`의 `utilities` 옵션에서 `rounded`를 켜면 요소에 `rounded-<step>` 클래스로 모서리를 지정할 수 있습니다.

```js
createRio({ utilities: { rounded: true } });
```

```html
<div class="rounded-medium">...</div>
```

유틸리티 클래스의 우선순위와 주의할 점은 [사용자 지정](../intro/customization.md#utilities-options)을 확인해 주세요.

## Tailwind CSS에서 사용

Tailwind CSS 4를 사용한다면 아래의 예시처럼 `tailwindcss`보다 먼저 `@rio-m3e/vue/tailwind.css` 스타일시트를 불러와야 합니다.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

`rounded-<step>` 유틸리티로 모서리를 지정할 수 있으며 `rounded-t-extra-large`, `rounded-ss-large` 같은 모서리별 유틸리티도 사용할 수 있습니다.  
`none`과 `full`은 Tailwind의 `rounded-none`, `rounded-full`을 사용해 주세요.

```html
<div class="rounded-medium">...</div>
```

## 크기 변경

각 단계의 크기를 바꾸려면 아래와 같이 작성해 주세요.  
단위는 px이며 `none`과 `full`을 제외한 모서리 값을 바꿀 수 있습니다.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    shapes: {
      medium: 16,
      large: 20,
    },
  },
});
```

바꾼 크기는 같은 단계를 쓰는 Rio 컴포넌트와 앱의 요소에 함께 적용됩니다.  
특정 영역만 바꾸려면 `RioThemeProvider`를 사용해 주세요.

```vue
<RioThemeProvider :theme="{ shapes: { medium: 4 } }">
  <RioCard>...</RioCard>
</RioThemeProvider>
```

`shapes` 옵션은 [사용자 지정](../intro/customization.md#theme-options)을 확인해 주세요.

## JavaScript에서 사용

`shapeVar()`로 단계의 변수 이름을 가져올 수 있으며, 상수 `SHAPE_CORNERS`로 전체 단계 목록을 가져올 수 있습니다.

```js
import { SHAPE_CORNERS, shapeVar } from '@rio-m3e/vue';

shapeVar('medium'); // '--rio-shape-corner-medium'
SHAPE_CORNERS; // ['none', 'extra-small', …, 'full']
```
