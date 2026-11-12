# 피드백 모드 안내서

## 1. 피드백 모드란

개발 중인 웹앱 화면 위에서 **"여기 이거 고쳐줘"를 바로 찍어서 Claude Code 에게 전달**하는 도구다.

- 개발 서버(`npm run dev`)에서만 동작한다. 배포 빌드에는 들어가지 않는다.
- 화면에서 요소를 클릭 → 메모나 글자 수정을 적어 보냄 → 프로젝트의 `.claude/feedback.md` 에 쌓임.
- Claude Code 가 세션을 시작할 때 이 파일의 `[ ]`(처리 전) 항목을 먼저 읽고 코드에 반영한 뒤 `[x]` 로 바꾼다.

말로 "그 카드 위쪽 버튼 있잖아…" 하고 설명하는 대신 요소를 직접 클릭하면 CSS 경로·원문·화면 크기까지 같이 기록되므로
Claude 가 어느 화면의 어느 요소인지 헷갈리지 않는다.

## 2. 사용법 (사람)

1. `npm run dev` 로 개발 서버를 켜고 앱을 연다.
2. 화면 구석의 **"피드백" 버튼**을 누르면 모드가 켜진다 (버튼이 빨갛게 바뀌고 "피드백 끄기 (Esc)" 표시).
3. 고치고 싶은 **요소를 클릭**한다. 켜져 있는 동안은 링크·버튼의 원래 동작이 막히고 패널만 열린다.
4. 패널에서 둘 중 하나(또는 둘 다)를 적는다.
   - **글자 고치기**: 원문이 채워져 있다. 바꾸면 화면에 바로 반영돼 미리 볼 수 있다. (새로고침하면 원래대로 — 진짜 반영은 Claude 가 코드를 고쳐서 한다.) 글자가 없는 요소는 이 칸이 비활성화된다.
   - **메모**: "이 버튼을 검색창 왼쪽으로, 글자는 더 크게" 같은 자유 요청.
   - **디자인 추천 받기** (체크박스, `designRecommend: false` 로 끌 수 있음): "밋밋해", "색이 어색해"처럼 정답이 하나가 아닌 요청일 때 켠다.
     Claude 가 바로 고치지 않고 후보 2~3개를 먼저 보여 주고, 고른 것만 반영한다. (8번 참고)
5. **보내기** → 배지 숫자가 올라가고 `.claude/feedback.md` 에 기록된다. **취소**는 기록 없이 닫기.
6. **보낸 내용 다시 보고 고치기**: 보낸 직후 화면 아래에 뜨는 알림의 **"보기·수정"**, 또는 **"보낸 목록"** 버튼(모드가 꺼져 있어도 보임).
   - 처리 전(`[ ]`) 항목이 최신순으로 나온다. **수정**: 고친 글자·메모·"디자인 추천 받기"를 바꿔 저장 → 파일의 해당 항목이 바로 고쳐진다. 요소·위치·화면은 그대로다.
   - **삭제**: 두 번 눌러야 지워진다(첫 번째는 "정말 삭제"로 바뀜). 메모·고친 글자·디자인 추천 중 하나는 남아 있어야 저장된다.
   - 이미 처리된(`[x]`) 항목은 "처리된 항목 보기"로 읽기만 할 수 있다(서버도 거부한다).
7. **Esc**: 패널이 열려 있으면 패널 닫기 → 목록이 열려 있으면 목록 닫기 → 한 번 더 누르면 모드 끄기.

팁: 여러 곳을 돌아다니며 쌓은 뒤 Claude 에게 "피드백 모드 처리해줘"라고 하면 한 번에 반영된다.

## 3. 무엇이 기록되나

```
## 2026. 10. 1. 15:02:11 · /rentals/return
- 종류: 글자 수정            ← 글자 수정 / 메모
- 요소: button.btn.btn-primary  (글자: "저장")
- 위치: main > div.card > table.data > tbody > tr:nth-of-type(1) > td:nth-of-type(10) > button.btn.btn-primary
- 수정: "저장" → "반납 처리"
- 메모: 확인자 안 골라도 눌리게 해줘
- 디자인 추천: 요청            ← "디자인 추천 받기" 를 켰을 때만
- 화면: 앱 이름 · 1440×900
- 상태: [ ] 처리 전
```

| 항목 | 의미 |
|---|---|
| 제목줄 | 보낸 시각 · 그때 화면 주소(라우트) — 항목의 열쇠(key)이기도 하다 |
| 위치 | 클릭한 요소까지의 CSS 경로 — 코드에서 해당 컴포넌트를 찾는 열쇠 |
| 수정 | 원문 → 수정문 (글자 수정일 때) |
| 메모 | 자유 요청 |
| 화면 | 앱 이름 · 창 크기 (모바일 요청인지 구분) |
| 디자인 추천 | 있으면 Claude 가 후보를 먼저 제안하고 선택을 기다린다 |
| 상태 | `[ ]` 처리 전 → Claude 가 처리 후 `[x]` + 한 줄 설명 |

