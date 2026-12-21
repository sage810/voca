---
name: 단어복습장 · 예문고르기
description: 파스텔 레트로 OS — 휴대폰 한 화면을 옛 컴퓨터 프로그램 창으로 만든 개인 단어 복습 도구
colors:
  night-sky-ink: "#4b3b6b"
  button-ink: "#26224a"
  muted-violet: "#6b5b93"
  muted-lavender: "#8b7cb8"
  placeholder-haze: "#b3a8cc"
  cream-paper: "#fffdf7"
  blush-paper: "#fdf6fa"
  lavender-desk: "#e7e3f7"
  grid-line: "#d8d2ee"
  cotton-pink: "#f9cade"
  pink-strong: "#f7a8c4"
  pink-edge: "#ee9dbf"
  lavender: "#d6c4f5"
  periwinkle: "#c4d8f7"
  periwinkle-strong: "#9db2f2"
  periwinkle-press: "#8296e0"
  aqua: "#a9dce4"
  mint: "#bfe9dd"
  butter: "#fbe6a2"
  salmon: "#f7bfb2"
  link-berry: "#c96a97"
typography:
  display:
    fontFamily: "GangwonEdu, Do Hyeon, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "38px"
    fontWeight: 400
    lineHeight: 1.2
  headline:
    fontFamily: "GangwonEdu, Do Hyeon, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "25px"
    fontWeight: 400
    lineHeight: 1.2
  title:
    fontFamily: "CookieRun, Jua, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.75
  subtitle:
    fontFamily: "CookieRun, Jua, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Maplestory, 메이플스토리, nexon-maplestory, Gowun Dodum, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "15px"
    fontWeight: 300
    lineHeight: 1.7
  tool-word:
    fontFamily: "Pretendard, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "46px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-1px"
  small:
    fontFamily: "Maplestory, Gowun Dodum, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "14px"
    fontWeight: 300
    lineHeight: 1.4
  sentence:
    fontFamily: "NEXON Lv2 Gothic, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.8
  label:
    fontFamily: "Silkscreen, monospace"
    fontSize: "11px"
    fontWeight: 400
rounded:
  tag: "6px"
  field: "9px"
  button: "10px"
  card: "14px"
  window: "16px"
  pill: "999px"
spacing:
  inner: "12px"
  content: "14px"
  stack: "18px"
components:
  button-paper:
    backgroundColor: "{colors.periwinkle-strong}"
    textColor: "{colors.button-ink}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
  button-paper-active:
    backgroundColor: "{colors.periwinkle-press}"
  button-paper-secondary:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.night-sky-ink}"
    rounded: "{rounded.button}"
    padding: "12px 24px"
  input:
    backgroundColor: "{colors.blush-paper}"
    textColor: "{colors.night-sky-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "11px 12px"
  list-item:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.night-sky-ink}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.card}"
    padding: "10px 12px"
    height: "66px"
  choice:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.night-sky-ink}"
    typography: "{typography.subtitle}"
    rounded: "{rounded.button}"
    padding: "10px 14px"
    height: "58px"
  choice-correct:
    backgroundColor: "{colors.mint}"
  choice-wrong:
    backgroundColor: "{colors.salmon}"
  blank:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.night-sky-ink}"
    rounded: "{rounded.tag}"
    padding: "0 8px"
  fab:
    backgroundColor: "{colors.pink-strong}"
    textColor: "{colors.button-ink}"
    rounded: "{rounded.card}"
    size: "60px"
  title-button:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.night-sky-ink}"
    rounded: "8px"
    width: "44px"
    height: "40px"
  card-picture-replay:
    backgroundColor: "{colors.cream-paper}"
    textColor: "{colors.night-sky-ink}"
    rounded: "{rounded.button}"
    size: "34px"
---

# Design System: 단어복습장 · 예문고르기

## Overview

**Creative North Star: "파스텔 레트로 OS"**

휴대폰 화면 전체가 하나의 옛 컴퓨터 프로그램 창이다. 위쪽은 분홍→라벤더→하늘 그라데이션 제목줄(◀ · 💾 · "Voca" · X 버튼), 그 아래는 크림 종이 창 몸통, 오른쪽 아래에는 분홍 + 버튼. 모든 줄·버튼·대화상자는 굵은 밤하늘 잉크 선과 흐림 없는 어긋난 그림자를 가진 "누르고 싶은 종이 스티커"이고, 누르면 그림자 쪽으로 꾹 눌린다.

이 세계는 공용 디자인 시스템 `code/info class/DESIGN.md`(신현중학교 정보 수업 활동지)와 같다. 단, 단어복습장은 **2026-10-05 빌드의 모양을 그대로 쓴다**(사용자 결정). 원본은 그 뒤 버튼을 모두 오로라 유리 알약으로 바꾸고(10-16) 활동지 16px 최소 글자 규칙(10-20)을 더했지만, 여기에는 들어오지 않았다. 원본을 따라갈지는 사용자가 정할 일이다 — 그때까지 이 문서가 voca 의 기준이다.

분위기는 귀엽고 말랑한 레트로 게임 메뉴. 밀도는 한 손 엄지 복습에 맞춘다: 한 화면에 질문 하나, 큰 글자, 44px 이상의 누를 자리. 밝은 파스텔 테마 하나뿐이며 다크 모드는 없다.

