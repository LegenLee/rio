<script setup>
import Scale from '/demos/styles/typography/Scale.vue';
import Emphasized from '/demos/styles/typography/Emphasized.vue';
</script>

# 타이포그래피

Rio는 [Material 3의 타입 스케일](https://m3.material.io/styles/typography/type-scale-tokens)을 CSS 변수로 제공합니다.  
글꼴과 줄 높이는 앱의 테마를 따릅니다.

## 타입 스케일

타입 스케일은 `display`, `headline`, `title`, `body`, `label`의 다섯 역할을 각각 `large`, `medium`, `small`로 나눈 15가지 스타일을 제공합니다.

<Demo><Scale /></Demo>

::: details
<<< @/demos/styles/typography/Scale.vue
:::

| 스타일            | 글꼴    | 크기 / 줄 높이 | 굵기 | 자간  | Rio에서 쓰이는 곳                                                                    |
| ----------------- | ------- | -------------- | ---- | ----- | ------------------------------------------------------------------------------------ |
| `display-large`   | `brand` | 57 / 64        | 400  | -0.25 | `RioTimePickerDialog`, `RioTimeInput`의 시와 분                                      |
| `display-medium`  | `brand` | 45 / 52        | 400  | 0     | `RioScrollField`의 값                                                                |
| `display-small`   | `brand` | 36 / 44        | 400  | 0     | large-flexible `RioAppBar`의 제목                                                    |
| `headline-large`  | `brand` | 32 / 40        | 400  | 0     | 가장 큰 `RioButton`, `RioDatePickerDialog`의 헤드라인                                |
| `headline-medium` | `brand` | 28 / 36        | 400  | 0     | medium-flexible `RioAppBar`의 제목                                                   |
| `headline-small`  | `brand` | 24 / 32        | 400  | 0     | 큰 `RioButton`, 큰 `RioFab`, `RioDialog`의 헤드라인                                  |
| `title-large`     | `brand` | 22 / 28        | 400  | 0     | `RioAppBar`의 제목, 중간 크기 `RioFab`, `RioBottomSheet`와 `RioSideSheet`의 헤드라인 |
| `title-medium`    | `plain` | 16 / 24        | 500  | 0.15  | 중간 크기 `RioButton`, `RioFab`, `RioCard`의 헤드라인                                |
| `title-small`     | `plain` | 14 / 20        | 500  | 0.1   | `RioTabs`의 탭, rich `RioTooltip`의 소제목                                           |
| `body-large`      | `plain` | 16 / 24        | 400  | 0.5   | `RioTextField`, `RioList` 항목, `RioSearch`                                          |
| `body-medium`     | `plain` | 14 / 20        | 400  | 0.25  | `RioDialog`의 본문, `RioSnackbar`, `RioList` 항목의 보조 텍스트, rich `RioTooltip`   |
| `body-small`      | `plain` | 12 / 16        | 400  | 0.4   | `RioBaselineTextField`의 보조 텍스트, plain `RioTooltip`                             |
| `label-large`     | `plain` | 14 / 20        | 500  | 0.1   | `RioButton`, 칩, `RioMenu`의 항목                                                    |
| `label-medium`    | `plain` | 12 / 16        | 500  | 0.5   | `RioNavigationBar`와 `RioNavigationRail`의 레이블                                    |
| `label-small`     | `plain` | 11 / 16        | 500  | 0.5   | `RioTextField`의 보조 텍스트, `RioBadge`, `RioList` 항목의 overline                  |

표의 값은 px이며, 줄 높이는 라틴 문자 기준입니다.  
CSS 변수에는 rem으로 들어가므로(16px = 1rem), 브라우저의 글자 크기 설정을 따릅니다.

## 강조 스타일

몇몇 컴포넌트(예시로 `RioScrollField`의 선택된 값)는 굵은 스타일의 글씨를 사용합니다. 이를 **강조 스타일**이라 하며, 기존 스타일에서 글꼴이 굵은 스타일입니다.

대표적으로 선택된 항목, 핵심 동작, 제목처럼 눈에 띄어야 하는 텍스트에 기본 스타일과 함께 사용할 수 있습니다.

<Demo><Emphasized /></Demo>

::: details
<<< @/demos/styles/typography/Emphasized.vue
:::

## 글꼴

타입 스케일은 두 가지 글꼴을 사용합니다.

- `brand`: `display`, `headline`, `title-large`처럼 제목 스타일의 글꼴입니다.
- `plain`: `title-medium`부터 `body`, `label`처럼 본문 스타일의 글꼴입니다.

글꼴 기본값은 둘 다 `Roboto, system-ui, sans-serif`입니다.

글꼴은 테마의 `typefaces`로 바꿀 수 있으며, 바꾼 글꼴은 Rio 컴포넌트와 이 변수를 쓰는 앱의 요소에 함께 적용됩니다.

::: info
앞서 [시작하기](../intro/getting-started.md#install-the-font)에서 설명했듯 Rio는 글꼴을 직접 포함하지 않으니 직접 설치하셔야 합니다.
:::

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    typefaces: {
      brand: "'Noto Sans', sans-serif",
      plain: "'Noto Sans', sans-serif",
    },
  },
});
```

`typefaces` 옵션은 [사용자 지정](../intro/customization.md#fonts)을 확인해 주세요.

### 가변 글꼴

Roboto Flex 같은 가변 글꼴을 사용한다면 테마의 `typescale`을 `'variable'`로 지정해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    typescale: 'variable',
  },
});
```

