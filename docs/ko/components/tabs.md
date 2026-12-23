<script setup>
import Primary from '/demos/components/tabs/Primary.vue';
import Secondary from '/demos/components/tabs/Secondary.vue';
import Scrollable from '/demos/components/tabs/Scrollable.vue';
import IconOnly from '/demos/components/tabs/IconOnly.vue';
</script>

# 탭

탭은 같은 단계의 콘텐츠를 나누고 그 사이를 전환하는 데 사용됩니다.

## 기본 사용

`RioTabs` 안에 `RioTab`을, `RioTabPanels` 안에 `RioTabPanel`을 넣고 전체를 `RioTabGroup`으로 감싸 사용합니다.  
`value`가 같은 탭과 패널이 서로 연결되며, 선택된 탭의 `value`는 `RioTabGroup`의 `v-model`에 연결됩니다.  
탭의 기본 슬롯에 아이콘을 넣을 수 있습니다.

<Demo><Primary /></Demo>

::: details
<<< @/demos/components/tabs/Primary.vue
:::

::: info
`RioTabGroup`은 자신의 요소를 가지고 있지 않습니다. 따라서 `RioTabGroup`에 `class`나 `style`을 지정할 수 없으니 별도의 요소로 감싸거나 내부 컴포넌트에 직접 지정해 주세요.
:::

### 패널 없이 사용 {#without-panels}

탭만 필요하다면 `RioTabGroup` 없이 `RioTabs`에 `v-model`을 연결해 주세요.

```vue
<RioTabs v-model="view" label="View">
  <RioTab value="day" label="Day" />
  <RioTab value="week" label="Week" />
</RioTabs>
```

## 밀어서 전환 {#swipe}

`RioTabPanels` 안의 패널은 옆으로 나란히 놓이며, 터치나 트랙패드로 밀어 전환할 수 있습니다.  
지도처럼 옆으로 움직이는 내용이 있다면 `:swipeable="false"`를 지정해 주세요. 탭을 누르면 패널은 여전히 미끄러지며 바뀝니다.

```vue
<RioTabPanels :swipeable="false">...</RioTabPanels>
```

`RioTabPanels` 없이 `RioTabPanel`만 사용하면 모션 없이 선택된 패널만 보여 줍니다.

## 보조 탭 {#secondary}

`variant="secondary"`는 콘텐츠 안에서 내용을 한 번 더 나눌 때 기본 탭의 아래에 배치하여 사용합니다.  
보조 탭의 아이콘은 텍스트 옆에 배치됩니다.

<Demo><Secondary /></Demo>

::: details
<<< @/demos/components/tabs/Secondary.vue
:::

## 탭의 너비 {#width}

탭은 기본적으로 전체 너비를 똑같이 나눠 갖습니다. `align`에 `center`나 `start`를 지정하면 가장 넓은 탭에 너비를 맞추고 가운데나 앞쪽에 모읍니다.

탭이 많거나 텍스트가 길면 `scrollable`을 지정해 주세요. 탭의 너비가 텍스트에 맞춰지고, 넘치는 탭은 옆으로 스크롤하여 볼 수 있습니다. 탭을 선택하면 그 탭이 가운데에 오도록 스크롤됩니다.

<Demo><Scrollable /></Demo>

::: details
<<< @/demos/components/tabs/Scrollable.vue
:::

## 아이콘만 표시하기 {#icon-only}

`icon-only`를 지정하면 텍스트를 숨기고 아이콘만 표시합니다. `label`은 탭에 호버하거나 포커스하면 툴팁으로 나타납니다. 툴팁이 필요하지 않다면 `:tooltips="false"`를 지정해 주세요.

<Demo><IconOnly /></Demo>

::: details
<<< @/demos/components/tabs/IconOnly.vue
:::

## 배지

`badge`로 탭에 배지를 붙일 수 있습니다. 배지는 텍스트 뒤에, 아이콘이 텍스트 위에 있거나 아이콘만 있으면 아이콘 위에 놓입니다.

