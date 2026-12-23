<script setup>
import Basic from '/demos/components/card/Basic.vue';
import Header from '/demos/components/card/Header.vue';
import Variants from '/demos/components/card/Variants.vue';
import Actionable from '/demos/components/card/Actionable.vue';
import Disabled from '/demos/components/card/Disabled.vue';
import Swipe from '/demos/components/card/Swipe.vue';
</script>

# 카드

카드는 한 가지 주제의 내용과 동작을 하나로 묶어 보여 주는 데 사용됩니다.

## 기본 사용

`RioCard` 안에 아래의 컴포넌트를 필요한 만큼 넣어 사용합니다. 넣은 순서대로 위에서 아래로 쌓입니다.

- `RioCardMedia`: 이미지나 동영상. 카드의 가장자리까지 채웁니다.
- `RioCardHeader`: 제목과 부제목
- `RioCardContent`: 본문
- `RioCardActions`: 버튼. 줄의 끝 쪽에 놓입니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/card/Basic.vue
:::

[구분선](./divider.md)이나 [리스트](./list.md) 등 다른 요소도 넣을 수 있습니다.

## 헤더 {#header}

`RioCardHeader`의 `headline`에는 제목을, `subhead`에는 부제목을 지정합니다.  
`leading` 슬롯에는 프로필 사진이나 로고를, `trailing` 슬롯에는 메뉴를 여는 아이콘 버튼 등을 넣을 수 있습니다.

<Demo><Header /></Demo>

::: details
<<< @/demos/components/card/Header.vue
:::

## 카드의 종류 {#variants}

`variant`로 카드가 배경과 구분되는 방식을 고를 수 있습니다.

- `filled`: 배경색으로 구분합니다. 기본값입니다.
- `elevated`: 그림자로 구분합니다.
- `outlined`: 외곽선으로 구분합니다.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/card/Variants.vue
:::

## 누를 수 있는 카드 {#actionable}

카드 전체를 누를 수 있게 만들 수 있습니다.

- `href`를 지정하면 링크가 됩니다.
- `href` 없이 `click` 이벤트를 받으면 버튼이 됩니다.

<Demo><Actionable /></Demo>

::: details
<<< @/demos/components/card/Actionable.vue
:::

::: warning
누를 수 있는 카드 안에는 버튼이나 링크처럼 누를 수 있는 요소를 넣지 마세요.
:::

Vue Router와 함께 쓸 때는 `RouterLink`의 `custom` 슬롯에서 받은 `href`와 `navigate`를 넘겨 주세요.

```vue
<RouterLink v-slot="{ href, navigate }" to="/trips/glacier" custom>
  <RioCard :href="href" @click="navigate">...</RioCard>
</RouterLink>
```

## 밀어서 동작 {#swipe}

`swipe-start`나 `swipe-end` 슬롯을 채우면 카드를 옆으로 밀 수 있습니다. `swipe-start`의 내용은 카드의 시작 쪽 뒤에, `swipe-end`의 내용은 끝 쪽 뒤에 놓입니다.  
`swipe`로 받는 동작은 아래와 같습니다.

- `reveal`: 뒤에 놓인 동작을 보여 줍니다. 다시 밀 때까지 열려 있습니다. 기본값입니다.
- `dismiss`: 절반 넘게 밀면 카드가 사라지고 `dismiss` 이벤트가 발생합니다. 슬롯에는 어떤 동작인지 알려 주는 아이콘을 넣어 주세요.
- `reveal-dismiss`: 동작을 보여 주고, 더 밀면 카드가 사라집니다.

<Demo><Swipe /></Demo>

::: details
<<< @/demos/components/card/Swipe.vue
:::

동작이 열린 쪽은 `v-model:revealed`에 연결됩니다. 값을 `undefined`로 바꾸면 카드가 닫힙니다.  
`dismiss` 이벤트가 발생하면 앱의 데이터에서 카드를 제거해 주세요. 제거하지 않으면 카드가 제자리로 돌아옵니다.

::: info
터치와 펜, 트랙패드의 가로 스크롤로 밀 수 있습니다. 데스크톱 앱처럼 마우스로도 끌어서 밀게 하려면 `mouse-swipe`를 지정해 주세요. 이때는 마우스로 카드의 텍스트를 선택할 수 없습니다.
:::

## 비활성화

누를 수 있는 카드에 `disabled`를 지정하면 눌리지 않고 포커스도 받지 않으며, 옆으로 밀리지도 않습니다.  
누를 수 없는 카드의 모습은 바뀌지 않으니, 카드 안의 버튼에 `disabled`를 지정해 주세요.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/card/Disabled.vue
:::