가변 글꼴을 사용할 경우 아래의 변경사항이 적용됩니다.

- 자간이 모두 0이 됩니다.
- 강조된 `title-medium`, `title-small`, `label`의 굵기는 600이 됩니다.

`typefaces`를 지정하지 않으면 기본값인 `"Roboto Flex", Roboto, "Noto Sans", system-ui, sans-serif`을 사용합니다.

## 언어별 줄 높이

Material 3는 문자의 높이를 네 단계로 나누며, Rio의 테마는 앱의 언어에 맞는 단계의 줄 높이를 모든 스타일에 적용합니다.

| 단계          | 문자                                                         |
| ------------- | ------------------------------------------------------------ |
| `small`       | 라틴(베트남어 제외), 그리스, 키릴, 히브리 문자               |
| `medium`      | 한글, 한자, 가나, 아랍, 타이 문자, 베트남어 등 대부분의 문자 |
| `large`       | 미얀마, 텔루구 문자                                          |
| `extra-large` | 나스탈리크체                                                 |

앱의 언어는 아래의 순서대로 결정됩니다.

1. `createRio`의 `locale`
2. 문서의 `lang` 속성
3. 브라우저의 언어
4. 영어

줄 높이를 직접 변경하려면 테마의 `languageHeight`를 지정해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  theme: {
    languageHeight: 'medium',
  },
});
```

::: info
우르두어(`ur`)는 아랍 문자인 `medium`으로 정해집니다. 나스탈리크체로 쓴다면 `ur-Aran`처럼 문자를 지정하거나 `languageHeight`를 `'extra-large'`로 지정해 주세요.
:::

특정 영역의 줄 높이를 별도로 지정하려면 `RioThemeProvider`를 사용해 주세요.

```vue
<RioThemeProvider :theme="{ languageHeight: 'large' }">
  <p lang="my">...</p>
