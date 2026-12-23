<script setup>
import Basic from '/demos/components/navigation-rail/Basic.vue';
import Expanded from '/demos/components/navigation-rail/Expanded.vue';
import Modal from '/demos/components/navigation-rail/Modal.vue';
import Centered from '/demos/components/navigation-rail/Centered.vue';
import Adaptive from '/demos/components/navigation-rail/Adaptive.vue';
</script>

# 내비게이션 레일

내비게이션 레일은 태블릿이나 데스크톱처럼 큰 화면의 옆면에서 앱의 목적지 사이를 이동하는 데 사용됩니다. 작은 화면에서는 [내비게이션 바](./navigation-bar.md)를 사용해 주세요.

## 기본 사용

`RioNavigationRail` 안에 `RioNavigationRailItem`을 넣어 사용합니다.  
각 목적지에 `value`를 지정하면 선택된 목적지의 `value`가 레일의 `v-model`에 연결됩니다.  
`label`에는 목적지의 이름을 반드시 지정해 주세요.  
기본 슬롯에는 외곽선 아이콘을, `active-icon` 슬롯에는 선택되었을 때 보여 줄 채워진 아이콘을 넣어 주세요.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/navigation-rail/Basic.vue
:::

## 펼치기 {#expanded}

`menu`를 지정하면 레일을 펼치고 접는 메뉴 버튼이 나타납니다. 펼친 레일은 아이콘 옆에 텍스트를 보여 줍니다.  
펼침 여부는 `v-model:expanded`에 연결됩니다. 메뉴 버튼 없이 [앱 바](./app-bar.md)의 버튼 등으로 레일을 펼칠 때도 사용할 수 있습니다.

`fab` 슬롯에는 [FAB](./fab.md)를 넣을 수 있습니다. 슬롯이 받는 `expanded`를 FAB의 `extended`에 넘기면 레일과 함께 늘어납니다.

`RioNavigationRailSection`으로 묶은 목적지는 펼친 레일에만 표시됩니다. `label`로 섹션 이름을 표시할 수 있습니다.

```vue
<RioNavigationRail v-model="destination" menu label="Mail">
  <RioNavigationRailItem value="inbox" label="Inbox">...</RioNavigationRailItem>
  <RioNavigationRailSection label="Labels">
    <RioNavigationRailItem value="work" label="Work">...</RioNavigationRailItem>
    <RioNavigationRailItem value="travel" label="Travel">...</RioNavigationRailItem>
  </RioNavigationRailSection>
</RioNavigationRail>
```

<Demo><Expanded /></Demo>

::: details
<<< @/demos/components/navigation-rail/Expanded.vue
:::

::: info
메뉴 버튼의 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `expand-rail`과 `collapse-rail`로 등록하거나 `expand-icon`과 `collapse-icon` 슬롯에 넣어 주세요.
:::

## 모달 {#modal}

`modal`을 지정하면 펼친 레일이 내용을 밀지 않고 그 위에 열립니다. 목적지를 선택하거나, Escape 또는 레일의 바깥을 누르면 접힙니다.  
`hide-when-collapsed`를 지정하면 접힌 레일을 표시하지 않습니다. 그런 경우 레일을 펼칠 수 있는 버튼을 앱에 따로 두어야 합니다.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/navigation-rail/Modal.vue
:::

::: warning
모달이 열린 동안에는 레일의 내용이 페이지와 모달에 하나씩, 두 번 렌더링됩니다. 레일에 넣은 요소의 `id`가 겹치지 않도록 주의해 주세요.
:::

> **스펙과 다른 점.** Compose의 모달 레일은 접힌 레일의 자리에서 넓어집니다. Rio의 모달 레일은 항상 창의 가장자리에서 미끄러져 들어옵니다. 레일이 앱 바 아래처럼 어디에 있더라도 같은 모습으로 열기 위해서입니다.

## 가운데 정렬 {#align}

`align="center"`를 지정하면 메뉴 버튼과 FAB를 제외한 목적지 버튼이 레일의 가운데에 정렬됩니다.

<Demo><Centered /></Demo>

::: details
<<< @/demos/components/navigation-rail/Centered.vue
:::

## 배지

