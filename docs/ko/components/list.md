<script setup>
import Basic from '/demos/components/list/Basic.vue';
import Segmented from '/demos/components/list/Segmented.vue';
import Actions from '/demos/components/list/Actions.vue';
import Active from '/demos/components/list/Active.vue';
import Selection from '/demos/components/list/Selection.vue';
import Controls from '/demos/components/list/Controls.vue';
import Dividers from '/demos/components/list/Dividers.vue';
import Reorder from '/demos/components/list/Reorder.vue';
import Swipe from '/demos/components/list/Swipe.vue';
import Colors from '/demos/components/list/Colors.vue';
import Disabled from '/demos/components/list/Disabled.vue';
</script>

# 리스트

리스트는 텍스트와 아이콘 등으로 이루어진 항목을 세로로 나열하는 데 사용됩니다.

## 기본 사용

`RioList` 안에 `RioListItem`을 넣고, 항목의 기본 슬롯에 텍스트를 넣어 사용합니다. 아래의 슬롯으로 내용을 더할 수 있습니다.

- `leading`: 텍스트 앞의 아이콘, 프로필 사진, 이미지
- `overline`: 텍스트 위의 짧은 글
- `supporting`: 텍스트 아래의 설명
- `trailing`: 뒤쪽의 텍스트나 아이콘

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/list/Basic.vue
:::

항목의 높이는 텍스트의 줄 수에 맞춰집니다. 긴 텍스트는 줄을 바꿔 모두 표시합니다.

## 분할 리스트 {#segmented}

`variant="segmented"`를 지정하면 항목 사이에 간격을 두고 리스트의 양 끝을 둥글게 표시합니다.

<Demo><Segmented /></Demo>

::: details
<<< @/demos/components/list/Segmented.vue
:::

## 링크와 버튼 {#actions}

항목에 `href`를 지정하면 링크가 되고, `href` 없이 `click` 이벤트를 받으면 버튼이 됩니다.  
`trailing` 슬롯에 [아이콘 버튼](./icon-button.md) 등을 넣으면 항목과 따로 누를 수 있습니다.

<Demo><Actions /></Demo>

::: details
<<< @/demos/components/list/Actions.vue
:::

Vue Router와 함께 쓸 때는 `RouterLink`의 `custom` 슬롯에서 받은 `href`와 `navigate`를 넘겨 주세요.

```vue
<RouterLink v-slot="{ href, navigate }" to="/inbox" custom>
  <RioListItem :href="href" @click="navigate">Inbox</RioListItem>
</RouterLink>
```

## 활성화 표시 {#active}

열린 링크나 버튼인 항목을 강조해야 할 경우, `active`를 지정하여 항목을 활성화 표시로 보여줄 수 있습니다.

<Demo><Active /></Demo>

::: details
<<< @/demos/components/list/Active.vue
:::

Vue Router와 함께 쓸 때는 `RouterLink`의 `custom` 슬롯에서 받은 `isActive`를 넘겨서 표시할 수 있습니다.

```vue
<RouterLink v-slot="{ href, navigate, isActive }" to="/inbox" custom>
  <RioListItem :href="href" :active="isActive" @click="navigate">Inbox</RioListItem>
</RouterLink>
```

