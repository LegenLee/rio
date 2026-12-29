<script setup>
import WithMenu from '/demos/components/split-button/WithMenu.vue';
import Variants from '/demos/components/split-button/Variants.vue';
import Sizes from '/demos/components/split-button/Sizes.vue';
import Icon from '/demos/components/split-button/Icon.vue';
</script>

# 분할 버튼

분할 버튼은 주요 동작을 실행하는 버튼과 그와 관련된 다른 동작을 메뉴로 여는 버튼을 붙여 놓은 버튼입니다.

## 기본 사용

**메뉴는 분할 버튼에 포함되어 있지 않으므로** [`RioMenu`](./menu.md)를 함께 사용해 주세요.  
분할 버튼과 메뉴의 `v-model:open`에 같은 값을 연결하고, 메뉴의 `anchor`에는 분할 버튼의 `trailing`을 넘겨 주세요.  
`RioMenu`의 `:offset="4"`와 `align="end"`는 스펙이 권장하는 메뉴의 위치입니다.

<Demo><WithMenu /></Demo>

::: details
<<< @/demos/components/split-button/WithMenu.vue
:::

주요 동작은 `click` 이벤트로 받습니다.

::: info
`menu-icon` 슬롯을 매번 채우지 않으려면 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `menu`에 아래를 향하는 화살표를 등록해 주세요.
:::

## 변형

`variant`로 버튼의 강조 정도를 고를 수 있습니다. 기본값은 `filled`이며, 버튼과 달리 `text`는 없습니다.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/split-button/Variants.vue
:::

## 크기

`size`로 다섯 가지 크기를 고를 수 있습니다. 기본값은 `small`입니다.

<Demo scroll><Sizes /></Demo>

::: details
<<< @/demos/components/split-button/Sizes.vue
:::

## 아이콘

`icon` 슬롯에 넣은 아이콘은 주요 동작 버튼의 텍스트 앞에 놓입니다.

<Demo><Icon /></Demo>

::: details
<<< @/demos/components/split-button/Icon.vue
:::

## 색상, 비활성화, 밀도

`color`, `disabled`, `soft-disabled`, `density`는 두 버튼에 함께 적용되며, 동작은 버튼과 같습니다. 자세한 내용은 [버튼](./button.md)을 확인해 주세요.

## 로딩 표시 {#loading}

