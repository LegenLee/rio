<script setup>
import Basic from '/demos/components/checkbox/Basic.vue';
import Indeterminate from '/demos/components/checkbox/Indeterminate.vue';
import Colors from '/demos/components/checkbox/Colors.vue';
import Error from '/demos/components/checkbox/Error.vue';
import Disabled from '/demos/components/checkbox/Disabled.vue';
</script>

# 체크박스

체크박스는 목록에서 하나 이상의 항목을 고르거나, 항목 하나를 켜고 끄는 데 사용됩니다.

## 기본 사용

체크 여부는 `v-model`에 연결됩니다.  
체크박스와 텍스트를 `<label>` 요소로 감싸면 텍스트를 눌러도 체크할 수 있습니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/checkbox/Basic.vue
:::

## 부분 선택 {#indeterminate}

`indeterminate`를 지정하면 체크 표시 대신 가로줄을 그립니다. 하위 항목 중 일부만 체크된 상위 체크박스에 사용할 수 있습니다.  
`indeterminate`는 사용자의 입력으로 변경되지 않으며, 하위 체크 항목 상태에서 계산하여 넘겨야 합니다.  
아래의 예시에서는 부분 선택된 체크박스를 누르면 하위 체크박스가 모두 선택되며, 모두 선택되었을 때 누르면 모두 선택 해제됩니다.

<Demo><Indeterminate /></Demo>

::: details
<<< @/demos/components/checkbox/Indeterminate.vue
:::

## 색상

`color`로 체크된 체크박스의 색상을 바꿀 수 있습니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/checkbox/Colors.vue
:::

