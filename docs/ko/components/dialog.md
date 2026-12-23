<script setup>
import Basic from '/demos/components/dialog/Basic.vue';
import Icon from '/demos/components/dialog/Icon.vue';
import List from '/demos/components/dialog/List.vue';
import KeepOpen from '/demos/components/dialog/KeepOpen.vue';
import FullScreen from '/demos/components/dialog/FullScreen.vue';
import Adaptive from '/demos/components/dialog/Adaptive.vue';
</script>

# 대화상자

대화상자는 중요한 정보를 알리거나 결정을 요청하기 위해 페이지 위에 띄우는 데 사용됩니다. 대화상자가 열려 있는 동안에는 페이지의 다른 요소를 사용할 수 없습니다.

## 기본 사용

대화상자의 열림 상태는 `v-model:open`에 연결됩니다.  
`headline`에는 제목을, 기본 슬롯에는 내용을, `actions` 슬롯에는 버튼을 두 개까지 넣습니다. 버튼은 취소하는 버튼을 먼저, 확인하는 버튼을 나중에 넣어 주세요.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/dialog/Basic.vue
:::

버튼은 대화상자를 자동으로 닫지 않습니다. 버튼의 `click` 이벤트에서 `open`을 `false`로 바꿔 주세요.

::: info
대화상자의 내용은 열려 있는 동안에만 렌더링됩니다. 대화상자를 닫아도 유지해야 하는 값은 대화상자 바깥에 저장해 주세요.
:::

## 아이콘 {#icon}

`icon` 슬롯을 채우면 제목 위에 아이콘을 표시하고, 아이콘과 제목을 가운데로 정렬합니다.

<Demo><Icon /></Demo>

::: details
<<< @/demos/components/dialog/Icon.vue
:::

## 긴 내용 {#scroll}

내용이 길면 제목과 버튼은 고정되고 내용만 스크롤됩니다. 가려진 내용이 있는 쪽에는 구분선을 표시합니다.

<Demo><List /></Demo>

::: details
<<< @/demos/components/dialog/List.vue
:::

## 닫기 전에 확인 {#cancel}

사용자가 Escape를 누르거나 대화상자의 바깥을 누르면 `cancel` 이벤트가 발생한 뒤 대화상자가 닫힙니다. 이벤트의 `preventDefault()`를 호출하면 대화상자가 닫히지 않습니다.  
아래 예시에서는 이름을 바꾸면 버튼으로만 대화상자를 닫을 수 있습니다.

<Demo><KeepOpen /></Demo>

::: details
<<< @/demos/components/dialog/KeepOpen.vue
:::

이벤트의 `reason`으로 어떤 방법으로 닫으려 했는지 알 수 있습니다.

- `escape`: Escape를 누름
- `scrim`: 대화상자의 바깥을 누름
- `button`: 대화상자가 그린 닫기 버튼이나 취소 버튼을 누름

## 전체 화면 {#full-screen}

입력할 내용이 많다면 `variant="full-screen"`으로 창 전체를 채울 수 있습니다. 닫기 버튼과 제목, `actions` 슬롯의 버튼은 위쪽에 놓입니다.  
닫기 버튼은 대화상자가 직접 그리니, `actions` 슬롯에는 확인하는 버튼만 넣어 주세요.

<Demo><FullScreen /></Demo>

::: details
<<< @/demos/components/dialog/FullScreen.vue
:::

예시처럼 입력한 내용이 있을 때 닫으려고 하면 다른 대화상자를 열어 확인받을 수 있습니다.

::: info
닫기 버튼의 아이콘은 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `close`로 등록하거나 `close-icon` 슬롯에 넣어 주세요.
:::

### 창의 너비에 맞추기 {#adaptive}

`variant="adaptive"`를 지정하면 창의 너비가 600px보다 좁을 때는 전체 화면으로, 넓을 때는 일반 대화상자로 표시합니다. 일반 대화상자일 때는 닫기 버튼 대신 취소 버튼을 `actions` 앞에 그립니다.  
창의 너비를 바꿔 예시에서 직접 확인하실 수 있습니다.

