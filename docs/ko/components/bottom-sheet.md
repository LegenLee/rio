<script setup>
import Standard from '/demos/components/bottom-sheet/Standard.vue';
import Modal from '/demos/components/bottom-sheet/Modal.vue';
import Tall from '/demos/components/bottom-sheet/Tall.vue';
</script>

# 바텀 시트

바텀 시트는 화면 아래에서 올라와 보조 콘텐츠나 동작을 보여 주는 데 사용됩니다. 넓은 화면에서는 [사이드 시트](./side-sheet.md)를 사용해 주세요.

## 기본 사용

시트의 열림 상태는 `v-model:open`에 연결됩니다.  
`headline`에는 제목을, 기본 슬롯에는 내용을 넣습니다.

시트는 내용의 일부만 보이는 미리 보기 높이로 열리며, 드래그 핸들을 누르거나 끌어 펼칠 수 있습니다.  
미리 보기 높이의 기본값은 드래그 핸들만 보이는 56px입니다. 아래의 예시처럼 내용을 더 보이려면 `preview-height`에 직접 높이를 지정해 주세요.

<Demo><Standard /></Demo>

::: details
<<< @/demos/components/bottom-sheet/Standard.vue
:::

시트를 아래로 끌어도 미리 보기 높이까지만 내려갑니다. 시트를 닫으려면 예시의 `Stop` 버튼처럼 `open`을 `false`로 바꿔 주세요.

### 배치 {#placement}

시트는 자신의 상위 요소의 최상단까지 펼쳐집니다. 배치할 때 아래 방법 중 하나로 배치하길 권장드립니다.

- **마지막 줄에 놓기**: 예시처럼 창의 높이를 채우는 세로 플렉스 박스의 마지막에 바텀 시트를 배치합니다. 미리 보기 높이만큼 메인의 스크롤 영역이 줄어들어 내용이 가려지지 않습니다.
- **창에 고정하기**: 시트에 `position: fixed`를 지정합니다. 시트가 페이지의 내용을 가리므로 필요한 만큼 아래쪽 여백을 주세요.

  ```css
  .sheet {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
  }
  ```

## 모달 {#modal}

`modal`을 지정하면 시트가 페이지 위에 열립니다.  
Escape 또는 시트의 바깥을 누르거나 시트를 아래로 밀면 닫힙니다. 시트 안의 동작을 선택했을 때는 `open`을 `false`로 바꿔 직접 닫아 주세요.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/bottom-sheet/Modal.vue
:::

창 높이의 절반보다 긴 시트는 열릴 때 절반만 펼쳐집니다. 드래그 핸들을 누르거나 위로 끌면 모두 펼쳐집니다.

<Demo><Tall /></Demo>

::: details
<<< @/demos/components/bottom-sheet/Tall.vue
:::

::: info
모달 시트의 내용은 열려 있는 동안에만 렌더링됩니다. 시트를 닫아도 유지해야 하는 값은 시트 바깥에 저장해 주세요.
:::

## 높이 {#detent}

시트의 현재 높이는 `v-model:detent`에 연결됩니다. 시트를 펼친 채로 열거나, 마지막 높이를 기억해 다시 열 때 사용할 수 있습니다.

| 값           | 사용할 수 있는 시트 | 높이                    |
| ------------ | ------------------- | ----------------------- |
| `'preview'`  | 기본 시트           | 미리 보기 높이          |
| `'partial'`  | 모달 시트           | 창 높이의 절반          |
| `'expanded'` | 모두                | 내용 전체가 보이는 높이 |

```vue
<script setup>
import { ref } from 'vue';

const open = ref(false);
const detent = ref('expanded');
</script>

<template>
  <RioBottomSheet v-model:open="open" v-model:detent="detent" headline="Now playing">
    ...
  </RioBottomSheet>
</template>
```

`detent`를 지정하지 않으면 시트는 항상 낮은 높이로 열립니다.

## 드래그 핸들 숨기기 {#drag-handle}

`:drag-handle="false"`를 지정하면 드래그 핸들이 사라지고 시트는 항상 펼친 높이로 열립니다.

```vue
<RioBottomSheet v-model:open="open" :drag-handle="false" headline="Now playing">...</RioBottomSheet>
```

## 제목 줄 바꾸기 {#bar}

