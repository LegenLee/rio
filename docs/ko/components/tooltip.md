<script setup>
import Plain from '/demos/components/tooltip/Plain.vue';
import Rich from '/demos/components/tooltip/Rich.vue';
import Persistent from '/demos/components/tooltip/Persistent.vue';
import Placement from '/demos/components/tooltip/Placement.vue';
</script>

# 툴팁

툴팁은 요소의 이름이나 설명을 요소 옆에 띄우는 데 사용됩니다.

## 기본 사용

`RioTooltip`으로 요소 하나를 감싸고 `text`에 내용을 지정합니다. 텍스트가 없는 아이콘 버튼의 이름을 보여 줄 때 주로 사용합니다.

<Demo><Plain /></Demo>

::: details
<<< @/demos/components/tooltip/Plain.vue
:::

툴팁은 아래와 같은 방법으로 나타납니다.

- 마우스를 0.5초 동안 올려 둘 때. 이미 다른 툴팁이 떠 있다면 바로 나타납니다.
- 키보드로 포커스할 때
- 터치로 0.5초 동안 누르고 있을 때. 이때는 요소가 눌리지 않습니다.

마우스와 포커스가 모두 떠나면 1.5초 뒤에 사라집니다.

::: warning
`RioTooltip`은 감싼 요소의 바깥에 `<span>` 요소를 더합니다. 레이아웃에는 영향을 주지 않지만, `.toolbar > button`처럼 하위 요소를 바로 가리키는 CSS 선택자는 감싼 요소를 찾지 못합니다.
:::

## 리치 툴팁 {#rich}

`variant="rich"`를 지정하면 여러 줄의 설명을 넣을 수 있습니다. `subhead`에는 제목을, `actions` 슬롯에는 텍스트 버튼을 두 개까지 넣을 수 있습니다.  
내용을 직접 그리려면 `text` 대신 `content` 슬롯을 사용해 주세요.

<Demo><Rich /></Demo>

::: details
<<< @/demos/components/tooltip/Rich.vue
:::

### 눌러서 열기 {#persistent}

`persistent`를 지정하면 마우스를 올릴 때가 아니라 요소를 누를 때 열립니다. 요소를 다시 누르거나 다른 곳을 누를 때까지 열려 있습니다.  
열림 상태는 `v-model:open`에 연결됩니다. 새로운 기능을 소개할 때처럼 앱에서 직접 열 수도 있습니다.

<Demo><Persistent /></Demo>

::: details
<<< @/demos/components/tooltip/Persistent.vue
:::

## 위치 {#placement}

`side`로 툴팁이 나타날 방향을, `align`으로 그 방향에서의 정렬을 정할 수 있습니다. 자리가 부족하면 반대쪽에 나타납니다.

<Demo><Placement /></Demo>

::: details
<<< @/demos/components/tooltip/Placement.vue
:::

기본 툴팁은 요소의 위쪽 가운데에, 리치 툴팁은 아래쪽에 시작 부분을 맞춰 나타납니다. [앱 바](./app-bar.md) 안의 기본 툴팁은 아래쪽에 나타납니다.  
요소와 툴팁 사이의 간격은 4px입니다. 텍스트처럼 경계가 보이지 않는 요소에는 `:offset="8"`을 지정해 주세요.

## 접근성 {#accessibility}

스크린 리더는 툴팁의 내용을 요소의 설명으로 읽습니다. 요소의 이름에 이미 같은 텍스트가 있으면 두 번 읽지 않도록 설명을 넣지 않습니다.

툴팁이 있어도 아이콘 버튼의 `label`은 반드시 지정해 주세요. 툴팁은 버튼의 이름이 되지 않습니다.

`actions`가 있는 리치 툴팁은 대화상자로 읽으며, `subhead`가 이름이 됩니다.

### 키보드

| 키           | 동작                                                                |
| ------------ | ------------------------------------------------------------------- |
| Tab          | 요소에 포커스하면 툴팁이 나타나고, 다시 누르면 툴팁의 버튼으로 이동 |
| Space, Enter | 포커스한 버튼을 누름. `persistent`에서는 툴팁을 열거나 닫음         |
| Escape       | 툴팁을 닫음(Rio의 선택)                                             |

## 스펙

Material 3가 규정하는 툴팁 명세입니다.

### 치수

| 요소          | 기본                        | 리치        |
| ------------- | --------------------------- | ----------- |
| 높이          | 24px                        | 내용에 맞춤 |
| 좌우 여백     | 8px                         | 16px        |
| 위쪽 여백     | -                           | 12px        |
| 아래쪽 여백   | -                           | 8px         |
| 모서리        | 4px                         | 12px        |
| 요소와의 간격 | 4px. 경계가 없는 요소는 8px | 4px         |
| 제목          | -                           | title-small |
| 텍스트        | body-small                  | body-medium |

