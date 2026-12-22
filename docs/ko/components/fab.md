<script setup>
import Sizes from '/demos/components/fab/Sizes.vue';
import Extended from '/demos/components/fab/Extended.vue';
import Colors from '/demos/components/fab/Colors.vue';
import Scrolling from '/demos/components/fab/Scrolling.vue';
</script>

# FAB

FAB(Floating Action Button)는 글쓰기, 새로 만들기처럼 화면에서 가장 중요한 동작 하나에 사용됩니다.

## 기본 사용

`size`로 세 가지 크기를 고를 수 있습니다. 기본값은 `small`입니다.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/fab/Sizes.vue
:::

FAB의 위치는 앱에서 정합니다. 화면의 오른쪽 아래에 고정하려면 아래와 같이 작성해 주세요.

```css
.fab {
  position: fixed;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}
```

## 확장 FAB {#extended}

`extended`를 지정하면 아이콘 옆에 `label`의 텍스트도 보여 줍니다.  
아이콘을 넣지 않은 FAB는 `extended`를 지정하지 않아도 항상 텍스트를 보여 줍니다.

<Demo><Extended /></Demo>

::: details
<<< @/demos/components/fab/Extended.vue
:::

### 스크롤할 때 줄이기 {#shrink-on-scroll}

`shrink-on-scroll`을 지정하면 확장 FAB가 아래로 스크롤할 때 아이콘만 남도록 줄어들고, 위로 스크롤하면 다시 늘어납니다.

<Demo><Scrolling /></Demo>

::: details
<<< @/demos/components/fab/Scrolling.vue
:::

페이지 전체가 아닌 특정 요소가 스크롤된다면 예시처럼 `scroll-target`에 그 요소를 넘겨 주세요.

## 색상

`color`로 FAB의 색상을, `variant`로 그 색상을 쓰는 방식을 고를 수 있습니다.

- `tonal`(기본값): 색상의 컨테이너(`primary-container` 등)를 배경으로 사용합니다.
- `filled`: 색상 자체(`primary` 등)를 배경으로 사용합니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/fab/Colors.vue
:::

## 툴팁

아이콘만 보이는 FAB는 `RioTooltip`으로 감싸 이름을 보여 주세요.

```vue
<RioTooltip text="Compose">
  <RioFab label="Compose">
    <RioIcon :icon="{ type: 'svg', path: mdiPencilOutline }" />
  </RioFab>
</RioTooltip>
```

## 링크