예문고르기는 같은 잉크·종이·파스텔과 같은 스티커 그림자를 자기 변수 이름(`--ink`, `--paper`, `--canvas` …)으로 따로 들고 있는 넓은 작업 화면이다. 두 곳에 있다: 단어복습장 안의 PC·태블릿 화면(+ → `예문 골라 단어장 만들기`, 폭 744px·높이 500px 이상, 터치 화면 포함, 모든 규칙은 `#picker` 안, id 는 `pk-` 로 시작)과 대안으로 남긴 로컬 `예문고르기.html`. 단어복습장 안에서 열려 있는 동안은 단어복습장 창을 숨기고 이 화면이 페이지 스크롤을 쓴다. 묻는 창은 `confirm()` 대신 화면 안 작은 창(대화상자와 같은 노랑 머리 창).

**Key Characteristics:**

- 굵은 밤하늘 잉크 테두리(창·대화상자 4px · 나머지 3px · 작은 알약 2px) + 흐림 0 의 어긋난 그림자.
- 분홍→라벤더→하늘 제목줄 그라데이션이 화면 위 노치 영역까지 이어진다.
- 다섯 글꼴의 역할 분담: 손글씨 제목(강원교육모두) · 통통한 게임 소제목(쿠키런) · 메이플 본문 · 고딕 예문·해석(NEXON Lv2 Gothic) · 영문 픽셀 라벨(Silkscreen).
- 누르면 그림자 쪽으로 이동(`translate(3px,3px)`)하며 그림자가 1px 로 줄어드는 손맛.
- 맞음 = 민트, 틀림 = 연어 — 색과 함께 글·표시로도 알린다.

## Colors

밤하늘 잉크 한 색이 구조를 잡고, 맑은 파스텔이 자리마다 한 역할씩 맡는다.

### Primary

- **밤하늘 잉크 Night-Sky Ink** (`night-sky-ink`): 모든 테두리 · 본문 글자 · 그림자 색의 바탕. 검정 대신 쓰는 부드러운 진보라.

### Secondary

- **진한 페리윙클 Periwinkle Strong** (`periwinkle-strong`): 주요 종이 버튼("공부 시작" 등) 바탕. 누르는 순간 `periwinkle-press`.
- **솜사탕 분홍 · 진한 분홍** (`cotton-pink` · `pink-strong`): 제목줄 그라데이션의 시작, + 버튼, X 버튼, 위험(삭제) 버튼, 해석 속 단어 형광펜(`cotton-pink`).

### Tertiary

- **공부 모드 아이콘 칸**: 가리고 외우기 = 아쿠아(`aqua`), 단어 카드 = 페리윙클(`periwinkle`), 뜻 고르기 = 버터(`butter`), 빈칸 채우기 = 라벤더(`lavender`).
- **버터 Butter** (`butter`): 예문의 빈칸, 앱 아이콘(💾) 버튼 바탕.
- **민트 Mint** (`mint`): 맞음, 진행 막대 채움.
- **연어 Salmon** (`salmon`): 틀림.
- **베리 링크 Berry** (`link-berry`): 경로(빵부스러기) 링크.

### Neutral

- **크림 종이** (`cream-paper`): 창 몸통 · 목록 줄 · 보조 버튼 · 선택지 바탕.
- **분홍 종이** (`blush-paper`): 입력칸 · 출처 태그 바탕.
- **라벤더 책상** (`lavender-desk`) + **모눈 선** (`grid-line`): 예문고르기의 바깥 바탕(모눈). 단어복습장은 휴대폰 전체가 창이라 책상이 보이지 않는다.
- **보라 회색 글자** (`muted-violet`): 작은 설명 · 캡션 · 해석 문장 · 빈 목록 안내(크림 위 약 5.8:1).
- **흐린 라벤더 글자** (`muted-lavender`): 크림 위 3.6:1 로 본문 기준(4.5:1)에 못 미쳐 글자에는 쓰지 않는다. 예문고르기의 보조 글자(`--ink-muted` · `--footer`)도 2026-11-12 부터 `muted-violet`. 품사·뜻 알약 글자는 같은 색 계열을 한 단계 진하게 해서 알약 바탕 위 4.5:1 이상.
- **안개 보라** (`placeholder-haze`): 입력칸 자리표시자 · 점선.
- **버튼 잉크** (`button-ink`): 진한 페리윙클 · 진한 분홍 위 글자.

### Named Rules

**The Ink Outline Rule.** 테두리와 글자는 밤하늘 잉크 하나로만 그린다. 회색 선이나 검정 글자는 이 창에 들어오지 않는다.

**The Right-Answer Pair Rule.** 맞음은 민트, 틀림은 연어 — 늘 이 짝으로, 그리고 색만으로 알리지 않는다(✓ 정답 · ✕ 오답 글자를 함께).

**The No-Neon Rule.** 형광처럼 짙은 색과 어두운 바탕은 쓰지 않는다. 진한 색이 필요하면 밤하늘 잉크로, 밝기가 필요하면 파스텔로.

## Typography

