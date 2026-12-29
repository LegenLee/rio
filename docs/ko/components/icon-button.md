<script setup>
import Variants from '/demos/components/icon-button/Variants.vue';
import Sizes from '/demos/components/icon-button/Sizes.vue';
import Widths from '/demos/components/icon-button/Widths.vue';
import Toggle from '/demos/components/icon-button/Toggle.vue';
import Tooltip from '/demos/components/icon-button/Tooltip.vue';
</script>

# 아이콘 버튼

아이콘 버튼은 검색, 닫기처럼 아이콘만으로 뜻을 알 수 있는 동작에 사용됩니다.

## 기본 사용

`variant`로 버튼의 강조 정도를 고를 수 있습니다. 기본값은 `filled`이며, `standard`는 배경 없이 아이콘만 그립니다.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/icon-button/Variants.vue
:::

앱에서 사용할 아이콘을 설정하는 방법은 [사용자 지정](../intro/customization.md#icons)을 확인해 주세요.

## 크기

`size`로 다섯 가지 크기를 고를 수 있습니다. 기본값은 `small`입니다.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/icon-button/Sizes.vue
:::

## 너비

`width`로 높이는 그대로 두고 너비만 바꿀 수 있습니다.

<Demo><Widths /></Demo>

::: details
<<< @/demos/components/icon-button/Widths.vue
:::

## 토글 버튼 {#toggle}

`toggle`을 지정하면 켜고 끌 수 있는 버튼이 됩니다. 켜짐 여부는 `v-model`에 연결됩니다.  
`v-model`에 따라 모양과 색상이 변경되며 `true`일 때 `round`는 `square`의 모서리로, `square`는 `round`의 모서리로 바뀝니다.

켜졌을 때의 아이콘을 별도로 지정하려면 `selected-icon` 슬롯을 지정해야 합니다.

<Demo><Toggle /></Demo>

::: details
<<< @/demos/components/icon-button/Toggle.vue
:::

## 툴팁

`RioTooltip`으로 감싸고 `text`에 `label`과 같은 텍스트를 넣으면, 마우스를 올리거나 키보드로 포커스할 때 버튼의 이름을 보여 줍니다.

<Demo><Tooltip /></Demo>

::: details
<<< @/demos/components/icon-button/Tooltip.vue
:::

## 모양, 색상, 링크, 비활성화

`shape`, `color`, `href`, `disabled`, `soft-disabled`는 버튼과 같습니다. 자세한 내용은 [버튼](./button.md)을 확인해 주세요.  
`standard` 버튼에 `color`를 지정하면 아이콘이 그 색상을 따릅니다. 단, 꺼진 토글 버튼은 켜진 버튼과 구분할 수 있도록 스펙의 색상을 유지합니다.

## 로딩 표시 {#loading}

`loading`을 지정하면 입력을 막고 아이콘 자리에 진행 표시기를 보여 줍니다. 일반 버튼과 달리 위치 지정은 제공하지 않습니다.  
자세한 내용은 [버튼](./button.md#loading)을 확인해 주세요.

```vue
<RioIconButton label="Refresh" :loading="refreshing" @click="refresh">...</RioIconButton>
```

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 버튼의 높이와 너비를 한 단계에 4px씩, 24px까지 줄일 수 있습니다. 아이콘의 크기는 바뀌지 않습니다.  
아래는 기본 너비일 때의 크기입니다.

| `density` | `xsmall` | `small` | `medium` | `large` | `xlarge` | 터치 영역 |
| --------- | -------- | ------- | -------- | ------- | -------- | --------- |
| `0`       | 32px     | 40px    | 56px     | 96px    | 136px    | 48px      |
| `-1`      | 28px     | 36px    | 52px     | 92px    | 132px    | 44px      |
| `-2`      | 24px     | 32px    | 48px     | 88px    | 128px    | 40px      |
| `-3`      | 24px     | 28px    | 44px     | 84px    | 124px    | 36px      |

## 접근성 {#accessibility}

`label`은 스크린 리더가 읽는 버튼의 이름이므로 반드시 지정해야 합니다. "돋보기"처럼 아이콘의 모양이 아닌 "검색"처럼 동작을 설명해 주세요.

링크와 `soft-disabled`, `loading`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

## 스펙

Material 3가 규정하는 아이콘 버튼 명세입니다.

### 치수

| 요소               | `xsmall` | `small` | `medium` | `large` | `xlarge` |
| ------------------ | -------- | ------- | -------- | ------- | -------- |
| 높이               | 32px     | 40px    | 56px     | 96px    | 136px    |
| 너비(`narrow`)     | 28px     | 32px    | 48px     | 64px    | 104px    |
| 너비(`default`)    | 32px     | 40px    | 56px     | 96px    | 136px    |
| 너비(`wide`)       | 40px     | 52px    | 72px     | 128px   | 184px    |
| 아이콘             | 20px     | 24px    | 24px     | 32px    | 40px     |
| 외곽선(`outlined`) | 1px      | 1px     | 1px      | 2px     | 3px      |
| 모서리(`square`)   | 12px     | 12px    | 16px     | 28px    | 28px     |
| 모서리(누름)       | 8px      | 8px     | 12px     | 16px    | 16px     |

`xsmall`과 `small`의 터치 영역은 48px 이상이어야 합니다.

### 색상

| `variant`  | 기본(배경 / 아이콘)                              | 토글 꺼짐                                        | 토글 켜짐                                |
| ---------- | ------------------------------------------------ | ------------------------------------------------ | ---------------------------------------- |
| `filled`   | `primary` / `on-primary`                         | `surface-container` / `on-surface-variant`       | `primary` / `on-primary`                 |
| `tonal`    | `secondary-container` / `on-secondary-container` | `secondary-container` / `on-secondary-container` | `secondary` / `on-secondary`             |
| `outlined` | - / `on-surface-variant`                         | - / `on-surface-variant`                         | `inverse-surface` / `inverse-on-surface` |
| `standard` | - / `on-surface-variant`                         | - / `on-surface-variant`                         | - / `primary`                            |

`outlined`의 외곽선은 `outline-variant`이며, 켜지면 외곽선을 그리지 않습니다.  
비활성화된 버튼은 배경이 `on-surface` 10%, 아이콘이 `on-surface` 38%입니다. `outlined`와 `standard`는 배경을 그리지 않지만, 켜진 `outlined` 토글 버튼은 그립니다.

## 권장 사항

Material 3의 [아이콘 버튼 가이드라인](https://m3.material.io/components/icon-buttons/guidelines)이 권장하는 사용법입니다.

- `filled`, `tonal`, `outlined`, `standard` 순으로 강조됩니다. `filled`는 중요한 동작에만 사용해 주세요.
- 토글 버튼은 꺼졌을 때 외곽선 아이콘을, 켜졌을 때 채워진 아이콘을 사용해 주세요.
- 메뉴 열기처럼 켜진 상태가 없는 동작에는 토글 버튼을 사용하지 마세요.
- 마우스를 올리면 동작을 설명하는 툴팁을 보여 주세요.
- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **색상**: `standard`의 아이콘은 버튼이나 버튼 그룹에 직접 지정한 `color`만 따릅니다. 다른 컴포넌트 안에 놓여도 그 컴포넌트의 색상을 이어받지 않습니다.
- **밀도**: 아이콘이 들어갈 수 있도록 24px까지만 줄입니다. 앱 바, 툴바, 검색처럼 버튼을 기본 크기로 배치하는 컴포넌트 안에서는 상위 요소의 밀도를 따르지 않습니다.
- **모션**: 모서리는 `fast-spatial` 스프링으로 움직이며, [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

::: info
Material Web과 Compose의 아이콘 버튼은 배경이 없는 것이 기본값입니다. 두 라이브러리에서 옮겨 온 코드에는 `variant="standard"`를 지정해 주세요.
:::

## API

### `RioIconButton`

`class` 등 나머지 속성은 버튼의 루트 요소인 `<button>`에 적용되며, `href`를 지정하면 `<a>`에 적용됩니다.

#### Props

| 이름               | 타입                                                     | 기본값                | 설명                                                                                                                                         |
| ------------------ | -------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`            | `string`                                                 | (필수)                | 스크린 리더가 읽는 버튼의 이름                                                                                                               |
| `variant`          | `'filled' \| 'tonal' \| 'outlined' \| 'standard'`        | `'filled'`            | 강조 정도에 따른 모습                                                                                                                        |
| `size`             | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'` | `'small'`             | 크기                                                                                                                                         |
| `width`            | `'narrow' \| 'default' \| 'wide'`                        | `'default'`           | 너비                                                                                                                                         |
| `shape`            | `'round' \| 'square'`                                    | `'round'`             | 모양                                                                                                                                         |
| `color`            | `AccentColor`                                            | -                     | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `density`          | `0 \| -1 \| -2 \| -3`                                    | -                     | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                                                    |
| `toggle`           | `boolean`                                                | `false`               | 토글 버튼으로 사용. `href`가 있으면 무시.                                                                                                    |
| `modelValue`       | `boolean`                                                | `false`               | 토글 버튼의 켜짐 여부. `v-model`에 연결하지 않으면 버튼이 값을 직접 관리.                                                                    |
| `disabled`         | `boolean`                                                | `false`               | 비활성화                                                                                                                                     |
| `softDisabled`     | `boolean`                                                | `false`               | 포커스를 받을 수 있는 비활성화                                                                                                               |
| `loading`          | `boolean`                                                | `false`               | 진행 표시기를 보여 주고 누를 수 없게 함.                                                                                                     |
| `loadingIndicator` | `RioCircularProgress` 또는 `RioLoadingIndicator`         | `RioCircularProgress` | 로딩 중에 보여 줄 컴포넌트                                                                                                                   |
| `type`             | `'button' \| 'submit' \| 'reset'`                        | `'button'`            | 폼에서의 역할. `href`가 있으면 무시.                                                                                                         |
| `href`             | `string`                                                 | -                     | 이동할 주소. 지정하면 링크로 그림.                                                                                                           |
| `value`            | `string \| number`                                       | -                     | [버튼 그룹](./button-group.md)에서 버튼을 구분하는 값                                                                                        |

[버튼 그룹](./button-group.md) 안에서 `size`, `shape`, `color`, `density`를 지정하지 않으면 그룹의 값을 따릅니다.

#### 이벤트

| 이름                | 값           | 설명                                                                 |
| ------------------- | ------------ | -------------------------------------------------------------------- |
| `click`             | `MouseEvent` | 버튼을 누를 때. 비활성화되었거나 로딩 중인 버튼에서는 발생하지 않음. |
| `update:modelValue` | `boolean`    | 사용자가 토글 버튼을 바꿀 때                                         |

#### 슬롯

| 이름            | 설명                                                     |
| --------------- | -------------------------------------------------------- |
| `default`       | 아이콘. 스크린 리더는 읽지 않음.                         |
| `selected-icon` | 토글 버튼이 켜졌을 때의 아이콘. 스크린 리더는 읽지 않음. |

#### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.                                                      |

## 출처

- Material 3 아이콘 버튼: [스펙](https://m3.material.io/components/icon-buttons/specs), [가이드라인](https://m3.material.io/components/icon-buttons/guidelines), [접근성](https://m3.material.io/components/icon-buttons/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-icon-button*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
