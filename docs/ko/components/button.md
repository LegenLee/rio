<script setup>
import Variants from '/demos/components/button/Variants.vue';
import Sizes from '/demos/components/button/Sizes.vue';
import Shapes from '/demos/components/button/Shapes.vue';
import Icon from '/demos/components/button/Icon.vue';
import Toggle from '/demos/components/button/Toggle.vue';
import Colors from '/demos/components/button/Colors.vue';
import Link from '/demos/components/button/Link.vue';
import Disabled from '/demos/components/button/Disabled.vue';
import Loading from '/demos/components/button/Loading.vue';
import LoadingIndicator from '/demos/components/button/LoadingIndicator.vue';
</script>

# 버튼

버튼은 저장, 전송처럼 눌러서 바로 실행하는 동작에 사용됩니다.

## 기본 사용

`variant`로 버튼의 강조 정도를 고를 수 있습니다. 기본값은 `filled`입니다.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/button/Variants.vue
:::

::: info
`<form>` 안에서 실수로 인한 폼 제출을 방지하기 위해 `type`의 기본값을 `'button'`으로 두고 있습니다. 폼을 제출하는 버튼에는 `type="submit"`을 지정해 주세요.
:::

## 크기

`size`로 다섯 가지 크기를 고를 수 있습니다. 기본값은 `small`입니다.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/button/Sizes.vue
:::

## 모양

`shape`가 `round`면 양 끝이 완전히 둥근 버튼을, `square`면 모서리만 둥근 버튼을 그립니다.  
버튼을 누르고 있으면 모서리 반경이 스프링 애니메이션으로 바뀝니다. 자세한 내용은 [도형과 변형](../styles/shape-and-morph.md)을 확인해 주세요.

<Demo><Shapes /></Demo>

::: details
<<< @/demos/components/button/Shapes.vue
:::

## 아이콘

`icon` 슬롯에 넣은 아이콘은 텍스트 앞에 놓입니다.

<Demo><Icon /></Demo>

::: details
<<< @/demos/components/button/Icon.vue
:::

텍스트 없이 아이콘만 둘 때는 [아이콘 버튼](./icon-button.md)을 사용해 주세요.

## 토글 버튼 {#toggle}

`toggle`을 지정하면 켜고 끌 수 있는 버튼이 됩니다. 켜짐 여부는 `v-model`에 연결됩니다.  
`v-model`에 따라 모양과 색상이 변경되며 `true`일 때 `round`는 `square`의 모서리로, `square`는 `round`의 모서리로 바뀝니다.

<Demo><Toggle /></Demo>

::: details
<<< @/demos/components/button/Toggle.vue
:::

::: warning
`text` 버튼은 스펙에 토글이 없어 `toggle`을 지정해도 무시됩니다.
:::

## 색상 {#colors}

`color`로 버튼과 텍스트의 색상을 바꿀 수 있습니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/button/Colors.vue
:::

