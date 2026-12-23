<script setup>
import Basic from '/demos/components/divider/Basic.vue';
import Vertical from '/demos/components/divider/Vertical.vue';
</script>

# 구분선

구분선은 내용을 얇은 선으로 나누어 묶음을 보여 주는 데 사용됩니다.

## 기본 사용

`RioDivider`는 감싼 요소의 너비를 채우는 가로선을 그립니다. `inset`으로 선의 양 끝에 여백을 줄 수 있습니다.

- `none`: 전체 너비를 채웁니다. 서로 다른 내용을 크게 나눌 때 사용하며, 기본값입니다.
- `start`: 시작 쪽에 16px의 여백을 둡니다. 한 묶음 안의 관련된 내용을 나눌 때 사용합니다.
- `middle`: 양 끝에 16px의 여백을 둡니다.

<Demo><Basic /></Demo>

::: details
<<< @/demos/components/divider/Basic.vue
:::

::: info
`RioList`의 항목 사이에는 `RioDivider` 대신 `RioListItem`의 `divider`를 사용해 주세요.
:::

## 여백 바꾸기 {#inset}

아이콘 뒤의 텍스트에 선을 맞추는 등 다른 여백이 필요하다면 `--rio-divider-inset`을 지정해 주세요. `inset`이 `start`나 `middle`일 때 적용됩니다.

```vue
<RioDivider inset="start" style="--rio-divider-inset: 56px" />
```

## 세로선 {#vertical}

`orientation="vertical"`을 지정하면 세로선을 그립니다. 가로 플렉스 박스 안에 넣으면 그 줄의 높이를 채웁니다.  
이때 `inset="start"`는 위쪽에, `inset="middle"`은 위아래에 여백을 둡니다.

<Demo><Vertical /></Demo>

::: details
<<< @/demos/components/divider/Vertical.vue
:::

## 접근성 {#accessibility}

구분선은 스크린 리더가 따로 읽지 않습니다. 내용이 나뉜다는 것을 알려야 한다면 `role="separator"`를 지정해 주세요. 세로선에는 `aria-orientation="vertical"`도 함께 지정해 주세요.

```vue
<RioDivider role="separator" />
<RioDivider orientation="vertical" role="separator" aria-orientation="vertical" />
```

## 스펙

Material 3가 규정하는 구분선 명세입니다.

| 요소                   | 값                |
| ---------------------- | ----------------- |
| 두께                   | 1px               |
| `start`의 시작 쪽 여백 | 16px              |
| `middle`의 양 끝 여백  | 16px              |
| 색상                   | `outline-variant` |

## 권장 사항

Material 3의 [구분선 가이드라인](https://m3.material.io/components/divider/guidelines)이 권장하는 사용법입니다.

- 여백만으로 내용을 묶을 수 없을 때만 사용해 주세요. 선이 많으면 화면이 복잡해 보입니다.
- 항목 하나하나를 나누기보다 묶음을 나누는 데 사용해 주세요.
- 서로 다른 내용은 전체 너비의 선으로, 한 묶음 안의 내용은 여백이 있는 선으로 나누어 정보의 단계를 보여 주세요.
- 카드처럼 한 요소 안에서 누를 수 있는 영역과 그렇지 않은 영역을 나눌 때는 전체 너비의 선을 사용해 주세요.

## Rio에서

스펙이 정하지 않아 Rio가 정한 동작입니다.

- **여백의 이름**: 스펙의 치수표와 가이드라인은 여백이 있는 선을 서로 다르게 설명합니다. Rio는 치수표에 따라 한쪽 여백을 `start`, 양쪽 여백을 `middle`로 부릅니다.
- **오른쪽에서 왼쪽으로 쓰는 언어**: `start`의 여백은 오른쪽에 놓입니다.
- **세로선의 여백**: 스펙은 세로선의 여백을 정하지 않아, 가로선과 같은 크기를 위아래에 적용합니다.

## API

### `RioDivider`

`class`, `role` 등 나머지 속성은 구분선의 루트 요소에 적용됩니다.

#### Props

| 이름          | 타입                            | 기본값         | 설명              |
| ------------- | ------------------------------- | -------------- | ----------------- |
| `orientation` | `'horizontal' \| 'vertical'`    | `'horizontal'` | 선의 방향         |
| `inset`       | `'none' \| 'start' \| 'middle'` | `'none'`       | 선의 양 끝의 여백 |

#### CSS 변수

| 이름                  | 기본값 | 설명                                     |
| --------------------- | ------ | ---------------------------------------- |
| `--rio-divider-inset` | `16px` | `inset`이 `start`나 `middle`일 때의 여백 |

## 출처

- Material 3 구분선: [스펙](https://m3.material.io/components/divider/specs), [가이드라인](https://m3.material.io/components/divider/guidelines), [접근성](https://m3.material.io/components/divider/accessibility)
- 접근성: [Material Web 구분선](https://github.com/material-components/material-web/blob/main/docs/components/divider.md), [WAI-ARIA `separator`](https://www.w3.org/TR/wai-aria-1.2/#separator)