**Display Font:** 강원교육모두(GangwonEdu) (with Do Hyeon, Malgun Gothic)
**Title Font:** 쿠키런(CookieRun 700) (with Jua)
**Body Font:** 메이플스토리(Maplestory 300) (with Gowun Dodum)
**Label Font:** Silkscreen (영문·숫자 전용 픽셀)
**Sentence Font:** NEXON Lv2 Gothic Medium(500) (with Apple SD Gothic Neo, Malgun Gothic) — 예문(영어)과 해석(한글) 문장 전용(2026-11-14 피드백). `--voca-font-sentence`. 파일은 `단어복습장_소스/fonts/`: 전체본 woff + 내장용 서브셋(영문·문장부호·한글 2,350자, `make_subset.py`). 굵기는 500 하나라 문장 속 강조(`b` · 형광펜 `mark`)의 700 은 브라우저가 두껍게 그린다.

**PDF Font (인쇄물 전용):** "PDF로 내려받기"로 만드는 A4 표의 글자는 영어·한글 모두 KoPub World 돋움 Medium(2026-12-17 요청). 화면에는 쓰지 않으므로 다섯 글꼴 규칙과 별개다. 단어는 검정 13pt(칸에 맞춰 7pt 까지 한 줄로 줄이고 그래도 길면 두 줄), 뜻 표의 뜻은 빨강(`0.83 0 0`) 11pt 에서 6pt 까지 줄이며 최대 3줄. 파일은 `단어복습장_소스/fonts/kopub-dotum-medium.pdf.ttf`(영문·기호·한글 11,172자 서브셋, `make_pdf_font.py`) — 빌드가 압축해 앱에 넣고, PDF 에는 쓴 글자만 넣는다.

**Character:** 손글씨 같은 큰 제목, 통통한 게임 글꼴의 줄 이름과 버튼, 둥근 게임 본문, 또렷한 고딕 예문, 옛 컴퓨터의 픽셀 숫자 — 다섯 목소리가 각자 한 역할만 맡는다. 단어복습장은 서체를 파일 안에 내장한다(아티팩트는 바깥 글꼴을 못 불러온다).

**예문고르기의 글꼴:** 같은 메이플스토리를 웹 글꼴 이름 `메이플스토리` · `nexon-maplestory`(unpkg)로 불러와 본문과 화면 제목(22~28px 700)에 쓴다. 쿠키런은 소제목 · 버튼, Silkscreen 은 라벨. 예외 하나 — 작업 중인 큰 영어 단어는 Pretendard 800 46px(`tool-word`)로, PC 작업 화면에서 단어 철자를 또렷하게 보이기 위한 것이다. 단어복습장에는 쓰지 않는다. 단어복습장 안의 예문 고르기 화면은 바깥 글꼴을 못 불러오므로 단어복습장에 내장된 글꼴로 바꿔 쓴다: 소제목·버튼 `--msi-font-round`(쿠키런), 본문·화면 제목 `--msi-font-body`(메이플), 라벨 `--msi-font-pixel`(Silkscreen), 큰 단어·`kbd` 는 Pretendard 대신 시스템 글꼴(`Segoe UI`, `Apple SD Gothic Neo`, `Malgun Gothic`) 800. 후보 문장·해석 · 고른 예문 · Anki 예문은 단어복습장과 같은 NEXON Lv2 Gothic 500(`--f-sentence`).

### Hierarchy

- **Display** (GangwonEdu 400, 38px, 1.2): 뜻 고르기 · 카드의 큰 영어 단어 한 개.
- **Headline** (GangwonEdu 400, 25px, 1.2): 제목줄의 화면 제목("Voca", 폴더 이름). 대화상자 제목은 22px.
- **Title** (CookieRun 700, 20px, 1.75): 빈 화면 제목.
- **Subtitle** (CookieRun 700, 17px, 1.3): 목록 줄 이름 · 선택지 · 메뉴 · 공부 시작 버튼. 출처·품사 알약은 13px.
- **Sentence** (NEXON Lv2 Gothic 500): 빈칸 예문 문장 20px/1.75(줄 간격 넉넉히 — 빈칸 상자가 들어간다), 카드 예문 19px/1.7, 해석 문장 15px/1.8, 결과 화면 예문 14px/1.6.
- **Body** (Maplestory 300, 15px, 1.7): 설명. 작은 설명은 14px.
- **Label** (Silkscreen 400, 11~13px): 개수 배지(`WORDS 24`) · 진행 막대 숫자 · 선택지 번호.

### Named Rules

**The Pixel-Is-English Rule.** Silkscreen 에는 한글을 넣지 않는다. 작품 이름 같은 한글 태그는 쿠키런 알약으로(출처 태그가 그 예).

**The Five Voices Rule.** 글꼴은 다섯 개뿐이고 역할을 바꾸지 않는다(2026-11-14 예문 고딕이 더해져 넷 → 다섯).

## Layout

휴대폰에서는 화면 전체가 창 하나다: 바깥 여백 · 창 둥글기 · 창 그림자를 없애고, 위·옆·아래는 안전 영역(`env(safe-area-inset-*)`)만큼 비운다. 제목줄 그라데이션은 노치 영역까지 칠해진다.

