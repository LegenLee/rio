<script setup>
import Levels from '/demos/styles/elevation/Levels.vue';
</script>

# 위계 (그림자)

Rio는 [Material 3의 위계 단계](https://m3.material.io/styles/elevation/overview)를 `box-shadow` 값의 CSS 변수로 제공합니다.  
그림자 색은 테마의 `shadow` 역할 색을 따르며, 기본값으로 라이트와 다크 모드 모두 같은 색을 사용합니다.

## 단계

<Demo><Levels /></Demo>

::: details
<<< @/demos/styles/elevation/Levels.vue
:::

| 단계     | Rio에서 쓰이는 곳                                                               | 특이사항               |
| -------- | ------------------------------------------------------------------------------- | ---------------------- |
| `level0` | filled, outlined `RioCard`, elevated를 제외한 `RioButton`                       | 그림자 없음(`none`)    |
| `level1` | elevated `RioCard`, elevated `RioButton`, `RioBottomSheet`, 모달 `RioSideSheet` | -                      |
| `level2` | `RioMenu`, rich `RioTooltip`, 마우스를 올린 elevated `RioCard`와 `RioButton`    | -                      |
| `level3` | `RioDialog`, `RioFab`, `RioSnackbar`, `RioDatePicker`의 달력                    | -                      |
| `level4` | 마우스를 올린 `RioFab`, 끌고 있는 `RioList` 항목                                | 상호작용 상태에만 사용 |
| `level5` | -                                                                               | 상호작용 상태에만 사용 |

## CSS에서 사용

`--rio-elevation-level<n>` 변수를 `box-shadow`에 넣어 주세요.

```css
.album {
  box-shadow: var(--rio-elevation-level1);
}
```

### 상호작용에 따른 변화

마우스를 올렸을 때 요소를 한 단계 올리려면 아래와 같이 작성해 주세요.  
Rio의 `--rio-motion-fast-effects` 모션 등을 함께 사용하면 그림자가 자연스럽게 바뀝니다.

```css
.album {
  box-shadow: var(--rio-elevation-level1);
  transition: box-shadow var(--rio-motion-fast-effects);
}

.album:hover {
  box-shadow: var(--rio-elevation-level2);
}
```

## 유틸리티 클래스로 사용 {#utility-classes}

`createRio()`의 `utilities` 옵션에서 `elevation`을 켜면 `elevation-<step>` 클래스로 그림자를 지정할 수 있습니다.

```js
createRio({ utilities: { elevation: true } });
```

```html
<div class="elevation-1">...</div>
```

유틸리티 클래스의 우선순위와 주의할 점은 [사용자 지정](../intro/customization.md#utilities-options)을 확인해 주세요.

## Tailwind CSS에서 사용

Tailwind CSS 4를 사용한다면 아래의 예시처럼 `tailwindcss`보다 먼저 `@rio-m3e/vue/tailwind.css` 스타일시트를 불러와야 합니다.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

`shadow-level1`부터 `shadow-level5`까지의 유틸리티로 그림자를 지정할 수 있습니다.  
`level0`은 Tailwind의 `shadow-none`을 사용해 주세요.

```html
<div class="shadow-level1 hover:shadow-level2">...</div>
```

## JavaScript에서 사용

`elevationVar()`로 단계의 변수 이름을 가져올 수 있으며, 상수 `ELEVATION_LEVELS`로 전체 단계 목록을 가져올 수 있습니다.

```js
import { ELEVATION_LEVELS, elevationVar } from '@rio-m3e/vue';

elevationVar(3); // '--rio-elevation-level3'
ELEVATION_LEVELS; // [0, 1, 2, 3, 4, 5]
```
