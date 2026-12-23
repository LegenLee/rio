<script setup>
import Basic from '/demos/components/navigation-bar/Basic.vue';
import Horizontal from '/demos/components/navigation-bar/Horizontal.vue';
import HideOnScroll from '/demos/components/navigation-bar/HideOnScroll.vue';
</script>

# 내비게이션 바

내비게이션 바는 모바일처럼 작은 화면의 아래에서 앱의 주요 목적지 사이를 이동하는 데 사용됩니다. 큰 화면에서는 [내비게이션 레일](./navigation-rail.md)을 사용해 주세요.

## 기본 사용

`RioNavigationBar` 안에 `RioNavigationBarItem`을 넣어 사용합니다.  
각 목적지에 `value`를 지정하면 선택된 목적지의 `value`가 바의 `v-model`에 연결됩니다. `label`에는 목적지의 이름을 반드시 지정해 주세요.  
기본 슬롯에는 외곽선 아이콘을, `active-icon` 슬롯에는 선택되었을 때 보여 줄 채워진 아이콘을 넣어 주세요.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/navigation-bar/Basic.vue
:::

내비게이션 바는 스스로 위치를 고정하지 않습니다. 예시처럼 창의 높이를 채우는 세로 플렉스 박스의 마지막 줄에 놓아 주세요.

## 배지 {#badge}

`badge`로 목적지의 아이콘에 배지를 붙일 수 있습니다.

