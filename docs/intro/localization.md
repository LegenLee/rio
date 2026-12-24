---
machineTranslatedFrom: ko
---

<script setup>
import VueI18nExample from '/.vitepress/theme/components/VueI18nExample.vue';
import ComponentMessages from '/demos/intro/localization/ComponentMessages.vue';
import LocaleProvider from '/demos/intro/localization/LocaleProvider.vue';
import VueI18n from '/demos/intro/localization/VueI18n.vue';
</script>

# Localization

Rio comes with English and Korean, and lets you add the other languages your app needs. You can also change strings such as the text components show and their accessibility labels.

The language is applied in the order below.

1. The component's `locale`
2. The nearest `RioLocaleProvider`'s `locale`
3. `createRio()`'s `locale`
4. The document's language (`<html lang="ko">`)
5. The browser's language (`navigator.language`)
6. English (`'en'`)

::: info
In server-side rendering, the document's and the browser's languages can't be read, so the text may show in English. In that case, set `locale` in `createRio()`.
:::

## [vue-i18n](https://vue-i18n.intlify.dev/) integration

To follow vue-i18n's locale state, write it as below.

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

## Adding and changing languages

Rio provides ways to add and change localized text.

### App-wide

The languages the whole app uses can be added and changed as you register the plugin.
To add or change a language for the whole app, write it as below.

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

### Per provider {#per-provider}

Rio provides the `RioLocaleProvider` component to change the localization of a separate area.  
To give only the children of a particular element different localization, write it as below.

<<< @/demos/intro/localization/LocaleProvider.vue

<Demo><LocaleProvider /></Demo>

### Per component

A single component can change its localized messages with `locale` and `messages`.  
To give a particular component different localization, write it as below.

<<< @/demos/intro/localization/ComponentMessages.vue

<Demo><ComponentMessages /></Demo>

## API

For `createRio()`'s `locale`, `fallbackLocale`, and `messages` options, see [Customization](./customization.md#createrio-options).

### `RioLocaleProvider`

| Prop       | Type                              | Default                                      | Description                                                                                                                   |
| ---------- | --------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `locale`   | `string`                          | The language its parent or the app registers | The language of the Rio components inside. A language tag, such as `'ko'` or `'en-GB'`                                        |
| `messages` | `Record<string, PartialMessages>` | -                                            | Messages by language tag. Changes the components' messages; a message not given uses the one its parent or the app registers. |

### Common component props

| Prop       | Type                                | Default                                             | Description                                                                                                                                           |
| ---------- | ----------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locale`   | `string`                            | `RioLocaleProvider`'s language → the app's language | The component's language. Used for its messages, and for how it writes dates and numbers.                                                             |
| `messages` | `Partial<DatePickerMessages>`, etc. | -                                                   | Changes the component's messages. A message not given uses the one in the component's language. For each component's type, see [Messages](#messages). |

`RioSlider`, `RioScrollField`, and `RioBadge` take only `locale`, which they use to write numbers.  
`RioTab`, `RioMenuItem`, `RioSubMenu`, `RioNavigationBarItem`, and `RioNavigationRailItem` follow their parent component's `locale` and `messages`.

### Messages {#messages}

Among messages written in the same place, those of a language tag with a region, such as `'en-GB'`, take precedence over those of the tag without one.
Parts in braces, such as `{label}`, are filled in by Rio with values, so don't change them when writing messages.

| Group                               | Type                     | Components                                                                       |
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
| [`textField`](#textfield)           | `TextFieldMessages`      | `RioTextField`, `RioBaselineTextField`                                           |
| [`timePicker`](#timepicker)         | `TimePickerMessages`     | `RioTimePickerDialog`, `RioTimeInput`, `RioTimeScroll`                           |

#### `chip`

| Key      | English        | Korean       |
| -------- | -------------- | ------------ |
| `remove` | Remove {label} | {label} 삭제 |

#### `datePicker`

| Key                | English                                 | Korean                            |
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

| Key      | English | Korean |
| -------- | ------- | ------ |
| `close`  | Close   | 닫기   |
| `cancel` | Cancel  | 취소   |

#### `list`

| Key     | English                                 | Korean                             |
| ------- | --------------------------------------- | ---------------------------------- |
| `moved` | Moved to position {position} of {count} | {count}개 중 {position}번째로 옮김 |

#### `menu`

| Key               | English          | Korean  |
| ----------------- | ---------------- | ------- |
| `newNotification` | New notification | 새 알림 |

#### `navigationBar`

| Key               | English          | Korean  |
| ----------------- | ---------------- | ------- |
| `newNotification` | New notification | 새 알림 |

#### `navigationRail`

| Key               | English          | Korean          |
| ----------------- | ---------------- | --------------- |
| `menu`            | Navigation menu  | 내비게이션 메뉴 |
| `navigation`      | Navigation       | 내비게이션      |
| `newNotification` | New notification | 새 알림         |

#### `overflow`

| Key    | English      | Korean      |
| ------ | ------------ | ----------- |
| `more` | More options | 옵션 더보기 |

#### `search`

| Key           | English           | Korean                 |
| ------------- | ----------------- | ---------------------- |
| `search`      | Search            | 검색                   |
| `back`        | Back              | 뒤로                   |
| `clear`       | Clear             | 지우기                 |
| `suggestions` | Suggestions below | 아래에 제안이 있습니다 |
| `results`     | Search results    | 검색 결과              |

#### `sheet`

| Key           | English               | Korean           |
| ------------- | --------------------- | ---------------- |
| `bottomSheet` | Bottom sheet          | 하단 시트        |
| `sideSheet`   | Side sheet            | 측면 시트        |
| `expand`      | Expand bottom sheet   | 하단 시트 펼치기 |
| `dismiss`     | Dismiss bottom sheet  | 하단 시트 닫기   |
| `collapse`    | Collapse bottom sheet | 하단 시트 접기   |
| `back`        | Back                  | 뒤로             |
| `close`       | Close                 | 닫기             |

#### `slider`

| Key          | English | Korean |
| ------------ | ------- | ------ |
| `rangeStart` | Minimum | 최솟값 |
| `rangeEnd`   | Maximum | 최댓값 |

#### `snackbar`

| Key       | English | Korean |
| --------- | ------- | ------ |
| `dismiss` | Dismiss | 닫기   |

#### `tabs`

| Key               | English          | Korean  |
| ----------------- | ---------------- | ------- |
| `newNotification` | New notification | 새 알림 |

#### `textField`

| Key       | English                           | Korean                        |
| --------- | --------------------------------- | ----------------------------- |
| `counter` | Character count: {count} of {max} | 글자 수: {max}자 중 {count}자 |

#### `timePicker`

| Key              | English               | Korean                  |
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