`bar` 슬롯으로 `headline` 대신 임의의 요소를 넣을 수 있습니다.  
기본 시트를 최대 높이까지 펼치면 드래그 핸들 대신 접기 버튼이 필요합니다. 접기 버튼을 보여 줄 때는 슬롯이 받는 `collapsible`이 `true`가 되고, `collapse`를 호출하면 미리 보기 높이로 돌아갑니다.

```vue
<RioBottomSheet v-model:open="open" label="Directions">
  <template #bar="{ collapsible, collapse }">
    <RioIconButton v-if="collapsible" label="Collapse" variant="standard" @click="collapse">
      <RioIcon :icon="{ type: 'svg', path: mdiChevronDown }" />
    </RioIconButton>
    <h2>Directions</h2>
  </template>
  ...
</RioBottomSheet>
```

## 접근성 {#accessibility}

스크린 리더는 `headline`을 시트의 이름으로 읽습니다. 제목이 없는 시트에는 `label`로 이름을 지정해 주세요. 둘 다 없으면 "하단 시트"로 읽습니다.  
기본 시트는 페이지를 보충하는 영역으로, 모달 시트는 대화상자로 읽습니다.

드래그 핸들은 버튼으로 그려지며, "하단 시트 펼치기"처럼 눌렀을 때의 동작을 이름으로 읽습니다. 끌기 대신 눌러서 높이를 바꾸거나 닫을 수 있습니다.

모달 시트가 열리면 드래그 핸들에 포커스를 두고, 닫히면 원래 있던 요소로 포커스를 되돌립니다.

> **스펙과 다른 점.** 스펙은 드래그 핸들을 누르면 높이가 번갈아 바뀐다고 설명합니다. 모두 펼친 모달 시트의 드래그 핸들을 누르면 Rio는 절반 높이로 돌아가지 않고 시트를 닫습니다. 버튼 하나로 펼치기와 닫기를 모두 할 수 있도록 하기 위해서이며, 가이드라인도 이를 허용합니다.

> **권장 사항과 다른 점.** Material 3는 드래그 핸들에만 이름을 지정하라고 권장합니다. 스크린 리더가 영역이나 대화상자를 읽으려면 이름이 필요하므로, Rio는 시트에도 이름을 지정합니다.

### 키보드

| 키           | 동작                                                |
| ------------ | --------------------------------------------------- |
| Tab          | 드래그 핸들과 시트 안의 요소 사이를 이동            |
| Space, Enter | 드래그 핸들을 눌러 높이를 바꾸거나 모달 시트를 닫음 |
| Escape       | 모달 시트를 닫음                                    |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 낮은 높이에서 보이지 않는 요소로 이동하면 시트가 펼쳐집니다. 기본 시트는 포커스가 시트를 벗어나면 다시 미리 보기 높이로 돌아갑니다.
- 기본 시트를 닫을 때 포커스가 시트 안에 있었다면, 시트로 들어오기 전에 있던 요소로 되돌립니다.

## 스펙

Material 3가 규정하는 바텀 시트 명세입니다.

### 치수

| 요소                      | 크기                                    |
| ------------------------- | --------------------------------------- |
| 너비                      | 전체 너비. 최대 640px                   |
| 모달의 위쪽 여백          | 72px. 창의 너비가 640px보다 넓으면 56px |
| 위쪽 모서리               | 28px                                    |
| 드래그 핸들               | 32 × 4px                                |
| 드래그 핸들의 위아래 여백 | 22px                                    |
| 드래그 핸들의 터치 영역   | 48px                                    |

> **스펙과 다른 점.** 스펙은 너비가 640px보다 넓은 창에서 시트의 양옆에 56px의 여백을 두라고 합니다. Rio는 시트의 너비를 640px까지로 하고 가운데에 놓으므로, 창의 너비가 752px보다 좁으면 여백이 56px보다 작아집니다.

### 색상

| 요소          | 색상                    |
| ------------- | ----------------------- |
| 배경          | `surface-container-low` |
| 드래그 핸들   | `on-surface-variant`    |
| 모달의 배경막 | `scrim` 32%             |

시트의 위계는 1단계입니다.

## 권장 사항

