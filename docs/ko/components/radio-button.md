<script setup>
import Basic from '/demos/components/radio-button/Basic.vue';
import Colors from '/demos/components/radio-button/Colors.vue';
import Disabled from '/demos/components/radio-button/Disabled.vue';
</script>

# 라디오 버튼

라디오 버튼은 여러 선택지 중 하나만 고르는 데 사용됩니다.

## 기본 사용

`RioRadioGroup` 안에 `RioRadio`를 넣고, 각 라디오 버튼에 `value`를 지정해 주세요. 선택한 값은 그룹의 `v-model`에 연결됩니다.  
라디오 버튼과 텍스트를 `<label>` 요소로 감싸면 텍스트를 눌러도 선택할 수 있습니다.

<Demo column><Basic /></Demo>

::: details
<<< @/demos/components/radio-button/Basic.vue
:::

라디오 버튼은 한 번 선택하면 해제할 수 없습니다. 필요한 경우 "없음" 항목을 넣거나, 대신 체크박스나 버튼 그룹 등을 사용하길 권장합니다.

## 색상

`color`로 선택된 라디오 버튼의 색상을 바꿀 수 있습니다. 그룹에 지정하면 모든 라디오 버튼에 적용되며, 라디오 버튼에 직접 지정한 값은 그룹의 값보다 우선합니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/radio-button/Colors.vue
:::

