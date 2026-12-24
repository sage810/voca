# Napkin Runbook

## Curation Rules
- Re-prioritize on every read.
- Keep recurring, high-value notes only.
- Max 10 items per category.
- Each item includes date + "Do instead".

## Execution & Validation (Highest Priority)
1. **[2026-12-13] 이 폴더가 GitHub(origin/main)보다 한 달(33커밋) 뒤처진 채로 하루 작업을 해서 7개 파일이 충돌함**
   Do instead: 작업 전에 `git fetch` 후 `git status -sb` 로 behind 수를 확인하고, 뒤처져 있으면 고치기 전에 사용자에게 먼저 알린다. `git pull` 은 충돌 범위를 본 뒤에 한다.
2. **[2026-12-13] `단어복습장.html`·`dist/picker.js` 는 빌드 결과라 직접 고치면 다음 빌드에 사라짐 — 게시본에만 있던 별표·북마크 기능이 그랬음**
   Do instead: `단어복습장_소스/app_template.html`·`picker/` 를 고치고 `node 단어복습장_소스/build_app.js` 로 다시 만든다(기본은 10-05 디자인 스냅샷, `--latest` 는 요청받았을 때만). 게시 전에 게시본과 빌드 결과를 diff 해서 게시본에만 있는 내용이 없는지 본다.
3. **[2026-12-15] "아이패드 아티팩트에 반영" = 단어복습장 아티팩트 재게시. 다른 PC 에서 이미 게시했을 수 있음**
   Do instead: slug `c0477cc0-5005-418b-9996-ce88043f564e` 를 `list_files` → 빌드 후 비교. `picker.js` 는 sha256 이 같으면 이미 반영. `index.html` 은 게시 서버가 감싼 줄(1행 `<!doctype…><body>`, 끝 `</body></html>`) 때문에 sha 가 늘 달라서 `read_file paths` 로 받아 `diff --strip-trailing-cr` 로 본다. 다르면 `publish_files`(index.html←`단어복습장.html`, picker.js←`단어복습장_소스/dist/picker.js`). 기능 선언(assets·db·downloads·sample·user)은 그대로 이어진다.
   [2026-12-23] 게시본이 main 에 안 합친 `worktree-word-pictures` 브랜치(뜻 그림)에서 나온 적 있음 — 게시본에만 있는 기능이 보이면 `git branch -a`·`git worktree list` 로 그 브랜치를 찾아 main 에 합친 뒤 게시한다(그냥 덮으면 그 기능이 아이패드에서 사라짐).
4. **[2026-12-13] 화면 확인 없이 "됐다"고 하지 않는다**
   Do instead: `node feedback-dev.mjs` → `http://127.0.0.1:5199/<파일>.html` 로 열어 확인하고, 못 했으면 "확인 못 함"이라 말한다.
5. **[2026-12-17] 단어복습장 안 예문 고르기를 끝까지 확인하려면 가짜 `window.claude` 가 필요 — 그냥 열면 `picker.js` 404, DB·AI·내려받기도 안 됨**
   Do instead: 작은 node 서버로 `/app.html`←`단어복습장.html`, `/picker.js`←`dist/picker.js` 를 내주고, Playwright `addInitScript({path: 'picker/test/mock_claude.js'})` → `#fab` → `#menuPick` → `#pk-dbInput` 에 `sentences.js`·`toeic.js` 올리기 → `#pk-directText` 로 시작. 묻는 창은 `#pk-ask`(fixed 라 offsetParent 로는 못 찾음). mock 내려받기는 앞 200자만 남기니 `(await claude.use('downloads')).save` 를 감싸 전체를 받는다. 예: scratchpad `check_picker.js`.
6. **[2026-12-17] 단어복습장 PDF(`writingPdf`)는 손으로 짠 PDF — 글꼴은 KoPub 돋움 Medium 서브셋을 앱이 직접 잘라 넣음(Type0·Identity-H)**
   Do instead: 글자 범위를 바꾸면 `python -P 단어복습장_소스/fonts/make_pdf_font.py` → 빌드. 확인은 Playwright `page.waitForEvent('download')` → `saveAs` 로 scratchpad 에 받아 `python -P` + `pymupdf`(PNG·`is_repaired`·`extract_font`) + fontTools 로 글리프를 그려 본다. fontTools·pymupdf 는 사용자 site 에 있어 `python -I` 로는 못 불러온다(`-P` 를 쓴다).
7. **[2026-12-13] `index (1).html` 은 `예문고르기.html` 의 예전 사본(내용이 다름, git 에 안 올라감)**
   Do instead: `예문고르기.html` 만 고친다. 사본도 바꿀지는 사용자에게 묻는다.
8. **[2026-12-17] Playwright MCP 가 "Browser is already in use"(다른 세션이 잡고 있음)**
   Do instead: npx 캐시의 playwright(`~/AppData/Local/npm-cache/_npx/*/node_modules/playwright`)를 절대 경로로 require 하고 `chromium.launch({channel: 'msedge'})` 로 스크립트를 돌린다(캐시된 chromium 판이 안 맞아 Edge 를 씀).
   [2026-12-22] 캐시가 비었으면 scratchpad 에 `npm i playwright-core@1.49.1` → `channel: 'chrome'`(Edge 159 는 바로 닫힘). Bash 샌드박스 안에서는 브라우저가 안 떠서 `dangerouslyDisableSandbox` 로 돌린다. 예문 고르기 후보는 `#pk-wordPane` 이 아니라 오른쪽 상자에 있고, "대본 문장" 상자는 접혀 있어 눌러 펼쳐야 `.cand` 가 보인다.