- `true`: 작은 점을 표시합니다.
- 숫자 또는 텍스트: 그 내용을 표시합니다. 숫자는 `999+`까지 표시합니다.
- 객체: `RioBadge`의 props를 넘길 수 있습니다. 자세한 내용은 [배지의 API](./badge.md#api)를 참고해 주세요.

```vue
<RioTab value="fruits" label="Fruits" :badge="2" />
```

## 색상

`color`로 선택된 탭과 활성 표시의 색상을 바꿀 수 있습니다. `secondary`에서는 활성 표시의 색상만 바뀝니다.

```vue
<RioTabs v-model="view" color="tertiary" label="View">...</RioTabs>
```

## 비활성화

탭을 비활성화하는 방법은 아래의 두 가지를 제공합니다.

- `disabled`: 포커스를 받지 않으며, 방향 키도 건너뜁니다.
- `soft-disabled`: 선택할 수는 없지만 포커스를 받습니다. 탭이 비활성화된 이유를 툴팁 등으로 알려 줄 때 사용할 수 있습니다.

```vue
<RioTab value="grains" label="Grains" disabled />
<RioTab value="spices" label="Spices" soft-disabled />
```

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 탭의 높이를 줄일 수 있습니다.

| `density` | 텍스트 또는 아이콘 | 아이콘이 텍스트 위에 있을 때 |
| --------- | ------------------ | ---------------------------- |
| `0`       | 48px               | 64px                         |
| `-1`      | 44px               | 60px                         |
| `-2`      | 40px               | 56px                         |
| `-3`      | 36px               | 56px                         |

## 접근성 {#accessibility}

스크린 리더가 어떤 탭들의 묶음인지 읽을 수 있도록 `label`로 `RioTabs`의 이름을 지정해 주세요. 패널은 연결된 탭의 이름으로 읽습니다.  
`icon-only`를 지정해도 탭의 `label`은 스크린 리더가 읽는 이름으로 사용됩니다. 배지는 탭의 이름 뒤에 이어 읽습니다.

`soft-disabled`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

### 키보드

| 키           | 동작                                   |
| ------------ | -------------------------------------- |
| Tab          | 선택된 탭으로, 다시 누르면 패널로 이동 |
| ← →          | 탭 사이를 이동                         |
| Space, Enter | 포커스한 탭을 선택                     |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 좌우 방향 키는 끝에서 누르면 반대쪽 끝으로 이동합니다.
- Home과 End로 처음과 마지막 탭으로 이동합니다.

> **스펙과 다른 점.** Material 3는 Tab으로도 탭 사이를 이동할 수 있다고 설명합니다. Rio는 탭이 많아도 패널로 바로 이동할 수 있도록 [WAI-ARIA 탭 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)에 따라 선택된 탭에만 멈춥니다.

## 스펙

Material 3가 규정하는 탭 명세입니다.

### 치수

| 요소                  | `primary`                                     | `secondary` |
| --------------------- | --------------------------------------------- | ----------- |
| 높이                  | 48px                                          | 48px        |
| 높이(아이콘과 텍스트) | 64px                                          | 48px        |
| 아이콘                | 24px                                          | 24px        |
| 아이콘과 텍스트 사이  | -                                             | 8px         |
| 텍스트와 배지 사이    | 4px                                           | 4px         |
| 활성 표시의 두께      | 3px                                           | 2px         |
| 활성 표시의 너비      | 내용의 너비에서 양쪽 2px를 뺀 만큼. 최소 24px | 탭의 너비   |
| 아래 구분선           | 1px                                           | 1px         |
| 텍스트 타입 스케일    | title-small                                   | title-small |

### 색상

| 요소                        | `primary`            | `secondary`          |
| --------------------------- | -------------------- | -------------------- |
| 배경                        | `surface`            | `surface`            |
| 활성 표시                   | `primary`            | `primary`            |
| 선택된 탭의 텍스트와 아이콘 | `primary`            | `on-surface`         |
| 나머지 탭의 텍스트와 아이콘 | `on-surface-variant` | `on-surface-variant` |
| 선택된 탭의 상태 레이어     | `primary`            | `on-surface`         |
| 나머지 탭의 상태 레이어     | `on-surface`         | `on-surface`         |
| 아래 구분선                 | `outline-variant`    | `outline-variant`    |

`primary`의 나머지 탭은 누르는 동안 상태 레이어가 `primary`로 바뀝니다.

## 권장 사항

Material 3의 [탭 가이드라인](https://m3.material.io/components/tabs/guidelines)이 권장하는 사용법입니다.

- 순서대로 진행하는 내용이 아니라, 서로 관련된 같은 단계의 내용을 나누는 데 사용해 주세요.
- 탭은 네 개까지만 한 번에 보여 주세요. 더 많으면 `scrollable`을 지정해 주세요.
- 텍스트는 짧게 쓰고, 아이콘은 모든 탭에 넣거나 모두 넣지 마세요.
- 아이콘만 표시할 때는 누구나 알아볼 수 있는 아이콘을 사용해 주세요.
- 배지의 내용은 네 글자 이내로 하고, 사용자가 내용을 확인하면 없애 주세요.
- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **긴 텍스트**: 두 줄까지 표시하고, 넘치면 말줄임표로 줄입니다. `scrollable`에서는 줄을 바꾸지 않습니다.
- **`scrollable` 탭의 크기**: 텍스트의 양옆에 16px씩 여백을 두고, 90px보다 좁아지지 않습니다. 첫 번째 탭은 52px 떨어져 시작합니다.
- **미는 동안의 탭**: 활성 표시가 패널을 따라 움직이고, 절반을 넘으면 탭의 색상이 바뀝니다. `v-model`은 패널이 멈춘 뒤에 바뀝니다.
- **패널의 높이**: `RioTabPanels`의 높이는 선택된 패널에 맞춰집니다.
- **숨겨진 패널**: 선택되지 않은 패널도 렌더링된 상태를 유지하므로, 입력한 값이나 스크롤 위치가 남아 있습니다.
- **모션**: 활성 표시의 앞쪽 끝은 `default-spatial`, 뒤쪽 끝은 `slow-spatial` 스프링으로 움직여 늘어났다가 줄어듭니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioTabGroup`

해당 컴포넌트는 자신의 요소를 가지고 있지 않으므로 `class` 등의 속성을 지정할 수 없습니다.

#### Props

| 이름         | 타입               | 기본값 | 설명                                                                    |
| ------------ | ------------------ | ------ | ----------------------------------------------------------------------- |
| `modelValue` | `string \| number` | -      | 선택된 탭의 `value`. `v-model`에 연결하지 않으면 그룹이 값을 직접 관리. |

#### 이벤트

| 이름                | 값                 | 설명                                  |
| ------------------- | ------------------ | ------------------------------------- |
| `update:modelValue` | `string \| number` | 사용자가 탭을 선택하거나 패널을 밀 때 |

#### 슬롯

| 이름      | 설명                                     |
| --------- | ---------------------------------------- |
| `default` | `RioTabs`, `RioTabPanels`, `RioTabPanel` |

### `RioTabs`

`class`와 `style`은 탭의 루트 요소에, `aria-labelledby` 등 나머지 속성과 이벤트 리스너는 내부의 탭 목록에 적용됩니다.

#### Props

| 이름         | 타입                            | 기본값      | 설명                                                                                                                                                     |
| ------------ | ------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string \| number`              | -           | 선택된 탭의 `value`. `RioTabGroup` 안에서는 그룹의 값을 사용. `v-model`에 연결하지 않으면 탭이 값을 직접 관리.                                           |
| `label`      | `string`                        | -           | 스크린 리더가 읽는 이름                                                                                                                                  |
| `variant`    | `'primary' \| 'secondary'`      | `'primary'` | 탭의 종류                                                                                                                                                |
| `align`      | `'fill' \| 'center' \| 'start'` | `'fill'`    | 탭의 배치. `scrollable`이면 무시.                                                                                                                        |
| `scrollable` | `boolean`                       | `false`     | 탭의 너비를 텍스트에 맞추고, 넘치면 스크롤.                                                                                                              |
| `iconOnly`   | `boolean`                       | `false`     | 아이콘만 표시                                                                                                                                            |
| `tooltips`   | `boolean`                       | `true`      | `iconOnly`일 때 `label`을 툴팁으로 표시                                                                                                                  |
| `color`      | `AccentColor`                   | -           | 선택된 탭의 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `density`    | `0 \| -1 \| -2 \| -3`           | -           | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                                                                |
| `locale`     | `string`                        | 앱 언어     | 배지의 숫자를 표시할 언어                                                                                                                                |
| `messages`   | `Partial<TabsMessages>`         | -           | 점 배지의 [메시지](../intro/localization.md#messages)                                                                                                    |

#### 이벤트

| 이름                | 값                 | 설명                    |
| ------------------- | ------------------ | ----------------------- |
| `update:modelValue` | `string \| number` | 사용자가 탭을 선택할 때 |

#### 슬롯

| 이름      | 설명     |
| --------- | -------- |
| `default` | `RioTab` |

#### CSS 변수

| 이름                | 기본값 | 설명                                                                                      |
| ------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역의 최소 크기. 48px보다 크게 지정해도 48px로 적용. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.                                                      |

### `RioTab`

#### Props

| 이름           | 타입                                            | 기본값  | 설명                                                         |
| -------------- | ----------------------------------------------- | ------- | ------------------------------------------------------------ |
| `value`        | `string \| number`                              | (필수)  | 탭과 패널을 연결하는 값                                      |
| `label`        | `string`                                        | (필수)  | 탭의 텍스트                                                  |
| `badge`        | `boolean \| number \| string \| ItemBadgeProps` | -       | 탭의 배지. 객체는 `value`, `max`, `color`, `variant`를 받음. |
| `disabled`     | `boolean`                                       | `false` | 비활성화                                                     |
| `softDisabled` | `boolean`                                       | `false` | 포커스를 받을 수 있는 비활성화                               |

#### 이벤트

| 이름    | 값           | 설명                                             |
| ------- | ------------ | ------------------------------------------------ |
| `click` | `MouseEvent` | 탭을 누를 때. 비활성화된 탭에서는 발생하지 않음. |

#### 슬롯

| 이름      | 설명                                  |
| --------- | ------------------------------------- |
| `default` | 탭의 아이콘. 스크린 리더는 읽지 않음. |

### `RioTabPanels`

#### Props

| 이름        | 타입      | 기본값 | 설명                                   |
| ----------- | --------- | ------ | -------------------------------------- |
| `swipeable` | `boolean` | `true` | 터치나 트랙패드로 밀어 전환할 수 있음. |

#### 슬롯

| 이름      | 설명          |
| --------- | ------------- |
| `default` | `RioTabPanel` |

### `RioTabPanel`

#### Props

| 이름    | 타입               | 기본값 | 설명                |
| ------- | ------------------ | ------ | ------------------- |
| `value` | `string \| number` | (필수) | 연결할 탭의 `value` |

#### 슬롯

| 이름      | 설명                         |
| --------- | ---------------------------- |
| `default` | 탭이 선택되었을 때 보일 내용 |

## 출처

- Material 3 탭: [스펙](https://m3.material.io/components/tabs/specs), [가이드라인](https://m3.material.io/components/tabs/guidelines), [접근성](https://m3.material.io/components/tabs/accessibility)
- 키보드 동작: [WAI-ARIA 탭 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