Material 3의 [바텀 시트 가이드라인](https://m3.material.io/components/bottom-sheets/guidelines)이 권장하는 사용법입니다.

- 너비가 840px보다 좁은 창에서 사용하고, 더 넓은 창에서는 [사이드 시트](./side-sheet.md)나 [메뉴](./menu.md)로 바꿔 주세요.
- 기본 시트는 음악 앱의 재생 화면처럼 주요 콘텐츠를 보충하는 내용에 사용해 주세요.
- 모달 시트는 모바일에서 메뉴나 간단한 대화상자 대신, 항목이 많거나 설명과 아이콘이 필요한 동작 목록에 사용해 주세요.
- 드래그 핸들을 숨겼다면 높이를 바꾸거나 닫는 버튼을 따로 넣어 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **최대 높이의 기본 시트**: 시트가 자신을 넣은 요소의 맨 위에 닿으면 위쪽 모서리가 각지고, 드래그 핸들 대신 접기 버튼이 제목 앞에 나타납니다.
- **끝까지 내린 기본 시트**: 시트를 끝까지 끌어 내려도 미리 보기 높이에서 멈추며, 닫히지 않습니다.
- **끌기**: 위쪽 48px과 제목 줄은 마우스로도 끌 수 있고, 내용은 터치와 펜으로 끌 수 있습니다. 56px보다 많이 끌거나 빠르게 튕기면 다음 높이로 이동합니다.
- **내용의 스크롤**: 낮은 높이에서 내용을 아래로 스크롤하면 시트가 먼저 펼쳐집니다.
- **내용이 짧은 시트**: 내용이 낮은 높이보다 짧으면 펼친 높이만 사용하며, 기본 시트의 드래그 핸들은 비활성화됩니다.
- **모션**: 시트는 `default-spatial` 스프링으로 열리고, 모달 시트는 `fast-spatial`로 닫힙니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioBottomSheet`

`class`, `aria-label` 등 나머지 속성은 시트의 루트 요소에 적용됩니다.

#### Props

| 이름            | 타입                                   | 기본값  | 설명                                                                                                     |
| --------------- | -------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `open`          | `boolean`                              | `false` | 열림 상태. `v-model:open`에 연결하지 않으면 시트가 값을 직접 관리.                                       |
| `detent`        | `'preview' \| 'partial' \| 'expanded'` | -       | 시트의 높이. 지정하지 않으면 낮은 높이로 열림. `v-model:detent`에 연결하지 않으면 시트가 값을 직접 관리. |
| `modal`         | `boolean`                              | `false` | 페이지 위에 모달로 표시                                                                                  |
| `headline`      | `string`                               | -       | 제목                                                                                                     |
| `label`         | `string`                               | -       | 제목이 없을 때 스크린 리더가 읽는 이름                                                                   |
| `previewHeight` | `number`                               | `56`    | 기본 시트의 미리 보기 높이(px)                                                                           |
| `dragHandle`    | `boolean`                              | `true`  | 드래그 핸들을 표시                                                                                       |
| `locale`        | `string`                               | 앱 언어 | 시트와 버튼 이름의 언어                                                                                  |
| `messages`      | `Partial<SheetMessages>`               | -       | 시트의 [메시지](../intro/localization.md#messages)                                                       |

#### 이벤트

| 이름            | 값                                     | 설명                    |
| --------------- | -------------------------------------- | ----------------------- |
| `update:open`   | `boolean`                              | 사용자가 시트를 닫을 때 |
| `update:detent` | `'preview' \| 'partial' \| 'expanded'` | 시트의 높이가 바뀔 때   |

#### 슬롯

| 이름            | 값                                      | 설명                                                                                                                       |
| --------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `default`       | -                                       | 시트의 내용. 넘치면 스크롤.                                                                                                |
| `bar`           | `{ fullHeight, collapsible, collapse }` | `headline` 대신 넣을 줄. 최대 높이인지, 접기 버튼이 필요한지, 접는 함수를 받음.                                            |
| `collapse-icon` | -                                       | 접기 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `collapse-sheet`로 등록한 아이콘을 사용. |

## 출처

- Material 3 바텀 시트: [스펙](https://m3.material.io/components/bottom-sheets/specs), [가이드라인](https://m3.material.io/components/bottom-sheets/guidelines), [접근성](https://m3.material.io/components/bottom-sheets/accessibility)
- 미리 보기 높이와 끌기: Compose Material 3 [`SheetDefaults.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt)