</RioThemeProvider>
```

::: details 단계별 줄 높이(px)

| 스타일            | `small` | `medium` | `large` | `extra-large` |
| ----------------- | ------- | -------- | ------- | ------------- |
| `display-large`   | 64      | 73       | 89      | 120           |
| `display-medium`  | 52      | 56       | 71      | 99            |
| `display-small`   | 44      | 47       | 57      | 80            |
| `headline-large`  | 40      | 42       | 50      | 75            |
| `headline-medium` | 36      | 38       | 45      | 66            |
| `headline-small`  | 32      | 35       | 41      | 59            |
| `title-large`     | 28      | 31       | 36      | 53            |
| `title-medium`    | 24      | 27       | 31      | 42            |
| `title-small`     | 20      | 23       | 26      | 36            |
| `body-large`      | 24      | 27       | 31      | 41            |
| `body-medium`     | 20      | 23       | 26      | 35            |
| `body-small`      | 16      | 18       | 21      | 30            |
| `label-large`     | 20      | 23       | 26      | 36            |
| `label-medium`    | 16      | 18       | 21      | 30            |
| `label-small`     | 16      | 18       | 21      | 29            |

:::

텍스트 필드, 목록 항목, 메뉴, 대화상자처럼 위아래 여백으로 크기가 정해지는 컴포넌트는 줄 높이에 맞춰 커집니다.  
버튼, 칩처럼 높이가 고정된 컴포넌트는 높이를 유지하고 텍스트를 가운데에 둡니다.

## CSS에서 사용

`--rio-typescale-<style>` 변수에는 굵기, 크기, 줄 높이, 글꼴이 `font` 단축 속성의 값으로 들어 있습니다.  
자간은 `font`에 포함되지 않으므로 `-tracking` 변수를 `letter-spacing`에 함께 넣어 주세요.

```css
.title {
  font: var(--rio-typescale-title-large);
  letter-spacing: var(--rio-typescale-title-large-tracking);
}
```

강조 스타일은 `--rio-typescale-emphasized-<style>` 변수를 사용해 주세요.

```css
.selected {
  font: var(--rio-typescale-emphasized-label-large);
  letter-spacing: var(--rio-typescale-emphasized-label-large-tracking);
}
```

스타일마다 제공되는 변수는 아래와 같습니다.

| 변수                                      | 값 (`label-large`)                               | 설명                  |
| ----------------------------------------- | ------------------------------------------------ | --------------------- |
| `--rio-typescale-label-large`             | `500 0.875rem/1.25rem var(--rio-typeface-plain)` | `font` 단축 속성의 값 |
| `--rio-typescale-label-large-font`        | `var(--rio-typeface-plain)`                      | 글꼴                  |
| `--rio-typescale-label-large-size`        | `0.875rem`                                       | 크기                  |
| `--rio-typescale-label-large-line-height` | `1.25rem`                                        | 줄 높이               |
| `--rio-typescale-label-large-weight`      | `500`                                            | 굵기                  |
| `--rio-typescale-label-large-tracking`    | `0.00625rem`                                     | 자간                  |

글꼴은 `--rio-typeface-brand`, `--rio-typeface-plain` 변수로도 가져올 수 있습니다.

`font` 단축 속성은 값에 없는 `font-style` 같은 속성을 초기화합니다.  
이런 속성은 `font`보다 뒤에 지정하거나, 위의 개별 변수로 필요한 속성만 지정해 주세요.

```css
.count {
  font-size: var(--rio-typescale-label-small-size);
  font-weight: var(--rio-typescale-label-small-weight);
}
```

### 제목 태그와 스타일

제목 태그(`h1`~`h6`)는 문서의 구조를, 스타일은 보이는 크기를 정하므로 둘은 따로 골라 주세요.  
예를 들어 글의 제목은 `h2`에 `headline-small`, 글의 소제목은 `h3`에 `title-medium`을 사용할 수 있습니다.  
브라우저는 제목 태그에 자체 크기와 여백을 주므로, 스타일과 함께 `margin`도 지정해 주세요.

```css
.post h2 {
  margin: 0;
  font: var(--rio-typescale-headline-small);
  letter-spacing: var(--rio-typescale-headline-small-tracking);
}
```

## 유틸리티 클래스로 사용 {#utility-classes}

`createRio()`의 `utilities` 옵션에서 `typography`를 켜면 `typography-<style>`, `typography-emphasized-<style>` 클래스로 스타일을 지정할 수 있습니다.

```js
createRio({ utilities: { typography: true } });
```

```html
<h2 class="typography-headline-small">...</h2>
<p class="typography-body-medium">...</p>
```

유틸리티 클래스의 우선순위와 주의할 점은 [사용자 지정](../intro/customization.md#utilities-options)을 확인해 주세요.

## Tailwind CSS에서 사용

Tailwind CSS 4를 사용한다면 아래의 예시처럼 `tailwindcss`보다 먼저 `@rio-m3e/vue/tailwind.css` 스타일시트를 불러와야 합니다.

```css
@import '@rio-m3e/vue/tailwind.css';
@import 'tailwindcss';
```

`text-<style>` 유틸리티로 크기, 줄 높이, 자간, 굵기를 지정할 수 있으며, 강조 스타일은 `text-emphasized-<style>`을 사용해 주세요.  
`text-<style>`은 글꼴을 지정하지 않으므로 `font-brand`(`display`, `headline`, `title-large`) 또는 `font-plain`(나머지)과 함께 사용해 주세요.

```html
<h2 class="font-brand text-headline-small">...</h2>
<p class="font-plain text-body-medium">...</p>
```

## JavaScript에서 사용

`typescaleVar()`로 스타일의 변수 이름을, `typefaceVar()`로 글꼴의 변수 이름을 가져올 수 있습니다.  
상수 `TYPE_STYLES`, `TYPESCALES`, `LANGUAGE_HEIGHTS`로 전체 스타일과 타입 스케일, 줄 높이 단계 목록을 가져올 수 있습니다.

```js
import { TYPE_STYLES, typefaceVar, typescaleVar } from '@rio-m3e/vue';

typescaleVar('body-large'); // '--rio-typescale-body-large'
typescaleVar('body-large', { part: 'tracking' }); // '--rio-typescale-body-large-tracking'
typescaleVar('label-large', { emphasized: true }); // '--rio-typescale-emphasized-label-large'
typefaceVar('brand'); // '--rio-typeface-brand'
TYPE_STYLES; // ['display-large', 'display-medium', …, 'label-small']
```

`getTypeStyle()`로 스타일의 값을 px로, `languageHeightOf()`로 언어에 맞는 줄 높이 단계를 가져올 수 있습니다.  
`getTypeStyle()`은 테마를 따르지 않으므로 강조 스타일과 줄 높이 단계, 타입 스케일은 옵션으로 넣어 주세요.

```js
import { getTypeStyle, languageHeightOf } from '@rio-m3e/vue';

languageHeightOf('ko'); // 'medium'
getTypeStyle('body-large'); // { typeface: 'plain', size: 16, lineHeight: 24, tracking: 0.5, weight: 400 }
getTypeStyle('body-large', { languageHeight: 'medium' }); // { …, lineHeight: 27, … }
```