`loading`을 지정하면 주요 동작 버튼의 입력을 막고 진행 표시기를 보여 줍니다. 메뉴는 로딩 중에도 열 수 있습니다.  
자세한 내용은 [버튼](./button.md#loading)을 확인해 주세요.

```vue
<RioSplitButton v-model:open="open" menu-label="More send options" :loading="sending" @click="send">
  Send
</RioSplitButton>
```

메뉴에 주요 동작 버튼과 같은 작업을 수행하는 항목이 있다면 로딩 중에는 따로 그 항목을 비활성화해 주세요.

## 접근성 {#accessibility}

`menu-label`에 텍스트를 넘겨 스크린 리더가 읽을 수 있게 해야 합니다.  
주요 동작 버튼에 텍스트 없이 아이콘만 둘 때는 `label`로 버튼의 이름을 지정해 주세요.

`soft-disabled`와 `loading`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

### 메뉴가 아닌 팝업

메뉴가 아닌 다른 것을 연다면 `popup` 속성에 종류를 넘겨 스크린 리더가 무엇이 열리는지 읽을 수 있게 해야 합니다.

```vue
<RioSplitButton v-model:open="open" menu-label="Schedule" popup="dialog">Send</RioSplitButton>
```

### 키보드

| 키           | 동작                                  |
| ------------ | ------------------------------------- |
| Tab          | 주요 동작 버튼, 메뉴 버튼 순으로 이동 |
| Space, Enter | 포커스한 버튼을 누름                  |

## 스펙

Material 3가 규정하는 분할 버튼 명세입니다. 색상은 [버튼](./button.md)과 같으며, 메뉴가 열려도 색상은 바뀌지 않고 메뉴 버튼에 상태 레이어만 그립니다.

### 치수

| 요소                            | `xsmall`  | `small`   | `medium`  | `large`   | `xlarge`  |
| ------------------------------- | --------- | --------- | --------- | --------- | --------- |
| 높이                            | 32px      | 40px      | 56px      | 96px      | 136px     |
| 버튼 사이                       | 2px       | 2px       | 2px       | 2px       | 2px       |
| 주요 버튼 여백(앞 / 뒤)         | 12 / 10px | 16 / 12px | 24 / 24px | 48 / 48px | 64 / 64px |
| 메뉴 버튼 좌우 여백             | 13px      | 13px      | 15px      | 29px      | 43px      |
| 메뉴 아이콘                     | 22px      | 22px      | 26px      | 38px      | 50px      |
| 안쪽 모서리                     | 4px       | 4px       | 4px       | 8px       | 12px      |
| 안쪽 모서리(호버, 포커스, 누름) | 8px       | 12px      | 12px      | 20px      | 20px      |

메뉴가 열리면 메뉴 버튼은 완전히 둥글어지고 아이콘은 180° 돕니다. 두 버튼의 터치 영역은 각각 48px 이상이어야 합니다.

## 권장 사항

Material 3의 [분할 버튼 가이드라인](https://m3.material.io/components/split-button/guidelines)이 권장하는 사용법입니다.

- 주요 동작 버튼의 텍스트는 한두 단어로 짧게 적어 주세요.
- 메뉴 버튼에는 항상 펼치기 화살표 아이콘을 사용해 주세요.
- `menu-label`은 주요 동작과 이어지게 적어 주세요. 예를 들어 "나중에 보기" 옆에는 "다른 보기 옵션"이 어울립니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **메뉴 아이콘**: 닫혀 있을 때는 아이콘을 주요 동작 버튼 쪽으로 조금 치우쳐 그리고, 열리면 가운데로 옮깁니다. 아이콘은 주요 동작 버튼 쪽으로 돌며 뒤집힙니다.
- **열린 상태**: 메뉴 버튼의 상태 레이어는 누를 때와 같은 불투명도(10%)로 그립니다.
- **폼**: `type`은 주요 동작 버튼에만 적용되므로, 메뉴를 열 때 폼이 제출되지 않습니다.
- **모션**: 메뉴 아이콘은 스펙에 따라 테마와 관계없이 `standard` 스킴의 스프링으로 움직입니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioSplitButton`

`class` 등 나머지 속성은 두 버튼을 감싼 루트 요소에 적용됩니다.

#### Props

| 이름               | 타입                                                     | 기본값                | 설명                                                                                                                                         |
| ------------------ | -------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `menuLabel`        | `string`                                                 | (필수)                | 스크린 리더가 읽는 메뉴 버튼의 이름                                                                                                          |
| `label`            | `string`                                                 | -                     | 주요 동작 버튼에 아이콘만 있을 때의 이름. 텍스트가 있으면 무시.                                                                              |
| `open`             | `boolean`                                                | `false`               | 메뉴가 열렸는지 여부. `v-model:open`에 연결하지 않으면 버튼이 값을 직접 관리.                                                                |
| `popup`            | `'menu' \| 'listbox' \| 'tree' \| 'grid' \| 'dialog'`    | `'menu'`              | 메뉴 버튼이 여는 것의 종류                                                                                                                   |
| `variant`          | `'filled' \| 'tonal' \| 'outlined' \| 'elevated'`        | `'filled'`            | 강조 정도에 따른 모습                                                                                                                        |
| `size`             | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'small'`             | 크기                                                                                                                                         |
| `color`            | `AccentColor`                                            | -                     | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `density`          | `0 \| -1 \| -2 \| -3`                                    | -                     | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                                                    |
| `disabled`         | `boolean`                                                | `false`               | 비활성화                                                                                                                                     |
| `softDisabled`     | `boolean`                                                | `false`               | 포커스를 받을 수 있는 비활성화                                                                                                               |
| `loading`          | `boolean \| 'leading' \| 'center'`                       | `false`               | 주요 동작 버튼에 진행 표시기를 보여 주고 누를 수 없게 함. `true`는 `'center'`와 같음.                                                        |
| `loadingIndicator` | `RioCircularProgress` 또는 `RioLoadingIndicator`         | `RioCircularProgress` | 로딩 중에 보여 줄 컴포넌트                                                                                                                   |
| `type`             | `'button' \| 'submit' \| 'reset'`                        | `'button'`            | 주요 동작 버튼의 폼에서의 역할                                                                                                               |

#### 이벤트

| 이름          | 값           | 설명                     |
| ------------- | ------------ | ------------------------ |
| `click`       | `MouseEvent` | 주요 동작 버튼을 누를 때 |
| `update:open` | `boolean`    | 메뉴 버튼을 누를 때      |

#### 슬롯

| 이름        | 설명                                                                                                             |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| `default`   | 주요 동작 버튼의 텍스트                                                                                          |
| `icon`      | 주요 동작 버튼의 아이콘. 스크린 리더는 읽지 않음.                                                                |
| `menu-icon` | 메뉴 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `menu`로 등록한 아이콘을 사용. |

#### 노출된 요소

템플릿 ref로 아래의 요소에 접근할 수 있습니다.

| 이름       | 타입                | 설명           |
| ---------- | ------------------- | -------------- |
| `leading`  | `HTMLButtonElement` | 주요 동작 버튼 |
| `trailing` | `HTMLButtonElement` | 메뉴 버튼      |

#### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.                                                      |

## 출처

- Material 3 분할 버튼: [스펙](https://m3.material.io/components/split-button/specs), [가이드라인](https://m3.material.io/components/split-button/guidelines), [접근성](https://m3.material.io/components/split-button/accessibility)
- 치수 토큰: [Material Web `_md-comp-split-button-*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