사용자 색상을 추가하는 방법은 [사용자 지정](../intro/customization.md#adding-custom-colors)을 확인해 주세요.

## 링크 {#links}

다른 페이지로 이동하는 버튼에는 `href`를 지정하여 `<a>` 요소로 그릴 수 있습니다. 새 탭으로 열거나 주소를 복사할 수 있습니다.

<Demo><Link /></Demo>

::: details
<<< @/demos/components/button/Link.vue
:::

::: warning
`href`가 있는 버튼의 `toggle`은 무시됩니다.  
`disabled`, `soft-disabled`, `loading`을 지정한 링크 버튼은 이동할 수 없도록 `<a>` 요소에서 `href`를 제거합니다.
:::

Vue Router와 함께 쓸 때는 `RouterLink`의 `custom` 슬롯에서 받은 `href`와 `navigate`를 넘겨 주세요.

```vue
<RouterLink v-slot="{ href, navigate }" to="/settings" custom>
  <RioButton :href="href" @click="navigate">Settings</RioButton>
</RouterLink>
```

## 비활성화 {#disabled}

버튼을 비활성화하는 방법은 아래의 두 가지를 제공합니다.

- `disabled`: 포커스를 받지 않습니다.
- `soft-disabled`: 누를 수는 없지만 포커스를 받습니다. 버튼이 비활성화된 이유를 툴팁 등으로 알려 줄 때 사용할 수 있습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/button/Disabled.vue
:::

## 로딩 표시 {#loading}

저장이나 전송처럼 시간이 걸리는 동작이 진행되는 동안 `loading`을 지정하면 입력을 막고 버튼에 진행 표시기를 보여 줍니다.

- `true`, `'center'`: 아이콘과 텍스트를 가리고 가운데에 표시합니다. 버튼의 너비는 바뀌지 않습니다.
- `'leading'`: 텍스트를 남기고 아이콘 자리에 표시합니다. 아이콘이 없는 버튼은 그만큼 넓어집니다.

<Demo><Loading /></Demo>

::: details
<<< @/demos/components/button/Loading.vue
:::

`disabled`나 `soft-disabled`를 함께 지정하면 비활성화된 색상으로 그립니다.

진행 표시기 대신 [로딩 인디케이터](./loading-indicator.md)를 보여 주려면 `loading-indicator`에 `RioLoadingIndicator` 컴포넌트를 넘겨 주세요.

<Demo><LoadingIndicator /></Demo>

::: details
<<< @/demos/components/button/LoadingIndicator.vue
:::

::: info
버튼 안에 진행률을 표시하는 방법은 [진행 표시기](./progress-indicator.md#button)를 확인해 주세요.
:::

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 버튼의 높이를 한 단계에 4px씩, 24px까지 줄일 수 있습니다. 여백과 아이콘, 텍스트의 크기는 바뀌지 않습니다.

| `density` | `xsmall` | `small` | `medium` | `large` | `xlarge` | 터치 영역 |
| --------- | -------- | ------- | -------- | ------- | -------- | --------- |
| `0`       | 32px     | 40px    | 56px     | 96px    | 136px    | 48px      |
| `-1`      | 28px     | 36px    | 52px     | 92px    | 132px    | 44px      |
| `-2`      | 24px     | 32px    | 48px     | 88px    | 128px    | 40px      |
| `-3`      | 24px     | 28px    | 44px     | 84px    | 124px    | 36px      |

터치 영역보다 큰 버튼은 버튼의 크기만큼 누르기를 받습니다.

## 접근성 {#accessibility}

`href`를 지정한 버튼은 스크린 리더도 링크로 인식하여 읽습니다. `disabled` 또는 `soft-disabled`를 지정하면 비활성화된 링크로 읽습니다.

`loading`을 지정한 버튼은 이름을 유지한 채 비활성화된 상태로 전달되며, 진행 표시기는 스크린 리더가 읽지 않습니다.  
로딩이 시작되거나 버튼의 텍스트가 바뀌어도 스크린 리더가 즉각 알리지 않을 수 있습니다. 진행 상황을 꼭 알려야 한다면 `role="status"`를 지정한 요소나 [스낵바](./snackbar.md)를 함께 사용해 주세요.

> **스펙과 다른 점.** Material 3는 비활성화된 컴포넌트가 포커스를 받지 않는다고 설명합니다. 그러나 `soft-disabled`는 키보드와 스크린 리더 사용자도 쓸 수 없는 버튼이 있다는 것을 알 수 있도록 포커스를 받습니다. 스펙을 따르려면 `disabled`를 사용해 주세요.

## 스펙

Material 3가 규정하는 버튼 명세입니다.

### 치수

| 요소                 | `xsmall`    | `small`     | `medium`     | `large`        | `xlarge`       |
| -------------------- | ----------- | ----------- | ------------ | -------------- | -------------- |
| 높이                 | 32px        | 40px        | 56px         | 96px           | 136px          |
| 좌우 여백            | 12px        | 16px        | 24px         | 48px           | 64px           |
| 아이콘               | 20px        | 20px        | 24px         | 32px           | 40px           |
| 아이콘과 텍스트 사이 | 8px         | 8px         | 8px          | 12px           | 16px           |
| 외곽선(`outlined`)   | 1px         | 1px         | 1px          | 2px            | 3px            |
| 모서리(`square`)     | 12px        | 12px        | 16px         | 28px           | 28px           |
| 모서리(누름)         | 8px         | 8px         | 12px         | 16px           | 16px           |
| 타입 스케일          | label-large | label-large | title-medium | headline-small | headline-large |

`xsmall`과 `small`의 터치 영역은 48px 이상이어야 합니다.

> **스펙과 다른 점.** Material 3는 원형 진행 표시기를 24~240dp 크기로 사용하도록 설명합니다. `loading`의 진행 표시기는 아이콘과 크기를 맞추므로, `xsmall`과 `small` 버튼, `xsmall` 아이콘 버튼에서는 20px로 그립니다.

### 색상

| `variant`  | 배경                    | 텍스트와 아이콘          | 외곽선            | 위계(기본 → 호버) |
| ---------- | ----------------------- | ------------------------ | ----------------- | ----------------- |
| `filled`   | `primary`               | `on-primary`             | -                 | 0 → 1             |
| `tonal`    | `secondary-container`   | `on-secondary-container` | -                 | 0 → 1             |
| `outlined` | -                       | `on-surface-variant`     | `outline-variant` | -                 |
| `elevated` | `surface-container-low` | `primary`                | -                 | 1 → 2             |
| `text`     | -                       | `primary`                | -                 | -                 |

토글 버튼의 색상은 아래와 같습니다.

| `variant`  | 꺼짐(배경 / 텍스트)                              | 켜짐(배경 / 텍스트)                      |
| ---------- | ------------------------------------------------ | ---------------------------------------- |
| `filled`   | `surface-container` / `on-surface-variant`       | `primary` / `on-primary`                 |
| `tonal`    | `secondary-container` / `on-secondary-container` | `secondary` / `on-secondary`             |
| `outlined` | - / `on-surface-variant`                         | `inverse-surface` / `inverse-on-surface` |
| `elevated` | `surface-container-low` / `primary`              | `primary` / `on-primary`                 |

비활성화된 버튼은 배경이 `on-surface` 10%, 텍스트와 아이콘이 `on-surface` 38%이며 그림자가 없습니다. `outlined`와 `text`는 배경을 그리지 않지만, 켜진 `outlined` 토글 버튼은 그립니다.

## 권장 사항

- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.
- 5초 안에 끝나는 짧은 작업에는 `loading-indicator`로 `RioLoadingIndicator`를 사용해 주세요.
- 200ms보다 짧은 작업에는 `loading`을 지정하지 말아 주세요.
- 리스트의 버튼마다 진행 표시기를 보여 주지 마세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **색상**: 스펙은 `variant`마다 색상을 하나만 정합니다. `color`를 지정하면 `primary`와 `secondary` 자리에 그 색상을, `secondary-container` 자리에 그 색상의 컨테이너를 씁니다.
- **링크**: 스펙에는 링크 버튼이 없습니다. Rio는 이동하는 버튼도 접근성에 맞게 쓸 수 있도록 `href`를 제공합니다.
- **로딩**: 스펙은 버튼에 진행 표시기를 넣을 수 있다고만 설명합니다. 로딩 중에 누를 수 없게 하고, 색상과 포커스를 유지하는 것은 Rio의 동작입니다. "옵션 더보기" 메뉴로 옮겨진 버튼은 로딩 중에 비활성화된 항목이 됩니다.
- **밀도**: 스펙의 밀도 단계를 모든 크기에 적용하며, 아이콘과 텍스트가 들어갈 수 있도록 24px까지만 줄입니다.
- **모션**: 모서리는 `fast-spatial` 스프링으로 움직이며, [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioButton`

`class`, `aria-label` 등 나머지 속성은 버튼의 루트 요소인 `<button>`에 적용되며, `href`를 지정하면 `<a>`에 적용됩니다.

#### Props

| 이름               | 타입                                                        | 기본값                | 설명                                                                                                                                         |
| ------------------ | ----------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`          | `'filled' \| 'tonal' \| 'outlined' \| 'elevated' \| 'text'` | `'filled'`            | 강조 정도에 따른 모습                                                                                                                        |
| `size`             | `'xsmall' \| 'small' \| 'medium' \| 'large' \| 'xlarge'`    | `'small'`             | 크기                                                                                                                                         |
| `shape`            | `'round' \| 'square'`                                       | `'round'`             | 모양                                                                                                                                         |
| `color`            | `AccentColor`                                               | -                     | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `density`          | `0 \| -1 \| -2 \| -3`                                       | -                     | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                                                    |
| `toggle`           | `boolean`                                                   | `false`               | 토글 버튼으로 사용. `variant`가 `'text'`거나 `href`가 있으면 무시.                                                                           |
| `modelValue`       | `boolean`                                                   | `false`               | 토글 버튼의 켜짐 여부. `v-model`에 연결하지 않으면 버튼이 값을 직접 관리.                                                                    |
| `disabled`         | `boolean`                                                   | `false`               | 비활성화                                                                                                                                     |
| `softDisabled`     | `boolean`                                                   | `false`               | 포커스를 받을 수 있는 비활성화                                                                                                               |
| `loading`          | `boolean \| 'leading' \| 'center'`                          | `false`               | 진행 표시기를 보여 주고 누를 수 없게 함. `true`는 `'center'`와 같음.                                                                         |
| `loadingIndicator` | `RioCircularProgress` 또는 `RioLoadingIndicator`            | `RioCircularProgress` | 로딩 중에 보여 줄 컴포넌트                                                                                                                   |
| `type`             | `'button' \| 'submit' \| 'reset'`                           | `'button'`            | 폼에서의 역할. `href`가 있으면 무시.                                                                                                         |
| `href`             | `string`                                                    | -                     | 이동할 주소. 지정하면 링크로 그림.                                                                                                           |
| `value`            | `string \| number`                                          | -                     | [버튼 그룹](./button-group.md)에서 버튼을 구분하는 값                                                                                        |

[버튼 그룹](./button-group.md) 안에서 `size`, `shape`, `color`, `density`를 지정하지 않으면 그룹의 값을 따릅니다.

#### 이벤트

| 이름                | 값           | 설명                                                                 |
| ------------------- | ------------ | -------------------------------------------------------------------- |
| `click`             | `MouseEvent` | 버튼을 누를 때. 비활성화되었거나 로딩 중인 버튼에서는 발생하지 않음. |
| `update:modelValue` | `boolean`    | 사용자가 토글 버튼을 바꿀 때                                         |

#### 슬롯

| 이름      | 설명                                         |
| --------- | -------------------------------------------- |
| `default` | 버튼의 텍스트                                |
| `icon`    | 텍스트 앞의 아이콘. 스크린 리더는 읽지 않음. |

#### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.                                                      |

## 출처

- Material 3 버튼: [스펙](https://m3.material.io/components/buttons/specs), [가이드라인](https://m3.material.io/components/buttons/guidelines), [접근성](https://m3.material.io/components/buttons/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-button*.scss`](https://github.com/material-components/material-web/tree/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass)
- 버튼 안의 진행 표시기: Material 3 진행 표시기 [가이드라인](https://m3.material.io/components/progress-indicators/guidelines), 로딩 인디케이터 [가이드라인](https://m3.material.io/components/loading-indicator/guidelines)
- 크기별 타입 스케일: [Compose `ButtonDefaults.textStyleFor`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Button.kt)