- 제목줄: 높이 40px 버튼들 + 가운데 제목(넘치면 말줄임), 안쪽 여백 10px 12px, 사이 10px.
- 본문: 세로 스크롤, 안쪽 여백 14px(아래 100px — + 버튼 자리).
- 목록: 줄 사이 12px. 첫 화면과 폴더 페이지의 트리는 탐색기 창 하나 안에서 한 단계마다 22px 들여쓰고 단어장은 점선 꺾쇠로 잇는다(Folder Tree).
- 추가(+) 버튼: 오른쪽 16px · 아래 18px 고정, 메뉴는 그 위 230px 폭.
- 대화상자: 키보드에 가리지 않게 화면 위 14vh 에 두고, 최대 420px, 옆 16px.
- 예문고르기: 라벤더 모눈 책상(24px 칸) 위에 넓은 PC·태블릿 작업 화면. 1200px 이상은 세 칸(사이드 240px | 지금 단어 창 300~350px, 스크롤해도 따라 내려옴 | 후보 문장), 821~1199px 는 사이드 | 단어 창 위 · 후보 아래, 820px 이하(아이패드 세로)는 한 칸으로 쌓는다. 후보 카드 왼쪽에 1~9 번호 칸(라벤더, 단어복습장 선택지 번호 칸과 같은 모양). 키보드 안내 글자(`kbd`)는 Pretendard 700(단어복습장 안에서는 시스템 글꼴) — Silkscreen 에서는 S·Z 가 5·2 와 헷갈린다. 첫 화면(파일 올리기)은 같은 폭의 상자 두 개를 위아래로 쌓는다: 위는 파일 올리기, 아래는 `공부하다 찾은 단어 넣기`(노랑 머리 창 `MY WORDS`, 여러 줄 입력 칸 · 저장할 곳을 알려 주는 상태 줄(오류는 `err` 색, 이때 시작 버튼은 흐리게) · `예문 고르기 시작`). 넓은 화면(가로 1000px 이상, 아이패드 가로·PC)에서는 두 상자를 나란히(왼쪽 파일 · 오른쪽 직접 입력, 위 정렬) 놓고 위 여백을 4vh 로 줄여 시작 버튼이 스크롤 없이 보이게 한다. 그 아래에는 노랑 머리 창 `PICTURES` 의 `뜻 그림 보기` 상자(`그림 보기` 버튼 — Card Picture 참고)가 같은 폭으로 붙고, 1000px 이상에서는 두 상자 밑에 한 줄로 길게 놓인다. 고르기 화면 헤더의 처음으로 돌아가는 버튼은 직접 입력일 때 `처음 화면으로`, 파일일 때 `다른 파일 열기`. 단어복습장 안에서는 헤더 오른쪽 맨 끝이 `단어복습장으로`(주 버튼, 닫기)이고, 사이드에 `대본 DB` 상자(작품 수 · 문장 수 · 올린 날, `DB 다시 올리기`)가 하나 더 있다.

## Elevation & Depth

**종이 스티커.** 깊이는 흐림 0 의 어긋난 그림자 하나로만 만든다 — 스티커를 창에 붙인 듯 오른쪽 아래로 딱 떨어지는 그림자. 유리·블러는 이 스냅샷에 없다.

### Shadow Vocabulary

- **창 · 대화상자** (`box-shadow: 8px 8px 0 rgba(75,59,107,.22)`): 대화상자(휴대폰 전체 창은 그림자 없음).
- **카드 · 메뉴** (`box-shadow: 5px 5px 0 rgba(75,59,107,.18)`): + 메뉴.
- **목록 줄** (`box-shadow: 4px 4px 0 rgba(75,59,107,.18)`): 공부 모드 줄과 탐색기 창(폴더·단어장 줄은 창 안의 평평한 줄).
- **버튼** (`box-shadow: 4px 4px 0 rgba(75,59,107,.3)`): 주요 버튼 · + 버튼. 보조 버튼은 `.2`.
- **칩 · 선택지** (`box-shadow: 3px 3px 0 rgba(75,59,107,.15)`): 선택지 · 작은 버튼.
- **제목줄 버튼 · 뜻 그림의 ↻** (`box-shadow: 2px 2px 0 rgba(75,59,107,.15)`).
- **눌림** (`box-shadow: 1px 1px 0 rgba(75,59,107,.35)` + `translate(3px,3px)`): 누르는 순간, 답을 고른 선택지.

### Named Rules

**The Zero-Blur Rule.** 그림자는 언제나 흐림 0 이다. 퍼지는 그림자를 쓰지 않는다.

**The Press-Into-Shadow Rule.** 누를 수 있는 것은 눌릴 때 그림자 쪽으로 움직이고 그림자가 줄어든다. 들뜨는(hover lift) 효과 대신 이것이 손맛이다.

## Shapes

둥근 모서리의 장난감 상자. 바깥으로 갈수록 크게 둥글다 — 대화상자 16px, 목록 줄 · + 버튼 · 메뉴 14px, 버튼 · 선택지 10px, 입력칸 9px, 제목줄 버튼 · 번호 칸 8px, 빈칸 · 태그 6px. 진행 막대와 출처 · 품사 태그는 알약(999px). 모든 형태는 같은 굵은 잉크 선으로 그린다.

## Components

### Buttons

