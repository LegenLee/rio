<script setup>
import Basic from '/demos/components/badge/Basic.vue';
import Counts from '/demos/components/badge/Counts.vue';
import Colors from '/demos/components/badge/Colors.vue';
</script>

# 배지

배지는 새 알림이나 읽지 않은 메시지의 개수, 상태를 아이콘 등에 표시하는 데 사용됩니다.

## 기본 사용

`RioBadge`로 아이콘을 감싸면 아이콘의 위쪽 모서리에 배지를 표시합니다.  
`value`를 지정하면 개수나 텍스트를, 지정하지 않으면 점을 표시합니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/badge/Basic.vue
:::

아이콘 버튼에서는 예시처럼 버튼이 아니라 버튼 안의 아이콘을 감싸 주세요.

::: info
`value`가 `0`이어도 배지는 표시됩니다. 표시할 내용이 없을 때는 예시처럼 `v-if`로 배지를 숨겨 주세요.
:::

배지를 표시할 수 있는 [메뉴](./menu.md), [탭](./tabs.md), [내비게이션 바](./navigation-bar.md), [내비게이션 레일](./navigation-rail.md)에서는 `RioBadge`를 넣는 대신 항목의 `badge`를 사용해 주세요.

## 최대 개수 {#max}

`value`가 `max`보다 크면 `max`에 `+`를 붙여 표시합니다. 기본값은 999이며, 넘으면 `999+`로 표시됩니다.

<Demo><Counts /></Demo>

::: details
<<< @/demos/components/badge/Counts.vue
:::

`value`에 문자열을 지정하면 그대로 표시합니다. 네 글자를 넘지 않게 해 주세요.

## 색상

`color`로 배지의 색상을 바꾸고, `variant="tonal"`로 옅은 배경의 배지를 표시할 수 있습니다.  
아이콘을 감싸지 않은 배지는 텍스트처럼 그 자리에 놓입니다.

<Demo column><Colors /></Demo>

::: details
<<< @/demos/components/badge/Colors.vue
:::

## 접근성 {#accessibility}

스크린 리더는 배지를 읽지 않습니다. 배지가 알려 주는 내용을 배지가 놓인 요소의 이름에 함께 넣어 주세요. 요소의 이름을 먼저, 배지의 내용을 나중에 넣습니다.

```vue
<RioIconButton label="Inbox, 3 unread" variant="standard">
  <RioBadge :value="3"><RioIcon :icon="{ type: 'svg', path: mdiEmailOutline }" /></RioBadge>
</RioIconButton>
```

메뉴, 탭, 내비게이션 바, 내비게이션 레일의 `badge`는 항목의 이름에 자동으로 더해집니다.

## 스펙

Material 3가 규정하는 배지 명세입니다. `value`가 없는 배지는 작은 배지, 있는 배지는 큰 배지입니다.

### 치수

| 요소                                      | 작은 배지 | 큰 배지 |
| ----------------------------------------- | --------- | ------- |
| 높이                                      | 6px       | 16px    |
| 너비                                      | 6px       | 16~34px |
| 모서리                                    | 3px       | 8px     |
| 좌우 여백                                 | -         | 4px     |
| 아이콘의 위쪽 끝에서 배지의 아래쪽 끝까지 | 6px       | 14px    |
| 아이콘의 끝 쪽에서 배지의 시작 쪽까지     | 6px       | 12px    |

텍스트는 label-small입니다. 텍스트가 길어지면 배지는 끝 쪽으로 늘어나며, 시작 쪽의 위치는 바뀌지 않습니다.

### 색상

| 요소   | 값         |
| ------ | ---------- |
| 배경   | `error`    |
| 텍스트 | `on-error` |

## 권장 사항

Material 3의 [배지 가이드라인](https://m3.material.io/components/badges/guidelines)이 권장하는 사용법입니다.

- 되도록 기본 색상을 사용해 주세요. 다른 색상을 사용한다면 대비가 3:1 이상이어야 합니다.
- 배지의 위치를 바꾸거나 배지로 아이콘을 가리지 마세요.
- 배지가 잘리거나 옆의 요소와 겹치지 않도록 자리를 남겨 주세요.
- 앱 바처럼 좁은 곳에서는 작은 배지를 사용해 주세요.
- 사용자가 내용을 확인하면 배지를 숨겨 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **개수의 표기**: 개수는 앱 언어의 숫자로 표시하며, 천 단위 구분 기호는 넣지 않습니다.
- **색상과 `tonal`**: 스펙에는 `error`를 사용하는 배지만 있습니다. `tonal`은 `error-container`처럼 색상의 컨테이너 역할을 배경에 사용합니다.
- **상위 요소의 색상**: 배지를 넣은 컴포넌트의 `color`는 배지에 적용되지 않습니다. 배지의 `color`를 따로 지정해 주세요.
- **배지를 누를 때**: 배지가 놓인 요소가 눌립니다.

## API

### `RioBadge`

`class` 등 나머지 속성은 배지의 루트 요소에 적용됩니다. 아이콘을 감싼 배지에서는 아이콘과 배지를 함께 감싼 요소입니다.

#### Props

| 이름      | 타입                  | 기본값     | 설명                                                                                                                                         |
| --------- | --------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`   | `number \| string`    | -          | 표시할 개수나 텍스트. 지정하지 않으면 점을 표시.                                                                                             |
| `max`     | `number`              | `999`      | 표시할 최대 개수. 넘으면 `+`를 붙여 표시.                                                                                                    |
| `variant` | `'filled' \| 'tonal'` | `'filled'` | 배지의 종류                                                                                                                                  |
| `color`   | `AccentColor`         | -          | 색상. `'primary'`, `'secondary'`, `'tertiary'`, `'error'` 또는 테마의 `staticColors`에 추가한 색상 이름. 지정하지 않으면 스펙의 색상을 사용. |
| `locale`  | `string`              | 앱 언어    | 개수를 표시할 언어                                                                                                                           |

#### 슬롯

| 이름      | 설명                                             |
| --------- | ------------------------------------------------ |
| `default` | 배지를 표시할 아이콘. 채우지 않으면 배지만 그림. |

## 출처

- Material 3 배지: [스펙](https://m3.material.io/components/badges/specs), [가이드라인](https://m3.material.io/components/badges/guidelines), [접근성](https://m3.material.io/components/badges/accessibility)
- 배지의 위치: Compose Material 3 [`Badge.kt`](https://github.com/androidx/androidx/blob/079e2e3f562935f1dd9a6c8efc5bc6095534fda8/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Badge.kt)
