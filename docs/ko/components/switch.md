<script setup>
import Basic from '/demos/components/switch/Basic.vue';
import Icons from '/demos/components/switch/Icons.vue';
import Colors from '/demos/components/switch/Colors.vue';
import Disabled from '/demos/components/switch/Disabled.vue';
import Form from '/demos/components/switch/Form.vue';
</script>

# 스위치

스위치는 Wi-Fi나 알림처럼 바꾸는 즉시 적용되는 설정 하나를 토글(켰다 끄기)하는 데 사용됩니다.

## 기본 사용

켜짐 여부는 `v-model`에 연결됩니다.  
스위치와 텍스트를 `<label>` 요소로 감싸면 텍스트를 눌러도 스위치가 바뀝니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/switch/Basic.vue
:::

## 아이콘

`selected-icon` 슬롯은 켜졌을 때, `unselected-icon` 슬롯은 꺼졌을 때 핸들에 들어갈 아이콘입니다.  
둘 중 하나만 채우면 그 상태에서만 아이콘이 보입니다.

<Demo><Icons /></Demo>

::: details
<<< @/demos/components/switch/Icons.vue
:::

앱에서 사용할 아이콘을 설정하는 방법은 [사용자 지정](../intro/customization.md#icons)을 확인해 주세요.

## 색상

`color`로 켜진 스위치의 색상을 바꿀 수 있습니다.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/switch/Colors.vue
:::

:::info
예시의 `success`는 문서 페이지에서 별도로 테마에 추가한 색상입니다. 색상을 추가하는 방법은 [사용자 지정](../intro/customization.md#adding-custom-colors)을 확인해 주세요.
:::

## 비활성화

스위치를 비활성화하는 방법은 아래의 두 가지를 제공합니다.

- `disabled`: 포커스를 받지 않고, 폼에 값을 제출하지 않습니다.
- `soft-disabled`: 바꿀 수는 없지만 포커스를 받고, 켜져 있으면 폼에 값을 제출합니다. 스위치가 비활성화된 이유를 툴팁 등으로 알려 줄 때 사용할 수 있습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/switch/Disabled.vue
:::

## 폼에서 사용

스위치는 HTML 체크박스처럼 폼에 제출됩니다.  
켜져 있으면 `name`에 지정한 이름으로 `value`(기본값 `on`)를 제출하고, 꺼져 있으면 제출하지 않습니다. `required`를 지정하면 스위치를 켜야 폼을 제출할 수 있습니다.

<Demo><Form /></Demo>

::: details
<<< @/demos/components/switch/Form.vue
:::

::: info
폼을 초기화해도 스위치의 값은 바뀌지 않습니다. 폼의 `reset` 이벤트에서 `v-model`에 연결된 값을 직접 되돌려 주세요.
:::

## 크기와 밀도 {#size-and-density}

트랙의 크기는 가로 52px, 세로 32px이지만, 스위치는 터치 영역 48px 높이를 차지합니다.  
데스크톱의 설정 화면처럼 내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 터치 영역의 높이를 줄일 수 있습니다.

| `density`  | 높이 | 상태 레이어의 지름 |
| ---------- | ---- | ------------------ |
| `0`        | 48px | 40px               |
| `-1`       | 44px | 36px               |
| `-2`, `-3` | 40px | 32px               |

스위치를 감싼 요소가 누르기를 대신 받는다면 `--rio-target-size`를 `0px`로 지정해 트랙 크기로 배치할 수 있습니다. 항목을 선택하는 `RioList`에서는 자동으로 적용됩니다.

## 접근성 {#accessibility}

스크린 리더는 스위치를 감싼 `<label>`의 텍스트를 스위치의 이름으로 읽습니다. 텍스트 없이 스위치만 둘 때는 `aria-label`로 이름을 지정해 주세요.

```vue
<RioSwitch v-model="wifi" aria-label="Wi-Fi" />
```

> **스펙과 다른 점.** Material 3는 비활성화된 컴포넌트가 포커스를 받지 않는다고 설명합니다. 그러나 `soft-disabled`는 키보드와 스크린 리더 사용자도 쓸 수 없는 스위치가 있다는 것을 알 수 있도록 포커스를 받습니다. 스펙을 따르려면 `disabled`를 사용해 주세요.

### 키보드

| 키           | 동작                   |
| ------------ | ---------------------- |
| Tab          | 스위치로 포커스를 이동 |
| Space, Enter | 스위치를 바꿈          |

폼 안에서 Enter를 눌러도 폼을 제출하지 않고 스위치만 바꿉니다(Rio의 선택).

## 스펙

Material 3가 규정하는 스위치 명세입니다.

### 치수

| 요소        | 상태                   | 크기      |
| ----------- | ---------------------- | --------- |
| 트랙        | -                      | 52 × 32px |
| 트랙 외곽선 | -                      | 2px       |
| 핸들        | 꺼짐                   | 16px      |
|             | 켜짐, 아이콘이 있을 때 | 24px      |
|             | 누르거나 끌 때         | 28px      |
| 아이콘      | -                      | 16px      |
| 상태 레이어 | 호버, 포커스, 누름     | 40px      |
| 터치 영역   | -                      | 48px      |

### 색상

| 요소                     | 꺼짐                        | 켜짐                |
| ------------------------ | --------------------------- | ------------------- |
| 트랙                     | `surface-container-highest` | `primary`           |
| 트랙 외곽선              | `outline`                   | -                   |
| 핸들                     | `outline`                   | `on-primary`        |
| 핸들(호버, 포커스, 누름) | `on-surface-variant`        | `primary-container` |
| 아이콘                   | `surface-container-highest` | `primary`           |
| 상태 레이어              | `on-surface`                | `primary`           |

비활성화된 스위치의 색상은 아래와 같습니다.

| 요소        | 꺼짐                            | 켜짐             |
| ----------- | ------------------------------- | ---------------- |
| 트랙        | `surface-container-highest` 12% | `on-surface` 12% |
| 트랙 외곽선 | `on-surface` 12%                | -                |
| 핸들        | `on-surface` 38%                | `surface`        |
| 아이콘      | `surface-container-highest` 38% | `on-surface` 38% |

### 조작

| 입력   | 동작                        |
| ------ | --------------------------- |
| 터치   | 누르거나 핸들을 끌어서 바꿈 |
| 마우스 | 클릭하여 바꿈               |

## 권장 사항

Material 3의 [스위치 가이드라인](https://m3.material.io/components/switch/guidelines)이 권장하는 사용법입니다.

- 저장 버튼을 눌러야 적용되는 선택지에는 체크박스를, 여러 선택지 중 하나를 고를 때는 라디오 버튼을 사용해 주세요.
- 켜졌을 때 무엇을 하는지 설명하는 텍스트를 스위치 옆에 두세요. 스위치 안에는 텍스트를 넣지 마세요.
- 아이콘은 체크와 X처럼 켜짐과 꺼짐이 분명히 드러나는 것을 사용해 주세요.
- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.

## Rio에서

스펙이 정하지 않은 동작은 Rio에서 임의로 구현했으며, 내용은 아래와 같습니다.

- **배치**: 스위치를 위아래로 붙여 놓아도 터치 영역이 겹치지 않도록, 트랙이 아닌 터치 영역의 높이로 배치합니다. 체크박스와 라디오 버튼도 같습니다.
- **밀도**: `-3`에서는 상태 레이어가 누른 핸들(28px)에 가려지므로 `-2`까지만 줄입니다.
- **끌기**: 핸들을 놓으면 가까운 쪽으로, 빠르게 튕기면 튕긴 쪽으로 움직입니다. 펜도 터치처럼 끌 수 있습니다.
- **모션**: 핸들은 `fast-spatial` 스프링으로 움직이며, [모션 줄이기](../styles/spring-animation.md#reduced-motion) 설정이 켜져 있으면 바로 바뀝니다.

## API

### `RioSwitch`

`class`와 `style`은 스위치의 루트 요소에, `id`, `name`, `aria-label` 등 나머지 속성과 이벤트 리스너는 내부의 `<input>`에 적용됩니다.

#### Props

| 이름           | 타입                  | 기본값      | 설명                                                                                                                 |
| -------------- | --------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------- |
| `modelValue`   | `boolean`             | `false`     | 켜짐 여부. `v-model`에 연결하지 않으면 스위치가 값을 직접 관리.                                                      |
| `color`        | `AccentColor`         | `'primary'` | 켜졌을 때의 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |
| `density`      | `0 \| -1 \| -2 \| -3` | -           | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                            |
| `disabled`     | `boolean`             | `false`     | 비활성화                                                                                                             |
| `softDisabled` | `boolean`             | `false`     | 포커스를 받을 수 있는 비활성화                                                                                       |

#### 이벤트

| 이름                | 값        | 설명                      |
| ------------------- | --------- | ------------------------- |
| `update:modelValue` | `boolean` | 사용자가 스위치를 바꿀 때 |

#### 슬롯

| 이름              | 설명                                         |
| ----------------- | -------------------------------------------- |
| `selected-icon`   | 켜졌을 때의 아이콘. 스크린 리더는 읽지 않음. |
| `unselected-icon` | 꺼졌을 때의 아이콘. 스크린 리더는 읽지 않음. |

#### CSS 변수

| 이름                | 기본값 | 설명                                             |
| ------------------- | ------ | ------------------------------------------------ |
| `--rio-target-size` | `48px` | 터치 영역의 크기. 하위 요소의 컴포넌트에도 적용. |
| `--rio-density`     | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용.             |

## 출처

- Material 3 스위치: [스펙](https://m3.material.io/components/switch/specs), [가이드라인](https://m3.material.io/components/switch/guidelines), [접근성](https://m3.material.io/components/switch/accessibility)
- 치수와 색상 토큰: [Material Web `_md-comp-switch.scss`](https://github.com/material-components/material-web/blob/d872455c4be56022da2095349b30ef46e0b55bc3/tokens/versions/latest/sass/_md-comp-switch.scss)