누르면 꾹 들어가는 종이 스티커(이 스냅샷은 오로라 유리 알약 이전).

- **Shape:** 10px 둥글기, 3px 잉크 테두리.
- **Primary:** 진한 페리윙클 바탕 + 버튼 잉크 글자, 쿠키런 18px, 12px 24px 여백, 4px 어긋난 그림자.
- **Active:** 바탕이 `periwinkle-press` 로, `translate(3px,3px)` + 1px 그림자.
- **Secondary:** 크림 바탕 + 잉크 글자. **Danger:** 진한 분홍 바탕(삭제), 누르는 순간 `pink-edge`. 되돌릴 수 없는 확인 버튼은 늘 Danger.
- **Disabled:** 반투명(.5).

### Title Bar Buttons

제목줄의 44×40px 네모 버튼(◀ 뒤로 · 💾 저장·백업 · X 첫 화면). 크림 바탕, 3px 잉크 테두리, 8px 둥글기, 2px 그림자. X 는 진한 분홍 + 픽셀 글꼴, 💾 는 버터.

### List Item (Signature)

공부 모드 줄(가리고 외우기 · 단어 카드 · 뜻 고르기 · 빈칸 채우기). 폴더 · 단어장은 Folder Tree 를 쓴다. 최소 높이 66px, 크림 바탕, 3px 잉크 테두리, 14px 둥글기, 4px 그림자. 왼쪽에 44px 색 아이콘 칸(역할 색 `--accent`), 가운데 쿠키런 17px 이름 + 14px 보라 회색 설명, 오른쪽 `›`. 길게 누르면(0.5초) 이름 수정 · 삭제 메뉴.

### Folder Tree (탐색기 창 — 첫 화면 · 폴더 페이지)

2026-11-14 피드백으로 고른 시안 B. 첫 화면과 폴더 페이지의 폴더 · 단어장은 줄마다 스티커를 붙이지 않고 **옛 컴퓨터 탐색기 창 하나**에 담는다. 폴더 페이지에서는 창 위에 "이 폴더 전체 복습" 버튼이 그대로 있고, 창 머리는 "이 폴더 안" + 픽셀 라벨(`1 FOLDER / 3 DECKS`), 이 폴더의 단어장은 연결선 없는 맨 바깥 줄(54px, 종이 아이콘이 폴더 색 네모와 같은 칸)로 보인다. 하위 폴더가 없으면 바닥 안내는 "눌러서 복습 시작 · 꾹 눌러 이름 수정". 빈 폴더는 창 없이 "비어있어요" 화면.

- **창:** 크림 바탕, 3px 잉크 테두리, 14px 둥글기, 4px 그림자(그림자는 창에만). 머리는 분홍→라벤더 그라데이션(`--msi-gradient-topic`) + 쿠키런 15px "내 단어장" + 오른쪽 픽셀 라벨(`5 FOLDERS`). 바닥은 분홍 종이 띠에 사용법 한 줄("▶ 눌러 펼치기 · 이름 눌러 열기 · 꾹 눌러 이름 수정", 13px 보라 회색).
- **폴더 줄:** 높이 54px, 그림자 없는 평평한 줄, 줄 사이 2px 점선. 왼쪽부터 ▶ 칸(44px 폭, 펼치면 90° 돌아 ▼), 폴더 색 네모(24×20, 2px 잉크), 쿠키런 17px 이름(넘치면 말줄임), 오른쪽 픽셀 숫자 배지(항목 수). ▶ 를 누르면 펼침/접힘, 줄의 나머지를 누르면 폴더 페이지, 꾹 누르면 이름 수정 · 삭제. 누르는 순간 줄이 라벤더로 칠해진다(평평한 줄의 눌림 표시).
- **펼친 폴더:** 그 줄과 안쪽이 연한 라벤더(`--msi-purple` 28% + 크림). 하위 폴더는 한 단계마다 22px 들여쓰고, 단어장 줄(48px)은 부모 ▶ 의 가운데에서 내려오는 점선 꺾쇠(└)로 잇는다. 단어장 아이콘은 위가 굵은 작은 종이(18×22)이고, 오른쪽에 "40단어"(14px 보라 회색).
- **폴더 색:** 차례로 돌리지 않는다. 폴더 id 로 8색(`--msi-accent-1~8`) 중 하나를 정하고, 바로 위 형제 폴더(첫 하위 폴더는 부모)와 같으면 다음 색으로 한 칸 민다. 안의 단어장은 폴더 색을 물려받는다. 색은 전체 트리에서 한 번에 정하므로 첫 화면에서 보든 폴더 페이지에서 보든 같은 폴더는 같은 색이다.

### Quiz Choice

58px 이상 높이의 큰 선택지. 크림 바탕, 10px 둥글기, 3px 그림자, 왼쪽에 30px 라벤더 번호 칸(픽셀 숫자). 고르면 맞음 = 민트, 틀림 = 연어, 나머지는 흐리게(.55).

### Blank (Signature)

예문 속 빈칸: 버터 바탕, 3px 잉크 테두리, 6px 둥글기, 최소 92px 폭의 상자가 문장 안에 들어간다. 해석 문장 속 뜻 단어는 솜사탕 분홍 형광펜.

### Inputs / Fields

