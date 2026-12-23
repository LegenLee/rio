<script setup>
import Standard from '/demos/components/button-group/Standard.vue';
import Connected from '/demos/components/button-group/Connected.vue';
import SingleSelect from '/demos/components/button-group/SingleSelect.vue';
import MultiSelect from '/demos/components/button-group/MultiSelect.vue';
import Overflow from '/demos/components/button-group/Overflow.vue';
</script>

# 버튼 그룹

버튼 그룹은 서로 관련된 [버튼](./button.md)과 [아이콘 버튼](./icon-button.md)을 하나로 묶는 컴포넌트입니다.

## 기본 사용

버튼을 `RioButtonGroup` 안에 넣어서 사용할 수 있습니다.  
기본형은 누른 버튼이 넓어지고 그 양옆의 버튼이 좁아지는 동작을 가지고 있습니다.

<Demo scroll><Standard /></Demo>

::: details
<<< @/demos/components/button-group/Standard.vue
:::

`size`, `shape`, `color`, `density`는 그룹에 한 번만 지정하면 모든 버튼에 적용됩니다. 그룹 내의 버튼에 직접 지정한 값은 그룹의 값보다 우선합니다.

버튼끼리 붙어 있는 그룹은 `variant="connected"`를 사용할 수 있습니다.  
연결된 버튼 그룹 내의 버튼은 그룹의 너비를 똑같이 나눠 갖습니다.

<Demo column><Connected /></Demo>

::: details
<<< @/demos/components/button-group/Connected.vue
:::

## 단일 선택 {#single}

`selection="single"`을 지정하면 버튼 중 하나만 선택할 수 있습니다.  
각 버튼에 `value`를 지정한 뒤, 그룹에 `v-model`을 연결하여 선택한 값을 받을 수 있습니다.

<Demo><SingleSelect /></Demo>

::: details
<<< @/demos/components/button-group/SingleSelect.vue
:::

선택된 버튼을 다시 누르면 선택이 풀리고 `v-model`의 값은 `undefined`가 됩니다. 예시의 첫 번째 그룹처럼 `required`를 지정하면 항상 하나는 선택된 상태를 유지합니다.

## 다중 선택 {#multiple}

`selection="multiple"`을 지정하면 여러 버튼을 선택할 수 있습니다. `v-model`의 값은 선택한 `value`의 배열입니다.

<Demo><MultiSelect /></Demo>

::: details
<<< @/demos/components/button-group/MultiSelect.vue
:::

::: info
`value`가 없는 버튼, `href`가 있는 링크 버튼, `text` 버튼은 선택할 수 없습니다. 선택할 수 있는 버튼의 `toggle`과 `v-model`은 무시되고, 그룹이 켜짐 여부를 정합니다.
:::

## 버튼이 넘칠 경우 {#overflow}

`overflow`를 지정하면 자리가 부족할 때 뒤쪽 버튼부터 "옵션 더보기" 메뉴로 옮깁니다. 메뉴에서 항목을 선택하면 해당하는 버튼을 누른 것과 같이 동작합니다.  
아래 예시의 오른쪽 아래 모서리를 끌어서 너비를 바꿔 직접 확인하실 수 있습니다.

<Demo><Overflow /></Demo>

::: details
<<< @/demos/components/button-group/Overflow.vue
:::

`maxItems`로 화면에 보일 버튼의 최대 개수를 정할 수 있습니다.

### 메뉴에 다른 항목 넣기 {#overflow-item}

버튼 대신 다른 항목을 메뉴에 넣으려면 `RioOverflowItem`으로 감싸 주세요.  
기본 슬롯은 그룹에 보일 때, `menu` 슬롯은 메뉴로 옮겨졌을 때 그립니다.

```vue
<RioButtonGroup overflow>
  <RioOverflowItem>
    <RioButton>Move to</RioButton>
    <template #menu>
      <RioSubMenu label="Move to">...</RioSubMenu>
    </template>
  </RioOverflowItem>
</RioButtonGroup>
```

## 비활성화

그룹에 `disabled`를 지정하면 모든 버튼이 비활성화됩니다. 이때 버튼에 `:disabled="false"`를 지정해도 활성화되지 않습니다.  
일부 버튼만 비활성화하려면 그룹 대신 각 버튼에 `disabled`를 지정해 주세요.

```vue
<RioButtonGroup disabled>...</RioButtonGroup>
```

## 접근성 {#accessibility}

스크린 리더가 어떤 버튼들의 묶음인지 읽을 수 있도록 `aria-label`로 그룹의 이름을 지정해 주세요.

### 키보드

| 키           | 동작                       |
| ------------ | -------------------------- |
| Tab          | 버튼 사이를 이동           |
| ← →          | 그룹 안의 버튼 사이를 이동 |
| Space, Enter | 포커스한 버튼을 누름       |

방향 키는 비활성화된 버튼을 건너뛰고, 양 끝에서 멈춥니다(Rio의 선택).

## 스펙

Material 3가 규정하는 버튼 그룹 명세입니다. 버튼의 색상과 높이는 각 버튼의 명세를 따릅니다.

### `standard`

| 요소                  | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| --------------------- | -------- | ------- | -------- | ------- | -------- |
| 버튼 사이             | 18px     | 12px    | 8px      | 8px     | 8px      |
| 누를 때 넓어지는 너비 | 15%      | 15%     | 15%      | 15%     | 15%      |

