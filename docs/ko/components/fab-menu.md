<script setup>
import Basic from '/demos/components/fab-menu/Basic.vue';
import ColorSets from '/demos/components/fab-menu/ColorSets.vue';
</script>

# FAB 메뉴

FAB 메뉴는 [FAB](./fab.md)를 눌러 관련 동작 2~6개를 메뉴로 띄울 때 사용하는 컴포넌트입니다.

## 기본 사용

`RioFabMenu`의 `icon` 슬롯에 FAB의 아이콘을, 기본 슬롯에 `RioFabMenuItem`을 넣어 주세요.  
메뉴가 열리면 FAB는 닫기 버튼으로 바뀌며, 바뀐 FAB 버튼을 누르거나, 항목을 선택하거나, 바깥을 누르거나, Escape를 누르면 메뉴가 닫힙니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/fab-menu/Basic.vue
:::

FAB 메뉴의 위치는 앱에서 정합니다. 메뉴는 FAB의 자리 위로 펼쳐지므로 주변 요소를 밀어내지 않습니다.

::: info
닫기 버튼의 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `close`로 등록하거나 `close-icon` 슬롯에 넣어 주세요.
:::

## 크기와 색상

`size`, `variant`, `color`는 [FAB](./fab.md)와 같습니다.  
닫기 버튼은 `color`의 색상을, 항목은 그 색상의 컨테이너를 배경으로 사용합니다. 닫기 버튼과 항목의 크기는 `size`와 관계없이 같습니다.

<Demo><ColorSets /></Demo>

::: details
<<< @/demos/components/fab-menu/ColorSets.vue
:::

## 접근성 {#accessibility}

`label`에 텍스트를 넘겨 스크린 리더가 읽을 수 있게 해야 합니다.  
스크린 리더는 항목을 메뉴 항목이 아닌 버튼으로 읽으며, FAB를 읽을 때 메뉴가 펼쳐졌는지 여부도 함께 알립니다.

### 키보드

| 키           | 동작                                                    |
| ------------ | ------------------------------------------------------- |
| Tab          | 닫기 버튼에서 맨 위 항목으로, 그다음 아래 항목으로 이동 |
| Space, Enter | 포커스한 버튼이나 항목을 누름                           |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 항목을 선택하거나 Escape를 누르면 메뉴가 닫히고 포커스가 FAB로 돌아갑니다.
- 포커스가 메뉴 밖으로 나가면 메뉴가 닫힙니다.

## 스펙

Material 3가 규정하는 FAB 메뉴 명세입니다.

### 치수

| 요소      | 크기      | 아이콘 | 모서리      |
| --------- | --------- | ------ | ----------- |
| 닫기 버튼 | 56px      | 20px   | 완전히 둥긂 |
| 항목      | 높이 56px | 24px   | 완전히 둥긂 |

- 항목의 좌우 여백은 24px, 아이콘과 텍스트 사이는 8px, 항목 사이는 4px입니다.
- 닫기 버튼과 가장 아래 항목 사이는 8px입니다.
- 항목의 타입 스케일은 title-medium입니다.

### 색상

| 요소      | 배경                | 아이콘과 텍스트        | 위계(기본 → 호버) |
| --------- | ------------------- | ---------------------- | ----------------- |
| 닫기 버튼 | `primary`           | `on-primary`           | 3 → 4             |
| 항목      | `primary-container` | `on-primary-container` | 0 → 4             |

`color`가 `'secondary'`나 `'tertiary'`면 `primary` 자리에 그 색상을 씁니다.

## 권장 사항

Material 3의 [FAB 메뉴 가이드라인](https://m3.material.io/components/fab-menu/guidelines)이 권장하는 사용법입니다.

- "공유"처럼 하나의 주제로 묶이는 동작만 넣어 주세요.
- 항목에는 항상 텍스트를 넣고, 가능하면 아이콘도 함께 넣어 주세요.
- 확장 FAB나 다른 컴포넌트에서 FAB 메뉴를 열지 마세요.
- 툴바나 내비게이션 레일과 함께 놓인 FAB에는 FAB 메뉴를 사용하지 마세요.

## Rio에서

> **스펙과 다른 점.** Material 3는 웹에서 FAB 메뉴 대신 FAB가 일반 메뉴를 여는 방식을 사용하도록 설명합니다. `RioFabMenu`는 웹에서도 Android의 FAB 메뉴와 같은 모습과 동작을 제공합니다. 스펙의 웹 방식을 따르려면 아래와 같이 `RioFab`에서 [`RioMenu`](./menu.md)를 열어 주세요.

```vue
<RioFab ref="fab" label="Share" aria-haspopup="menu" :aria-expanded="open" @click="open = !open">
  <RioIcon :icon="{ type: 'svg', path: mdiShareVariantOutline }" />
</RioFab>
<RioMenu v-model:open="open" :anchor="fab" side="top" align="end" :offset="4" label="Share">
  <RioMenuItem>Copy link</RioMenuItem>
</RioMenu>
```

그 밖에 스펙이 정하지 않아 Rio가 정한 동작은 아래와 같습니다.

- **모션**: 항목은 아래쪽부터 30ms 간격으로 나타나고 함께 사라집니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 크기는 바로 바뀌고, 항목은 서서히 나타나고 사라지기만(페이드 인-아웃) 합니다.

## API

### `RioFabMenu`

`class` 등 나머지 속성은 루트 요소에 적용됩니다.

#### Props

| 이름      | 타입                             | 기본값      | 설명                                                                                                     |
| --------- | -------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `label`   | `string`                         | (필수)      | 스크린 리더가 읽는 메뉴의 이름                                                                           |
| `open`    | `boolean`                        | `false`     | 메뉴가 열렸는지 여부. `v-model:open`에 연결하지 않으면 메뉴가 값을 직접 관리.                            |
| `size`    | `'small' \| 'medium' \| 'large'` | `'small'`   | FAB의 크기                                                                                               |
| `variant` | `'tonal' \| 'filled'`            | `'tonal'`   | FAB가 색상을 쓰는 방식                                                                                   |
| `color`   | `AccentColor`                    | `'primary'` | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |

#### 이벤트

| 이름          | 값        | 설명                    |
| ------------- | --------- | ----------------------- |
| `update:open` | `boolean` | 메뉴가 열리거나 닫힐 때 |

#### 슬롯

| 이름         | 설명                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| `default`    | `RioFabMenuItem` 2~6개                                                                                            |
| `icon`       | FAB의 아이콘. 스크린 리더는 읽지 않음.                                                                            |
| `close-icon` | 닫기 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `close`로 등록한 아이콘을 사용. |

### `RioFabMenuItem`

#### Props

| 이름    | 타입     | 기본값 | 설명                   |
| ------- | -------- | ------ | ---------------------- |
| `label` | `string` | (필수) | 항목의 텍스트이자 이름 |

#### 이벤트

| 이름    | 값           | 설명                                    |
| ------- | ------------ | --------------------------------------- |
| `click` | `MouseEvent` | 항목을 선택할 때. 메뉴는 그다음에 닫힘. |

#### 슬롯

| 이름   | 설명                                         |
| ------ | -------------------------------------------- |
| `icon` | 텍스트 앞의 아이콘. 스크린 리더는 읽지 않음. |

## 출처

- Material 3 FAB 메뉴: [스펙](https://m3.material.io/components/fab-menu/specs), [가이드라인](https://m3.material.io/components/fab-menu/guidelines), [접근성](https://m3.material.io/components/fab-menu/accessibility)
- 모션 참고: [Compose `FloatingActionButtonMenu.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/FloatingActionButtonMenu.kt)