## 접근성 {#accessibility}

스크린 리더 사용자가 제목으로 카드를 찾을 수 있도록, `heading-level`에 페이지의 구조에 맞는 단계를 지정해 주세요. 지정하지 않으면 제목은 일반 텍스트로 그려집니다.

버튼인 카드는 안의 모든 텍스트를 이어서 이름으로 읽습니다. 제목만 이름으로 읽게 하려면 `aria-labelledby`에 헤더의 `id`를, `aria-describedby`에 본문의 `id`를 지정해 주세요.

```vue
<RioCard aria-labelledby="hike-header" aria-describedby="hike-content" @click="open">
  <RioCardHeader id="hike-header" headline="Glacier hike" />
  <RioCardContent id="hike-content">A day on the ice with a guide.</RioCardContent>
</RioCard>
```

장식용 이미지에는 `alt=""`를 지정하여 스크린 리더가 읽지 않게 해 주세요.

카드를 밀 수 없는 사용자도 같은 동작을 할 수 있어야 합니다. 예시처럼 카드의 메뉴에 같은 동작을 넣어 주세요.

### 키보드

| 키           | 동작                                                                           |
| ------------ | ------------------------------------------------------------------------------ |
| Tab          | 누를 수 있는 카드로 이동. 누를 수 없는 카드에서는 카드 안의 버튼과 링크로 이동 |
| Space, Enter | 포커스한 카드를 누름                                                           |

뒤에 놓인 동작은 열려 있을 때만 포커스를 받습니다(Rio의 선택).

## 스펙

Material 3가 규정하는 카드 명세입니다.

### 치수

| 요소      | 크기     |
| --------- | -------- |
| 모서리    | 12px     |
| 좌우 여백 | 16px     |
| 카드 사이 | 최대 8px |

### 색상

| `variant`  | 배경                        | 외곽선            | 위계(기본 → 호버) |
| ---------- | --------------------------- | ----------------- | ----------------- |
| `filled`   | `surface-container-highest` | -                 | 0 → 1             |
| `elevated` | `surface-container-low`     | -                 | 1 → 2             |
| `outlined` | `surface`                   | `outline-variant` | 0 → 1             |

상태 레이어는 `on-surface`이며, 누를 수 있는 카드에만 표시됩니다. `outlined`인 카드를 키보드로 포커스하면 외곽선이 `on-surface`로 바뀝니다.

> **스펙과 다른 점.** 스펙의 토큰은 비활성화된 `filled` 카드의 배경을 `on-surface` 38%로 정하지만, 스펙의 그림에서는 원래 배경보다 옅습니다. Rio는 그림에 따라 `surface-container-highest` 38%를 사용합니다.

## 권장 사항