- `true`: 작은 점을 표시합니다.
- 숫자 또는 텍스트: 그 내용을 표시합니다. 숫자는 `999+`까지 표시합니다.
- 객체: `RioBadge`의 props를 넘길 수 있습니다. 자세한 내용은 [배지의 API](./badge.md#api)를 참고해 주세요.

```vue
<RioNavigationBarItem value="saved" label="Saved" :badge="{ value: 120, max: 99 }">
  ...
</RioNavigationBarItem>
```

## 가로 항목 {#layout}

`layout`으로 아이콘과 텍스트의 배치를 고를 수 있습니다.

- `auto`: 창의 너비가 600px보다 좁으면 `vertical`로, 넓으면 `horizontal`로 배치합니다. 기본값입니다.
- `vertical`: 아이콘 아래에 텍스트를 놓고, 목적지가 바의 너비를 똑같이 나눠 갖습니다.
- `horizontal`: 아이콘 옆에 텍스트를 놓고, 목적지를 바의 가운데에 모읍니다.

<Demo><Horizontal /></Demo>

::: details
<<< @/demos/components/navigation-bar/Horizontal.vue
:::

## 스크롤할 때 숨기기 {#hide-on-scroll}

`hide-on-scroll`을 지정하면 아래로 스크롤할 때 바가 숨고, 위로 스크롤하거나 내용의 끝에 닿으면 다시 나타납니다.  
바는 문서의 스크롤을 따릅니다. 다른 요소의 스크롤을 따르려면 그 요소를 `scroll-target`에 넘겨 주세요.

<Demo><HideOnScroll /></Demo>

::: details
<<< @/demos/components/navigation-bar/HideOnScroll.vue
:::

바가 숨으면 그만큼 위의 내용이 넓어집니다. 내용이 자리를 채울 수 있도록 스크롤되는 요소에는 `flex: 1`을, 바깥 요소에는 `overflow: hidden`이나 `overflow: clip`을 지정해 주세요.

> **권장 사항과 다른 점.** Material 3는 스크린 리더를 사용하는 동안 내비게이션 바를 숨기지 말라고 권장합니다. 웹 페이지는 스크린 리더가 켜져 있는지 알 수 없어, `hide-on-scroll`을 지정하면 항상 숨습니다. 스크린 리더 사용자가 많은 앱이라면 `hide-on-scroll`을 지정하지 마세요.

## 링크 {#links}

목적지에 `href`를 지정하면 `<a>` 요소로 그립니다.  
Vue Router와 함께 쓸 때는 현재 라우트를 `model-value`에, `RouterLink`의 `custom` 슬롯에서 받은 `href`와 `navigate`를 목적지에 넘겨 주세요.

```vue
<RioNavigationBar :model-value="route.name" label="Main">
  <RouterLink v-slot="{ href, navigate }" :to="{ name: 'home' }" custom>
    <RioNavigationBarItem value="home" label="Home" :href="href" @click="navigate">
      ...
    </RioNavigationBarItem>
  </RouterLink>
</RioNavigationBar>
```

## 색상

`color`로 선택된 목적지의 색상을 바꿀 수 있습니다. 목적지에 직접 지정한 `color`는 바의 `color`보다 우선합니다.

```vue
<RioNavigationBar v-model="destination" color="tertiary" label="Main">...</RioNavigationBar>
```

## 접근성 {#accessibility}

스크린 리더가 어떤 내비게이션인지 읽을 수 있도록 `label`로 바의 이름을 지정해 주세요. 선택된 목적지는 현재 페이지로 읽습니다.  
배지는 목적지의 이름 뒤에 이어 읽습니다. 예를 들어 `:badge="3"`은 "Saved, 3"으로, 점 배지는 "Saved, 새 알림"으로 읽습니다.

### 키보드

| 키           | 동작                   |
| ------------ | ---------------------- |
| Tab          | 목적지 사이를 이동     |
| Space, Enter | 포커스한 목적지를 선택 |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 좌우 방향 키로도 목적지 사이를 이동하며, 끝에서 누르면 반대쪽 끝으로 이동합니다.
- Home과 End로 처음과 마지막 목적지로 이동합니다.
- 스크롤하여 숨은 바는 키보드로 포커스하면 다시 나타납니다.

## 스펙

Material 3가 규정하는 내비게이션 바 명세입니다.

### 치수

| 요소                       | `vertical`   | `horizontal` |
| -------------------------- | ------------ | ------------ |
| 바의 높이                  | 64px         | 64px         |
| 활성 표시                  | 56 × 32px    | 높이 40px    |
| 활성 표시의 위쪽 여백      | 6px          | 12px         |
| 활성 표시의 좌우 안쪽 여백 | -            | 16px         |
| 아이콘                     | 24px         | 24px         |
| 아이콘과 텍스트 사이       | -            | 4px          |
| 활성 표시와 텍스트 사이    | 4px          | -            |
| 텍스트 타입 스케일         | label-medium | label-medium |

### 색상

| 요소        | 선택됨                   | 선택되지 않음            |
| ----------- | ------------------------ | ------------------------ |
| 배경        | `surface-container`      | `surface-container`      |
| 활성 표시   | `secondary-container`    | -                        |
| 아이콘      | `on-secondary-container` | `on-surface-variant`     |
| 텍스트      | `secondary`              | `on-surface-variant`     |
| 상태 레이어 | `on-secondary-container` | `on-secondary-container` |

## 권장 사항

Material 3의 [내비게이션 바 가이드라인](https://m3.material.io/components/navigation-bar/guidelines)이 권장하는 사용법입니다.

- 중요도가 같은 목적지 3~5개에 사용해 주세요. 세 개보다 적으면 [탭](./tabs.md)을, 다섯 개보다 많으면 모달 [내비게이션 레일](./navigation-rail.md#modal)을 고려해 주세요.
- 너비가 840px보다 좁은 창에서만 사용하고, 더 넓은 창에서는 내비게이션 레일을 사용해 주세요.
- 모든 목적지에 한두 단어의 짧은 `label`을 지정해 주세요.
- 선택된 목적지에는 채워진 아이콘을, 나머지에는 외곽선 아이콘을 사용해 주세요.
- [FAB](./fab.md)는 바와 겹치지 않도록 바 위의 끝 쪽에 놓아 주세요.
- 이미 선택된 목적지를 다시 누르면 페이지의 맨 위로 스크롤해 주세요. 목적지의 `click` 이벤트를 사용할 수 있습니다.
- 목적지를 선택하면 배지를 없애 주세요.

> **권장 사항과 다른 점.** Material 3는 텍스트의 줄을 바꾸거나 줄이지 말라고 권장합니다. Rio는 자리가 부족하면 옆 목적지와 겹치지 않도록 `vertical`의 텍스트는 줄을 바꾸고, `horizontal`의 텍스트는 말줄임표로 줄입니다.

> **권장 사항과 다른 점.** Material 3의 접근성 문서는 선택된 목적지의 텍스트를 굵게 표시하라고 권장합니다. Rio는 스펙의 토큰을 따라 굵기를 바꾸지 않고, 색상과 채워진 아이콘으로 구분합니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **`horizontal`의 너비**: 가장 넓은 목적지에 너비를 맞추고, 활성 표시의 양옆에 24px씩 여백을 둡니다.
- **스크롤이 멈출 때**: 스크롤한 만큼 움직이며, 도중에 멈추면 `fast-spatial` 스프링으로 가까운 쪽까지 이동합니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 이동합니다.
- **`color`를 지정한 `horizontal`**: 텍스트가 활성 표시 위에 놓이므로, 잘 보이도록 그 색상의 `on-container` 색상을 사용합니다.
- **화면 아래의 안전 영역**: 휴대폰의 제스처 영역을 위한 여백은 추가하지 않습니다. 필요하다면 `padding-block-end: env(safe-area-inset-bottom)`을 지정해 주세요.

## API

### `RioNavigationBar`

`class`, `id` 등 나머지 속성은 바의 루트 요소인 `<nav>`에 적용됩니다.

#### Props

| 이름           | 타입                                   | 기본값   | 설명                                                                                                                                                         |
| -------------- | -------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `modelValue`   | `string \| number`                     | -        | 선택된 목적지의 `value`. `v-model`에 연결하지 않으면 바가 값을 직접 관리.                                                                                    |
| `label`        | `string`                               | -        | 스크린 리더가 읽는 이름                                                                                                                                      |
| `layout`       | `'auto' \| 'vertical' \| 'horizontal'` | `'auto'` | 아이콘과 텍스트의 배치                                                                                                                                       |
| `color`        | `AccentColor`                          | -        | 선택된 목적지의 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `hideOnScroll` | `boolean`                              | `false`  | 아래로 스크롤할 때 숨김.                                                                                                                                     |
| `scrollTarget` | `HTMLElement`                          | 문서     | `hideOnScroll`일 때 스크롤을 따를 요소                                                                                                                       |
| `locale`       | `string`                               | 앱 언어  | 배지의 숫자를 표시할 언어                                                                                                                                    |
| `messages`     | `Partial<NavigationBarMessages>`       | -        | 점 배지의 [메시지](../intro/localization.md#messages)                                                                                                        |

#### 이벤트

| 이름                | 값                 | 설명                        |
| ------------------- | ------------------ | --------------------------- |
| `update:modelValue` | `string \| number` | 사용자가 목적지를 선택할 때 |

#### 슬롯

| 이름      | 설명                   |
| --------- | ---------------------- |
| `default` | `RioNavigationBarItem` |

### `RioNavigationBarItem`

`class`와 `style`은 목적지를 감싼 `<li>`에, 나머지 속성과 이벤트 리스너는 내부의 `<button>`이나 `<a>`에 적용됩니다.

#### Props

| 이름    | 타입                                            | 기본값 | 설명                                                             |
| ------- | ----------------------------------------------- | ------ | ---------------------------------------------------------------- |
| `value` | `string \| number`                              | -      | 목적지를 구분하는 값                                             |
| `label` | `string`                                        | (필수) | 목적지의 텍스트                                                  |
| `href`  | `string`                                        | -      | 이동할 주소. 지정하면 링크로 그림.                               |
| `badge` | `boolean \| number \| string \| ItemBadgeProps` | -      | 아이콘의 배지. 객체는 `value`, `max`, `color`, `variant`를 받음. |
| `color` | `AccentColor`                                   | -      | 선택되었을 때의 색상. 바의 `color`보다 우선.                     |

#### 이벤트

| 이름    | 값           | 설명                                                |
| ------- | ------------ | --------------------------------------------------- |
| `click` | `MouseEvent` | 목적지를 누를 때. 이미 선택된 목적지를 눌러도 발생. |

#### 슬롯

| 이름          | 설명                                                             |
| ------------- | ---------------------------------------------------------------- |
| `default`     | 아이콘. 스크린 리더는 읽지 않음.                                 |
| `active-icon` | 선택되었을 때의 아이콘. 채우지 않으면 기본 슬롯의 아이콘을 사용. |

## 출처

- Material 3 내비게이션 바: [스펙](https://m3.material.io/components/navigation-bar/specs), [가이드라인](https://m3.material.io/components/navigation-bar/guidelines), [접근성](https://m3.material.io/components/navigation-bar/accessibility)
- 스크롤 동작: Compose Material 3 [`AppBar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBar.kt)
