# Napkin Runbook

## Curation Rules
- Re-prioritize on every read.
- Keep recurring, high-value notes only.
- Max 10 items per category.
- Each item includes date + "Do instead".

## Execution & Validation (Highest Priority)
0. **[2026-12-13] 이 폴더가 GitHub(origin/main)보다 한 달(33커밋) 뒤처진 채로 하루 작업을 해서 7개 파일이 충돌함**
   Do instead: 작업 전에 `git fetch` 후 `git status -sb` 로 behind 수를 확인하고, 뒤처져 있으면 고치기 전에 사용자에게 먼저 알린다. `git pull` 은 충돌 범위를 본 뒤에 한다.
1. **[2026-12-13] `단어복습장.html` 은 빌드 결과(2MB대, 서체 내장)라 직접 고치면 다음 빌드에 사라짐**
   Do instead: `단어복습장_소스/app_template.html` 을 고치고 `node 단어복습장_소스/build_app.js` 로 다시 만든다(기본은 10-05 디자인 스냅샷, `--latest` 는 모양이 바뀔 수 있으니 요청받았을 때만).
2. **[2026-12-13] `index (1).html` 은 `예문고르기.html` 의 예전 사본(내용이 다름, git 에 안 올라감)**
   Do instead: `예문고르기.html` 만 고친다. 사본도 바꿀지는 사용자에게 묻는다.
3. **[2026-12-13] 화면 확인 없이 "됐다"고 하지 않는다**
   Do instead: `node feedback-dev.mjs` → `http://127.0.0.1:5199/<파일>.html` 로 열어 확인하고, 못 했으면 "확인 못 함"이라 말한다.

## Shell & Command Reliability
1. **[2026-12-13] HTML 이 커서(예문고르기 110KB, 단어복습장 2MB) 통째로 읽으면 느리고, Grep 결과도 긴 줄은 생략됨**
   Do instead: 함수 이름·화면 글자로 Grep 해서 줄 번호를 찾고 그 근처만 Read.
2. **[2026-12-13] `sentences*.js`(수십 MB)·`toeic.js`·`transcript/`·zip·PDF 는 데이터라 읽거나 검색 대상에 넣으면 안 됨**
   Do instead: Grep 에 `glob` 으로 `*.html`·`*.py`·`*.md` 만 지정한다.
3. **[2026-12-13] Git Bash 에서 `node - <<'EOF'`·`node -e` 로 넘긴 스크립트 안의 한글이 깨져 "글자를 못 찾음"으로 실패함(CRLF 탓으로 오해하기 쉬움)**
   Do instead: 한글이 든 스크립트는 Write 로 scratchpad 에 `.js` 파일을 만들고 `node 파일` 로 실행한다. 테스트는 `node --test "단어복습장_소스/picker/test/"*.test.js`(폴더만 주면 Node 24 에서 실패).
4. **[2026-12-13] `단어복습장.html`(게시본)만 고치면 원본에 없어 다음 빌드에 사라짐 — 별표·북마크 기능이 그랬음**
   Do instead: `app_template.html`·`picker/` 를 고치고 빌드한 뒤, 게시 전에 Artifact read 로 받은 게시본과 빌드 결과를 diff 해서 게시본에만 있는 내용이 없는지 본다.

## Domain Behavior Guardrails
1. **[2026-12-13] 대본·문장 DB·토익 예문·단어 덱은 저작물 — 공개 저장소에 올리지 않는다**
   Do instead: `.gitignore` 는 "모두 제외 + 예외만 허용" 방식이니 새 파일을 올리려면 예외 줄을 추가하고, 데이터 파일은 예외에 넣지 않는다(`PRODUCT.md`).
2. **[2026-12-13] impeccable 디자인 훅이 `예문고르기.html` 의 `#8b7cb8` 글자 대비(3.6:1)를 고칠 때마다 경고함 — 기존 스타일**
   Do instead: 요청과 무관하면 고치지 않고, 그대로 뒀다고 한 줄로 알린다.

3. **[2026-12-13] 글꼴이 지정과 다르게 보이면 CSS 보다 CDN 주소부터 — 예문고르기의 쿠키런 주소가 404 라 대체 글꼴로 나왔음**
   Do instead: `curl -sI <글꼴 주소>` 로 200 인지 확인한다. 쿠키런은 CDN 에 `CookieRun-Regular.woff` 만 남아 있고, Bold 가 필요하면 `code/info class/design/fonts/CookieRun-700.woff2` 를 내장한다.

## User Directives
1. **[2026-12-13] 예문은 대본 인용 또는 작품 내용에 맞춘 창작, 한 항목은 한 작품으로 통일**
   Do instead: 한 단어의 예문에 여러 작품을 섞지 않는다.
2. **[2026-12-13] 결정할 일은 혼자 정하지 않는다**
   Do instead: 선택지 2~4개와 추천안을 보여 주고 답을 받은 뒤 진행한다.