9. **[2026-12-19] 이 PC 에는 Playwright 가 없어 위 5·8번 방식으로는 브라우저 확인을 못 함**
   Do instead: 의존성 없는 `단어복습장_소스/pics/cdp.mjs`(헤드리스 Edge — `await serve`(Promise 를 돌려줌)·`openPage({initScripts})`: 클릭·키·스크린샷·`page.errors`(배열) 콘솔 오류)로 확인한다. `예문고르기.html` 왼쪽 칸은 파일을 올리기 전엔 `#work` 가 hidden 이라 크기가 0 — `$('start').hidden=true; $('work').hidden=false` 로 펼쳐 찍는다. 가짜 `window.claude` 를 `initScripts` 로 넣는 예: `pics/test/app_pics.e2e.mjs`·`picker_pics.e2e.mjs`(사진 폴더를 인자로 주면 휴대폰·PC 사진을 남김).
10. **[2026-12-19] 움직이는 그림(SVG `<img>` 속 CSS 애니메이션)을 헤드리스 가상 시간으로 찍으면 멈춘 채로 나옴 — 가상 시간은 SVG 이미지 안 애니메이션에 적용되지 않음**
   Do instead: 실제 시간으로 기다렸다가 찍는다(`단어복습장_소스/pics/check_scene.mjs` — 그림이 뜬 때부터 0.7·1.4·2.1·3.5초에 사진).

## Shell & Command Reliability
1. **[2026-12-13] HTML 이 커서(예문고르기 110KB, 단어복습장 2MB) 통째로 읽으면 느리고, Grep 결과도 긴 줄은 생략됨**
   Do instead: 함수 이름·화면 글자로 Grep 해서 줄 번호를 찾고 그 근처만 Read.
2. **[2026-12-13] `sentences*.js`(수십 MB)·`toeic.js`·`transcript/`·zip·PDF 는 데이터라 읽거나 검색 대상에 넣으면 안 됨**
   Do instead: Grep 에 `glob` 으로 `*.html`·`*.py`·`*.md` 만 지정한다.
3. **[2026-12-13] Git Bash 에서 `node - <<'EOF'`·`node -e` 로 넘긴 스크립트 안의 한글이 깨져 "글자를 못 찾음"으로 실패함(CRLF 탓으로 오해하기 쉬움)**
   Do instead: 한글이 든 스크립트는 Write 로 scratchpad 에 `.js` 파일을 만들고 `node 파일` 로 실행한다. 테스트는 `node --test "단어복습장_소스/picker/test/"*.test.js`(폴더만 주면 Node 24 에서 실패).
4. **[2026-12-15] 빌드하면 `git status` 에 두 빌드 결과가 M 으로 뜨지만 줄끝(LF↔CRLF)만 다른 경우가 많음**
   Do instead: `git diff --stat` 이 비어 있으면 내용은 같은 것 — 커밋하지 말고 `git checkout -- 단어복습장.html 단어복습장_소스/dist/picker.js` 로 되돌린다.
5. **[2026-12-22] Bash heredoc(`cat <<'EOF'`)으로 JS 를 쓰면 `\\` 가 `\` 로 줄어 정규식이 깨짐**
   Do instead: 정규식·이스케이프가 든 코드는 Write/Edit 로 쓴다. 검색어 코드(`picker/word_pattern.js`)는 `예문고르기.html` 에 같은 묶음이 있으니 고친 뒤 표시 사이를 바꿔 넣는다(`test/word_pattern.test.js` 가 둘이 같은지 본다).

## Domain Behavior Guardrails
1. **[2026-12-13] 대본·문장 DB·토익 예문·단어 덱은 저작물 — 공개 저장소에 올리지 않는다**
   Do instead: `.gitignore` 는 "모두 제외 + 예외만 허용" 방식이니 새 파일을 올리려면 예외 줄을 추가하고, 데이터 파일은 예외에 넣지 않는다(`PRODUCT.md`).
2. **[2026-12-13] 글꼴이 지정과 다르게 보이면 CSS 보다 CDN 주소부터 — 예문고르기의 쿠키런 주소가 404 라 대체 글꼴로 나왔음**
   Do instead: `curl -sI <글꼴 주소>` 로 200 인지 확인한다. 쿠키런은 CDN 에 `CookieRun-Regular.woff` 만 남아 있고, Bold 가 필요하면 `code/info class/design/fonts/CookieRun-700.woff2` 를 내장한다.
3. **[2026-12-13] impeccable 디자인 훅이 `예문고르기.html` 의 `#8b7cb8` 글자 대비(3.6:1)를 고칠 때마다 경고함 — 기존 스타일**
   Do instead: 요청과 무관하면 고치지 않고, 그대로 뒀다고 한 줄로 알린다.

## User Directives
1. **[2026-12-13] 결정할 일은 혼자 정하지 않는다**
   Do instead: 선택지 2~4개와 추천안을 보여 주고 답을 받은 뒤 진행한다.
2. **[2026-12-13] 예문은 대본 인용 또는 작품 내용에 맞춘 창작, 한 항목은 한 작품으로 통일**
   Do instead: 한 단어의 예문에 여러 작품을 섞지 않는다.