### `connected`

| 요소              | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| ----------------- | -------- | ------- | -------- | ------- | -------- |
| 버튼 사이         | 2px      | 2px     | 2px      | 2px     | 2px      |
| 안쪽 모서리       | 8px      | 8px     | 8px      | 16px    | 20px     |
| 안쪽 모서리(누름) | 4px      | 4px     | 4px      | 12px    | 16px     |
| 안쪽 모서리(선택) | 50%      | 50%     | 50%      | 50%     | 50%      |

`xsmall`과 `small`은 터치 영역과 버튼의 최소 너비가 48px입니다.

## 권장 사항

Material 3의 [버튼 그룹 가이드라인](https://m3.material.io/components/button-groups/guidelines)이 권장하는 사용법입니다.

- `connected`는 관련 있는 선택지 중 하나 또는 여러 개를 고를 때 사용해 주세요. 선택할 수 없는 버튼만 있다면 `standard`를 사용해 주세요.
- 그룹 안의 버튼은 크기와 모양을 같게 해 주세요. `connected`에서는 `variant`도 섞지 마세요.
- 배경이 없는 `text` 버튼과 `standard` 아이콘 버튼은 넣지 마세요.
- 버튼을 두 줄로 나누지 마세요. 좁은 화면에서는 더 작은 버튼을 사용하거나 `overflow`를 지정해 주세요.
- 넓은 화면에서는 `connected` 그룹의 최대 너비를 정해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **누를 때의 너비**: 양옆 버튼은 자기 너비의 15%까지만 좁아집니다. 큰 버튼 옆의 작은 버튼도 텍스트를 읽을 수 있도록 하기 위해서입니다.
- **`square` 모양의 `connected`**: 바깥쪽 모서리도 안쪽 모서리와 같은 크기로 그립니다.
- **밀도**: 버튼의 크기만 줄이고 버튼 사이의 간격은 유지합니다.
- **모션**: 너비와 모서리는 `fast-spatial` 스프링으로 움직입니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 모서리는 바로 바뀌고 너비는 바뀌지 않습니다.

## API

### `RioButtonGroup`

`aria-label` 등 나머지 속성은 그룹의 루트 요소에 적용됩니다.

#### Props

| 이름         | 타입                                                     | 기본값       | 설명                                                                                               |
| ------------ | -------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------- |
| `variant`    | `'standard' \| 'connected'`                              | `'standard'` | 버튼을 떨어뜨려 놓을지, 붙여 놓을지                                                                |
| `size`       | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'small'`    | 버튼의 크기                                                                                        |
| `shape`      | `'round' \| 'square'`                                    | `'round'`    | 버튼의 모양                                                                                        |
| `color`      | `AccentColor`                                            | -            | 버튼의 색상                                                                                        |
| `density`    | `0 \| -1 \| -2 \| -3`                                    | -            | 버튼의 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                   |
| `selection`  | `'none' \| 'single' \| 'multiple'`                       | `'none'`     | 선택 방식                                                                                          |
| `modelValue` | `string \| number` 또는 그 배열                          | -            | 선택한 값. `selection`이 `'multiple'`이면 배열. `v-model`에 연결하지 않으면 그룹이 값을 직접 관리. |
| `required`   | `boolean`                                                | `false`      | 마지막으로 남은 선택을 풀 수 없게 함.                                                              |
| `overflow`   | `boolean`                                                | `false`      | 자리가 부족한 버튼을 메뉴로 옮김.                                                                  |
| `maxItems`   | `number`                                                 | -            | `overflow`일 때 보이는 버튼의 최대 개수. 넘으면 "옵션 더보기" 버튼도 이 개수에 포함.               |
| `disabled`   | `boolean`                                                | `false`      | 모든 버튼을 비활성화                                                                               |
| `locale`     | `string`                                                 | 앱 언어      | "옵션 더보기" 버튼의 언어                                                                          |
| `messages`   | `Partial<OverflowMessages>`                              | -            | "옵션 더보기" 버튼의 [메시지](../intro/localization.md#messages)                                   |

#### 이벤트

| 이름                | 값                     | 설명                    |
| ------------------- | ---------------------- | ----------------------- |
| `update:modelValue` | 선택한 값 또는 그 배열 | 사용자가 선택을 바꿀 때 |

#### 슬롯

| 이름        | 설명                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| `default`   | `RioButton`, `RioIconButton`, `RioOverflowItem`                                                                           |
| `more-icon` | "옵션 더보기" 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `more`로 등록한 아이콘을 사용. |

#### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.                                                      |

### `RioOverflowItem`

#### 슬롯

| 이름      | 설명                                                                                   |
| --------- | -------------------------------------------------------------------------------------- |
| `default` | 그룹에 보일 때의 내용                                                                  |
| `menu`    | 메뉴로 옮겨졌을 때의 내용. `RioMenuItem`이나 `RioSubMenu` 등 [메뉴](./menu.md)의 항목. |

## 출처

- Material 3 버튼 그룹: [스펙](https://m3.material.io/components/button-groups/specs), [가이드라인](https://m3.material.io/components/button-groups/guidelines), [접근성](https://m3.material.io/components/button-groups/accessibility)
- 치수 토큰: [Material Web `_md-comp-button-group-*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