<Demo><Adaptive /></Demo>

::: details
<<< @/demos/components/dialog/Adaptive.vue
:::

## 접근성 {#accessibility}

스크린 리더는 `headline`을 대화상자의 이름으로 읽습니다. 제목이 없는 대화상자에는 `aria-label`로 이름을 지정해 주세요.

일반 대화상자는 응답이 필요한 알림(`alertdialog`)으로 읽으며, 이름과 함께 내용도 읽습니다. 목록이나 입력란을 넣은 대화상자에는 `role="dialog"`를 지정해 주세요. 전체 화면 대화상자는 기본값이 `dialog`입니다.

대화상자가 열리면 첫 번째로 포커스할 수 있는 요소에 포커스를 두고, 닫히면 원래 있던 요소로 포커스를 되돌립니다. 다른 요소에 포커스를 두려면 그 요소에 `autofocus`를 지정해 주세요.

### 키보드

| 키           | 동작                                                              |
| ------------ | ----------------------------------------------------------------- |
| Tab          | 대화상자 안의 요소 사이를 이동. 마지막 요소의 다음은 첫 번째 요소 |
| Shift + Tab  | 대화상자 안의 요소 사이를 거꾸로 이동                             |
| Space, Enter | 포커스한 버튼을 누름                                              |
| Escape       | 대화상자를 닫음                                                   |

내용이 스크롤되는데 그 안에 포커스할 수 있는 요소가 없으면, 키보드로 스크롤할 수 있도록 내용이 포커스를 받습니다(Rio의 선택).

## 스펙

Material 3가 규정하는 대화상자 명세입니다.

### 치수

| 요소               | 일반           | 전체 화면   |
| ------------------ | -------------- | ----------- |
| 너비               | 280~560px      | 창의 너비   |
| 모서리             | 28px           | 0px         |
| 여백               | 24px           | 24px        |
| 위쪽 영역의 높이   | -              | 56px        |
| 아이콘             | 24px           | 24px        |
| 아이콘과 제목 사이 | 16px           | -           |
| 제목과 내용 사이   | 16px           | -           |
| 내용과 버튼 사이   | 24px           | -           |
| 버튼 사이          | 8px            | 8px         |
| 제목 타입 스케일   | headline-small | title-large |

내용은 body-medium입니다.

> **스펙과 다른 점.** 스펙의 치수에서는 전체 화면 대화상자의 최대 너비가 560px이지만, 가이드라인에서는 화면 전체를 채웁니다. Rio는 가이드라인에 따라 창의 너비와 관계없이 전체를 채웁니다. 넓은 창에서도 사용한다면 `adaptive`를 지정해 주세요.

### 색상

| 요소                      | 일반                     | 전체 화면            |
| ------------------------- | ------------------------ | -------------------- |
| 배경                      | `surface-container-high` | `surface`            |
| 스크롤했을 때의 위쪽 영역 | -                        | `surface-container`  |
| 아이콘                    | `secondary`              | `on-surface`         |
| 제목                      | `on-surface`             | `on-surface`         |
| 내용                      | `on-surface-variant`     | `on-surface-variant` |
| 구분선                    | `outline`                | -                    |

일반 대화상자의 위계는 3단계, 전체 화면 대화상자의 위계는 0단계입니다.

## 권장 사항