- **Style:** 분홍 종이 바탕, 3px 잉크 테두리, 9px 둥글기, 메이플 16px, 11px 12px 여백. 고르기 칸(select)은 높이 46px.
- **Focus:** 테두리가 분홍(`pink-edge`)으로, 바탕은 흰색.
- **Multiline:** 흰 바탕, 10px 둥글기(붙여넣기 칸).

### Dialog

16px 둥글기 · 4px 잉크 테두리 · 8px 그림자의 작은 창. 머리는 제목줄과 같은 그라데이션 + 강원교육모두 22px, 몸통 16px 여백, 아래 버튼 두 개가 반반(높이 50px). 뒤는 잉크색 반투명 막(.38). 지우기 창은 수량("단어장 3개(단어 240개)")과 "되돌릴 수 없어요"를 쓰고, 그 아래 밑줄 글자 단추 "💾 먼저 백업 파일 저장하기"(잉크색, 높이 44px)를 둔다. 고르는 칸이 있는 지우기 창은 아무것도 고르지 않은 채로 시작한다.

### Store Badge

서버에 연결하지 못해 이 기기에만 저장 중일 때만 제목줄 오른쪽에 뜨는 버터색 알약("📱 이 기기 저장", 높이 40px, 3px 잉크 테두리, 2px 그림자). 누르면 "다시 연결" 창.

### Quiz Feedback

맞으면 다음 버튼 안 흰 막대가 1초 동안 차오른 뒤 자동으로 넘어간다. 틀리면 멈춘다: 빈칸 채우기는 빈칸 상자에 정답 단어가 들어가고, 뜻 고르기는 점선 아래로 정답이 들어간 예문(정답 단어는 버터 형광펜)과 해석이 펼쳐진다. 버튼은 "확인했어요 · 다음". 결과 화면의 틀린 줄에도 같은 완성 예문을 쓴다.

### Card Picture (뜻 그림)

2026-12-17 설계(`docs/superpowers/specs/2026-12-17-단어카드-뜻그림-design.md`). 단어 카드 **뒷면**에서 영어 단어(`.fw`) 바로 위, 가운데에 놓는 작은 그림 — 레이(흰 고양이)와 나나(살구색 햄스터)가 단어의 뜻을 보여 준다. 앞면과 다른 공부 모드에는 없고, 그림이 없는 단어는 칸 없이 예전 모양 그대로다. 그림은 앱이 앱 안 Claude 로 바로 그린다(예문 고르기의 버튼) — 못 그린 요청은 세션이 이어서 그린다(`.claude/skills/word-pictures/`). 그림은 테두리·바탕 없이 크림 카드 위에 그대로 얹는다. 기준은 하나다: 예문이 주인공이니, 그림이 예문을 밀어내거나 계속 움직여서 읽기를 방해하면 안 된다.

