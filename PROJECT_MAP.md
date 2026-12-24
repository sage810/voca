# PROJECT_MAP — voca (단어복습장 · 예문고르기)

이 프로젝트에 어떤 파일/폴더가 있고 각각 뭘 하는지만 적는다. 왜 그렇게 만들었는지는 `PRODUCT.md`·`DESIGN.md`·`docs/` 몫이다.
"로컬 전용"은 저작물·개인 자료라 `.gitignore` 로 GitHub 에 올리지 않는 것.

## 구조

```
voca/
├─ 단어복습장.html                빌드 결과(휴대폰 앱, claude.ai 아티팩트로 게시)
├─ 단어복습장_소스/
│  ├─ app_template.html          단어복습장 원본
│  ├─ build_app.js               원본 + 디자인 스냅샷 + pics/ 묶음 → 단어복습장.html, picker/ → dist/picker.js
│  ├─ design_snapshot_2026-10-05.css
│  ├─ picker/                    예문 고르기(PC·태블릿) 화면 원본 + test/
│  ├─ pics/                      단어 카드 뒷면 뜻 그림(레이·나나): 캐릭터 데이터 · 그리는 코드(앱 안 Claude 로 바로 그리기 포함) · 장면 확인 도구 + test/
│  └─ dist/picker.js             picker/ 빌드 결과(아티팩트에 picker.js 로 같이 게시)
├─ 예문고르기.html                로컬 대안판 예문 고르기(Claude API 또는 Upstage AI)
├─ build_db.py · build_toeic.py · collect_transcripts.py
├─ feedback-dev.mjs · tools/feedback-mode/
├─ PRODUCT.md · DESIGN.md · CLAUDE.md · PROJECT_MAP.md
├─ docs/superpowers/             계획(plans) · 설계(specs)
├─ .impeccable/                  디자인 시스템 메모 · 평가 기록
├─ .claude/feedback.md · .claude/AGENTS_MAP.md · .claude/skills/word-pictures/
├─ design-tokens/                디자인 토큰 · 부품 · 서체(다른 프로젝트용)
└─ (로컬 전용) sentences.js · toeic.js · transcript/ · 노랭이/ · 노랭이_예문 기반/ · ETS(DAY).zip · 해커스토익기출보카.pdf
```

## 파일별 설명

