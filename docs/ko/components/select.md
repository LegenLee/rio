<script setup>
import Variants from '/demos/components/select/Variants.vue';
import Options from '/demos/components/select/Options.vue';
import Multiple from '/demos/components/select/Multiple.vue';
import Supporting from '/demos/components/select/Supporting.vue';
import Disabled from '/demos/components/select/Disabled.vue';
import Form from '/demos/components/select/Form.vue';
</script>

# 셀렉트

셀렉트는 텍스트 필드 모양의 버튼으로 메뉴를 열어 하나 이상의 값을 고르는 데 사용됩니다.

## 기본 사용

`RioSelect` 안에 `RioSelectOption`을 넣어 사용합니다.  
각 옵션의 `value`에는 값을, `label`에는 표시될 텍스트를 지정할 수 있습니다. 선택한 값은 셀렉트의 `v-model`에 연결됩니다.  
`variant`로 필드의 모습을 고를 수 있습니다. 기본값은 `filled`입니다.

<Demo><Variants /></Demo>

::: details
<<< @/demos/components/select/Variants.vue
:::

::: info
펼치기 화살표는 앱의 [아이콘 별칭](../intro/customization.md#icons-options) `dropdown`으로 등록하거나 `dropdown-icon` 슬롯에 넣어 주세요.
:::

필드의 너비는 가장 긴 옵션에 맞춰집니다. 다른 너비를 사용하려면 `class`나 `style`로 지정해 주세요.

## 옵션에 내용 추가 {#options}

옵션에는 `icon`, `supporting-text`, `trailing-text`, `trailing-icon` 슬롯으로 [메뉴](./menu.md)의 항목과 같은 내용을 넣을 수 있습니다.

<Demo><Options /></Demo>

::: details
<<< @/demos/components/select/Options.vue
:::

필드 앞에 아이콘을 두려면 `RioSelect`의 `leading-icon` 슬롯을 사용해 주세요.

## 다중 선택 {#multiple}

`multiple`을 지정하면 여러 옵션을 선택할 수 있으며, `v-model`의 값은 배열이 됩니다. 이 경우 옵션을 선택해도 메뉴가 닫히지 않습니다.  
필드에는 선택한 옵션의 텍스트를 쉼표로 이어 보여 줍니다.

<Demo><Multiple /></Demo>

::: details
<<< @/demos/components/select/Multiple.vue
:::

필드에 보이는 내용을 바꾸려면 `value` 슬롯을 사용해 주세요.

```vue
<RioSelect v-model="toppings" label="Toppings" multiple>
  <template #value="{ labels }">{{ labels.length }} selected</template>
  ...
</RioSelect>
```

## 보조 텍스트와 오류 {#supporting-text}

`supporting-text`로 필드 아래에 설명을 넣을 수 있습니다.  
`error`를 지정하면 필드가 오류 색상으로 변경되고, 표시 중인 보조 텍스트 대신 `error-text`를 보여 줍니다.

<Demo><Supporting /></Demo>

::: details
<<< @/demos/components/select/Supporting.vue
:::

보조 텍스트가 없는 필드는 오류 텍스트가 나타날 때 아래의 내용이 밀립니다. `reserve-space`를 지정하면 필드 아래에 보조 텍스트 한 줄만큼 미리 공간을 비워 두어 이를 방지할 수 있습니다.

```vue
<RioSelect label="Size" :error="!size" error-text="Choose a size" reserve-space>...</RioSelect>
```

## 기본형 필드 {#baseline}

Expressive 이전의 필드 모습이 필요하다면 `baseline-field`를 지정해 주세요.

```vue
<RioSelect v-model="size" label="Size" baseline-field>...</RioSelect>
```

## 색상

`color`로 필드에 포커스했을 때의 색상을, `menu-variant`로 메뉴의 색상을 바꿀 수 있습니다. `menu-variant`의 값은 [메뉴](./menu.md)의 `variant`와 같습니다.

```vue
<RioSelect color="tertiary" menu-variant="vibrant" label="Size">...</RioSelect>
```

## 비활성화

셀렉트를 비활성화하는 방법은 아래의 두 가지를 제공합니다.

- `disabled`: 포커스를 받지 않고, 폼에 값을 제출하지 않습니다.
- `soft-disabled`: 메뉴를 열 수는 없지만 포커스를 받고, 폼에 값을 제출합니다. 셀렉트가 비활성화된 이유를 툴팁 등으로 알려 줄 때 사용할 수 있습니다.

<Demo><Disabled /></Demo>

::: details
<<< @/demos/components/select/Disabled.vue
:::

## 폼에서 사용

`name`을 지정하면 선택한 값을 그 이름으로 폼에 제출합니다. `required`를 지정하면 값을 선택해야 폼을 제출할 수 있습니다.  
[텍스트 필드](./text-field.md#validation)와 달리 브라우저의 오류는 말풍선으로 나타납니다. 필드 아래에 표시하려면 `error`와 `error-text`를 사용해 주세요.

<Demo><Form /></Demo>

::: details
<<< @/demos/components/select/Form.vue
:::

::: info
폼을 초기화해도 셀렉트의 값은 바뀌지 않습니다. 폼의 `reset` 이벤트에서 `v-model`에 연결된 값을 직접 되돌려 주세요.
:::

## 밀도 {#density}

내용을 촘촘히 배치하는 곳에서는 `density`를 낮춰 필드의 높이를 줄일 수 있습니다. 메뉴의 크기는 바뀌지 않습니다.

| `density` | `label`이 있을 때 | `label`이 없을 때 |
| --------- | ----------------- | ----------------- |
| `0`       | 56px              | 56px              |
| `-1`      | 52px              | 52px              |
| `-2`      | 52px              | 48px              |
| `-3`      | 52px              | 44px              |

기본형 `outlined`를 제외한 필드는 `label`이 있을 경우 `density`를 `-1`까지만 적용합니다.

## 접근성 {#accessibility}

`label`은 화면에 보이는 필드의 이름이자 스크린 리더가 읽는 이름입니다. `label`을 사용하지 않는다면 `aria-label`로 이름을 지정해 주세요.  
`error`를 지정한 셀렉트는 값이 올바르지 않은 상태로 읽습니다.

`soft-disabled`의 접근성은 [버튼](./button.md#accessibility)과 같습니다.

### 키보드

| 키           | 동작                               |
| ------------ | ---------------------------------- |
| Tab          | 필드로 이동                        |
| Space, Enter | 메뉴를 열거나 포커스한 옵션을 선택 |
| ↑ ↓          | 메뉴를 열거나 옵션 사이를 이동     |
| 글자         | 그 글자로 시작하는 옵션으로 이동   |
| Escape       | 메뉴를 닫음                        |

그 밖에 Rio가 정한 동작은 아래와 같습니다.

- 메뉴가 열리면 선택된 옵션에, 없으면 첫 번째 옵션에 포커스를 둡니다. 글자를 눌러 열면 그 글자로 시작하는 옵션에 둡니다.
- 위아래 방향 키는 [메뉴](./menu.md)와 달리 목록의 끝에서 멈춥니다.
- Home과 End로 처음과 마지막 옵션으로, Page Up과 Page Down으로 10개씩 이동합니다.
- Tab을 누르면 선택을 바꾸지 않고 메뉴를 닫은 뒤, 필드의 다음 요소로 이동합니다.

## 스펙

Material 3에는 셀렉트라는 컴포넌트가 따로 없으며, 텍스트 필드에서 여는 메뉴로 설명합니다. 필드의 명세는 [텍스트 필드](./text-field.md)를, 메뉴의 명세는 [메뉴](./menu.md)를 따릅니다.

펼치기 화살표의 색상은 `on-surface-variant`입니다. 기본형 필드에서는 포커스하면 `primary`로 바뀝니다.

## 권장 사항

Material 3의 [메뉴 가이드라인](https://m3.material.io/components/menus/guidelines)이 권장하는 사용법입니다.

- 선택된 옵션에는 색상 말고도 체크 표시 등을 함께 보여 주세요.
- 한 영역 안에서는 `filled`와 `outlined`를 섞지 마세요.
- `density`는 꼭 필요한 곳에서만 낮춰 주세요. 터치 영역이 권장 크기인 48px보다 작아집니다.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **메뉴의 너비**: 메뉴는 필드보다 좁아지지 않으며, 옵션이 길면 280px까지 넓어집니다.
- **클릭 이벤트**: 메뉴 안의 클릭은 셀렉트를 감싼 앱의 요소로 전달되지 않습니다. 카드나 리스트 항목 안에 셀렉트를 넣어도 카드가 함께 눌리지 않습니다.
- **`<select>`를 쓰지 않는 이유**: HTML의 `<select>`는 아직 모든 브라우저에서 모습을 바꿀 수 없어, 메뉴를 직접 그립니다. 폼에는 숨겨 둔 `<select>`로 값을 제출합니다.
- **서버 렌더링**: 옵션에 `label`을 지정하면 서버에서 렌더링한 HTML에도 선택한 값이 보입니다.

## API

### `RioSelect`

`class`와 `style`은 셀렉트의 루트 요소에, `id`, `aria-label` 등 나머지 속성과 이벤트 리스너는 필드에 적용됩니다.

#### Props

| 이름             | 타입                            | 기본값       | 설명                                                                                                     |
| ---------------- | ------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------- |
| `modelValue`     | `string \| number` 또는 그 배열 | -            | 선택한 값. `multiple`이면 배열. `v-model`에 연결하지 않으면 셀렉트가 값을 직접 관리.                     |
| `open`           | `boolean`                       | `false`      | 메뉴가 열렸는지 여부. `v-model:open`에 연결하지 않으면 셀렉트가 값을 직접 관리.                          |
| `label`          | `string`                        | -            | 필드의 이름                                                                                              |
| `variant`        | `'filled' \| 'outlined'`        | `'filled'`   | 필드의 모습                                                                                              |
| `baselineField`  | `boolean`                       | `false`      | 필드를 Expressive 이전의 모습으로 그림.                                                                  |
| `multiple`       | `boolean`                       | `false`      | 여러 옵션을 선택                                                                                         |
| `supportingText` | `string`                        | -            | 필드 아래의 설명                                                                                         |
| `error`          | `boolean`                       | `false`      | 오류로 표시                                                                                              |
| `errorText`      | `string`                        | -            | `error`일 때 설명 대신 보여 줄 텍스트                                                                    |
| `reserveSpace`   | `boolean`                       | `false`      | 설명이나 오류가 표시될 한 줄을 비어 있어도 유지                                                          |
| `color`          | `AccentColor`                   | `'primary'`  | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. |
| `density`        | `0 \| -1 \| -2 \| -3`           | -            | 밀도. 지정하지 않으면 상위 요소의 `--rio-density`를 따름.                                                |
| `menuVariant`    | `'standard' \| 'vibrant'`       | `'standard'` | 메뉴의 색상                                                                                              |
| `instant`        | `boolean`                       | `false`      | 펼쳐지는 모션 없이 바로 열고 닫음.                                                                       |
| `required`       | `boolean`                       | `false`      | 필수 입력. 이름 뒤에 별표를 표시.                                                                        |
| `disabled`       | `boolean`                       | `false`      | 비활성화                                                                                                 |
| `softDisabled`   | `boolean`                       | `false`      | 포커스를 받을 수 있는 비활성화                                                                           |
| `name`           | `string`                        | -            | 폼에 제출할 이름                                                                                         |
| `autocomplete`   | `string`                        | -            | 브라우저가 자동으로 채울 값의 종류                                                                       |

#### 이벤트

| 이름                | 값                     | 설명                    |
| ------------------- | ---------------------- | ----------------------- |
| `update:modelValue` | 선택한 값 또는 그 배열 | 사용자가 선택을 바꿀 때 |
| `update:open`       | `boolean`              | 메뉴가 열리거나 닫힐 때 |

#### 슬롯

| 이름            | 값                     | 설명                                                                                                              |
| --------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `default`       | -                      | `RioSelectOption`                                                                                                 |
| `leading-icon`  | -                      | 필드 앞의 아이콘                                                                                                  |
| `dropdown-icon` | -                      | 펼치기 화살표. 채우지 않으면 [별칭](../intro/customization.md#icons-options) `dropdown`으로 등록한 아이콘을 사용. |
| `value`         | `{ selected, labels }` | 필드에 보일 내용. 선택한 값과 텍스트의 배열을 받음.                                                               |

### `RioSelectOption`

#### Props

| 이름       | 타입               | 기본값  | 설명                          |
| ---------- | ------------------ | ------- | ----------------------------- |
| `value`    | `string \| number` | (필수)  | 옵션의 값                     |
| `label`    | `string`           | -       | 옵션의 텍스트. 필드에도 표시. |
| `disabled` | `boolean`          | `false` | 비활성화. 포커스는 받음.      |

#### 슬롯

| 이름              | 값                      | 설명                                  |
| ----------------- | ----------------------- | ------------------------------------- |
| `default`         | -                       | `label` 대신 메뉴에 보일 텍스트       |
| `icon`            | `{ selected: boolean }` | 앞쪽 아이콘. 스크린 리더는 읽지 않음. |
| `supporting-text` | -                       | 텍스트 아래의 설명                    |
| `trailing-text`   | -                       | 뒤쪽 텍스트                           |
| `trailing-icon`   | -                       | 뒤쪽 아이콘. 스크린 리더는 읽지 않음. |

### CSS 변수

| 이름            | 기본값 | 설명                                 |
| --------------- | ------ | ------------------------------------ |
| `--rio-density` | `0`    | 밀도. 하위 요소의 컴포넌트에도 적용. |

## 출처

- Material 3 메뉴: [스펙](https://m3.material.io/components/menus/specs), [가이드라인](https://m3.material.io/components/menus/guidelines), [접근성](https://m3.material.io/components/menus/accessibility)
- Material 3 텍스트 필드: [스펙](https://m3.material.io/components/text-fields/specs), [가이드라인](https://m3.material.io/components/text-fields/guidelines), [접근성](https://m3.material.io/components/text-fields/accessibility)
- 색상 토큰: [Material Web `_md-comp-*-select.scss`](https://github.com/material-components/material-web/tree/37aa14b843dcaeb3a46f898679fa6fcd109b1905/tokens/versions/latest/sass)
- 키보드 동작: [WAI-ARIA 콤보 상자 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/)
