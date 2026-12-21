# 스위치

스위치는 설정 하나를 켜고 끕니다. 바꾼 값이 저장하지 않아도 바로 적용되는 설정에 씁니다.

<script setup>
import Basic from '/demos/components/switch/Basic.vue';
import Colors from '/demos/components/switch/Colors.vue';
import Disabled from '/demos/components/switch/Disabled.vue';
import Form from '/demos/components/switch/Form.vue';
import Icons from '/demos/components/switch/Icons.vue';
</script>

## 기본 사용

`RioSwitch`는 켜짐 여부를 `v-model`로 묶습니다. 스위치와 설명 글을 `<label>`로 감싸면 글이 스위치의 접근 가능한 이름이 되고, 글을 눌러도 스위치가 바뀝니다. `<label for>`로 스위치의 `id`를 가리켜도 같습니다.

터치스크린이나 펜으로는 핸들을 끌어서 바꿀 수도 있습니다.

<Demo><Basic /></Demo>

::: details 코드
<<< @/demos/components/switch/Basic.vue
:::

`v-model`로 묶지 않으면 스위치가 자신의 값을 직접 기억합니다.

## 아이콘

`selected-icon` 슬롯은 켜졌을 때, `unselected-icon` 슬롯은 꺼졌을 때 핸들 안에 아이콘을 그립니다. 켜졌을 때만 아이콘을 보이려면 `selected-icon`만 채워 주세요. 아이콘이 보이는 동안에는 꺼진 핸들도 16px에서 24px로 커집니다.