`href`를 지정하면 모습은 같지만 `<a>` 요소로 그립니다. 라우터와 함께 쓰는 방법은 [버튼](./button.md#links)을 확인해 주세요.

## 접근성 {#accessibility}

`label`은 스크린 리더가 읽는 FAB의 이름이므로 반드시 지정해야 합니다.

스크롤하여 줄어든 확장 FAB도 키보드로 포커스하면 다시 늘어나 텍스트를 보여 줍니다(Rio의 선택).

## 스펙

Material 3가 규정하는 FAB 명세입니다.

### 치수

| 요소                          | `small`      | `medium`    | `large`        |
| ----------------------------- | ------------ | ----------- | -------------- |
| 크기                          | 56px         | 80px        | 96px           |
| 모서리                        | 16px         | 20px        | 28px           |
| 아이콘                        | 24px         | 28px        | 36px           |
| 확장 FAB 좌우 여백            | 16px         | 26px        | 28px           |
| 확장 FAB 아이콘과 텍스트 사이 | 8px          | 12px        | 16px           |
| 확장 FAB 타입 스케일          | title-medium | title-large | headline-small |

### 색상

| `variant` | 배경                | 아이콘과 텍스트        |
| --------- | ------------------- | ---------------------- |
| `tonal`   | `primary-container` | `on-primary-container` |
| `filled`  | `primary`           | `on-primary`           |

`color`가 `'secondary'`나 `'tertiary'`면 `primary` 자리에 그 색상을 씁니다. 위계는 레벨 3이며, 호버하면 레벨 4로 올라갑니다.

## 권장 사항

Material 3의 [FAB 가이드라인](https://m3.material.io/components/floating-action-button/guidelines)과 [확장 FAB 가이드라인](https://m3.material.io/components/extended-fab/guidelines)이 권장하는 사용법입니다.

- 한 화면에는 FAB를 하나만 두세요. 삭제처럼 되돌리기 어려운 동작이나 사소한 동작에는 사용하지 마세요.
- 작은 화면에서는 오른쪽 아래에, 화면 가장자리에서 16px 떨어뜨려 놓아 주세요. 카드 등 다른 요소 안에는 넣지 마세요.
- 동작을 쓸 수 없을 때는 비활성화하지 말고 `v-if` 등으로 FAB를 숨겨 주세요.
- 확장 FAB의 텍스트는 한두 단어로 짧게 적어 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **비활성화**: 스펙의 권장 사항에 따라 `disabled`를 제공하지 않습니다.
- **색상**: 스펙의 여섯 가지 색상 스타일을 `color`와 `variant`의 조합으로 제공하며, `'error'`와 테마에 추가한 색상도 쓸 수 있습니다.
- **모션**: 너비는 `fast-spatial` 스프링으로 움직이고 텍스트는 `fast-effects`로 나타나고 사라집니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 너비는 바로 바뀝니다.

::: info
FAB에서 여러 동작을 펼치려면 [FAB 메뉴](./fab-menu.md)를 사용해 주세요.
:::

## API

### `RioFab`

`class` 등 나머지 속성은 FAB의 루트 요소인 `<button>`에 적용되며, `href`를 지정하면 `<a>`에 적용됩니다.

#### Props

| 이름             | 타입                              | 기본값      | 설명                                                                                                     |
| ---------------- | --------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `label`          | `string`                          | (필수)      | 스크린 리더가 읽는 이름이자 확장 FAB의 텍스트                                                            |
| `size`           | `'small' \| 'medium' \| 'large'`  | `'small'`   | 크기                                                                                                     |
| `variant`        | `'tonal' \| 'filled'`             | `'tonal'`   | 색상을 쓰는 방식                                                                                         |
| `color`          | `AccentColor`                     | `'primary'` | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |
| `extended`       | `boolean`                         | `false`     | 아이콘 옆에 텍스트를 보여 줌.                                                                            |
| `shrinkOnScroll` | `boolean`                         | `false`     | 확장 FAB를 아래로 스크롤할 때 줄이고, 위로 스크롤할 때 늘림.                                             |
| `scrollTarget`   | `HTMLElement \| null`             | 페이지 전체 | `shrinkOnScroll`이 따르는 스크롤 요소                                                                    |
| `type`           | `'button' \| 'submit' \| 'reset'` | `'button'`  | 폼에서의 역할. `href`가 있으면 무시.                                                                     |
| `href`           | `string`                          | -           | 이동할 주소. 지정하면 링크로 그림.                                                                       |

#### 이벤트

| 이름    | 값           | 설명          |
| ------- | ------------ | ------------- |
| `click` | `MouseEvent` | FAB를 누를 때 |

#### 슬롯

| 이름      | 설명                             |
| --------- | -------------------------------- |
| `default` | 아이콘. 스크린 리더는 읽지 않음. |

## 출처

- Material 3 FAB: [스펙](https://m3.material.io/components/floating-action-button/specs), [가이드라인](https://m3.material.io/components/floating-action-button/guidelines), [접근성](https://m3.material.io/components/floating-action-button/accessibility)
- Material 3 확장 FAB: [스펙](https://m3.material.io/components/extended-fab/specs), [가이드라인](https://m3.material.io/components/extended-fab/guidelines), [접근성](https://m3.material.io/components/extended-fab/accessibility)
