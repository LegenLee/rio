<script setup>
import Basic from '/demos/components/icon/Basic.vue';
import Sizes from '/demos/components/icon/Sizes.vue';
import InSlot from '/demos/components/icon/InSlot.vue';
import Colors from '/demos/components/icon/Colors.vue';
import Alias from '/demos/components/icon/Alias.vue';
</script>

# 아이콘

아이콘은 앱에서 가져온 SVG 아이콘이나 아이콘 글꼴을 그리는 데 사용됩니다.

## 기본 사용

`icon`에 그릴 아이콘을 지정합니다. Rio는 아이콘을 제공하지 않으므로 별도의 아이콘 라이브러리를 설치해야 합니다. 예시에서는 `@mdi/js`를 사용합니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/icon/Basic.vue
:::

아이콘 라이브러리를 설치하고 앱에 등록하는 방법은 [사용자 지정](../intro/customization.md#icons)을 참고해 주세요.

## 아이콘의 종류 {#types}

`icon`에는 아래와 같은 아이콘을 지정할 수 있습니다.

- SVG: path 데이터. `viewBox`의 기본값은 `0 0 24 24`입니다.
- 합자: 이름으로 아이콘을 그리는 아이콘 글꼴. Material Symbols가 이 방식을 사용합니다.
- 클래스: 스타일시트의 클래스로 아이콘을 그리는 아이콘 글꼴
- Vue 컴포넌트: 아이콘 라이브러리가 제공하는 컴포넌트
- 문자열: 앱에 등록한 [`resolve`](../intro/customization.md#icons-options)가 아이콘으로 바꿀 이름

```vue
<RioIcon :icon="{ type: 'svg', path: mdiHome }" />
<RioIcon :icon="{ type: 'ligature', name: 'home', className: 'material-symbols-outlined' }" />
<RioIcon :icon="{ type: 'class', className: 'mdi mdi-home' }" />
<RioIcon :icon="HomeIcon" />
<RioIcon icon="home" />
```

## 크기 {#size}

`size`로 크기를 지정할 수 있습니다. 기본값은 24px입니다.

<Demo><Sizes /></Demo>

::: details
<<< @/demos/components/icon/Sizes.vue
:::

컴포넌트의 슬롯에 넣은 아이콘은 컴포넌트가 정한 크기로 표시됩니다. `size`를 지정하면 컴포넌트가 정한 크기보다 우선합니다.

<Demo><InSlot /></Demo>

::: details
<<< @/demos/components/icon/InSlot.vue
:::

## 색상

아이콘은 주변 텍스트의 색상을 따릅니다. 아이콘의 색상만 바꾸려면 CSS의 `color`를 지정해 주세요.

<Demo><Colors /></Demo>

::: details
<<< @/demos/components/icon/Colors.vue
:::

## 별칭으로 그리기 {#alias}

`alias`를 지정하면 앱에 등록한 [별칭](../intro/customization.md#icons-options)의 아이콘을 그립니다. Rio의 컴포넌트와 같은 아이콘을 사용하고 싶을 때 사용해 주세요.  
`previous`나 `back`처럼 방향이 있는 별칭은 오른쪽에서 왼쪽으로 쓰는 언어에서 좌우가 반전됩니다. `icon`으로 지정한 아이콘은 반전되지 않습니다.

<Demo column><Alias /></Demo>

::: details
<<< @/demos/components/icon/Alias.vue
:::

## 접근성 {#accessibility}

스크린 리더는 아이콘을 읽지 않습니다. 아이콘만으로 의미를 전달한다면 아이콘을 감싼 요소에 이름을 지정해 주세요.

```vue
<span role="img" aria-label="Starred">
  <RioIcon :icon="{ type: 'svg', path: mdiStar }" />
</span>
```

누를 수 있는 아이콘에는 [아이콘 버튼](./icon-button.md)을 사용하고, `label`로 이름을 지정해 주세요.

## 스펙

Material 3가 규정하는 아이콘 명세입니다.

### 치수

| 요소                         | 크기       |
| ---------------------------- | ---------- |
| 기본 크기                    | 24px       |
| 데스크톱의 조밀한 레이아웃   | 20px       |
| 큰 텍스트의 옆이나 넓은 화면 | 40px, 48px |
| 24px 아이콘의 그림 영역      | 20px       |
| 24px 아이콘의 둘레 여백      | 2px        |
| 24px 아이콘을 누르는 영역    | 48px       |

마우스와 키보드를 주로 사용하는 환경에서는 20px 아이콘을 누르는 영역을 40px로 할 수 있습니다.

## 권장 사항

Material 3의 [아이콘 가이드라인](https://m3.material.io/styles/icons/applying-icons)이 권장하는 사용법입니다.

- 앱 전체에서 같은 스타일의 아이콘을 사용하고, 굵기를 섞지 마세요.
- 24px 아이콘의 굵기는 200 이상으로 해 주세요.
- 의미가 분명한 아이콘을 사용하고, 뜻을 알기 어려운 아이콘에는 텍스트를 함께 표시해 주세요.
- 20px보다 작은 아이콘이 복잡하거나 중요한 동작을 나타낸다면 텍스트를 함께 표시해 주세요.
- 텍스트 옆의 아이콘은 텍스트와 크기, 굵기를 맞춰 주세요.
- 장바구니처럼 지역마다 익숙한 그림이 다른 아이콘은 지역에 맞게 바꿔 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **슬롯 안의 크기**: `size`를 지정하면 아이콘의 자리도 함께 커지지만, 버튼이나 칩처럼 높이가 정해진 컴포넌트의 높이는 바뀌지 않습니다.
- **아이콘 글꼴의 크기**: 글꼴 클래스의 `font-size`는 적용되지 않습니다. `size`로 크기를 지정해 주세요.
- **합자의 이름**: 합자의 이름은 페이지의 텍스트에 포함되지 않아 선택하거나 검색할 수 없습니다.
- **Material Symbols의 축**: 굵기나 채움은 바꾸지 않습니다. 글꼴 클래스에 `font-variation-settings`를 지정해 주세요.
- **텍스트 옆의 위치**: 아이콘의 가운데를 텍스트의 소문자 가운데에 맞춥니다.
- **아이콘이 없을 때**: 등록하지 않은 별칭이나 `resolve`가 찾지 못한 이름에는 아무것도 그리지 않습니다.

## API

### `RioIcon`

`class` 등 나머지 속성은 아이콘의 루트 요소에 적용됩니다.

#### Props

| 이름    | 타입                     | 기본값 | 설명                                                                                               |
| ------- | ------------------------ | ------ | -------------------------------------------------------------------------------------------------- |
| `icon`  | `RioIconValue \| string` | -      | 그릴 [아이콘](../intro/customization.md#icons-options). 문자열은 `resolve`가 아이콘으로 바꿀 이름. |
| `alias` | `IconAlias`              | -      | 앱에 등록한 아이콘의 [별칭](../intro/customization.md#icons-options). `icon`보다 우선.             |
| `size`  | `number`                 | -      | 크기(px). 지정하지 않으면 컴포넌트의 슬롯에서는 컴포넌트가 정한 크기, 그 외에는 24px.              |

#### CSS 변수

| 이름              | 기본값 | 설명                                                                                            |
| ----------------- | ------ | ----------------------------------------------------------------------------------------------- |
| `--rio-icon-size` | `24px` | 아이콘의 크기. 상위 요소에 지정하면 안쪽의 아이콘에 적용. `size`나 컴포넌트가 정한 크기가 우선. |

## 출처

- Material 3 아이콘: [개요](https://m3.material.io/styles/icons/overview), [아이콘 디자인](https://m3.material.io/styles/icons/designing-icons), [아이콘 적용](https://m3.material.io/styles/icons/applying-icons)
