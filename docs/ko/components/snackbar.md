<script setup>
import Basic from '/demos/components/snackbar/Basic.vue';
import Action from '/demos/components/snackbar/Action.vue';
import LongAction from '/demos/components/snackbar/LongAction.vue';
</script>

# 스낵바

스낵바는 앱이 처리한 일을 화면 아래에 짧은 메시지로 잠시 알리는 데 사용됩니다.

## 기본 사용

`RioSnackbarHost`로 앱의 내용을 감싸 주세요. 스낵바는 창의 아래쪽에 나타납니다.

```vue
<!-- App.vue -->
<template>
  <RioSnackbarHost>
    <RouterView />
  </RioSnackbarHost>
</template>
```

안쪽의 컴포넌트에서는 `useSnackbar()`의 `show()`로 스낵바를 표시합니다.

```vue
<script setup>
import { RioButton, useSnackbar } from '@rio-m3e/vue';

const snackbar = useSnackbar();
const save = () => snackbar.show({ message: 'Draft saved' });
</script>

<template>
  <RioButton @click="save">Save draft</RioButton>
</template>
```

`RioSnackbarHost`를 직접 렌더링하는 컴포넌트에서는 템플릿 ref로 `show()`를 호출할 수 있습니다. 이 페이지의 예시는 모두 템플릿 ref를 사용합니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/snackbar/Basic.vue
:::

스낵바는 4초 뒤에 사라집니다. 마우스를 올리거나 포커스가 스낵바 안에 있는 동안에는 시간이 멈춥니다. 여러 개를 표시하면 하나씩 차례로 나타납니다.

## 동작 버튼 {#action}

`action`에 텍스트를 지정하면 버튼을 하나 표시합니다. 동작이 있는 스낵바는 사용자가 버튼을 누르거나 닫을 때까지 사라지지 않습니다. `dismissible`을 지정하면 닫기 버튼도 표시합니다.  
`show()`는 스낵바가 사라질 때 완료되는 `Promise`를 돌려줍니다. 값은 동작 버튼을 눌렀다면 `'action'`, 그렇지 않으면 `'dismissed'`로 넘겨줍니다.

<Demo><Action /></Demo>

::: details
<<< @/demos/components/snackbar/Action.vue
:::

::: info
닫기 버튼의 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `close`로 등록해 주세요.
:::

버튼의 텍스트가 길다면 `actionOnNewLine`으로 버튼을 메시지 아래에 놓을 수 있습니다.

<Demo><LongAction /></Demo>

::: details
<<< @/demos/components/snackbar/LongAction.vue
:::

## 표시 시간 {#duration}

`duration`으로 스낵바를 표시할 시간을 정할 수 있습니다.

- `'short'`: 4초. 동작이 없는 스낵바의 기본값입니다.
- `'long'`: 10초
- `'indefinite'`: 사용자나 앱이 닫을 때까지 표시합니다. 동작이 있는 스낵바의 기본값입니다.
- 숫자: 밀리초

표시 중인 스낵바는 `dismiss()`로 닫을 수 있습니다. 특정한 스낵바를 취소하려면 `show()`에 `AbortSignal`을 `signal`로 넘겨 주세요. 대기 중인 스낵바도 취소할 수 있습니다.

```js
const controller = new AbortController();
snackbar.show({ message: 'Uploading…', duration: 'indefinite', signal: controller.signal });

// 업로드가 끝나면 이전 스낵바를 닫고 새로운 내용을 표시
controller.abort();
snackbar.show({ message: 'Upload complete' });
```

## 위치 {#placement}

스낵바는 창의 아래쪽 가운데에 나타납니다. `align="start"`를 지정하면 넓은 창에서 시작 쪽에 놓입니다.

화면에 고정된 [FAB](./fab.md), [툴바](./toolbar.md), [내비게이션 바](./navigation-bar.md)가 스낵바와 겹치면 그 위로 올라가고, [내비게이션 레일](./navigation-rail.md)이 있으면 레일을 뺀 너비 안에 놓입니다. 앱이 직접 만든 요소도 피하게 하려면 `anchor`에 요소나 템플릿 ref, 선택자를 지정해 주세요.

```vue
<RioSnackbarHost anchor=".media-player">
  <RouterView />
</RioSnackbarHost>
```

모달 대화상자가 열려 있는 동안에는 새 스낵바가 나타나지 않고, 대화상자가 닫힐 때까지 기다립니다. 대화상자 안에서 스낵바를 표시하려면 `RioDialog`의 내용을 `RioSnackbarHost`로 감싸 주세요.

## 내용 바꾸기 {#custom}

`snackbar` 슬롯으로 스낵바를 직접 그릴 수 있습니다. 슬롯에서 받은 `action`과 `dismiss`를 `RioSnackbar`의 이벤트에 연결해 주세요.

