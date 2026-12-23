<script setup>
import VueI18nExample from '/.vitepress/theme/components/VueI18nExample.vue';
import ComponentMessages from '/demos/intro/localization/ComponentMessages.vue';
import LocaleProvider from '/demos/intro/localization/LocaleProvider.vue';
import VueI18n from '/demos/intro/localization/VueI18n.vue';
</script>

# 다국어화

Rio는 `RioDatePicker`의 표시 텍스트나 접근성 라벨 같은 문자열을 포함하고 있으며, 이를 라이브러리에서 변경할 수 있는 기능을 제공합니다.  
언어 적용 우선순위는 아래와 같습니다.

1. 컴포넌트의 `locale`
2. 가장 가까운 `RioLocaleProvider`의 `locale`
3. `createRio()`의 `locale`
4. 문서의 언어(`<html lang="ko">`)
5. 브라우저의 언어(`navigator.language`)
6. 영어(`'en'`)

::: info
서버 사이드 렌더링에서는 문서와 브라우저의 언어를 읽을 수 없어 영어로 표시될 수 있습니다. 그럴 경우 `createRio()`에 `locale`을 지정해 주세요.
:::

## [vue-i18n](https://vue-i18n.intlify.dev/) 연동

vue-i18n의 locale 상태와 연동하려면 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';
import { createApp } from 'vue';
import { createI18n } from 'vue-i18n';
import App from './App.vue';

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  messages: {
    en: { departure: 'Departure' },
    ko: { departure: '출발일' },
    ja: { departure: '出発日' },
  },
});

const rio = createRio({
  locale: i18n.global.locale,
  messages: {
    ja: {
      datePicker: { title: '日付を選択', cancel: 'キャンセル', ok: 'OK' },
    },
  },
});

createApp(App).use(i18n).use(rio).mount('#app');
```

<<< @/demos/intro/localization/VueI18n.vue

<Demo>
  <VueI18nExample><VueI18n /></VueI18nExample>
</Demo>

## 다국어 추가 및 변경

Rio는 다국어 텍스트를 추가 및 변경할 수 있는 기능을 제공합니다.

### 전역

앱 전체에서 사용할 언어는 플러그인을 등록하며 추가 및 변경이 가능합니다.
앱 전체에 언어를 추가하거나 변경하려면 아래와 같이 작성해 주세요.

```js
import { createRio } from '@rio-m3e/vue';