- **칸 높이:** **128px**, 둘째 예문이 있는 카드(`ex2`)는 **96px**(128px 이면 둘째 해석 끝줄이 휴대폰 390×844 화면 밖으로 밀린다). 그림은 2:1(256×128 · 192×96)로 칸 가운데에 앉는다. 높이를 먼저 정해 두어서 그림이 늦게 떠도 뜻·예문·이전/다음 버튼이 밀리지 않는다.
- **움직임:** 움직이는 그림(① 움직임 · ④ 단어 쪼개기 — 코드로 그린 SVG)은 뒷면이 열리면 **3번** 움직이고 뜻이 가장 잘 보이는 장면에서 **완전히 멈춘다**(숨쉬기·깜빡임 없음, 한 번에 2~3초). `prefers-reduced-motion: reduce` 면 저절로 움직이지 않고 멈춘 장면만 보인다. 정지 그림(② 비유 · ③ 비교 — ElevenLabs 로 만든 2:1 투명 WebP, 512×256)은 움직이지 않는다.
- **↻ 다시 보기:** 움직이는 그림의 오른쪽 위. 누를 자리 **44px**, 보이는 면 **34px**(자리 안쪽 5px 여백), 크림 `#fffdf7` 바탕 · 잉크 **2px** 테두리 · 10px 둥글기 · 그림자 `2px 2px 0 rgba(75,59,107,.15)` — 제목줄 버튼과 같은 말투다. 누르면 그림이 **1번** 움직인다(동작 줄이기에서도 — 사용자가 직접 누른 것이라서). 누르는 순간 `translate(2px,2px)` + 그림자 없음, 포커스 링은 `pink-edge` 3px. 정지 그림에는 없다.
- **[다시 그리기]는 카드에 없다:** 카드 뒷면의 버튼은 ↻ 하나뿐이다(2026-12-19 에 PC·아이패드 카드의 그림 옆 [다시 그리기]와 그 밑 상태 글자를 뺐다). 다시 그리기는 예문 고르기 → **그림 보기**(와 작업 화면의 그림 미리보기)에서만 요청한다 — 아래 "예문 고르기에서".
- **버튼은 카드를 넘기지 않는다:** ↻ 는 눌러도(Enter·Space 포함) 다음 카드로 넘어가지 않는다(`stopPropagation`). 그림의 다른 곳을 누르면 지금처럼 다음 카드로 넘어간다.
- **상태 글자:** `그림 없음` · `그림 대기 중` · `다시 그리기 요청됨` · `그림 있음` — 이 넷뿐이고 색만으로 알리지 않는다. 예문 고르기 "그림 보기" 줄에는 알약으로 보이고(`그림 없음`은 점선 테두리), 카드 뒷면에는 보이지 않는다.
- **그림체:** 레이·나나 10포즈(`단어복습장_소스/pics/chars.json`)를 앱이 직접 그린다 — 그림체를 바꾸면 앱 한 곳만 고쳐도 모든 그림이 바뀐다. 잉크 선 `#4b3b6b`(`night-sky-ink`) · 눈동자 `#26224a`(`button-ink`), 면 색은 분홍 `#f7a8c4`(`pink-strong`) · 입 `#c96a97`(`link-berry`) · 크림 `#fffdf7`(`cream-paper`) · 레이 몸 `#ffffff` · 나나 몸 `#ffe0cc` · 눈물 `#a9dce4`(`aqua`)·`#cfeaf5`. 새 색은 없다 — 흰색·살구·하늘도 `design-tokens/tokens.json` 에 이미 있고(`white` · `apricot` · `sky`), `<img>` 속 SVG 는 앱의 CSS 변수를 쓸 수 없어서 그림 코드가 같은 값을 `pics_core.js` 의 `PIC_THEME` 에 글자로 들고 있다. 캐릭터 잉크 선은 같은 색 stroke 12.5(캐릭터 좌표 — 카드 크기에서 원본보다 1px 굵게), 그림자는 흐림 없이 dx=dy=50 · 잉크 18%(카드 크기에서 약 4px)라서 Zero-Blur Rule 그대로다.
- **외우기 쉽게:** 그림은 단어를 보면 뜻이 바로 떠오르게 그린다. 접두사·어근·접미사에 뜻이 있으면 조각을 글자로 크게 쓰고 조각의 뜻이 움직임으로 합쳐지게(re + turn), 구동사는 뒤 말(off·up·out …)의 핵심 그림으로, 그 밖에는 뜻의 핵심 장면 하나를 과장해서 보인다. 억지 어원 풀이는 하지 않는다(2026-12-21 사용자 결정).
- **캐릭터는 골라 넣는다:** 레이·나나는 뜻을 더 잘 보여 줄 때만 넣는다. 소품·글자·움직임만으로 뜻이 더 또렷하면 캐릭터 없는 그림도 된다(2026-12-21 사용자 결정) — 앱의 장면 검사도 캐릭터 자리 없는 장면을 받는다.
- **장면:** 움직이는 그림은 `viewBox="0 0 400 200"` 안에 그린다. 땅은 `y=186`, 소품은 잉크 선 3.4 · 흐림 없는 그림자 dx=dy=5(장면 좌표), 면 색은 위 팔레트(No-Neon Rule 그대로). 장면 안 글자(④ 단어 쪼개기)는 SVG `<text>` 다. `<img>` 속 SVG 는 앱에 내장한 글꼴을 쓸 수 없어서 `tool-word` 와 같은 시스템 글꼴(`'Segoe UI','Apple SD Gothic Neo','Malgun Gothic',sans-serif` 800, 잉크색)을 쓴다 — 새 글꼴이 아니다.
- **예문 고르기에서:** 같은 그림 칸을 쓴다. 작업 화면에는 뜻 바로 아래에 그림 미리보기(높이 **96px** 고정, 그림이 있을 때만) + 바라는 점 칸 + [다시 그리기]. **그림 보기** 화면(첫 화면의 `뜻 그림 보기` 상자에서 연다)은 위 상자(`PICTURES` 머리 창 — 고르는 칸 `최근 그린 그림`(최근 40장) 또는 `폴더 › … › 단어장`, 주 버튼 [단어장 그림 채우기], [처음 화면으로])와 줄 목록이다. 줄은 그림 칸(카드와 같은 128px · `ex2` 는 96px, 폭 256px) | 단어·뜻·상태 알약 | 바라는 점 칸 + [다시 그리기] 세 칸이고, 1000px 이하에서는 바라는 점 줄이 아래로 내려가 두 칸, 680px 이하에서는 한 칸으로 쌓으며 그림은 가운데에 둔다. 그림이 없거나 그릴 수 없는 줄은 그림 칸만 숨고 글자·버튼은 제자리다.
- **그리는 중 (앱 안 Claude):** [다시 그리기]·[단어장 그림 채우기]·[그림 그리기]는 누르면 바로 그린다. 그리는 동안 이 버튼들은 모두 잠기고(한 번에 하나), 그리기를 시작한 곳에만 "그리는 중…" 한 줄과 [멈추기](44px 이상, 글자 14px 굵게)가 뜬다 — 줄 안 · 작업 화면 미리보기 · 한 번에 여러 장이면 "그림 5장 그리는 중…". [멈추기]를 누르면 조용히 원래 화면으로 돌아간다. 끝나면 토스트: 한 장은 "다시 그렸어요.", 여러 장은 "그림 n장을 그렸어요"(못 그린 것이 있으면 " · k장은 못 그렸어요"), 그릴 것이 없으면 "새로 그릴 그림이 없어요."
- **채우기 버튼 글자:** [단어장 그림 채우기]는 한 번에 5장씩 그리고, 앱 안 Claude 가 있으면 글자에 남은 수가 붙는다 — "단어장 그림 채우기 — 남은 N개"(0 이면 꺼짐). DAY 를 저장한 뒤 작업 화면 옆 칸에 "그림 없는 단어 n개 — 그림 그리기"가 뜬다(그림 없는 단어가 없으면 숨음). 앱 안 Claude 가 없거나 거절하면(사용자가 허용하지 않음 등) 버튼은 예전처럼 요청만 쓰고 세션 안내를 보인다 — [다시 그리기]는 `그림을 다시 그려 달라고 적어 두었어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.`(`PIC_REDO_NOTE`), [단어장 그림 채우기]는 `그림 요청 n개를 넣었어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.`
- **그리지 못했을 때:** 단어 탓(검사에 걸림·그리기 어렵다고 함·한 단어 거절)이면 그 줄(작업 화면은 미리보기) 밑에 작은 글자(12px · `ink-muted`) 한 줄로 `그리지 못했어요 — <까닭>. [다시 그리기]로 다시 해 보세요.`(`picFailText`)를 보인다. 이 줄은 `role="status"` 이고 색만으로 알리지 않는다. 그 밖의 오류는 토스트로 알리고 버튼은 다시 누를 수 있다 — `그림을 그리지 못했어요. 잠시 뒤 다시 눌러 주세요.`(`PIC_ERRORS` 기본), 사용량 제한은 `지금은 그림을 그릴 수 없어요(사용량 제한). 잠시 뒤 다시 눌러 주세요.`, 로그인이 풀리면 `claude.ai 로그인이 풀렸어요. 다시 로그인한 뒤 눌러 주세요.` 두 장 이상을 한꺼번에 그리다 통째로 거절·잘림·빈 답이면 `한꺼번에 그리지 못했어요. 다음부터 한 장씩 그려요. 다시 눌러 주세요.`(`PIC_BATCH_NOTE`)를 보이고, 다음 누름부터 그 단어들을 한 장씩 그려 막는 단어가 위 줄 글(`fail`)로 빠진다(한 장 호출의 읽지 못한 답은 `답이 길어 끝이 잘렸어요 (N자)`·`답 모양(JSON)이 깨져 읽지 못했어요 (N자)`·`답이 비어 있었어요`, 날답이 없으면 `답이 잘리거나 비어 있었어요`). 지난 실패(`fail`)가 있는 줄은 채우기·[그림 그리기]가 건너뛰고 [다시 그리기]로만 다시 그린다.
- **정지 그림을 다시 그릴 때:** 지금 그림이 정지 그림이면 먼저 "지금 그림은 정지 그림이에요. 코드 그림으로 바꿀까요?"를 묻는다([취소] · [바꾸기]).
- **"저장했어요" 알림 (`#add=`):** 그림이 없는 단어에는 [그림 그리기]가 더해진다. 누르면 버튼이 "그리는 중…"으로 잠기고, 끝나면 알림 글 끝에 `그림을 그렸어요.`가 붙는다. 못 그리면 `그림을 그리지 못했어요. 세션에서 Claude 에게 "그림 그려줘"라고 말해 주세요.`가 붙는다(다시 눌러 볼 만한 오류면 버튼이 남는다).