Material 3의 [카드 가이드라인](https://m3.material.io/components/cards/guidelines)이 권장하는 사용법입니다.

- 카드 하나에는 한 가지 주제만 담아 주세요. 여백이나 제목, 구분선만으로 충분하다면 카드를 사용하지 마세요.
- 이미지 위에 텍스트나 아이콘을 놓지 않는 것이 좋습니다. 필요하다면 잘 보이도록 반투명한 배경을 함께 넣어 주세요.
- 모바일에서는 카드 안의 내용을 스크롤하지 말고, 카드를 펼쳐 보여 주세요.
- 카드를 밀었을 때의 동작은 하나만 지정하고, 밀 수 있는 카드 안에는 캐러셀처럼 옆으로 미는 내용을 넣지 마세요.
- 정렬이나 필터는 카드 묶음의 바깥에 놓아 주세요.
- 좁은 화면에서는 카드 대신 [리스트](./list.md)를, 넓은 화면에서는 여러 열로 배치한 카드를 고려해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **타입 스케일**: 제목은 title-medium, 부제목과 본문은 body-medium입니다. Google의 Android 라이브러리가 제공하는 예시를 따랐습니다.
- **여백**: 헤더, 본문, 버튼의 둘레에는 16px의 여백을 두고, 서로 이어질 때는 사이를 16px로 합니다.
- **높이를 지정한 카드**: 내용이 카드보다 길면 스크롤되지 않고 잘립니다.
- **비활성화된 색상**: 텍스트와 아이콘은 `on-surface` 38%입니다. 이미지의 색상은 바뀌지 않습니다.
- **밀기**: 손을 떼면 가까운 쪽으로 이동하고, 빠르게 튕기면 튕긴 방향의 다음 위치로 이동합니다.
- **겹친 동작**: 카드 안의 슬라이더나 텍스트 필드를 끌 때는 카드가 밀리지 않습니다. 밀 수 있는 카드를 캐러셀이나 스와이프할 수 있는 탭 패널 안에 넣으면 카드가 먼저 밀립니다.
- **모션**: 카드는 `fast-spatial` 스프링으로 열리고 닫힙니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 이동합니다.

## API

### `RioCard`

`aria-label`, `target` 등 나머지 속성은 카드의 루트 요소에 적용됩니다. `swipe-start`나 `swipe-end` 슬롯을 사용하면 `class`와 `style`은 카드를 감싼 요소에 적용됩니다.

#### Props

| 이름         | 타입                                        | 기본값     | 설명                                                                        |
| ------------ | ------------------------------------------- | ---------- | --------------------------------------------------------------------------- |
| `variant`    | `'elevated' \| 'filled' \| 'outlined'`      | `'filled'` | 카드의 종류                                                                 |
| `href`       | `string`                                    | -          | 이동할 주소. 지정하면 링크로 그림.                                          |
| `disabled`   | `boolean`                                   | `false`    | 누를 수 있는 카드를 비활성화                                                |
| `swipe`      | `'reveal' \| 'dismiss' \| 'reveal-dismiss'` | `'reveal'` | 카드를 밀었을 때의 동작                                                     |
| `revealed`   | `'start' \| 'end'`                          | -          | 동작이 열린 쪽. `v-model:revealed`에 연결하지 않으면 카드가 값을 직접 관리. |
| `mouseSwipe` | `boolean`                                   | `false`    | 마우스로도 끌어서 밀 수 있음.                                               |

#### 이벤트

| 이름              | 값                              | 설명                                                                                                  |
| ----------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `click`           | `MouseEvent`                    | 카드를 누를 때. `href` 없이 이 이벤트를 받으면 카드가 버튼이 됨. 비활성화된 카드에서는 발생하지 않음. |
| `dismiss`         | `'start' \| 'end'`              | 카드를 밀어 사라졌을 때. 값은 드러난 동작이 놓인 쪽.                                                  |
| `update:revealed` | `'start' \| 'end' \| undefined` | 동작이 열리거나 닫힐 때                                                                               |

#### 슬롯

| 이름          | 설명                          |
| ------------- | ----------------------------- |
| `default`     | 카드의 내용                   |
| `swipe-start` | 카드의 시작 쪽 뒤에 놓을 동작 |
| `swipe-end`   | 카드의 끝 쪽 뒤에 놓을 동작   |

### `RioCardHeader`

#### Props

| 이름           | 타입                         | 기본값 | 설명                                              |
| -------------- | ---------------------------- | ------ | ------------------------------------------------- |
| `headline`     | `string`                     | -      | 제목                                              |
| `subhead`      | `string`                     | -      | 부제목                                            |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | -      | 제목 요소의 단계. 지정하지 않으면 `<div>`로 그림. |

#### 슬롯

| 이름       | 설명                           |
| ---------- | ------------------------------ |
| `leading`  | 제목 앞의 프로필 사진이나 로고 |
| `headline` | `headline` 대신 표시할 제목    |
| `subhead`  | `subhead` 대신 표시할 부제목   |
| `trailing` | 제목 뒤의 아이콘 버튼 등       |

### `RioCardMedia`

#### 슬롯

| 이름      | 설명                                                                                        |
| --------- | ------------------------------------------------------------------------------------------- |
| `default` | 이미지나 동영상. 카드의 너비를 채우며, 높이를 지정하면 비율을 유지한 채 넘치는 부분을 자름. |

### `RioCardContent`

#### 슬롯

| 이름      | 설명 |
| --------- | ---- |
| `default` | 본문 |

### `RioCardActions`

#### 슬롯

| 이름      | 설명                             |
| --------- | -------------------------------- |
| `default` | 버튼. 자리가 부족하면 줄을 바꿈. |

## 출처

- Material 3 카드: [스펙](https://m3.material.io/components/cards/specs), [가이드라인](https://m3.material.io/components/cards/guidelines), [접근성](https://m3.material.io/components/cards/accessibility)
- 비활성화된 색상: Compose Material 3 [`Card.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Card.kt)
- 타입 스케일과 여백: Material Components for Android [`Card.md`](https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md)
- 밀기: Material Components for Android [`ListItemLayout.java`](https://github.com/material-components/material-components-android/blob/2dd36cdd89691898e72f118cf2fd6bc430f606b7/lib/java/com/google/android/material/listitem/ListItemLayout.java)