기록 파일의 항목 이름은 Claude 스킬이 읽는 약속이라 화면 언어(`locale`)와 상관없이 **한국어로 고정**이다.

## 4. Claude 가 처리하는 방식

1. 파일에서 `[ ]` 항목을 읽는다.
2. `위치` 의 CSS 경로·클래스명·원문 글자로 코드를 찾아 반영한다 (요청 범위만 최소 수정).
3. 처리한 항목은 `[x]` 로 바꾸고 무엇을 했는지 한 줄 덧붙인다.
4. 요청이 **데이터**(원본이 따로 있는 값)에 대한 것이면 코드가 아니라 원본을 고치는 방법으로 안내한다.
5. 모호하거나 충돌하는 항목은 추측하지 않고 묻는다(`[ ]` 로 남김).

프로젝트의 `CLAUDE.md` 에 "세션 시작 때 `.claude/feedback.md` 의 `[ ]` 항목 먼저 처리" 한 줄이 있으면 부르지 않아도 자동으로 처리된다.
`/feedback_mode` 스킬(`skill/SKILL.md`)로 직접 호출할 수도 있다.

## 5. 디자인 토큰

모양은 **CSS 변수 `--fbm-<그룹>-<이름>`** 으로 정한다 (색 16 · 모서리 5 · 그림자 3 · 크기 7 · 글꼴 5 · 레이어 1 · 모션 1 = 38개).
전체 목록과 쓰이는 곳은 [tokens/TOKENS.md](tokens/TOKENS.md), 원본은 [tokens/feedback-tokens.json](tokens/feedback-tokens.json).

덮어쓰는 세 가지 길 (우선순위 낮음 → 높음):

1. **기본값** — 오버레이가 `:where(:root){…}` 로 넣는다(특이도 0).
2. **앱 CSS** — 앱 전역 CSS 에 `:root{ --fbm-color-accent:#0a84ff; }`. 앱의 토큰 변수를 그대로 가리키면(`var(--brand)`) 앱 테마를 따라간다.
   스타일시트가 먼저 로드되든 나중이든 항상 이긴다.
3. **옵션** — `mountFeedbackMode({ tokens: { 'color-accent': '#0a84ff' } })`. 오버레이 루트에 직접 적용돼 가장 세다.

의미 있는 짝(바탕/글자)은 같이 바꾼다 — `accent` 를 바꾸면 그 위 글자 `on-accent` 도, `ink` 를 어둡게↔밝게 뒤집는다면(다크) `on-ink` 도 뒤집는다.
새 값은 `node --test test/contrast.test.mjs` 의 짝 목록으로 대비를 확인한다(견본 `dark.css` 도 이 시험을 통과한다).

토큰을 **추가·삭제**하려면 `feedback-tokens.json` 을 고치고 `node tokens/build.mjs` → `src/tokens.js`·`feedback-tokens.css`·`TOKENS.md` 가 다시 만들어진다
(새 토큰을 `overlay.js` 의 CSS 에서 `var(--fbm-…)` 로 쓰면 된다).

## 6. 화면 글자와 언어

화면 글자는 `src/messages/ko.js` · `en.js` 에 키로 모여 있다.

```js
mountFeedbackMode({ locale: 'en' });                         // 영어
mountFeedbackMode({ messages: { send: '전송', cancel: '닫기' } }); // 일부만 바꾸기
```

다른 언어는 `ko.js` 를 복사해 번역하고 `messages` 옵션으로 통째로 넘기면 된다(`{이름}` 자리는 실행 때 값으로 바뀐다).

## 7. 설치와 재사용

### Vite 앱 (React·Vue·Svelte·바닐라 모두)

```bash
node "<키트 폴더>/install.mjs" "<프로젝트 폴더>" [--dir tools/feedback-mode] [--skill] [--force]
```

복사 뒤 출력되는 대로 (1) `vite.config` 에 플러그인, (2) 진입점에 DEV 가드 import 한 줄, (3) `CLAUDE.md` 에 지침 한 줄. 설정 파일은 직접 고친다.
`--skill` 이면 `.claude/skills/feedback_mode/SKILL.md` 도 복사한다(모든 프로젝트에서 쓰려면 `~/.claude/skills/feedback_mode/` 로 복사).

### Vite 가 아닌 앱 (webpack·Next·정적 페이지)

오버레이는 그대로 쓰고, 기록만 받는 서버를 따로 띄운다.

```bash
node tools/feedback-mode/standalone.mjs --port 5199 --file .claude/feedback.md
```
```js
// 앱 진입점(개발 때만) — 번들러가 ESM import 를 못 하면 <script type="module"> 로 불러도 된다
import('./tools/feedback-mode/overlay.js').then((m) => m.mountFeedbackMode({ app: '앱 이름', endpoint: 'http://localhost:5199/__feedback' }));
```