리치 툴팁의 위계는 2단계입니다.

### 색상

| 요소   | 기본                 | 리치                 |
| ------ | -------------------- | -------------------- |
| 배경   | `inverse-surface`    | `surface-container`  |
| 텍스트 | `inverse-on-surface` | `on-surface-variant` |
| 제목   | -                    | `on-surface-variant` |
| 버튼   | -                    | `primary`            |

## 권장 사항

Material 3의 [툴팁 가이드라인](https://m3.material.io/components/tooltips/guidelines)이 권장하는 사용법입니다.

- 이미 텍스트가 있는 요소에는 기본 툴팁을 사용하지 마세요.
- 중요한 정보는 놓치기 쉬우니 툴팁에 넣지 말고 [대화상자](./dialog.md)를 사용해 주세요.
- 기본 툴팁은 한 줄로 짧게 써 주세요.
- 리치 툴팁의 제목은 한 줄로 쓰고, 버튼은 나란히 놓일 수 있게 짧게 써 주세요.
- 페이지를 열 때 자동으로 나타나는 리치 툴팁에는 제목을 넣어 주세요.
- 아이콘 버튼에는 `persistent`를 사용하지 마세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **한 번에 하나**: 툴팁이나 메뉴, 대화상자가 열리면 떠 있던 툴팁은 바로 닫힙니다.
- **누를 때**: 감싼 요소를 누르면 툴팁이 바로 닫힙니다.
- **마우스를 옮길 때**: 마우스를 툴팁 위로 옮겨도 닫히지 않아, 텍스트를 읽거나 버튼을 누를 수 있습니다.
- **너비**: 기본 툴팁은 최대 200px, 리치 툴팁은 최대 312px입니다. Material 3 디자인 키트를 따랐습니다.
- **클릭 이벤트**: 툴팁 안에서 일어난 클릭은 툴팁을 감싼 앱의 요소로 전달되지 않습니다.
- **모션**: 툴팁은 `fast-effects`로 투명도만 바뀌며 나타나고 사라집니다.

## API

### `RioTooltip`

`class` 등 나머지 속성은 요소와 툴팁을 감싼 `<span>` 요소에 적용됩니다.

#### Props

| 이름         | 타입                                    | 기본값    | 설명                                                                                   |
| ------------ | --------------------------------------- | --------- | -------------------------------------------------------------------------------------- |
| `text`       | `string`                                | -         | 툴팁의 텍스트                                                                          |
| `variant`    | `'plain' \| 'rich'`                     | `'plain'` | 툴팁의 종류                                                                            |
| `subhead`    | `string`                                | -         | 텍스트 위의 제목. 리치 툴팁만 해당.                                                    |
| `persistent` | `boolean`                               | `false`   | 요소를 눌러서 열고 닫음. 리치 툴팁만 해당.                                             |
| `open`       | `boolean`                               | `false`   | 열림 상태. `v-model:open`에 연결하지 않으면 툴팁이 값을 직접 관리.                     |
| `side`       | `'top' \| 'bottom' \| 'start' \| 'end'` | -         | 툴팁이 나타날 방향. 지정하지 않으면 기본 툴팁은 `'top'`, 리치 툴팁은 `'bottom'`.       |
| `align`      | `'start' \| 'center' \| 'end'`          | -         | `side` 방향에서의 정렬. 지정하지 않으면 기본 툴팁은 `'center'`, 리치 툴팁은 `'start'`. |
| `offset`     | `number`                                | `4`       | 요소와 툴팁 사이의 간격(px)                                                            |

#### 이벤트

| 이름          | 값        | 설명                        |
| ------------- | --------- | --------------------------- |
| `update:open` | `boolean` | 툴팁이 나타나거나 사라질 때 |

#### 슬롯

| 이름      | 설명                                       |
| --------- | ------------------------------------------ |
| `default` | 툴팁을 표시할 요소 하나                    |
| `content` | `text` 대신 표시할 내용                    |
| `actions` | 두 개까지의 텍스트 버튼. 리치 툴팁만 해당. |

## 출처

- Material 3 툴팁: [스펙](https://m3.material.io/components/tooltips/specs), [가이드라인](https://m3.material.io/components/tooltips/guidelines), [접근성](https://m3.material.io/components/tooltips/accessibility)
- 접근성: [WAI-ARIA 툴팁 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/), [WCAG 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