Rio는 아이콘을 포함하지 않으므로 앱의 아이콘을 넣어야 합니다. 자세한 내용은 [사용자 지정](../intro/customization.md#icons)을 확인해 주세요.

<Demo><Icons /></Demo>

::: details 코드
<<< @/demos/components/switch/Icons.vue
:::

## 색상

`color`로 켜진 스위치의 primary를 테마의 다른 색상으로 바꿉니다. `'secondary'`, `'tertiary'`, `'error'`, 또는 테마에 추가한 사용자 색상의 이름을 받습니다. 아래 예제의 `'success'`는 이 문서의 테마에 추가한 사용자 색상입니다. 사용자 색상은 [사용자 지정](../intro/customization.md#adding-custom-colors)을 확인해 주세요.

꺼진 스위치는 `color`와 관계없이 같은 색상을 씁니다. 테마에 없는 이름이면 primary를 씁니다.

<Demo><Colors /></Demo>

::: details 코드
<<< @/demos/components/switch/Colors.vue
:::

## 비활성화

`disabled`는 네이티브 비활성화로, 포커스도 받지 않습니다. `soft-disabled`는 비활성화된 모습이지만 Tab으로 포커스를 받으므로, 왜 쓸 수 없는지 툴팁 등으로 알려 줄 수 있습니다. 누르거나 끌어도 바뀌지 않습니다.

<Demo><Disabled /></Demo>

::: details 코드
<<< @/demos/components/switch/Disabled.vue
:::

## 폼에서 사용

스위치 안에는 `role="switch"`인 네이티브 체크박스가 있어, 스위치가 폼과 함께 제출됩니다. 켜져 있으면 `name`으로 `value`(기본값 `on`)를 보내고, 꺼져 있으면 아무것도 보내지 않습니다. `required`면 켤 때까지 폼이 유효하지 않습니다.

<Demo><Form /></Demo>

::: details 코드
<<< @/demos/components/switch/Form.vue
:::

::: info
폼을 초기화(`reset`)해도 스위치의 값은 바뀌지 않습니다. 초기화할 때는 앱에서 `v-model`의 값을 바꿔 주세요.
:::

## 스펙

Material 3 스펙의 값입니다.

### 구성과 치수

| 구성 요소   | 속성                        | 값                            |
| ----------- | --------------------------- | ----------------------------- |
| 트랙        | 크기                        | 52 × 32px, 완전히 둥근 모서리 |
|             | 외곽선 두께                 | 2px                           |
| 핸들        | 꺼짐                        | 16px                          |
|             | 켜짐, 또는 아이콘이 있을 때 | 24px                          |
|             | 누름                        | 28px                          |
|             | 모양                        | 완전히 둥근 모서리            |
| 아이콘      | 크기                        | 16px                          |
| 상태 레이어 | 크기                        | 핸들을 둘러싼 지름 40px의 원  |
| 터치 영역   | 크기                        | 48px                          |

- 구성은 아이콘 없음, 켜졌을 때만 아이콘, 두 상태 모두 아이콘의 세 가지입니다.
- 스펙 페이지의 핸들 토큰 중 20px 핸들 크기, 핸들 위계, 핸들 그림자 색상은 지원 중단 표시가 있고 치수 표에도 없습니다. Rio는 이 토큰을 쓰지 않습니다.

### 색상

| 부분                           | 꺼짐                        | 켜짐                |
| ------------------------------ | --------------------------- | ------------------- |
| 트랙                           | `surface-container-highest` | `primary`           |
| 트랙 외곽선                    | `outline`                   | -                   |
| 핸들                           | `outline`                   | `on-primary`        |
| 호버, 포커스, 누름 상태의 핸들 | `on-surface-variant`        | `primary-container` |
| 아이콘                         | `surface-container-highest` | `primary`           |
| 상태 레이어                    | `on-surface`                | `primary`           |

- 상태 레이어의 불투명도는 시스템 값(호버 8%, 포커스와 누름 10%)입니다.
- 비활성화된 트랙은 불투명도 12%입니다(켜짐은 `on-surface`, 꺼짐은 `surface-container-highest`와 `on-surface` 외곽선). 꺼진 핸들은 `on-surface` 38%, 켜진 핸들은 불투명한 `surface`이며, 아이콘은 38%입니다.
- 옆의 레이블 글은 `on-surface`입니다.

### 동작과 접근성

- 바꾸면 핸들이 트랙의 반대쪽 끝으로 미끄러지며 크기가 바뀝니다. 스위치의 효과는 저장하지 않아도 바로 시작되어야 합니다.
- **터치**: 탭하거나 끕니다. 탭하거나 끌면 핸들이 커집니다.
- **커서**: 호버하면 상태 레이어가 보이고, 클릭하면 핸들이 커집니다.
- **키보드**: Tab으로 포커스를 옮기고, Space나 Enter로 바꿉니다.
- 접근 가능한 이름은 옆의 레이블 글에서 옵니다.

## 권장 사항

[m3.material.io](https://m3.material.io/components/switch/guidelines)의 가이드입니다.

- 바로 적용되는 독립된 켜기/끄기 설정에 스위치를 씁니다. 저장해야 적용되는 선택지에는 체크박스, 목록에서 하나를 고를 때는 라디오 버튼, 서로 반대되는 선택지에는 연결된 버튼 그룹을 씁니다.
- 스위치에는 켜졌을 때 무엇을 하는지 설명하는 레이블을 항상 함께 둡니다. 스위치 안에 글을 넣지 않습니다.
- 핸들의 아이콘은 체크와 X처럼 상태를 분명하게 보여야 합니다.
- 밀도는 기본으로 적용하지 않습니다. 터치 영역이 48 × 48px보다 작아지기 때문입니다.

## Rio에서

Rio가 스펙 위에 정한 것과 그 이유입니다.

### 네이티브 체크박스

`<input type="checkbox" role="switch">`가 투명하게 트랙 위부터 48px 터치 영역까지 덮어, 누르기와 포커스, 폼 제출을 맡습니다(Rio의 선택). 체크박스의 체크 여부는 스위치의 값을 따릅니다.

- Space는 브라우저가 처리합니다. 스펙의 키보드 표에 있는 Enter는 Rio가 처리하며, 폼을 제출하지 않고, 누르고 있어도 Space처럼 한 번만 바뀝니다.
- Alt, Ctrl, Meta와 함께 누른 Enter나 앱이 이미 처리한(`preventDefault`) Enter는 앱과 브라우저에 맡깁니다(Rio의 선택).

### 터치 영역에 맞춘 배치

스위치는 48px 높이의 자리를 차지하고, 트랙은 그 가운데에서 위아래로 8px씩 여백을 둡니다(Rio의 선택: Compose의 스위치는 공개 API인 [`Modifier.minimumInteractiveComponentSize()`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/InteractiveComponentSize.kt#L46-L72)를 [공개되지 않은 코드](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Switch.kt#L137-L177)에서 씁니다). 체크박스와 같은 방식으로, 스위치를 바로 쌓아도 터치 영역이 겹치지 않으며 앱의 여백은 이 자리 바깥에 붙습니다.

`--rio-target-size`로 터치 영역과 자리의 크기(기본 48px)를 바꿀 수 있습니다. `0`이면 트랙 크기로 배치되므로, 리스트 항목처럼 주변 요소가 누르기를 받을 때 씁니다.

### 밀도

`density`(`0`~`-3`)는 한 단계마다 자리와 터치 영역, 핸들의 상태 원을 4px씩 줄이고, `-2`(자리 40px, 상태 원 32px)에서 멈춥니다(Rio의 선택). 누른 핸들(28px) 둘레에 상태 원이 보이도록 하기 위해서입니다. 트랙의 52 × 32px는 그대로입니다. `density`가 없으면 주변의 `--rio-density`를 따릅니다.

### 끌기

- 터치와 펜은 핸들을 끌고, 마우스는 클릭합니다. 스펙이 나열한 입력 방식 그대로입니다.
- 포인터가 8px을 움직여야 끌기가 시작되므로, 짧은 터치는 탭으로 남습니다.
- 끄는 동안 핸들은 트랙 안에서 손가락을 따라가고, 누른 크기로 커집니다.
- 놓을 때 초당 300px보다 빠르게 튕기면 향하던 쪽으로, 아니면 핸들의 중심이 있는 쪽으로 갑니다. 스프링은 손가락의 속도로 시작합니다.
- 끌기 뒤에 브라우저가 보내는 클릭은 무시하므로, 한 번 끌어서 두 번 바뀌지 않습니다.
- 스위치는 `touch-action: pan-y`이므로 가로로 끌면 스위치가, 세로로 끌면 페이지가 움직입니다. 브라우저가 스크롤을 시작하면 끌기는 취소되고 핸들은 제자리로 돌아갑니다.
- 오른쪽에서 왼쪽으로 쓰는 레이아웃에서는 끄는 방향도 뒤집힙니다.
- Flutter의 스위치도 끌기를 지원합니다. Compose와 Material Web의 스위치는 지원하지 않습니다.

### 모션

- 핸들의 위치와 크기는 `fast-spatial` 스프링으로 움직입니다. 바꾸면 조금 지나쳤다가 자리를 잡고, 누르면 핸들이 28px로 커집니다. 스프링은 [스프링 애니메이션](../styles/spring-animation.md#motion-tokens)을 확인해 주세요.
- 색상은 `fast-effects` 곡선으로 바뀝니다.
- [모션 줄이기](../styles/spring-animation.md#reduced-motion)를 켜면 핸들은 바로 제자리로 가고, 색상은 그대로 바뀝니다.

### 리플과 상태 레이어

누르기는 트랙 전체에서 받지만, 리플과 상태 레이어는 핸들을 둘러싼 40px 원(밀도에 따라 더 작은 원) 안에 그립니다.

### 소프트 비활성화

> **스펙과 다른 점.** 스펙은 비활성화된 컴포넌트가 포커스를 받지 않는다고 합니다. Rio의 `softDisabled`는 비활성화된 모습으로 포커스를 받고, 누르기와 끌기는 JavaScript에서 막습니다. 쓸 수 없는 컨트롤도 키보드와 스크린 리더로 찾고, 왜 쓸 수 없는지 알 수 있도록 하기 위해서입니다. 스펙대로의 동작은 `disabled`입니다.

## API

### `RioSwitch`

#### Props

| Prop                    | 타입                  | 기본값                 | 설명                                                                                 |
| ----------------------- | --------------------- | ---------------------- | ------------------------------------------------------------------------------------ |
| `modelValue`(`v-model`) | `boolean`             | `false`                | 켜짐 여부. 묶지 않으면 스위치가 직접 기억함.                                         |
| `color`                 | `AccentColor`         | primary                | 켜진 스위치의 색상. `'secondary'`, `'tertiary'`, `'error'`, 또는 사용자 색상의 이름. |
| `density`               | `0 \| -1 \| -2 \| -3` | 주변의 `--rio-density` | 밀도. 한 단계마다 자리와 터치 영역, 상태 원을 4px씩 줄이며 `-2`에서 멈춤.            |
| `disabled`              | `boolean`             | `false`                | 네이티브 비활성화. 포커스를 받지 않음.                                               |
| `softDisabled`          | `boolean`             | `false`                | 비활성화된 모습이지만 포커스를 받음. 누르기와 끌기는 막힘.                           |

#### 이벤트

| 이벤트              | 인자      | 설명                      |
| ------------------- | --------- | ------------------------- |
| `update:modelValue` | `boolean` | 켜거나 끌 때 새 값을 보냄 |

#### 슬롯

| 슬롯              | 설명                                                |
| ----------------- | --------------------------------------------------- |
| `selected-icon`   | 켜졌을 때 핸들 안의 아이콘. 보조 기술에서는 숨겨짐. |
| `unselected-icon` | 꺼졌을 때 핸들 안의 아이콘. 보조 기술에서는 숨겨짐. |

#### 속성

`class`와 `style`은 스위치 전체(루트)에, 나머지 속성과 리스너는 안의 체크박스에 붙습니다. `id`, `name`, `value`(기본값 `on`), `required`, `form`, `aria-label` 등은 체크박스에 그대로 들어갑니다.

#### CSS 변수

| 변수                | 기본값 | 설명                                                          |
| ------------------- | ------ | ------------------------------------------------------------- |
| `--rio-target-size` | `48px` | 터치 영역과 스위치가 차지하는 자리의 높이. `0`이면 트랙 크기. |
| `--rio-density`     | `0`    | 주변 컴포넌트에서 이어받는 밀도. `density` prop이 우선함.     |

## 출처

- [M3 Switch – Specs](https://m3.material.io/components/switch/specs) (토큰 표는 펼친 형태로 읽음)
- [M3 Switch – Guidelines](https://m3.material.io/components/switch/guidelines)
- [M3 Switch – Accessibility](https://m3.material.io/components/switch/accessibility)
- [Material Web `_md-comp-switch.scss` @ d872455](https://github.com/material-components/material-web/blob/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass/_md-comp-switch.scss) (Material 3 v34.0.21): 치수와 색상의 값. 스펙의 치수 표, 토큰 표와 같습니다.
- 구현 참고(스펙 아님): [Material Web `switch/internal/switch.ts`](https://github.com/material-components/material-web/blob/d872455c4be56022da2095349b30ef46e0b55bc3/switch/internal/switch.ts)(`role="switch"`인 체크박스, `icons`와 `showOnlySelectedIcon`), [Flutter `switch.dart`](https://github.com/flutter/flutter/blob/master/packages/flutter/lib/src/material/switch.dart)(끌기), [Compose `Switch.kt` @ 079e2e3](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Switch.kt)(`thumbContent`, `toggleable`)
