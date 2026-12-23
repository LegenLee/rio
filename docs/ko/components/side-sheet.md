<script setup>
import Standard from '/demos/components/side-sheet/Standard.vue';
import Modal from '/demos/components/side-sheet/Modal.vue';
import Steps from '/demos/components/side-sheet/Steps.vue';
import Start from '/demos/components/side-sheet/Start.vue';
import ModalSide from '/demos/components/side-sheet/ModalSide.vue';
</script>

# 사이드 시트

사이드 시트는 화면 옆에 붙어 필터나 상세 정보 같은 보조 콘텐츠를 보여 주는 데 사용됩니다. 좁은 화면에서는 [바텀 시트](./bottom-sheet.md)를 사용할 수 있습니다.

## 기본 사용

시트의 열림 상태는 `v-model:open`에 연결됩니다. 시트는 펼쳐질 크기만큼 영역을 밀어내며 펼쳐집니다.  
`headline`에는 제목을, 기본 슬롯에는 내용을 넣습니다. 내용이 길면 시트 안에서 스크롤됩니다.  
저장이나 취소 같은 버튼은 `actions` 슬롯에 넣으면 시트의 아래쪽에 고정됩니다.

<Demo><Standard /></Demo>

::: details
<<< @/demos/components/side-sheet/Standard.vue
:::

시트는 예시처럼 가로 플렉스 박스의 마지막에 놓고, 옆의 내용이 나머지 너비를 채우게 해 주세요.  
닫기 버튼은 항상 표시되며, 누르면 `open`이 `false`가 됩니다.

::: info
닫기와 뒤로 가기 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `close`와 `back`으로 등록하거나 `close-icon`과 `back-icon` 슬롯에 넣어 주세요.
:::

## 모달 {#modal}

`modal`을 지정하면 시트가 페이지 위에 열립니다. 열린 시트는 Escape 또는 시트의 바깥을 눌러 닫을 수 있습니다.

<Demo><Modal /></Demo>

::: details
<<< @/demos/components/side-sheet/Modal.vue
:::

::: info
모달 시트의 내용은 열려 있는 동안에만 렌더링됩니다. 시트를 닫아도 유지해야 하는 값은 시트 바깥에 저장해 주세요.
:::

## 위치 {#side}

시트는 요소의 양 끝에 배치할 수 있습니다. 기본적으로 시트는 마지막 요소로 배치하나, 그러지 않고 첫 번째 요소로 배치하는 경우 `side`를 `start`로 지정해 주세요.

<Demo><Start /></Demo>

::: details
<<< @/demos/components/side-sheet/Start.vue
:::

모달 시트는 `side`에 따라 서로 다른 위치에서 열립니다.

<Demo><ModalSide /></Demo>

::: details
<<< @/demos/components/side-sheet/ModalSide.vue
:::

## 뒤로 가기 버튼 {#back-button}

시트 안에서 다른 내용으로 이동한다면 `back-button`으로 제목 앞에 뒤로 가기 버튼을 표시할 수 있습니다. 버튼을 누르면 `back` 이벤트만 발생하니 이전 내용으로 되돌리는 동작은 직접 구현해 주세요.

<Demo><Steps /></Demo>

::: details
<<< @/demos/components/side-sheet/Steps.vue
:::

## 너비 {#width}

시트의 너비는 256px입니다. 다른 너비를 사용하려면 내부의 `.rio-side-sheet__panel`에 지정해 주세요. 최대 400px까지 적용됩니다.

```vue
<template>
  <RioSideSheet v-model:open="open" class="sheet" headline="Filters">...</RioSideSheet>
</template>

<style scoped>
.sheet :deep(.rio-side-sheet__panel) {
  inline-size: 320px;
}
</style>
```

## 접근성 {#accessibility}

스크린 리더는 `headline`을 시트의 이름으로 읽습니다. 제목이 없는 시트에는 `aria-label`로 이름을 지정해 주세요. 둘 다 없으면 "측면 시트"로 읽습니다.  
기본 시트는 페이지를 보충하는 영역으로, 모달 시트는 대화상자로 읽습니다.

모달 시트가 열리면 첫 번째 버튼에 포커스를 두고, 닫히면 원래 있던 요소로 포커스를 되돌립니다. 기본 시트는 열려도 포커스를 옮기지 않습니다.

> **스펙과 다른 점.** Material 3는 사이드 시트의 역할을 대화상자로 정합니다. 기본 시트는 페이지와 함께 사용하고 포커스를 가두지 않으므로, Rio는 모달 시트만 대화상자로 지정합니다.

### 키보드

| 키           | 동작                         |
| ------------ | ---------------------------- |
| Tab          | 시트 안의 요소 사이를 이동   |
| Space, Enter | 포커스한 버튼을 누름         |
| Escape       | 모달 시트를 닫음(Rio의 선택) |