### Floating Add Button

오른쪽 아래 60px 진한 분홍 네모(14px 둥글기) "+". 누르면 ×로 바뀌며 눌린 채로, 위로 메뉴(56px 줄, 점선 구분)가 뜬다.

## Do's and Don'ts

### Do:

- **Do** 테두리는 밤하늘 잉크 3px(대화상자 4px) + 흐림 0 어긋난 그림자로.
- **Do** 누를 수 있는 것은 44px 이상으로, 누르면 `translate(3px,3px)` + 1px 그림자.
- **Do** 상태는 색과 글을 함께 바꾼다(✓ 정답 / ✕ 오답, 저장했어요).
- **Do** 색은 `--msi-*` 토큰으로 쓴다. 단어복습장 원본은 `단어복습장_소스/app_template.html`, 토큰·서체·공용 부품 CSS 는 `node build_app.js` 가 `단어복습장_소스/design_snapshot_2026-10-05.css` 로 채운다(`--latest` 를 붙이면 공용 원본의 최신 CSS — 모양이 바뀐다).
- **Do** 이 모양을 다른 프로젝트에서 쓸 때는 `design-tokens/`(토큰 `--voca-*` · 부품 `.voca-*` · 서체, 원본 `tokens.json` → `node build.mjs`). 값은 이 문서와 같다. 이 문서의 색·모양을 바꾸면 `design-tokens/tokens.json` 도 함께 고친다.
- **Do** 새 보조 글자는 `muted-violet`(#6b5b93) 이상으로 진하게.

### Don't:

- **Don't** 다크 모드나 어두운 바탕을 만들지 않는다.
- **Don't** 형광처럼 짙은 색을 쓰지 않는다.
- **Don't** 퍼지는(블러) 그림자나 유리 효과를 단어복습장에 섞지 않는다 — 원본의 오로라 유리 알약을 들여올지는 사용자가 정한다.
- **Don't** Silkscreen 픽셀 라벨에 한글을 넣지 않는다.