```vue
<RioSnackbarHost>
  <RouterView />
  <template #snackbar="{ snackbar, action, dismiss }">
    <RioSnackbar :action="snackbar.action" @action="action" @dismiss="dismiss">
      <strong>{{ snackbar.message }}</strong>
    </RioSnackbar>
  </template>
</RioSnackbarHost>
```

## 접근성 {#accessibility}

스낵바가 나타나면 스크린 리더가 하던 말을 끊지 않고 메시지를 읽습니다. 포커스는 옮기지 않습니다.

스스로 사라지는 스낵바는 놓치기 쉽습니다. 기본 사용의 예시에서 버튼의 텍스트가 바뀌는 것처럼, 같은 내용을 페이지에서도 확인할 수 있게 해 주세요.

동작이 있는 스낵바로 포커스를 옮길 수 있도록 `shortcut`에 단축키를 지정하고, 도움말 등에서 사용자에게 알려 주세요.

```vue
<RioSnackbarHost shortcut="Alt+G">
  <RouterView />
</RioSnackbarHost>
```

포커스가 있는 스낵바가 사라지면 원래 있던 요소로 포커스를 되돌립니다.

### 키보드

| 키                     | 동작                                      |
| ---------------------- | ----------------------------------------- |
| `shortcut`에 지정한 키 | 스낵바의 첫 번째 버튼으로 이동            |
| Tab                    | 스낵바의 버튼 사이를 이동                 |
| Space, Enter           | 포커스한 버튼을 누름                      |
| Escape                 | 포커스가 스낵바 안에 있으면 스낵바를 닫음 |

## 스펙

Material 3가 규정하는 스낵바 명세입니다.

### 치수

| 요소                    | 크기                   |
| ----------------------- | ---------------------- |
| 높이                    | 한 줄 48px, 두 줄 68px |
| 모서리                  | 4px                    |
| 시작 쪽 여백            | 16px                   |
| 동작 버튼 뒤의 여백     | 8px                    |
| 닫기 아이콘             | 24px                   |
| 닫기 아이콘의 좌우 여백 | 12px                   |

메시지는 body-medium, 버튼의 텍스트는 label-large이며, 위계는 3단계입니다.

### 색상

| 요소                | 값                   |
| ------------------- | -------------------- |
| 배경                | `inverse-surface`    |
| 메시지, 닫기 아이콘 | `inverse-on-surface` |
| 동작 버튼           | `inverse-primary`    |

> **스펙과 다른 점.** 스펙은 모든 컴포넌트의 포커스 링에 `secondary`를 사용합니다. 스낵바의 어두운 배경에서는 잘 보이지 않으므로, Rio는 동작 버튼과 같은 `inverse-primary`를 사용합니다.

## 권장 사항

