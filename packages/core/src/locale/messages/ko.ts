import type { RioMessages } from '../messages';

/** What a small badge says, after the name of what it marks: one text for every component */
const newNotification = '새 알림';

export const ko: RioMessages = {
  chip: {
    remove: '{label} 삭제',
  },
  datePicker: {
    title: '날짜 선택',
    noDateSelected: '선택한 날짜',
    noDateEntered: '입력한 날짜',
    fieldLabel: '날짜',
    cancel: '취소',
    ok: '확인',
    clear: '지우기',
    previousMonth: '이전 달',
    nextMonth: '다음 달',
    previousYear: '이전 연도',
    nextYear: '다음 연도',
    chooseMonth: '달 선택, {month}',
    chooseYear: '연도 선택, {year}',
    switchToInput: '직접 입력으로 전환',
    switchToCalendar: '달력으로 전환',
    openCalendar: '날짜 선택',
    formatYear: 'YYYY',
    formatMonth: 'MM',
    formatDay: 'DD',
    invalidFormat: '{format} 형식으로 입력하세요',
    beforeMin: '{min} 이후 날짜를 선택하세요',
    afterMax: '{max} 이전 날짜를 선택하세요',
    unavailable: '선택할 수 없는 날짜입니다',
    rangeTitle: '기간 선택',
    rangeHeadline: '{start} ~ {end}',
    startDate: '시작일',
    endDate: '종료일',
    invalidRange: '시작일 이후의 종료일을 선택하세요',
    startRequired: '시작일을 입력하세요',
    close: '닫기',
    save: '저장',
  },
  dialog: {
    close: '닫기',
    cancel: '취소',
  },
  list: {
    moved: '{count}개 중 {position}번째로 옮김',
  },
  menu: {
    newNotification,
  },
  navigationBar: {
    newNotification,
  },
  navigationRail: {
    menu: '내비게이션 메뉴',
    navigation: '내비게이션',
    newNotification,
  },
  overflow: {
    more: '옵션 더보기',
  },
  sheet: {
    bottomSheet: '하단 시트',
    sideSheet: '측면 시트',
    expand: '하단 시트 펼치기',
    dismiss: '하단 시트 닫기',
    collapse: '하단 시트 접기',
    back: '뒤로',
    close: '닫기',
  },
  slider: {
    rangeStart: '최솟값',
    rangeEnd: '최댓값',
  },
  search: {
    search: '검색',
    back: '뒤로',
    clear: '지우기',
    suggestions: '아래에 제안이 있습니다',
    results: '검색 결과',
  },
  snackbar: {
    dismiss: '닫기',
  },
  tabs: {
    newNotification,
  },
  textField: {
    counter: '글자 수: {max}자 중 {count}자',
  },
  timePicker: {
    selectTime: '시간 선택',
    enterTime: '시간 입력',
    hour: '시',
    minute: '분',
    hourToggle: '{hour}시',
    minuteToggle: '{minute}분',
    dialHour12: '{hour}시',
    dialHour24: '{hour}시',
    dialMinute: '{minute}분',
    period: '오전 또는 오후 선택',
    switchToInput: '입력 선택기로 전환',
    switchToDial: '다이얼 선택기로 전환',
    switchToScroll: '스크롤 선택기로 전환',
    cancel: '취소',
    ok: '확인',
    invalidHour12: '시는 1부터 12까지입니다',
    invalidHour24: '시는 0부터 23까지입니다',
    invalidMinute: '분은 0부터 59까지입니다',
  },
};
