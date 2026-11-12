/**
 * 화면 글자(한국어, 기본). {이름} 자리는 실행 때 값으로 바뀐다.
 * 앱에서 일부만 바꾸려면 mountFeedbackMode({ messages: { send: '전송' } }), 다른 언어는 locale: 'en' 또는 messages 전체를 넘긴다.
 * (feedback.md 에 쌓이는 기록의 항목 이름 — 종류·요소·위치·메모·상태 — 은 Claude 스킬이 읽는 약속이라 언어와 상관없이 한국어로 고정이다.)
 */
export default {
  toggleOff: '피드백',
  toggleOn: '피드백 끄기 (Esc)',
  listButton: '보낸 목록',

  panelAria: '피드백 작성',
  panelTitle: '이 요소에 대한 피드백',
  labelText: '글자 고치기',
  labelTextHint: '(그대로 두면 메모만 보냄)',
  labelNote: '메모',
  notePlaceholder: '예: 이 버튼을 검색창 왼쪽으로, 글자는 더 크게',
  design: '디자인 추천 받기',
  designHint: '바로 고치지 않고 후보 2~3개를 먼저 제안받음 (ui-ux-pro-max)',
  cancel: '취소',
  send: '보내기',

  listAria: '보낸 피드백 목록',
  listTitle: '보낸 피드백',
  listOpenCount: '처리 전 {n}건',
  close: '닫기',
  empty: '처리 전 항목이 없습니다.',
  showDone: '처리된 항목 보기 ({n})',
  hideDone: '처리된 항목 숨기기 ({n})',
  editedLabel: '고친 글자 (원문: "{text}")',
  textChange: '글자: "{from}" → "{to}"',
  designChip: '디자인 추천 요청',
  edit: '수정',
  save: '저장',
  remove: '삭제',
  removeConfirm: '정말 삭제',

  toastSaved: '저장됨 → {file}',
  toastView: '보기·수정',
  toastSendFail: '보내기 실패: {error}',
  toastLoadFail: '목록을 불러오지 못했습니다',
  toastRemoved: '삭제됨',
  toastUpdated: '수정됨',
  toastFail: '실패: {error}',
  errSaveFail: '저장 실패',
  errFail: '실패',
};