Material 3의 [스낵바 가이드라인](https://m3.material.io/components/snackbar/guidelines)이 권장하는 사용법입니다.

- 메시지는 되도록 한 줄로, 좁은 창에서도 두 줄을 넘지 않게 써 주세요.
- 메시지에 아이콘이나 링크를 넣지 마세요. 링크가 필요하다면 동작 버튼을 사용해 주세요.
- 사용자가 되돌릴 수 있는 일에는 "실행 취소" 버튼을 넣어 주세요.
- 꼭 필요한 기능을 스낵바로만 제공하지 마세요. 사용자의 결정이 필요하다면 [대화상자](./dialog.md)를 사용해 주세요.
- 자주 누르는 요소나 내비게이션을 가리지 않게 해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **너비**: 창의 가장자리에서 12px 떨어지고, 최대 600px입니다. 너비가 600px보다 좁은 창에서는 전체 너비를 채우고, 넓은 창에서는 메시지에 맞춥니다.
- **시간의 멈춤**: 마우스와 포커스 외에 페이지가 보이지 않는 동안에도 시간이 멈춥니다.
- **스크롤되는 요소**: 페이지와 함께 스크롤되는 FAB나 툴바는 피하지 않습니다.
- **밀도**: 상위 요소의 `--rio-density`가 스낵바의 버튼에는 적용되지 않습니다.
- **모션**: 스낵바는 80% 크기에서 커지며 나타나고, 작아지며 사라집니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 투명도만 바뀝니다.

## API

### `RioSnackbarHost`

`class` 등 나머지 속성은 스낵바를 담는 요소에 적용됩니다.

#### Props

| 이름       | 타입                                           | 기본값     | 설명                                                                         |
| ---------- | ---------------------------------------------- | ---------- | ---------------------------------------------------------------------------- |
| `align`    | `'center' \| 'start'`                          | `'center'` | 너비가 600px 이상인 창에서의 위치                                            |
| `offset`   | `number`                                       | `12`       | 스낵바 아래의 간격(px). 창의 아래쪽이나 스낵바가 피하는 요소에서부터의 거리. |
| `anchor`   | `string \| Element \| ComponentPublicInstance` | -          | 스낵바가 피할 요소. 선택자, 요소 또는 컴포넌트의 템플릿 ref.                 |
| `shortcut` | `string`                                       | -          | 스낵바의 버튼으로 포커스를 옮기는 단축키. `'Alt+G'`처럼 지정.                |
| `locale`   | `string`                                       | 앱 언어    | 닫기 버튼의 언어                                                             |
| `messages` | `Partial<SnackbarMessages>`                    | -          | 닫기 버튼의 [메시지](../intro/localization.md#messages)                      |

#### 슬롯

| 이름       | 값                                                                     | 설명                                                             |
| ---------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `default`  | -                                                                      | 앱의 내용. 안쪽의 컴포넌트에서 `useSnackbar()`를 사용할 수 있음. |
| `snackbar` | `{ snackbar: SnackbarEntry, action: () => void, dismiss: () => void }` | 직접 그린 스낵바                                                 |

### `useSnackbar()` {#use-snackbar}

가장 가까운 상위 `RioSnackbarHost`의 스낵바를 다루는 객체를 돌려줍니다. `RioSnackbarHost` 안쪽의 컴포넌트의 `setup`에서 호출해 주세요. `RioSnackbarHost`의 템플릿 ref도 같은 메서드를 제공합니다.

| 이름      | 타입                                                             | 설명                                               |
| --------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| `show`    | `(request: SnackbarRequest) => Promise<'action' \| 'dismissed'>` | 스낵바를 표시. 다른 스낵바가 있으면 차례를 기다림. |
| `dismiss` | `() => void`                                                     | 표시 중인 스낵바를 닫음.                           |

#### `SnackbarRequest`

| 이름              | 타입                                          | 기본값  | 설명                                                                                              |
| ----------------- | --------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `message`         | `string`                                      | (필수)  | 메시지                                                                                            |
| `action`          | `string`                                      | -       | 동작 버튼의 텍스트                                                                                |
| `dismissible`     | `boolean`                                     | `false` | 닫기 버튼을 표시                                                                                  |
| `actionOnNewLine` | `boolean`                                     | `false` | 버튼을 메시지 아래에 놓음.                                                                        |
| `duration`        | `'short' \| 'long' \| 'indefinite' \| number` | -       | 표시할 시간. 숫자는 밀리초. 지정하지 않으면 `action`이 있을 때 `'indefinite'`, 없을 때 `'short'`. |
| `signal`          | `AbortSignal`                                 | -       | 취소되면 스낵바를 닫거나 대기열에서 제거                                                          |

### `RioSnackbar`

`snackbar` 슬롯에서 사용하는 스낵바입니다. 표시하거나 사라지는 동작은 `RioSnackbarHost`가 맡습니다.

#### Props

| 이름              | 타입                        | 기본값  | 설명                                                    |
| ----------------- | --------------------------- | ------- | ------------------------------------------------------- |
| `message`         | `string`                    | -       | 메시지                                                  |
| `action`          | `string`                    | -       | 동작 버튼의 텍스트                                      |
| `dismissible`     | `boolean`                   | `false` | 닫기 버튼을 표시                                        |
| `actionOnNewLine` | `boolean`                   | `false` | 버튼을 메시지 아래에 놓음.                              |
| `locale`          | `string`                    | 앱 언어 | 닫기 버튼의 언어                                        |
| `messages`        | `Partial<SnackbarMessages>` | -       | 닫기 버튼의 [메시지](../intro/localization.md#messages) |

#### 이벤트

| 이름      | 값  | 설명                |
| --------- | --- | ------------------- |
| `action`  | -   | 동작 버튼을 누를 때 |
| `dismiss` | -   | 닫기 버튼을 누를 때 |

#### 슬롯

| 이름         | 설명                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| `default`    | `message` 대신 표시할 메시지                                                                                      |
| `close-icon` | 닫기 버튼의 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `close`로 등록한 아이콘을 사용. |

## 출처

- Material 3 스낵바: [스펙](https://m3.material.io/components/snackbar/specs), [가이드라인](https://m3.material.io/components/snackbar/guidelines), [접근성](https://m3.material.io/components/snackbar/accessibility)
- 표시 시간과 모션: Compose Material 3 [`SnackbarHost.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SnackbarHost.kt)
- 너비와 간격: Compose Material 3 [`Snackbar.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Snackbar.kt)
- 접근성: [WAI-ARIA `status`](https://www.w3.org/TR/wai-aria-1.2/#status)