Material 3의 [대화상자 가이드라인](https://m3.material.io/components/dialogs/guidelines)이 권장하는 사용법입니다.

- 대화상자는 하던 일을 중단시키므로 꼭 필요할 때만 사용해 주세요. 덜 중요한 정보에는 [스낵바](./snackbar.md)를 사용해 주세요.
- 제목은 짧고 분명한 문장이나 질문으로 써 주세요. "정말인가요?"처럼 모호한 문구나 "경고!" 같은 문구는 피해 주세요.
- 버튼은 두 개까지만 넣고, "자세히 알아보기"처럼 대화상자를 벗어나는 버튼은 넣지 마세요.
- 선택이 필요한 대화상자에서는 사용자가 선택할 때까지 확인하는 버튼을 비활성화해 주세요. 취소하는 버튼은 비활성화하지 마세요.
- 전체 화면은 좁은 창에서만 사용하고, 제목은 잘리지 않도록 짧게 써 주세요.
- 전체 화면 대화상자에 저장하지 않은 내용이 있다면, 닫기 전에 일반 대화상자로 확인받아 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **버튼의 배치**: 버튼이 한 줄에 들어가지 않으면 세로로 쌓으며, 확인하는 버튼이 위에 놓입니다.
- **페이지의 스크롤**: 대화상자가 열려 있는 동안에는 뒤의 페이지가 스크롤되지 않습니다.
- **클릭 이벤트**: 대화상자 안에서 일어난 클릭은 대화상자를 감싼 앱의 요소로 전달되지 않습니다. 카드 안에 대화상자를 넣어도 카드가 함께 눌리지 않습니다.
- **밀도**: 상위 요소의 `--rio-density`가 대화상자 안의 컴포넌트에는 적용되지 않습니다.
- **`adaptive`의 전환**: 열려 있는 동안 창의 너비가 바뀌어도 입력한 값과 포커스는 유지됩니다. `actions` 슬롯의 버튼은 위치가 바뀌면서 새로 그려집니다.
- **모션**: 일반 대화상자는 위에서 아래로 펼쳐지고, 전체 화면 대화상자는 아래에서 48px 올라오며 나타납니다. [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 투명도만 바뀝니다.

## API

### `RioDialog`

`class`, `aria-label` 등 나머지 속성은 대화상자의 루트 요소인 `<dialog>`에 적용됩니다.

#### Props

| 이름       | 타입                                     | 기본값    | 설명                                                                                       |
| ---------- | ---------------------------------------- | --------- | ------------------------------------------------------------------------------------------ |
| `open`     | `boolean`                                | `false`   | 열림 상태. `v-model:open`에 연결하지 않으면 대화상자가 값을 직접 관리.                     |
| `variant`  | `'basic' \| 'full-screen' \| 'adaptive'` | `'basic'` | 대화상자의 형태                                                                            |
| `headline` | `string`                                 | -         | 제목이자 스크린 리더가 읽는 이름                                                           |
| `role`     | `'alertdialog' \| 'dialog'`              | -         | 대화상자의 역할. 지정하지 않으면 `'basic'`에서는 `'alertdialog'`, 나머지에서는 `'dialog'`. |
| `locale`   | `string`                                 | 앱 언어   | 닫기 버튼과 취소 버튼의 언어                                                               |
| `messages` | `Partial<DialogMessages>`                | -         | 닫기 버튼과 취소 버튼의 [메시지](../intro/localization.md#messages)                        |

#### 이벤트

| 이름          | 값                  | 설명                                                                                                            |
| ------------- | ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `update:open` | `boolean`           | 사용자가 대화상자를 닫을 때                                                                                     |
| `cancel`      | `DialogCancelEvent` | 사용자가 Escape, 바깥 누르기, 닫기 버튼, 취소 버튼으로 닫으려 할 때. `preventDefault()`를 호출하면 닫히지 않음. |

#### 슬롯

| 이름         | 설명                                                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `default`    | 대화상자의 내용. 넘치면 스크롤.                                                                                             |
| `icon`       | 제목 위의 아이콘. 스크린 리더는 읽지 않음. 전체 화면에서는 표시하지 않음.                                                   |
| `actions`    | 두 개까지의 버튼. `'full-screen'`과 `'adaptive'`에서는 확인하는 버튼만 넣음.                                                |
| `close-icon` | 전체 화면의 닫기 버튼 아이콘. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `close`로 등록한 아이콘을 사용. |

## 출처

- Material 3 대화상자: [스펙](https://m3.material.io/components/dialogs/specs), [가이드라인](https://m3.material.io/components/dialogs/guidelines), [접근성](https://m3.material.io/components/dialogs/accessibility)
- 바깥을 눌러 닫기와 모션: [Material Web `md-dialog`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/dialog/internal)
- 접근성: [WAI-ARIA 대화상자 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [WAI-ARIA 알림 대화상자 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)