:::info
예시의 `success`는 문서 페이지에서 별도로 테마에 추가한 색상입니다. 색상을 추가하는 방법은 [사용자 지정](../intro/customization.md#adding-custom-colors)을 확인해 주세요.
:::

## 오류

`error`를 지정하면 체크박스를 오류 색상으로 그립니다. 이때 `color`는 무시됩니다.

<Demo><Error /></Demo>

::: details
<<< @/demos/components/checkbox/Error.vue
:::

## 비활성화

체크박스를 비활성화하는 방법은 아래의 두 가지를 제공합니다.

- `disabled`: 포커스를 받지 않고, 폼에 값을 제출하지 않습니다.
- `soft-disabled`: 바꿀 수는 없지만 포커스를 받고, 체크되어 있으면 폼에 값을 제출합니다. 체크박스가 비활성화된 이유를 툴팁 등으로 알려 줄 때 사용할 수 있습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/checkbox/Disabled.vue
:::

## 폼에서 사용

HTML 체크박스처럼 체크되어 있으면 `name`에 지정한 이름으로 `value`(기본값 `on`)를 제출합니다. `required`를 지정하면 체크해야 폼을 제출할 수 있습니다.

```vue
<label><RioCheckbox name="terms" value="accepted" required />I accept the terms</label>
```

::: info
폼을 초기화해도 체크박스의 값은 바뀌지 않습니다. 폼의 `reset` 이벤트에서 `v-model`에 연결된 값을 직접 되돌려 주세요.
:::

## 밀도 {#density}

상자의 크기는 18px이지만, 체크박스는 터치 영역 48px을 차지합니다.  
내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 터치 영역을 줄일 수 있습니다. 상자의 크기는 바뀌지 않습니다.

| `density` | 터치 영역 | 상태 레이어의 지름 |
| --------- | --------- | ------------------ |
| `0`       | 48px      | 40px               |
| `-1`      | 44px      | 36px               |
| `-2`      | 40px      | 32px               |
| `-3`      | 36px      | 28px               |

체크박스를 감싼 요소가 누르기를 대신 받는다면 `--rio-target-size`를 `0px`로 지정해 24px 크기로 배치할 수 있습니다. 항목을 선택하는 `RioList`에서는 자동으로 적용됩니다.

## 접근성 {#accessibility}

스크린 리더는 체크박스를 감싼 `<label>`의 텍스트를 체크박스의 이름으로 읽습니다. 텍스트 없이 체크박스만 둘 때는 `aria-label`로 이름을 지정해 주세요.  
부분 선택된 체크박스는 일부만 체크된 상태로, `error`를 지정한 체크박스는 값이 올바르지 않은 상태로 읽습니다.

`soft-disabled`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

### 키보드

| 키    | 동작                     |
| ----- | ------------------------ |
| Tab   | 체크박스로 포커스를 이동 |
| Space | 체크하거나 체크를 풂     |

HTML 체크박스와 같이 Enter로는 체크되지 않으며, 폼 안에서 누르면 폼을 제출합니다.

## 스펙

Material 3가 규정하는 체크박스 명세입니다.

### 치수

| 요소        | 크기 |
| ----------- | ---- |
| 상자        | 18px |
| 상자 모서리 | 2px  |
| 외곽선      | 2px  |
| 상태 레이어 | 40px |
| 터치 영역   | 48px |

### 색상

| 요소                       | 꺼짐                    | 켜짐, 부분 선택                            |
| -------------------------- | ----------------------- | ------------------------------------------ |
| 외곽선                     | `on-surface-variant`    | -                                          |
| 외곽선(호버, 포커스, 누름) | `on-surface`            | -                                          |
| 상자                       | -                       | `primary`                                  |
| 체크 표시                  | -                       | `on-primary`                               |
| 상태 레이어                | `on-surface`            | `primary`                                  |
| 상태 레이어(누름)          | `primary`               | `on-surface`                               |
| 오류                       | `error` 외곽선          | `error` 상자, `on-error` 체크 표시         |
| 비활성화                   | `on-surface` 38% 외곽선 | `on-surface` 38% 상자, `surface` 체크 표시 |

## 권장 사항

Material 3의 [체크박스 가이드라인](https://m3.material.io/components/checkbox/guidelines)이 권장하는 사용법입니다.

- 여러 항목을 고르는 목록에는 스위치 대신 체크박스를 사용해 주세요. 하나만 고르는 목록에는 [라디오 버튼](./radio-button.md)을 사용해 주세요.
- 옆에 두는 텍스트는 훑어보기 쉽게 짧게 적어 주세요.
- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **배치**: 체크박스를 위아래로 붙여 놓아도 터치 영역이 겹치지 않도록, 상자가 아닌 터치 영역의 크기로 배치합니다.
- **모션**: 상자는 `fast-spatial` 스프링으로 커지며 채워지고, 체크 표시는 아래쪽 꼭짓점부터 그려집니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 서서히 나타나기만 합니다.

## API

### `RioCheckbox`

`class`와 `style`은 체크박스의 루트 요소에, `id`, `name`, `value`, `aria-label` 등 나머지 속성과 이벤트 리스너는 내부의 `<input>`에 적용됩니다.

#### Props

| 이름            | 타입                  | 기본값      | 설명                                                                                                     |
| --------------- | --------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `modelValue`    | `boolean`             | `false`     | 체크 여부. `v-model`에 연결하지 않으면 체크박스가 값을 직접 관리.                                        |
| `indeterminate` | `boolean`             | `false`     | 부분 선택으로 표시                                                                                       |
| `error`         | `boolean`             | `false`     | 오류로 표시                                                                                              |
| `color`         | `AccentColor`         | `'primary'` | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |
| `density`       | `0 \| -1 \| -2 \| -3` | -           | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                |
| `disabled`      | `boolean`             | `false`     | 비활성화                                                                                                 |
| `softDisabled`  | `boolean`             | `false`     | 포커스를 받을 수 있는 비활성화                                                                           |

#### 이벤트

| 이름                | 값        | 설명                        |
| ------------------- | --------- | --------------------------- |
| `update:modelValue` | `boolean` | 사용자가 체크박스를 바꿀 때 |

#### CSS 변수

| 이름                | 기본값 | 설명                                             |
| ------------------- | ------ | ------------------------------------------------ |
| `--rio-target-size` | `48px` | 터치 영역의 크기. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.             |

## 출처

- Material 3 체크박스: [스펙](https://m3.material.io/components/checkbox/specs), [가이드라인](https://m3.material.io/components/checkbox/guidelines), [접근성](https://m3.material.io/components/checkbox/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-checkbox.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass/_md-comp-checkbox.scss)