:::info
예시의 `success`는 문서 페이지에서 별도로 테마에 추가한 색상입니다. 색상을 추가하는 방법은 [사용자 지정](../intro/customization.md#adding-custom-colors)을 확인해 주세요.
:::

## 비활성화

라디오 버튼을 비활성화하는 방법은 아래의 두 가지를 제공합니다.

- `disabled`: 포커스를 받지 않고, 폼에 값을 제출하지 않습니다. 그룹에 지정하면 모든 라디오 버튼이 비활성화됩니다.
- `soft-disabled`: 선택할 수는 없지만 포커스를 받습니다. 선택지가 비활성화된 이유를 툴팁 등으로 알려 줄 때 사용할 수 있습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/radio-button/Disabled.vue
:::

## 폼에서 사용

그룹에 `name`을 지정하면 선택한 `value`를 그 이름으로 폼에 제출합니다.

```vue
<RioRadioGroup v-model="size" label="Size" name="size">...</RioRadioGroup>
```

::: info
폼을 초기화해도 선택은 바뀌지 않습니다. 폼의 `reset` 이벤트에서 `v-model`에 연결된 값을 직접 되돌려 주세요.
:::

## 밀도 {#density}

원의 크기는 20px이지만, 라디오 버튼은 터치 영역 48px을 차지합니다.  
내용을 촘촘히 배치하는 곳에서는 그룹이나 라디오 버튼의 `density`를 낮춰 터치 영역을 줄일 수 있습니다. 원의 크기는 바뀌지 않습니다.

| `density` | 터치 영역 | 상태 레이어의 지름 |
| --------- | --------- | ------------------ |
| `0`       | 48px      | 40px               |
| `-1`      | 44px      | 36px               |
| `-2`      | 40px      | 32px               |
| `-3`      | 36px      | 28px               |

## 접근성 {#accessibility}

그룹의 `label`은 스크린 리더가 읽는 그룹의 이름입니다. 화면에 그룹의 제목이 있다면 `label` 대신 `aria-labelledby`로 연결할 수 있습니다.  
각 라디오 버튼은 감싼 `<label>`의 텍스트를 이름으로 읽습니다.

`soft-disabled`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

### 키보드

| 키          | 동작                                                             |
| ----------- | ---------------------------------------------------------------- |
| Tab         | 선택된 라디오 버튼으로 이동. 선택된 것이 없으면 첫 번째로 이동   |
| Shift + Tab | 선택된 라디오 버튼으로 이동. 선택된 것이 없으면 마지막으로 이동  |
| 방향 키     | 이전이나 다음 라디오 버튼으로 이동하며 선택. 양 끝은 서로 이어짐 |
| Space       | 포커스한 라디오 버튼을 선택                                      |

브라우저마다 Shift + Tab과 양 끝에서의 동작이 다르지만, Rio에서는 모두 스펙을 따릅니다.

## 스펙

Material 3가 규정하는 라디오 버튼 명세입니다.

### 치수

| 요소        | 크기 |
| ----------- | ---- |
| 원          | 20px |
| 상태 레이어 | 40px |
| 터치 영역   | 48px |

### 색상

| 요소                   | 꺼짐                 | 켜짐             |
| ---------------------- | -------------------- | ---------------- |
| 원                     | `on-surface-variant` | `primary`        |
| 원(호버, 포커스, 누름) | `on-surface`         | `primary`        |
| 상태 레이어            | `on-surface`         | `primary`        |
| 상태 레이어(누름)      | `primary`            | `on-surface`     |
| 비활성화               | `on-surface` 38%     | `on-surface` 38% |

## 권장 사항

Material 3의 [라디오 버튼 가이드라인](https://m3.material.io/components/radio-button/guidelines)이 권장하는 사용법입니다.

- 선택지가 다섯 개 이하일 때 사용해 주세요. 자리가 부족하다면 [메뉴](./menu.md)나 [셀렉트](./select.md)를 고려해 주세요.
- 선택지는 세로로 나열하고, 처음부터 하나를 선택해 두세요.
- 선택하지 않을 수도 있다면 "해당 없음" 같은 선택지를 넣어 주세요.
- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **배치**: 라디오 버튼을 위아래로 붙여 놓아도 터치 영역이 겹치지 않도록, 원이 아닌 터치 영역의 크기로 배치합니다.
- **그룹 밖의 라디오 버튼**: 그룹 없이 사용한 `RioRadio`는 `selected`의 값을 보여 주기만 하며, 눌러도 바뀌지 않습니다.
- **모션**: 가운데 점은 `fast-spatial` 스프링으로 커지며 나타납니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 크기는 바로 바뀝니다.

## API

### `RioRadioGroup`

`aria-labelledby` 등 나머지 속성은 그룹의 루트 요소에 적용됩니다.

#### Props

| 이름         | 타입                  | 기본값      | 설명                                                                                                     |
| ------------ | --------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string \| number`    | -           | 선택한 라디오 버튼의 `value`. `v-model`에 연결하지 않으면 그룹이 값을 직접 관리.                         |
| `label`      | `string`              | -           | 스크린 리더가 읽는 그룹의 이름                                                                           |
| `name`       | `string`              | 고유한 이름 | 폼에 제출할 이름                                                                                         |
| `color`      | `AccentColor`         | `'primary'` | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |
| `density`    | `0 \| -1 \| -2 \| -3` | -           | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                |
| `disabled`   | `boolean`             | `false`     | 모든 라디오 버튼을 비활성화                                                                              |

#### 이벤트

| 이름                | 값                 | 설명                    |
| ------------------- | ------------------ | ----------------------- |
| `update:modelValue` | `string \| number` | 사용자가 선택을 바꿀 때 |

#### 슬롯

| 이름      | 설명                                      |
| --------- | ----------------------------------------- |
| `default` | 텍스트와 함께 `<label>`로 감싼 `RioRadio` |

### `RioRadio`

`class`와 `style`은 라디오 버튼의 루트 요소에, `id`, `aria-label` 등 나머지 속성과 이벤트 리스너는 내부의 `<input>`에 적용됩니다.

#### Props

| 이름           | 타입                  | 기본값  | 설명                                                  |
| -------------- | --------------------- | ------- | ----------------------------------------------------- |
| `value`        | `string \| number`    | -       | 선택했을 때의 값. 그룹 안에서는 필수.                 |
| `selected`     | `boolean`             | `false` | 그룹 밖에서 선택된 모습으로 표시                      |
| `color`        | `AccentColor`         | -       | 색상. 지정하지 않으면 그룹의 값을 따름.               |
| `density`      | `0 \| -1 \| -2 \| -3` | -       | 밀도. 지정하지 않으면 그룹이나 상위 요소의 값을 따름. |
| `disabled`     | `boolean`             | `false` | 비활성화                                              |
| `softDisabled` | `boolean`             | `false` | 포커스를 받을 수 있는 비활성화                        |

#### CSS 변수

| 이름                | 기본값 | 설명                                             |
| ------------------- | ------ | ------------------------------------------------ |
| `--rio-target-size` | `48px` | 터치 영역의 크기. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.             |

## 출처

- Material 3 라디오 버튼: [스펙](https://m3.material.io/components/radio-button/specs), [가이드라인](https://m3.material.io/components/radio-button/guidelines), [접근성](https://m3.material.io/components/radio-button/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-radio-button.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass/_md-comp-radio-button.scss)