## 스펙

Material 3가 규정하는 사이드 시트 명세입니다.

### 치수

| 요소                                    | 크기              |
| --------------------------------------- | ----------------- |
| 너비                                    | 256px. 최대 400px |
| 높이                                    | 100%              |
| 좌우 여백                               | 24px              |
| 뒤로 가기 버튼이 있을 때의 시작 쪽 여백 | 16px              |
| 제목과 버튼 사이                        | 12px              |
| 아래쪽 버튼 영역의 높이                 | 72px              |
| 모달의 안쪽 모서리                      | 16px              |
| 제목 타입 스케일                        | title-large       |

### 색상

| 요소         | 기본                 | 모달                    |
| ------------ | -------------------- | ----------------------- |
| 배경         | `surface`            | `surface-container-low` |
| 제목, 아이콘 | `on-surface-variant` | `on-surface-variant`    |
| 구분선       | `outline`            | `outline`               |

기본 시트의 위계는 0단계, 모달 시트의 위계는 1단계입니다.

## 권장 사항

Material 3의 [사이드 시트 가이드라인](https://m3.material.io/components/side-sheets/guidelines)이 권장하는 사용법입니다.

- 기본 시트는 태블릿이나 데스크톱처럼 넓은 화면에서, 모달 시트는 좁은 화면에서 사용해 주세요.
- 시작 쪽의 내비게이션과 겹치지 않도록 보통은 화면의 끝 쪽 가장자리에 놓아 주세요.
- 시트의 내용은 세로로만 스크롤되게 해 주세요.
- 버튼은 중요도에 맞게 `variant`를 달리하여 강조해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **구분선**: 스펙은 구분선을 선택 사항으로 두지만, 기본 시트의 안쪽 가장자리와 아래쪽 버튼 영역의 위에는 항상 표시합니다.
- **배경막**: 스펙이 모달의 배경막 색상을 정하지 않아, 바텀 시트와 같은 `scrim` 32%를 사용합니다.
- **닫힌 기본 시트**: 자리를 차지하지 않지만 내용은 그대로 유지하므로, 입력한 값과 스크롤 위치가 남아 있습니다.
- **기본 시트를 닫을 때의 포커스**: 포커스가 시트 안에 있었다면 시트로 들어오기 전에 있던 요소로 되돌립니다.
- **오른쪽에서 왼쪽으로 쓰는 언어**: 시트가 놓이는 가장자리의 좌우가 바뀌어 기본값인 `end`는 왼쪽이 되고, 제목과 버튼의 순서도 뒤집힙니다.
- **모션**: 시트는 `default-spatial` 스프링으로 열리고, 모달 시트는 `fast-spatial`로 닫힙니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioSideSheet`

`class`, `aria-label` 등 나머지 속성은 시트의 루트 요소에 적용됩니다.

#### Props

| 이름         | 타입                     | 기본값  | 설명                                                               |
| ------------ | ------------------------ | ------- | ------------------------------------------------------------------ |
| `open`       | `boolean`                | `false` | 열림 상태. `v-model:open`에 연결하지 않으면 시트가 값을 직접 관리. |
| `modal`      | `boolean`                | `false` | 페이지 위에 모달로 표시                                            |
| `side`       | `'start' \| 'end'`       | `'end'` | 시트가 놓이는 가장자리                                             |
| `headline`   | `string`                 | -       | 제목이자 스크린 리더가 읽는 이름                                   |
| `backButton` | `boolean`                | `false` | 제목 앞에 뒤로 가기 버튼을 표시                                    |
| `locale`     | `string`                 | 앱 언어 | 시트와 버튼 이름의 언어                                            |
| `messages`   | `Partial<SheetMessages>` | -       | 시트의 [메시지](../intro/localization.md#messages)                 |

#### 이벤트

| 이름          | 값           | 설명                     |
| ------------- | ------------ | ------------------------ |
| `update:open` | `boolean`    | 사용자가 시트를 닫을 때  |
| `back`        | `MouseEvent` | 뒤로 가기 버튼을 누를 때 |

#### 슬롯

| 이름         | 설명                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `default`    | 시트의 내용. 넘치면 스크롤.                                                                                             |
| `actions`    | 시트 아래쪽의 버튼                                                                                                      |
| `back-icon`  | 뒤로 가기 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `back`으로 등록한 아이콘을 사용. |
| `close-icon` | 닫기 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `close`로 등록한 아이콘을 사용.       |

## 출처

- Material 3 사이드 시트: [스펙](https://m3.material.io/components/side-sheets/specs), [가이드라인](https://m3.material.io/components/side-sheets/guidelines), [접근성](https://m3.material.io/components/side-sheets/accessibility)
- 접근성: [WAI-ARIA `complementary`](https://www.w3.org/TR/wai-aria-1.2/#complementary), [WAI-ARIA 대화상자 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