createRio({
  locale: 'ja',
  fallbackLocale: 'en',
  messages: {
    ja: {
      datePicker: { title: '日付を選択', cancel: 'キャンセル', ok: 'OK' },
    },
    en: {
      datePicker: { cancel: 'Close', ok: 'Apply' },
    },
  },
});
```

### Provider 단위 {#per-provider}

Rio는 `RioLocaleProvider` 컴포넌트로 별도 영역의 다국어를 변경하는 기능을 제공합니다.  
특정 요소의 자식에만 다국어 정보를 다르게 가져가려면 아래와 같이 작성해 주세요.

<<< @/demos/intro/localization/LocaleProvider.vue

<Demo><LocaleProvider /></Demo>

### 컴포넌트 단위

단일 컴포넌트의 경우 `locale`과 `messages`로 다국어 메시지를 변경할 수 있습니다.  
특정 컴포넌트의 다국어 정보를 다르게 가져가려면 아래와 같이 작성해 주세요.

<<< @/demos/intro/localization/ComponentMessages.vue

<Demo><ComponentMessages /></Demo>

## API

`createRio()`의 `locale`, `fallbackLocale`, `messages` 옵션은 [사용자 지정](./customization.md#createrio-options)을 확인해 주세요.

### `RioLocaleProvider`

| Prop       | 타입                              | 기본값                         | 설명                                                                                                             |
| ---------- | --------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `locale`   | `string`                          | 부모 혹은 전역으로 등록된 언어 | 안에 있는 Rio 컴포넌트의 언어. `'ko'`, `'en-GB'` 같은 언어 태그                                                  |
| `messages` | `Record<string, PartialMessages>` | -                              | 언어 태그별 메시지. 컴포넌트의 메시지를 변경하며 지정하지 않은 메시지는 부모 혹은 전역으로 등록된 메시지를 사용. |

### 컴포넌트 공통 prop

| Prop       | 타입                             | 기본값                               | 설명                                                                                                                        |
| ---------- | -------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `locale`   | `string`                         | `RioLocaleProvider`의 언어 → 앱 언어 | 컴포넌트의 언어. 메시지와 날짜, 숫자 표기에 사용.                                                                           |
| `messages` | `Partial<DatePickerMessages>` 등 | -                                    | 컴포넌트의 메시지를 변경. 지정하지 않은 메시지는 컴포넌트 언어의 메시지를 사용. 컴포넌트별 타입은 [메시지](#messages) 참고. |

`RioSlider`, `RioScrollField`, `RioBadge`는 숫자 표기에 사용하는 `locale`만 받습니다.  
`RioTab`, `RioMenuItem`, `RioSubMenu`, `RioNavigationBarItem`, `RioNavigationRailItem`은 부모 컴포넌트의 `locale`과 `messages`를 따릅니다.

### 메시지 {#messages}

같은 곳에 작성한 메시지끼리는 `'en-GB'`처럼 지역이 있는 언어 태그의 메시지가 지역이 없는 언어 태그의 메시지보다 우선합니다.
`{label}`처럼 중괄호로 감싼 부분은 Rio가 값으로 채우기 때문에 메시지를 작성할 때 바꾸지 마시길 바랍니다.

| 그룹                                | 타입                     | 컴포넌트                                                                         |
| ----------------------------------- | ------------------------ | -------------------------------------------------------------------------------- |
| [`chip`](#chip)                     | `ChipMessages`           | `RioInputChip`, `RioFilterChip`, `RioBaselineInputChip`, `RioBaselineFilterChip` |
| [`datePicker`](#datepicker)         | `DatePickerMessages`     | `RioDatePicker`, `RioDatePickerDialog`, `RioDateRangePickerDialog`               |
| [`dialog`](#dialog)                 | `DialogMessages`         | `RioDialog`                                                                      |
| [`list`](#list)                     | `ListMessages`           | `RioList`                                                                        |
| [`menu`](#menu)                     | `MenuMessages`           | `RioMenu`                                                                        |
| [`navigationBar`](#navigationbar)   | `NavigationBarMessages`  | `RioNavigationBar`                                                               |
| [`navigationRail`](#navigationrail) | `NavigationRailMessages` | `RioNavigationRail`                                                              |
| [`overflow`](#overflow)             | `OverflowMessages`       | `RioAppBar`, `RioToolbar`, `RioButtonGroup`                                      |
| [`search`](#search)                 | `SearchMessages`         | `RioSearch`                                                                      |
| [`sheet`](#sheet)                   | `SheetMessages`          | `RioBottomSheet`, `RioSideSheet`                                                 |
| [`slider`](#slider)                 | `SliderMessages`         | `RioRangeSlider`                                                                 |
| [`snackbar`](#snackbar)             | `SnackbarMessages`       | `RioSnackbar`, `RioSnackbarHost`                                                 |
| [`tabs`](#tabs)                     | `TabsMessages`           | `RioTabs`                                                                        |
| [`textField`](#textfield)           | `TextFieldMessages`      | `RioTextField`                                                                   |
| [`timePicker`](#timepicker)         | `TimePickerMessages`     | `RioTimePickerDialog`, `RioTimeInput`, `RioTimeScroll`                           |

#### `chip`

| 키       | 영어           | 한국어       |
| -------- | -------------- | ------------ |
| `remove` | Remove {label} | {label} 삭제 |

#### `datePicker`

| 키                 | 영어                                    | 한국어                            |
| ------------------ | --------------------------------------- | --------------------------------- |
| `title`            | Select date                             | 날짜 선택                         |
| `noDateSelected`   | Selected date                           | 선택한 날짜                       |
| `noDateEntered`    | Entered date                            | 입력한 날짜                       |
| `fieldLabel`       | Date                                    | 날짜                              |
| `cancel`           | Cancel                                  | 취소                              |
| `ok`               | OK                                      | 확인                              |
| `clear`            | Clear                                   | 지우기                            |
| `previousMonth`    | Previous month                          | 이전 달                           |
| `nextMonth`        | Next month                              | 다음 달                           |
| `previousYear`     | Previous year                           | 이전 연도                         |
| `nextYear`         | Next year                               | 다음 연도                         |
| `chooseMonth`      | Choose month, {month}                   | 달 선택, {month}                  |
| `chooseYear`       | Choose year, {year}                     | 연도 선택, {year}                 |
| `switchToInput`    | Switch to text input                    | 직접 입력으로 전환                |
| `switchToCalendar` | Switch to calendar                      | 달력으로 전환                     |
| `openCalendar`     | Choose date                             | 날짜 선택                         |
| `formatYear`       | YYYY                                    | YYYY                              |
| `formatMonth`      | MM                                      | MM                                |
| `formatDay`        | DD                                      | DD                                |
| `invalidFormat`    | Enter a date as {format}                | {format} 형식으로 입력하세요      |
| `beforeMin`        | Choose {min} or later                   | {min} 이후 날짜를 선택하세요      |
| `afterMax`         | Choose {max} or earlier                 | {max} 이전 날짜를 선택하세요      |
| `unavailable`      | This date isn’t available               | 선택할 수 없는 날짜입니다         |
| `rangeTitle`       | Select dates                            | 기간 선택                         |
| `rangeHeadline`    | {start} – {end}                         | {start} ~ {end}                   |
| `startDate`        | Start date                              | 시작일                            |
| `endDate`          | End date                                | 종료일                            |
| `invalidRange`     | Choose an end date after the start date | 시작일 이후의 종료일을 선택하세요 |
| `startRequired`    | Enter a start date                      | 시작일을 입력하세요               |
| `close`            | Close                                   | 닫기                              |
| `save`             | Save                                    | 저장                              |

#### `dialog`

| 키       | 영어   | 한국어 |
| -------- | ------ | ------ |
| `close`  | Close  | 닫기   |
| `cancel` | Cancel | 취소   |

#### `list`

| 키      | 영어                                    | 한국어                             |
| ------- | --------------------------------------- | ---------------------------------- |
| `moved` | Moved to position {position} of {count} | {count}개 중 {position}번째로 옮김 |

#### `menu`

| 키                | 영어             | 한국어  |
| ----------------- | ---------------- | ------- |
| `newNotification` | New notification | 새 알림 |

#### `navigationBar`

| 키                | 영어             | 한국어  |
| ----------------- | ---------------- | ------- |
| `newNotification` | New notification | 새 알림 |

#### `navigationRail`

| 키                | 영어             | 한국어          |
| ----------------- | ---------------- | --------------- |
| `menu`            | Navigation menu  | 내비게이션 메뉴 |
| `navigation`      | Navigation       | 내비게이션      |
| `newNotification` | New notification | 새 알림         |

#### `overflow`

| 키     | 영어         | 한국어      |
| ------ | ------------ | ----------- |
| `more` | More options | 옵션 더보기 |

#### `search`

| 키            | 영어              | 한국어                 |
| ------------- | ----------------- | ---------------------- |
| `search`      | Search            | 검색                   |
| `back`        | Back              | 뒤로                   |
| `clear`       | Clear             | 지우기                 |
| `suggestions` | Suggestions below | 아래에 제안이 있습니다 |
| `results`     | Search results    | 검색 결과              |

#### `sheet`

| 키            | 영어                  | 한국어           |
| ------------- | --------------------- | ---------------- |
| `bottomSheet` | Bottom sheet          | 하단 시트        |
| `sideSheet`   | Side sheet            | 측면 시트        |
| `expand`      | Expand bottom sheet   | 하단 시트 펼치기 |
| `dismiss`     | Dismiss bottom sheet  | 하단 시트 닫기   |
| `collapse`    | Collapse bottom sheet | 하단 시트 접기   |
| `back`        | Back                  | 뒤로             |
| `close`       | Close                 | 닫기             |

#### `slider`

| 키           | 영어    | 한국어 |
| ------------ | ------- | ------ |
| `rangeStart` | Minimum | 최솟값 |
| `rangeEnd`   | Maximum | 최댓값 |

#### `snackbar`

| 키        | 영어    | 한국어 |
| --------- | ------- | ------ |
| `dismiss` | Dismiss | 닫기   |

#### `tabs`

| 키                | 영어             | 한국어  |
| ----------------- | ---------------- | ------- |
| `newNotification` | New notification | 새 알림 |

#### `textField`

| 키        | 영어                              | 한국어                        |
| --------- | --------------------------------- | ----------------------------- |
| `counter` | Character count: {count} of {max} | 글자 수: {max}자 중 {count}자 |

#### `timePicker`

| 키               | 영어                  | 한국어                  |
| ---------------- | --------------------- | ----------------------- |
| `selectTime`     | Select time           | 시간 선택               |
| `enterTime`      | Enter time            | 시간 입력               |
| `hour`           | Hour                  | 시                      |
| `minute`         | Minute                | 분                      |
| `hourToggle`     | Hour {hour}           | {hour}시                |
| `minuteToggle`   | Minute {minute}       | {minute}분              |
| `dialHour12`     | Hour {hour} of 12     | {hour}시                |
| `dialHour24`     | Hour {hour}           | {hour}시                |
| `dialMinute`     | Minute {minute} of 60 | {minute}분              |
| `period`         | Select AM or PM       | 오전 또는 오후 선택     |
| `switchToInput`  | Toggle input picker   | 입력 선택기로 전환      |
| `switchToDial`   | Toggle dial picker    | 다이얼 선택기로 전환    |
| `switchToScroll` | Toggle scroll picker  | 스크롤 선택기로 전환    |
| `cancel`         | Cancel                | 취소                    |
| `ok`             | OK                    | 확인                    |
| `invalidHour12`  | Hour must be 1–12     | 시는 1부터 12까지입니다 |
| `invalidHour24`  | Hour must be 0–23     | 시는 0부터 23까지입니다 |
| `invalidMinute`  | Minute must be 0–59   | 분은 0부터 59까지입니다 |
