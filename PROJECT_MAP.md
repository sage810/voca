# PROJECT_MAP — voca (단어복습장 · 예문고르기)

이 프로젝트에 어떤 파일/폴더가 있고 각각 뭘 하는지만 적는다. 왜 그렇게 만들었는지는 `PRODUCT.md`·`DESIGN.md`·`docs/` 몫이다.
"로컬 전용"은 저작물·개인 자료라 `.gitignore` 로 GitHub 에 올리지 않는 것.

## 구조

```
voca/
├─ 단어복습장.html                빌드 결과(휴대폰 앱, claude.ai 아티팩트로 게시)
├─ 단어복습장_소스/
│  ├─ app_template.html          단어복습장 원본
│  ├─ build_app.js               원본 + 디자인 스냅샷 → 단어복습장.html, picker/ → dist/picker.js
│  ├─ design_snapshot_2026-10-05.css
│  ├─ picker/                    예문 고르기(PC·태블릿) 화면 원본 + test/
│  └─ dist/picker.js             picker/ 빌드 결과(아티팩트에 picker.js 로 같이 게시)
├─ 예문고르기.html                로컬 대안판 예문 고르기(Upstage AI)
├─ build_db.py · build_toeic.py · collect_transcripts.py
├─ feedback-dev.mjs · tools/feedback-mode/
├─ PRODUCT.md · DESIGN.md · CLAUDE.md · PROJECT_MAP.md
├─ docs/superpowers/             계획(plans) · 설계(specs)
├─ .impeccable/                  디자인 시스템 메모 · 평가 기록
├─ .claude/feedback.md · .claude/AGENTS_MAP.md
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
| `단어복습장_소스/picker/export_md.js` | MD 파일 내려받기용 순수 함수 — 필드 HTML(굵게 · 품사 꼬리표 · `<br>`)을 마크다운으로 바꿔 단어별 묶음(`## 단어` · `**뜻**` · `> 예문` · `> 해석`)을 만든다. `예문고르기.html` 에도 같은 코드가 있고 `test/export_md.test.js` 가 둘이 같은지 본다 |
| `단어복습장_소스/dist/picker.js` | picker/ 를 한 파일로 묶은 결과. PC·아이패드 화면에서 + → 예문 고르기를 처음 열 때만 불러온다(휴대폰은 받지 않음) |
| `예문고르기.html` | 단어복습장 안 예문 고르기와 같은 일을 하는 로컬 파일판. AI 가 Claude 대신 Upstage |
| `build_db.py` | `transcript/` → `sentences.js`(문장 DB). `build_toeic.py` 는 노랭이 예문 txt → `toeic.js` 로 같은 일 |
| `collect_transcripts.py` | 드라마 대본·자막을 받아 `transcript/` 에 저장 |
| `feedback-dev.mjs` · `tools/feedback-mode/` | HTML 에 피드백 오버레이를 끼워 보여 주는 로컬 서버(127.0.0.1:5199) → `.claude/feedback.md` 에 쌓임 |
| `PRODUCT.md` · `DESIGN.md` | 제품 방향 · 디자인 시스템(Folder Tree 포함) |
| `CLAUDE.md` | 이력관리 규칙(한글 커밋) |
| `docs/superpowers/` | 예문 보내기 · 예문고르기→단어복습장 합치기 계획과 설계 |
| `design-tokens/` | 단어복습장 모양을 다른 프로젝트에서 쓰도록 뽑아 둔 디자인 토큰(`tokens.json` → `node build.mjs` → `tokens.css`·`fonts.css`, `--inline` 이면 `voca.inline.css`) + 부품 `.voca-*`(`components.css`·`soft.css`) + 서체 5종 + `preview.html`. 값은 DESIGN.md 와 같다 |