같은 서버 안에 붙이려면 Express/Connect 에서 `app.use('/__feedback', createFeedbackHandler({ path: '<절대경로>/.claude/feedback.md' }))` (`src/handler.js`).
독립 서버는 CORS 를 열어 두므로 **개발 PC 안에서만** 쓴다.

### 엔드포인트 (서버가 하는 일)

| 요청 | 의미 |
|---|---|
| `GET /__feedback` | `{ file, open }` — 처리 전 개수 |
| `GET /__feedback?list=1` | 항목 목록(최신이 앞) |
| `POST` | 항목 추가 → `{ ok, file, key }` |
| `PUT { key, note?, newText?, design? }` | 처리 전 항목 고치기 (처리된 항목은 409) |
| `DELETE { key }` | 처리 전 항목 지우기 |

## 8. ui-ux-pro-max 연결 (디자인 추천)

[ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) 스킬(UI 스타일·팔레트·폰트·UX 가이드라인 검색)이 있으면 이렇게 이어진다.

```
[피드백 패널] "디자인 추천 받기" 체크 → 보내기
        ↓
[.claude/feedback.md]  - 디자인 추천: 요청
        ↓
[/feedback_mode 처리]  메모 주제로 도메인 선택 → search.py --domain … 검색
                       → 앱의 기존 디자인 토큰에 맞춰 후보 2~3개 제시
        ↓
[사용자] 하나 고름 → 그 후보만 코드에 반영 → [x]
```

- 언제 켜나: "밋밋해", "답답해", "색이 어색해"처럼 **정답이 하나가 아닌** 요청. "왼쪽으로 옮겨"처럼 지시가 분명하면 켤 필요 없다.
- 도메인: 색/대비 → `color`, 글꼴 → `typography`, 차트 → `chart`, 아이콘 → `icons`, 여백/배치/표/폼/터치 → `ux`, 분위기 전체 → `style`.
- **전체 테마 추천(`--design-system`)은 앱의 기존 분위기와 안 맞을 수 있다** — 항목별 `--domain` 검색만 쓰고 결과는 기존 토큰 안에서 번역한다.
- 스킬이 없는 프로젝트는 `mountFeedbackMode({ designRecommend: false })` 로 체크칸을 뺀다.
- 설치: `npx --yes ui-ux-pro-max-cli init --ai claude` (Python 3 필요).

## 9. 범위와 한계

- **화면(글자·배치·동작) 요청 전용.** 원본이 따로 있는 데이터(시트·DB)는 피드백 모드가 아니라 그 원본을 고쳐야 한다.
- 글자 미리보기는 DOM 만 바꾼 것이다. 새로고침하면 사라지고, 실제 변경은 코드 수정으로만 일어난다.
- 개발 서버 전용이다. 배포 주소에는 버튼이 없다.
- 파일은 **로컬에 쌓이는 텍스트**다. 외부로 전송되지 않는다. git 에 올리고 싶지 않으면 `.gitignore` 에 `.claude/feedback.md` 를 넣는다.
- **시험이 이 파일을 건드리는 프로젝트가 있다** — 피드백 모드를 켠 채 자동 시험(브라우저 자동화)을 돌릴 때는 시험용 서버·임시 파일을 따로 쓰고, 전체 시험 전에는 `.claude/feedback.md` 사본을 떠 둔다.

## 10. 문제 해결

| 증상 | 확인 |
|---|---|
| 버튼이 안 보인다 | `npm run dev`(개발 서버)로 연 화면인가? 배포본/`preview` 에는 없다. 진입점에 DEV import 줄이 있는지, 콘솔에 import 오류가 없는지 |
| 보내기를 눌러도 파일이 안 생긴다 | `vite.config` 에 `feedbackMode()` 가 있는지, 서버를 재시작했는지. 브라우저에서 `/__feedback` 을 열어 `{"file":…,"open":N}` 이 나오는지. 오버레이 `endpoint` 와 서버 `endpoint` 가 같은지 |
| 켜 놨는데 링크가 그대로 동작한다 | 버튼 색(빨강 = 켜짐) 확인. Esc 로 꺼졌는지 |
| 모양이 앱과 안 맞는다 | 5번 — `--fbm-*` 를 앱 CSS 에서 덮어쓴다. 안 먹으면 변수 이름 철자(`--fbm-color-…`)와 스타일시트가 실제로 로드되는지 확인 |
| 버튼이 앱의 다른 요소를 가린다 | `position: 'bottom-left'`, 또는 `--fbm-size-edge` 로 가장자리 간격 조절 |
| 피드백이 쌓였는데 Claude 가 모른다 | 세션 시작 지침(`CLAUDE.md` 한 줄)이 없거나 이미 열려 있던 세션 → "피드백 모드 처리해줘" 라고 요청 |