Material 3는 리스트와 상세 화면이 [나란히 보일 때만](https://m3.material.io/foundations/layout/canonical-examples/list-detail) 열려 있는 항목을 표시하고, [색상 말고도 다른 단서](https://m3.material.io/components/lists/accessibility)를 함께 사용하도록 권장합니다.

- 좁은 화면에서 리스트만 보일 때는 `active`를 꺼 주세요.
- `leading`이나 `trailing` 슬롯이 받는 `selected`로 채워진 아이콘을 표시해 주세요.

`color`를 지정했다면 `trailing` 슬롯에 넣은 `standard` 토글 버튼에는 `selected-icon` 슬롯도 채워 주세요. 켜졌을 때와 꺼졌을 때의 색상이 같아 아이콘 모양으로만 구분해야 합니다.

`selection`을 지정한 리스트의 항목, 그리고 링크도 버튼도 아닌 항목에는 적용되지 않습니다.

## 선택 {#selection}

`selection`을 지정하면 `value`가 있는 항목을 선택할 수 있습니다. 선택한 값은 `v-model`에 연결됩니다.

- `single`: 하나만 선택할 수 있으며, 항목에 라디오 버튼을 표시합니다.
- `multiple`: 여러 개를 선택할 수 있으며, 항목에 체크박스를 표시합니다. `v-model`의 값은 배열입니다.

`required`를 지정하면 항상 하나는 선택된 상태를 유지합니다.

<Demo><Selection /></Demo>

::: details
<<< @/demos/components/list/Selection.vue
:::

`selection`을 지정한 리스트의 항목은 링크나 버튼이 될 수 없습니다.

### 선택 표시 바꾸기 {#control}

`control`로 선택 여부를 보여 주는 방식을 바꿀 수 있습니다.

- `switch`: 체크박스 대신 스위치를 표시합니다. `multiple`에서 설정을 켜고 끌 때 사용합니다.
- `none`: 아무것도 표시하지 않습니다. `leading`이나 `trailing` 슬롯이 받는 `selected`로 직접 그릴 수 있습니다.

<Demo><Controls /></Demo>

::: details
<<< @/demos/components/list/Controls.vue
:::

`control-position="leading"`을 지정하면 텍스트 앞에 표시합니다. 같은 자리의 슬롯을 채우면 슬롯의 내용이 대신 표시됩니다.

::: info
선택할 수 있는 항목의 `leading`과 `trailing` 슬롯에 넣은 요소는 눌리거나 포커스를 받지 않습니다. 누르면 항목이 선택됩니다.
:::

## 구분선 {#divider}

항목에 `divider`를 지정하면 아래에 구분선을 표시합니다. `divider`의 값에 따라 구분선의 시작과 끝 부분에 여백을 줄 수 있습니다.

| 값           | 시작          | 끝        |
| ------------ | ------------- | --------- |
| `inset`      | 16px 안쪽     | 24px 안쪽 |
| `text`       | 텍스트의 시작 | 항목의 끝 |
| `text-inset` | 텍스트의 시작 | 24px 안쪽 |
| `full`       | 항목의 시작   | 항목의 끝 |

값 없이 `divider`만 지정하면 `inset`과 같습니다.

<Demo><Dividers /></Demo>

::: details
<<< @/demos/components/list/Dividers.vue
:::

## 순서 바꾸기 {#reorder}

`reorderable`을 지정하면 항목을 끌어서 순서를 바꿀 수 있습니다. 항목에 `handle`을 지정하면 끝에 핸들이 나타나고, 핸들을 잡으면 바로 끌 수 있습니다.  
리스트는 순서를 직접 바꾸지 않고 `reorder` 이벤트로 옮긴 위치를 알려 줍니다. `from`과 `to`에 맞춰 앱의 데이터에서 항목을 옮겨 주세요.

<Demo><Reorder /></Demo>

::: details
<<< @/demos/components/list/Reorder.vue
:::

핸들이 아닌 곳을 잡을 때는 터치와 펜은 길게 누른 뒤에, 마우스는 바로 끌 수 있습니다.

::: warning
`v-for`의 `key`에는 순서가 아닌 항목 고유의 값을 지정해 주세요.
:::

::: info
핸들의 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `reorder`로 등록하거나 `handle` 슬롯에 넣어 주세요.
:::

## 밀어서 동작 {#swipe}

`swipe-start`나 `swipe-end` 슬롯에 버튼을 넣으면 항목을 옆으로 밀어 버튼을 드러낼 수 있습니다. `swipe`의 값과 `v-model:revealed`, `dismiss` 이벤트의 사용 방법은 [카드](./card.md#swipe)와 같습니다.

<Demo><Swipe /></Demo>

::: details
<<< @/demos/components/list/Swipe.vue
:::

`reveal-dismiss`에서는 항목을 끝까지 밀었을 때 가장 바깥쪽 버튼의 동작을 실행해 주세요. 가장 바깥쪽 버튼은 `swipe-end`에서는 마지막에, `swipe-start`에서는 처음에 넣은 버튼입니다.

`mouse-swipe`를 `RioList`에 지정하면 모든 항목을 마우스로도 밀 수 있습니다. `selection`을 지정한 리스트의 항목은 밀 수 없습니다.

## 색상

`color`로 선택된 항목과 선택 표시, [열려 있는 항목](#active)의 색상을 바꿀 수 있습니다. 항목에 직접 지정한 `color`는 리스트의 `color`보다 우선합니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/list/Colors.vue
:::

## 비활성화

항목에 `disabled`를 지정하면 누르거나 선택할 수 없습니다. 폼 컨트롤 컴포넌트와 달리 리스트는 비활성화된 항목이 포커스를 받는 걸 막지 않습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/list/Disabled.vue
:::

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 항목의 높이를 줄일 수 있습니다. 항목 안의 체크박스나 버튼 등에도 함께 적용됩니다.

| `density` | 한 줄 | 두 줄 | 세 줄 |
| --------- | ----- | ----- | ----- |
| `0`       | 56px  | 72px  | 88px  |
| `-1`      | 52px  | 68px  | 84px  |
| `-2`      | 48px  | 64px  | 80px  |
| `-3`      | 44px  | 60px  | 76px  |

## 접근성 {#accessibility}

`selection`을 지정한 리스트는 목록 상자로 읽습니다. `label`로 무엇을 선택하는지 알 수 있는 이름을 지정해 주세요.

`trailing` 슬롯에 넣은 아이콘 버튼에는 동작을 설명하는 `label`을 지정해 주세요.

항목을 끌거나 밀 수 없는 사용자도 같은 동작을 할 수 있어야 합니다. 예시처럼 항목의 메뉴에 같은 동작을 넣어 주세요. 키보드로 순서를 바꾸면 스크린 리더가 "5개 중 3번째로 옮김"처럼 옮긴 위치를 알려 줍니다.

### 키보드

리스트 전체가 Tab으로 한 번만 멈추며, 그 안에서는 방향 키로 이동합니다.

| 키           | 동작                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Tab          | 선택된 항목이나 열려 있는 항목으로, 없으면 첫 번째 항목으로 이동하고, 다시 누르면 리스트를 벗어남 |
| ↓ →          | 다음 항목이나 항목 안의 버튼으로 이동                                                             |
| ↑ ←          | 이전 항목이나 항목 안의 버튼으로 이동                                                             |
| Space, Enter | 포커스한 항목을 누르거나 선택                                                                     |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 마지막 항목의 다음은 첫 번째 항목으로, 첫 번째 항목의 이전은 마지막 항목으로 이어집니다.
- Home과 End로 처음과 마지막 항목으로 이동합니다.
- 글자를 입력하면 그 글자로 시작하는 다음 항목으로 이동합니다.
- `reorderable`에서는 Alt와 위아래 방향 키로 포커스한 항목을 한 칸씩 옮깁니다.
- 끄는 도중에 Escape를 누르면 원래 순서로 되돌립니다.

## 스펙

Material 3가 규정하는 리스트 명세입니다. 스펙이 권장하는 Expressive 스타일만 제공합니다.

### 치수

| 요소                                | 크기                               |
| ----------------------------------- | ---------------------------------- |
| 높이                                | 한 줄 56px, 두 줄 72px, 세 줄 88px |
| 좌우 여백                           | 16px                               |
| 위아래 여백                         | 10px                               |
| 앞쪽 요소, 텍스트, 뒤쪽 요소 사이   | 12px                               |
| 아이콘                              | 20px                               |
| 프로필 사진                         | 40px                               |
| 이미지                              | 56 × 56px                          |
| 동영상                              | 100 × 56px                         |
| 모서리                              | 4px                                |
| 모서리(선택됨, 분할 리스트의 양 끝) | 16px                               |
| 분할 리스트의 항목 사이             | 2px                                |

아이콘의 크기는 Rio가 맞춥니다. 프로필 사진과 이미지, 동영상의 크기는 위의 표에 맞춰 직접 지정해 주세요.

텍스트는 body-large, 설명은 body-medium, 위쪽 글과 뒤쪽 텍스트는 label-small입니다.

### 색상

| 요소                               | 기본                 | 선택됨                   |
| ---------------------------------- | -------------------- | ------------------------ |
| 배경                               | `surface`            | `secondary-container`    |
| 텍스트                             | `on-surface`         | `on-secondary-container` |
| 아이콘, 설명, 위쪽 글, 뒤쪽 텍스트 | `on-surface-variant` | `on-secondary-container` |
| 상태 레이어                        | `on-surface`         | `on-surface`             |

비활성화된 항목의 내용은 `on-surface` 38%이며, 선택되어 있으면 배경도 `on-surface` 38%입니다.

## 권장 사항

Material 3의 [리스트 가이드라인](https://m3.material.io/components/lists/guidelines)이 권장하는 사용법입니다.

- 항목은 이해하기 쉬운 순서로 나열하고, 같은 종류의 요소는 모든 항목에서 같은 자리에 놓아 주세요.
- 텍스트는 짧게 쓰고, 설명은 세 줄을 넘지 않게 해 주세요.
- 하나를 선택할 때는 라디오 버튼, 여러 개를 선택할 때는 체크박스, 설정을 켜고 끌 때는 스위치를 사용해 주세요.
- 구분선은 꼭 필요한 곳에만 사용하고, 배경 위에 묶어 놓은 리스트에는 구분선 대신 간격을 사용해 주세요.
- 밀었을 때 드러나는 버튼에는 서로 다른 `variant`를 사용하고, 가장 중요한 동작을 맨 끝에 놓아 주세요.
- 좁은 화면에서는 리스트로 창의 너비를 채우고, 넓은 화면에서는 한 줄이 너무 길어지지 않게 해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **세 줄인 항목**: 글과 설명을 모두 합쳐 세 줄 이상이면 내용을 위쪽에 맞춥니다.
- **호버한 항목의 모서리**: 누를 수 있는 항목의 모서리는 호버하면 12px, 포커스하거나 누르면 16px로 바뀝니다.
- **열려 있는 항목**: `active`로 지정하며, 스크린 리더에는 `aria-current`로 알립니다.
- **열려 있는 항목의 컨트롤**: `trailing` 슬롯에 넣은 `standard` 아이콘 버튼과 꺼진 체크박스, 꺼진 라디오 버튼은 항목의 텍스트와 같은 색상으로 표시합니다. 바뀐 배경 위에서도 잘 보이게 하기 위해서입니다.
- **비활성화된 항목**: [메뉴](./menu.md)의 항목처럼 포커스를 받습니다. 어떤 항목을 사용할 수 없는지 키보드와 스크린 리더 사용자도 알 수 있게 하기 위해서입니다.
- **옮기는 도중의 스크롤**: 항목을 리스트의 가장자리 밖으로 끌면 리스트가 그쪽으로 스크롤됩니다.
- **비활성화된 항목의 순서**: 직접 끌어서 옮길 수 없지만, 다른 항목이 지나가면 자리가 바뀝니다.
- **밀기**: 웹에는 스펙의 규정이 없어, Google의 Android 라이브러리와 같은 방식으로 동작합니다.
- **모션**: 모서리는 `fast-spatial` 스프링으로 움직입니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioList`

`class`, `id` 등 나머지 속성은 리스트의 루트 요소인 `<ul>`에 적용됩니다.

#### Props

| 이름              | 타입                                          | 기본값       | 설명                                                                                                                                                                     |
| ----------------- | --------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `variant`         | `'standard' \| 'segmented'`                   | `'standard'` | 리스트의 종류                                                                                                                                                            |
| `selection`       | `'none' \| 'single' \| 'multiple'`            | `'none'`     | 선택 방식                                                                                                                                                                |
| `modelValue`      | `string \| number` 또는 그 배열               | -            | 선택한 값. `selection`이 `'multiple'`이면 배열. `v-model`에 연결하지 않으면 리스트가 값을 직접 관리.                                                                     |
| `required`        | `boolean`                                     | `false`      | 마지막으로 남은 선택을 풀 수 없게 함.                                                                                                                                    |
| `control`         | `'checkbox' \| 'radio' \| 'switch' \| 'none'` | -            | 선택 표시. 지정하지 않으면 `'single'`에서는 라디오 버튼, `'multiple'`에서는 체크박스를 표시.                                                                             |
| `controlPosition` | `'leading' \| 'trailing'`                     | `'trailing'` | 선택 표시의 위치                                                                                                                                                         |
| `label`           | `string`                                      | -            | 스크린 리더가 읽는 이름                                                                                                                                                  |
| `color`           | `AccentColor`                                 | -            | 선택되거나 열려 있는 항목의 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `density`         | `0 \| -1 \| -2 \| -3`                         | -            | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                                                                                |
| `reorderable`     | `boolean`                                     | `false`      | 항목의 순서를 바꿀 수 있음.                                                                                                                                              |
| `mouseSwipe`      | `boolean`                                     | `false`      | 항목을 마우스로도 끌어서 밀 수 있음.                                                                                                                                     |
| `locale`          | `string`                                      | 앱 언어      | 옮긴 위치를 알리는 언어                                                                                                                                                  |
| `messages`        | `Partial<ListMessages>`                       | -            | 옮긴 위치를 알리는 [메시지](../intro/localization.md#messages)                                                                                                           |

#### 이벤트

| 이름                | 값                             | 설명                                      |
| ------------------- | ------------------------------ | ----------------------------------------- |
| `update:modelValue` | 선택한 값 또는 그 배열         | 사용자가 선택을 바꿀 때                   |
| `reorder`           | `{ from: number, to: number }` | 사용자가 항목을 옮길 때. 위치는 0부터 셈. |

#### 슬롯

| 이름      | 설명          |
| --------- | ------------- |
| `default` | `RioListItem` |

#### CSS 변수

| 이름            | 기본값 | 설명                                 |
| --------------- | ------ | ------------------------------------ |
| `--rio-density` | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용. |

### `RioListItem`

`class`와 `style`은 항목의 `<li>`에, 나머지 속성과 이벤트 리스너는 링크나 버튼인 항목에서는 내부의 `<a>`나 `<button>`에, 그 밖의 항목에서는 `<li>`에 적용됩니다.

#### Props

| 이름         | 타입                                                     | 기본값     | 설명                                                                                      |
| ------------ | -------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------- |
| `value`      | `string \| number`                                       | -          | 선택할 수 있는 리스트에서 항목을 구분하는 값                                              |
| `href`       | `string`                                                 | -          | 이동할 주소. 지정하면 링크로 그림.                                                        |
| `active`     | `boolean`                                                | `false`    | 지금 열려 있는 항목으로 표시([활성화 표시](#active) 참고). 링크나 버튼인 항목에만 적용됨. |
| `disabled`   | `boolean`                                                | `false`    | 비활성화. 포커스는 받음.                                                                  |
| `color`      | `AccentColor`                                            | -          | 선택되거나 열려 있을 때의 색상. 리스트의 `color`보다 우선.                                |
| `divider`    | `boolean \| 'inset' \| 'text' \| 'text-inset' \| 'full'` | -          | 항목 아래의 구분선                                                                        |
| `handle`     | `boolean`                                                | `false`    | `reorderable`인 리스트에서 핸들을 표시                                                    |
| `swipe`      | `'reveal' \| 'dismiss' \| 'reveal-dismiss'`              | `'reveal'` | 항목을 밀었을 때의 동작                                                                   |
| `revealed`   | `'start' \| 'end'`                                       | -          | 동작이 열린 쪽. `v-model:revealed`에 연결하지 않으면 항목이 값을 직접 관리.               |
| `mouseSwipe` | `boolean`                                                | -          | 마우스로도 끌어서 밀 수 있음. 지정하지 않으면 리스트의 `mouseSwipe`를 따름.               |

#### 이벤트

| 이름              | 값                              | 설명                                                                                                  |
| ----------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `click`           | `MouseEvent`                    | 항목을 누를 때. `href` 없이 이 이벤트를 받으면 항목이 버튼이 됨. 비활성화된 항목에서는 발생하지 않음. |
| `dismiss`         | `'start' \| 'end'`              | 항목을 밀어 사라졌을 때. 값은 드러난 동작이 놓인 쪽.                                                  |
| `update:revealed` | `'start' \| 'end' \| undefined` | 동작이 열리거나 닫힐 때                                                                               |

#### 슬롯

| 이름          | 값                                         | 설명                                                                                                           |
| ------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `default`     | -                                          | 항목의 텍스트                                                                                                  |
| `overline`    | -                                          | 텍스트 위의 짧은 글                                                                                            |
| `supporting`  | -                                          | 텍스트 아래의 설명                                                                                             |
| `leading`     | `{ selected: boolean, disabled: boolean }` | 텍스트 앞의 아이콘이나 이미지                                                                                  |
| `trailing`    | `{ selected: boolean, disabled: boolean }` | 뒤쪽의 텍스트나 아이콘, 버튼                                                                                   |
| `swipe-start` | -                                          | 항목의 시작 쪽 뒤에 놓을 버튼                                                                                  |
| `swipe-end`   | -                                          | 항목의 끝 쪽 뒤에 놓을 버튼                                                                                    |
| `handle`      | -                                          | 핸들의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `reorder`로 등록한 아이콘을 사용. |

## 출처

- Material 3 리스트: [스펙](https://m3.material.io/components/lists/specs), [가이드라인](https://m3.material.io/components/lists/guidelines), [접근성](https://m3.material.io/components/lists/accessibility)
- 열려 있는 항목: [Material 3 목록-상세 레이아웃](https://m3.material.io/foundations/layout/canonical-examples/list-detail)
- 순서 바꾸기: [Material 3 제스처](https://m3.material.io/foundations/interaction/gestures)
- 모서리의 토큰: Compose Material 3 [`ListTokens.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ListTokens.kt)
- 밀기: Material Components for Android [`ListItemLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/ListItemLayout.java)
- 키보드 동작: [WAI-ARIA 목록 상자 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