`badge`로 목적지의 아이콘에 배지를 붙일 수 있습니다. 사용 방법은 [내비게이션 바](./navigation-bar.md#badge)와 같습니다.

> **권장 사항과 다른 점.** Material 3는 펼친 레일의 배지를 텍스트 옆에 놓으라고 권장합니다. Rio는 레일을 펼쳐도 배지가 움직이지 않도록 아이콘에 그대로 둡니다.

## 적응형 디자인 {#adaptive}

`RioNavigationRailItem`과 `RioNavigationBarItem`의 props와 슬롯 구성이 동일하여 목적지 목록 하나로 레일과 바를 한 번에 그릴 수 있습니다.  
`breakpointQuery('compact')`는 너비가 600px보다 좁은 창을 가리키는 미디어 쿼리를 돌려줍니다. 창의 너비를 바꿔 예시의 적응형 디자인을 직접 확인하실 수 있습니다.

<Demo><Adaptive /></Demo>

::: details
<<< @/demos/components/navigation-rail/Adaptive.vue
:::

::: info
서버는 창의 너비를 알 수 없어, 서버에서 렌더링한 페이지는 처음에 레일을 보여 줍니다. 처음부터 알맞은 쪽을 보여 주려면 둘 다 렌더링하고 CSS 미디어 쿼리로 하나를 `display: none`으로 숨겨 주세요.
:::

## 링크 {#links}

목적지에 `href`를 지정하면 `<a>` 요소로 그립니다. 라우터와 함께 쓰는 방법은 [내비게이션 바](./navigation-bar.md#links)와 같습니다.

## 색상

`color`로 선택된 목적지의 색상을 바꿀 수 있습니다. 목적지에 직접 지정한 `color`는 레일의 `color`보다 우선합니다.

```vue
<RioNavigationRail v-model="destination" color="tertiary" label="Main">...</RioNavigationRail>
```

## 접근성 {#accessibility}

스크린 리더가 어떤 내비게이션인지 읽을 수 있도록 `label`로 레일의 이름을 지정해 주세요. 선택된 목적지는 현재 페이지로, 배지는 목적지의 이름 뒤에 이어 읽습니다.  
메뉴 버튼은 "내비게이션 메뉴"로 읽으며, 레일이 펼쳐졌는지도 함께 읽습니다.

모달 레일이 열리면 첫 번째 요소에 포커스를 두고, 닫히면 원래 있던 요소로 포커스를 되돌립니다.

### 키보드

| 키           | 동작                                   |
| ------------ | -------------------------------------- |
| Tab          | 메뉴 버튼, FAB, 목적지 사이를 이동     |
| Space, Enter | 포커스한 버튼을 누르거나 목적지를 선택 |
| Escape       | 모달 레일을 접음                       |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 위아래 방향 키로도 목적지 사이를 이동하며, 끝에서 누르면 반대쪽 끝으로 이동합니다.
- Home과 End로 처음과 마지막 목적지로 이동합니다.

## 스펙

Material 3가 규정하는 내비게이션 레일 명세입니다.

### 치수

| 요소                          | 접힘         | 펼침        |
| ----------------------------- | ------------ | ----------- |
| 레일의 너비                   | 96px         | 220~360px   |
| 레일의 위쪽 여백              | 44px         | 44px        |
| 메뉴 버튼과 FAB의 아래쪽 여백 | 40px         | 40px        |
| 목적지의 높이                 | 64px         | 56px        |
| 목적지 사이                   | 4px          | 0           |
| 활성 표시                     | 56 × 32px    | 높이 56px   |
| 활성 표시의 좌우 안쪽 여백    | -            | 16px        |
| 아이콘                        | 24px         | 24px        |
| 아이콘과 텍스트 사이          | -            | 8px         |
| 활성 표시와 텍스트 사이       | 4px          | -           |
| 텍스트 타입 스케일            | label-medium | label-large |
| 모달의 모서리                 | -            | 16px        |

### 색상

| 요소         | 선택됨                   | 선택되지 않음            |
| ------------ | ------------------------ | ------------------------ |
| 활성 표시    | `secondary-container`    | -                        |
| 아이콘       | `on-secondary-container` | `on-surface-variant`     |
| 텍스트(접힘) | `secondary`              | `on-surface-variant`     |
| 텍스트(펼침) | `on-secondary-container` | `on-surface-variant`     |
| 상태 레이어  | `on-secondary-container` | `on-secondary-container` |

레일의 배경은 `surface`, 모달 레일의 배경은 `surface-container`입니다.

## 권장 사항

Material 3의 [내비게이션 레일 가이드라인](https://m3.material.io/components/navigation-rail/guidelines)이 권장하는 사용법입니다.

- 접힌 레일에는 목적지 3~7개를 넣어 주세요.
- 내비게이션 레일과 내비게이션 바를 동시에 표시하지 마세요.
- 레일은 창의 시작 쪽 가장자리에 놓고, 내용을 스크롤해도 움직이지 않게 해 주세요.
- 태블릿에서는 손이 닿기 쉽도록 목적지를 가운데에 정렬해 주세요.
- 모든 목적지에 한 단어의 짧은 `label`을 지정해 주세요.
- 선택된 목적지에는 채워진 아이콘을, 나머지에는 외곽선 아이콘을 사용해 주세요.
- FAB는 목적지의 위에 놓고, 로고를 메뉴 버튼으로 사용하지 마세요.
- 레일과 내용을 구분하기 어렵다면 그 사이에 [구분선](./divider.md)을 넣어 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **펼친 레일의 너비**: 220px와 360px 사이에서 가장 긴 텍스트에 맞춰집니다.
- **접힌 레일의 긴 텍스트**: 레일의 너비에서 양쪽 4px를 뺀 만큼 사용하고, 넘치면 줄을 바꿉니다.
- **가운데 정렬의 자리가 부족할 때**: 메뉴 버튼과 FAB의 40px 아래에서 시작합니다.
- **섹션의 제목**: 스펙이 타입 스케일을 정하지 않아, 내비게이션 드로어의 제목과 같은 title-small과 `on-surface-variant`를 사용합니다.
- **모달을 닫는 방법**: 목적지를 선택하면 이동한 페이지가 보이도록 레일을 접습니다.
- **모션**: 펼치고 접는 모션은 스펙의 영상을 따릅니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 아이콘은 바로 이동하고 텍스트의 투명도만 바뀝니다.

## API

### `RioNavigationRail`

`class`, `id` 등 나머지 속성은 레일의 루트 요소에 적용됩니다.

#### Props

| 이름                | 타입                              | 기본값  | 설명                                                                                                                                                         |
| ------------------- | --------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `modelValue`        | `string \| number`                | -       | 선택된 목적지의 `value`. `v-model`에 연결하지 않으면 레일이 값을 직접 관리.                                                                                  |
| `expanded`          | `boolean`                         | `false` | 펼침 여부. `v-model:expanded`에 연결하지 않으면 레일이 값을 직접 관리.                                                                                       |
| `label`             | `string`                          | -       | 스크린 리더가 읽는 이름                                                                                                                                      |
| `menu`              | `boolean`                         | `false` | 메뉴 버튼을 표시                                                                                                                                             |
| `modal`             | `boolean`                         | `false` | 펼친 레일을 내용 위에 모달로 표시                                                                                                                            |
| `hideWhenCollapsed` | `boolean`                         | `false` | 접힌 레일을 숨김.                                                                                                                                            |
| `align`             | `'top' \| 'center'`               | `'top'` | 목적지의 위치                                                                                                                                                |
| `color`             | `AccentColor`                     | -       | 선택된 목적지의 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `locale`            | `string`                          | 앱 언어 | 메뉴 버튼과 배지의 숫자를 표시할 언어                                                                                                                        |
| `messages`          | `Partial<NavigationRailMessages>` | -       | 레일의 [메시지](../intro/localization.md#messages)                                                                                                           |

#### 이벤트

| 이름                | 값                 | 설명                        |
| ------------------- | ------------------ | --------------------------- |
| `update:modelValue` | `string \| number` | 사용자가 목적지를 선택할 때 |
| `update:expanded`   | `boolean`          | 레일이 펼쳐지거나 접힐 때   |

#### 슬롯

| 이름            | 값                      | 설명                                                                                                                                |
| --------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `default`       | -                       | `RioNavigationRailItem`, `RioNavigationRailSection`                                                                                 |
| `fab`           | `{ expanded: boolean }` | 메뉴 버튼 아래의 `RioFab`                                                                                                           |
| `expand-icon`   | -                       | 접혔을 때 메뉴 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `expand-rail`로 등록한 아이콘을 사용.   |
| `collapse-icon` | -                       | 펼쳤을 때 메뉴 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `collapse-rail`로 등록한 아이콘을 사용. |

### `RioNavigationRailItem`

`class`와 `style`은 목적지를 감싼 `<li>`에, 나머지 속성과 이벤트 리스너는 내부의 `<button>`이나 `<a>`에 적용됩니다.

#### Props

| 이름    | 타입                                            | 기본값 | 설명                                                             |
| ------- | ----------------------------------------------- | ------ | ---------------------------------------------------------------- |
| `value` | `string \| number`                              | -      | 목적지를 구분하는 값                                             |
| `label` | `string`                                        | (필수) | 목적지의 텍스트                                                  |
| `href`  | `string`                                        | -      | 이동할 주소. 지정하면 링크로 그림.                               |
| `badge` | `boolean \| number \| string \| ItemBadgeProps` | -      | 아이콘의 배지. 객체는 `value`, `max`, `color`, `variant`를 받음. |
| `color` | `AccentColor`                                   | -      | 선택되었을 때의 색상. 레일의 `color`보다 우선.                   |

#### 이벤트

| 이름    | 값           | 설명                                                |
| ------- | ------------ | --------------------------------------------------- |
| `click` | `MouseEvent` | 목적지를 누를 때. 이미 선택된 목적지를 눌러도 발생. |

#### 슬롯

| 이름          | 설명                                                             |
| ------------- | ---------------------------------------------------------------- |
| `default`     | 아이콘. 스크린 리더는 읽지 않음.                                 |
| `active-icon` | 선택되었을 때의 아이콘. 채우지 않으면 기본 슬롯의 아이콘을 사용. |

### `RioNavigationRailSection`

#### Props

| 이름    | 타입     | 기본값 | 설명        |
| ------- | -------- | ------ | ----------- |
| `label` | `string` | -      | 섹션의 제목 |

#### 슬롯

| 이름      | 설명                    |
| --------- | ----------------------- |
| `default` | `RioNavigationRailItem` |

## 출처

- Material 3 내비게이션 레일: [스펙](https://m3.material.io/components/navigation-rail/specs), [가이드라인](https://m3.material.io/components/navigation-rail/guidelines), [접근성](https://m3.material.io/components/navigation-rail/accessibility)
- 모달 레일: Compose Material 3 [`WideNavigationRail.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt)