| 경로 | 역할 |
|---|---|
| `단어복습장_소스/app_template.html` | 단어복습장 원본. 첫 화면과 폴더 페이지의 폴더·단어장은 탐색기 창 트리(`renderTree`), 공부 모드 고르기는 카드 줄(`.item`) |
| `단어복습장.html` | `node 단어복습장_소스/build_app.js` 결과. 직접 고치지 않는다 — 원본을 고치고 다시 빌드 |
| `단어복습장_소스/design_snapshot_2026-10-05.css` | 빌드가 읽는 공용 디자인 CSS 고정본(토큰·서체·부품). `--latest` 빌드는 공용 원본을 읽는다 |
| `단어복습장_소스/fonts/` | 예문·해석 문장 글꼴(NEXON Lv2 Gothic Medium). snapshot CSS 에 든 네 글꼴과 달리 `fonts.css` 를 build_app.js 가 따로 붙여 내장. 전체본 woff + 내장용 서브셋(`make_subset.py`). "PDF로 내려받기" 전용 KoPub 돋움 Medium 서브셋 ttf(`make_pdf_font.py`)는 화면 글꼴과 달리 build_app.js 가 deflate 로 압축해 넣고 앱이 PDF 에 쓴 글자만 담는다 |
| `단어복습장_소스/picker/` | 단어복습장 안 예문 고르기 화면 원본(apkg 읽기·DB 저장·AI·DAY 저장·첫 화면 직접 입력). `test/` 는 `node --test "단어복습장_소스/picker/test/*.test.js"` |
| `단어복습장_소스/picker/direct_input.js` | `save_day.js` 처럼 화면과 무관한 순수 함수(UI 없음). 직접 입력용 — 글 나누기(단어만 적은 줄은 뜻을 빈 채로 넣어 AI가 채움) · 날짜 제목 · 같은 날 단어 합치기 · 시작한 뒤 고친 글로 고르던 진행 옮기기 |
| `단어복습장_소스/picker/export_md.js` | MD 파일 내려받기용 순수 함수 — 필드 HTML(굵게 · 품사 꼬리표 · `<br>`)을 마크다운으로 바꿔 단어별 묶음(`## 단어` · `**뜻**` · `> 예문` · `> 해석`)을 만든다. 둘째 예문(`example2`·`translation2`)이 있으면 둘째 인용 블록이 붙는다. `예문고르기.html` 에도 같은 코드가 있고 `test/export_md.test.js` 가 둘이 같은지 본다. build_app.js 가 앱 본문에도 `window.VocaMd` 로 넣어 모드 선택의 "MD로 내려받기"(`saveMd`)가 쓴다 |
| `단어복습장_소스/dist/picker.js` | picker/ 를 한 파일로 묶은 결과. PC·아이패드 화면에서 + → 예문 고르기를 처음 열 때만 불러온다(휴대폰은 받지 않음) |
| `단어복습장_소스/pics/` | 단어 카드 뒷면 뜻 그림(레이·나나). `build_app.js` 가 `chars.json` + `pics_core.js` · `pics_store.js` · `pics_draw.js` · `pics_view.js` 를 한 묶음으로 이어 `app_template.html` 의 `/*__PICS__*/` 자리에 넣고, 앱과 예문 고르기가 `window.VocaPics` 로 쓴다(묶음에 들어가는 `pics_*.js` 에는 `</script`·`<!--`·`})();` 만 있는 줄을 두지 않는다). `test/` 는 `node --test "단어복습장_소스/pics/test/"*.test.js` |
| `단어복습장_소스/pics/chars.json` | 레이·나나 5포즈씩 10포즈의 SVG 부품(몸 실루엣·면 색·잉크 선·눈·몸 밖 표시). `trace_chars.py` 가 원본 PNG 에서 만든 결과라 손으로 고치지 않는다 |
| `단어복습장_소스/pics/trace_chars.py` | 원본 레이·나나 PNG(저장소 밖)를 색 층별로 따서 `chars.json` 으로 만든다. `python -P trace_chars.py <원본 폴더> <출력 폴더>`, 시드를 고정해 매번 같은 결과 |
| `단어복습장_소스/pics/pics_core.js` | 화면·저장소와 무관한 순수 함수 — 단어키 `picKey` · 그림 요청 `requestEntry` · 상태 글자 `statusOf` · 칸 높이 `pictureHeight`(128px, 예문 둘이면 96px) · 캐릭터·장면 조합 `composeScene`. 브라우저(묶음)와 node(시험)에서 같이 쓴다 |
| `단어복습장_소스/pics/pics_store.js` | 그림(`pics/<단어키>`)·그림 요청(`picq/<단어키>`)을 읽고 쓰는 아티팩트 db 저장소 `makePicStore`. db 가 없거나 오류가 나도 던지지 않는다 |
| `단어복습장_소스/pics/pics_draw.js` | 앱 안 Claude 로 그림을 바로 그리는 엔진 `drawPictures` — `sample.json` 을 누른 한 번에 한 번만 부르고(묶음 `PIC_DRAW_BATCH` = 5장, 한 번에 하나), 답을 `sceneProblems`(장면 검사)로 거른 뒤 `pics/<단어키>` 에 `by: "app"` 으로 쓰고 `picq` 요청을 지운다. 단어 탓 실패는 `picq` 에 `fail: {code, reason, at}` 로 남긴다. 순수 함수라 node 에서도 시험한다 |
| `단어복습장_소스/pics/pics_view.js` | 그림 칸에 그림을 그리는 `renderPicture`(Blob URL `<img>`, ↻ 버튼, 3번·1번·멈춤)와 `window.VocaPics` 내보내기. 브라우저 전용 |
| `단어복습장_소스/pics/cdp.mjs` | 브라우저 확인 도우미(의존성 없음) — 작은 정적 서버 `serve` + 헤드리스 Edge `openPage`(클릭·키·스크린샷·콘솔 오류). 이 PC 에는 Playwright 가 없어 브라우저 확인은 이것으로 한다 |
| `단어복습장_소스/pics/check_scene.mjs` | 장면 확인 도구 — `node 단어복습장_소스/pics/check_scene.mjs <장면 파일> <출력 폴더>` 가 멈춘 장면·움직임 사진 5장을 실제 시간으로 찍는다. 망가진 장면은 까닭을 알리고 사진 없이 종료 코드 1 |
| `단어복습장_소스/pics/scenes/` | 예시 장면 `return.scene.svg`. 그린 장면의 원본은 db 이고 이 폴더에는 예시만 둔다 |
| `단어복습장_소스/pics/test/` | 단위 시험(`chars` · `pics_core` · `pics_store` · `check_scene` · `pics_draw`)과 브라우저 확인 `app_pics.e2e.mjs`(카드 뒷면) · `picker_pics.e2e.mjs`(예문 고르기 그림 보기)(공용 `e2e_util.mjs`, 사진 폴더를 인자로 주면 휴대폰·PC 사진을 남긴다). `fixtures/` 는 예시 장면과 지어낸 짧은 대본 DB(실제 `sentences.js`·`toeic.js` 는 쓰지 않는다) |
| `.claude/skills/word-pictures/SKILL.md` | 뜻 그림을 그리는 Claude 세션 절차 — `picq` 요청을 읽고 유형(움직임·쪼개기·비유·비교)을 골라 그린 뒤 `pics` 에 쓰고 요청을 지운다. 정지 그림은 ElevenLabs(크레딧은 묶음마다 사용자 승인) |
| `예문고르기.html` | 단어복습장 안 예문 고르기와 같은 일을 하는 로컬 파일판. AI 는 내 API 키로 Claude(기본 Opus 5.5) 또는 Upstage Solar. 키는 `claude-key.local.js`·`upstage-key.local.js`(git 제외) |
| `build_db.py` | `transcript/` → `sentences.js`(문장 DB). `build_toeic.py` 는 노랭이 예문 txt → `toeic.js` 로 같은 일 |
| `collect_transcripts.py` | 드라마 대본·자막을 받아 `transcript/` 에 저장 |
| `feedback-dev.mjs` · `tools/feedback-mode/` | HTML 에 피드백 오버레이를 끼워 보여 주는 로컬 서버(127.0.0.1:5199) → `.claude/feedback.md` 에 쌓임 |
| `PRODUCT.md` · `DESIGN.md` | 제품 방향 · 디자인 시스템(Folder Tree · Card Picture 포함) |
| `CLAUDE.md` | 이력관리 규칙(한글 커밋) |
| `docs/superpowers/` | 예문 보내기 · 예문고르기→단어복습장 합치기 · 단어 카드 뜻 그림 계획과 설계 |
| `design-tokens/` | 단어복습장 모양을 다른 프로젝트에서 쓰도록 뽑아 둔 디자인 토큰(`tokens.json` → `node build.mjs` → `tokens.css`·`fonts.css`, `--inline` 이면 `voca.inline.css`) + 부품 `.voca-*`(`components.css`·`soft.css`) + 서체 5종 + `preview.html`. 값은 DESIGN.md 와 같다 |
