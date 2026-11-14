# Voca 디자인 토큰

단어복습장의 **파스텔 레트로 OS** 모양을 다른 프로젝트에서 그대로 쓰기 위한 토큰과 부품이다.
굵은 밤하늘 잉크 선, 흐림 없는 어긋난 그림자, 누르면 그림자 쪽으로 꾹 들어가는 종이 스티커.
`preview.html` 을 열면 모든 색·글자·부품을 한 화면에서 볼 수 있다(로컬 서버로 열기를 권함 — 아래 참고).

## 들어 있는 것

| 파일 | 하는 일 |
|---|---|
| `tokens.json` | **원본.** W3C 디자인 토큰(DTCG) 형식. 값을 바꿀 때는 이것만 고친다 |
| `build.mjs` | `tokens.json` → `tokens.css`, `fonts.css` 를 만든다(의존성 없음, node 18+) |
| `tokens.css` | 토큰 162개 → CSS 변수 `--voca-*` 163개 (만들어진 파일) |
| `fonts.css` + `fonts/` | 서체 5종 8개 굵기(woff2, NEXON Lv2 고딕만 woff) |
| `components.css` | 부품 클래스 `.voca-*` |
| `soft.css` | 소프트 층 — 파스텔·손그림 선(`.voca-soft`) |
| `preview.html` | 견본 페이지 |

## 빠른 시작

`design-tokens` 폴더를 새 프로젝트에 복사하고:

```html
<link rel="stylesheet" href="design-tokens/fonts.css">
<link rel="stylesheet" href="design-tokens/tokens.css">
<link rel="stylesheet" href="design-tokens/components.css">

<body class="voca-page">
  <section class="voca-window">
    <div class="voca-titlebar">
      <button class="voca-tbtn" aria-label="뒤로"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <h1 class="voca-title">내 앱</h1>
      <button class="voca-tbtn voca-tbtn--close" aria-label="닫기">X</button>
    </div>
    <div class="voca-window-body">
      <button class="voca-btn">시작하기</button>
    </div>
  </section>
</body>
```

`.voca-page` 는 글꼴·글자색·라벤더 모눈 책상을 그 안에만 적용한다. 토큰만 쓰고 싶으면 `tokens.css`(+ `fonts.css`)만 불러와서 직접 짜면 된다.

### 휴대폰 앱 껍데기(단어복습장과 같은 틀)

```html
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<body class="voca-page voca-app">
  <div class="voca-window">
    <div class="voca-titlebar">…</div>
    <main class="voca-window-body voca-window-body--fab">…</main>   <!-- 이 부분만 스크롤 -->
    <button class="voca-fab" aria-label="추가">+</button>
  </div>
</body>
```

휴대폰에서는 화면 전체가 창 하나(제목줄 색이 노치까지), 640px 이상에서는 책상 위 520px 가운데 창이 된다.

### claude.ai 아티팩트에서 쓰기

아티팩트는 바깥 서체 파일을 못 불러오므로 한 파일로 묶는다.

```
node build.mjs --inline     →  voca.inline.css (약 2.3MB, 서체가 base64 로 들어감)
```

`voca.inline.css` 내용을 페이지의 `<style>` 에 그대로 넣는다. 단어복습장도 같은 방식으로 서체를 내장한다.

## 소프트 층(soft.css)

한 톤 가라앉은 파스텔 · 손그림 둥근 선. `components.css` 다음에 `soft.css` 를 불러오고 `.voca-soft` 를 더한다.

```html
<link rel="stylesheet" href="design-tokens/soft.css">
<body class="voca-page voca-soft">
```

- 색: 원색 33개 모두 채도를 낮추고 밝기를 올림. 잉크 `#5a4d72`. 링크 베리 `#a9587c`(4.9:1)·자리표시자 `#998eb0` 로 대비 문제도 함께 고침
- 선: 4/3/2px → 3/2.5/2px, 끊어진 점선 → 둥근 점선
- 둥글기: 네 모서리를 조금씩 다르게(`24px 18px 26px 16px / …`) — `border-radius` 에만 쓴다
- 그림자: 흐림 0 그대로, 진하기를 낮추고 가로·세로를 살짝 다르게
- 형광펜은 글자 아래쪽만 긋고, 진행 막대에는 연필 빗금, 태그·+ 버튼은 살짝 기울임

값은 아직 `soft.css` 에만 있다(`tokens.json` 에 옮기지 않음).

## 토큰 이름

`--voca-` + `tokens.json` 경로를 `-` 로 이은 것. 예: `color.text` → `--voca-color-text`.

| 묶음 | 예 | 뜻 |
|---|---|---|
| `palette-*` | `--voca-palette-pink` | 원색 33개. 장식용 파스텔은 여기서 바로 고른다 |
| `color-*` | `--voca-color-surface` | **역할 색.** 화면 코드는 되도록 이것을 쓴다 |
| `color-accent-1~8` | `style="--accent:var(--voca-color-accent-3)"` | 폴더·카드·모드 칸 돌림색 |
| `color-pos-*` | `--voca-color-pos-verb` | 품사 알약 바탕(noun·verb·adjective·adverb·other) |
| `font-*` | `--voca-font-round` | display(강원교육모두) · round(쿠키런) · body(메이플스토리) · sentence(NEXON Lv2 고딕) · pixel(Silkscreen) |
| `text-*` | `--voca-text-subtitle` | 글자 크기 48 → 11px |
| `type-*` | `font: var(--voca-type-subtitle)` | 글꼴+굵기+크기+줄 간격 묶음(`font` 축약형) |
| `space-*` · `size-*` | `--voca-size-touch` | 간격 · 크기(누를 자리 44px 등) |
| `border-*` · `radius-*` | `--voca-border-default` | 선 굵기 4/3/2px · 둥글기 16→6px, 알약 |
| `shadow-*` · `press-*` | `--voca-shadow-button` | 흐림 0 그림자 · 눌림 이동 거리 |
| `gradient-*` · `motion-*` · `focus-*` · `z-*` | `--voca-gradient-titlebar` | 제목줄 색 · 움직임 시간 · 포커스 · 쌓임 순서 |

자주 쓰는 역할 색:

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `color-text` / `color-border` | `#4b3b6b` 밤하늘 잉크 | 모든 글자·테두리 |
| `color-text-muted` | `#6b5b93` | 설명·캡션(크림 위 5.8:1) |
| `color-surface` | `#fffdf7` 크림 종이 | 창·카드·목록 줄 |
| `color-surface-pink` | `#fdf6fa` | 입력칸·창 바닥 띠 |
| `color-backdrop` | `#e7e3f7` | 창 바깥 책상 |
| `color-action-primary` | `#9db2f2` | 주요 버튼(글자는 `color-text-on-strong`) |
| `color-action-danger` | `#f7a8c4` | + 버튼·X·삭제 |
| `color-correct` / `color-wrong` | `#bfe9dd` / `#f7bfb2` | 맞음 / 틀림 |
| `color-highlight` | `#fbe6a2` | 빈칸·정답 형광펜 |

## 지켜야 할 규칙

1. **잉크 선.** 테두리와 글자는 밤하늘 잉크 한 색. 회색 선·검정 글자는 없다. 창·대화상자 4px, 나머지 3px, 알약 2px.
2. **흐림 0.** 그림자는 늘 오른쪽 아래로 딱 떨어지는 어긋난 그림자. 퍼지는 그림자·유리 효과는 쓰지 않는다.
3. **누르면 꾹.** 누를 수 있는 것은 `:active` 에서 `translate(var(--voca-press-shift), …)` + `--voca-shadow-press`. 들뜨는 hover 효과 대신 이것이 손맛이다.
4. **글꼴 다섯, 역할 하나씩.** 손글씨 큰 제목(display) · 통통한 소제목·버튼(round) · 본문(body) · 예문·해석 문장(sentence) · 영문 숫자 라벨(pixel). **Silkscreen 에는 한글을 넣지 않는다** — 한글 태그는 `.voca-pill`.
5. **맞음은 민트, 틀림은 연어** — 색만으로 알리지 않고 ✓ 정답 / ✕ 오답 글자를 함께.
6. **밝은 테마 하나.** 다크 모드와 형광처럼 짙은 색은 없다.
7. 누를 자리는 44px 이상(`--voca-size-touch`).

## 부품

| 클래스 | 무엇 |
|---|---|
| `.voca-window` `.voca-titlebar` `.voca-title` `.voca-window-body` | 옛 프로그램 창 |
| `.voca-tbtn` (`--close`, `--icon`) | 제목줄 네모 버튼 44×40 |
| `.voca-app` | 휴대폰 전체 화면 창 껍데기 |
| `.voca-btn` (`--secondary`, `--danger`, `--block`) `.voca-btn-row` `.voca-autonext` | 종이 버튼, 반반 버튼 줄, 맞았을 때 차오르는 막대 |
| `.voca-linkbtn` | 밑줄 글자 단추 |
| `.voca-field` `.voca-label` | 입력칸(input·select·textarea) |
| `.voca-list` `.voca-item` (`-icon` `-body` `-name` `-sub` `-go`) | 큰 목록 줄 |
| `.voca-card` (`-head` `-body`) | 색 머리 카드(`--accent`) |
| `.voca-tree` … | 탐색기 창 트리 — 마크업은 `components.css` 의 주석 참고. 줄마다 `--depth`(들여쓰기 단계)와 `--accent` |
| `.voca-badge` (`--thin`, `--ko`) `.voca-tag` `.voca-pill` (`--correct`, `--wrong`) | 픽셀 숫자 배지 · 픽셀 태그 · 둥근 알약(`--fill` 로 바탕색) |
| `.voca-sentence` `.voca-blank` `.voca-gloss` `.voca-mark` (`--soft`) `.voca-word` | 예문·빈칸·해석·형광펜·큰 단어 |
| `.voca-choices` `.voca-choice` (`-num` `-text`, `.is-correct` `.is-wrong` `.is-faded`) | 퀴즈 선택지 |
| `.voca-progress` | 진행 막대(`<b style="width:40%">` + `<span>4 / 10</span>`) |
| `.voca-fab` `.voca-menu` `.voca-overlay` | + 버튼과 위로 뜨는 메뉴 |
| `dialog.voca-dialog` (`-head` `-body`) | 대화상자 — `showModal()` 로 연다 |
| `.voca-rows` `.voca-table` `.voca-covered` | 점선으로 나눈 줄 · 표 · 눌러서 보는 가려진 칸 |
| `.voca-crumb` `.voca-empty` `.voca-stack` `.voca-muted` | 경로 · 빈 화면 · 세로 쌓기 · 작은 설명 |

## 값 바꾸기

`tokens.json` 을 고치고 `node build.mjs`. `tokens.css`·`fonts.css` 는 직접 고치지 않는다.
`preview.html` 은 `file://` 로 열면 브라우저에 따라 서체가 막힐 수 있어, 이 폴더에서 아무 정적 서버(예: `npx serve`)로 여는 편이 정확하다.

## 단어복습장과의 관계

- 값은 단어복습장(2026-10-05 스냅샷 + 탐색기 창·퀴즈 부품, 2026-11-14 기준)에서 그대로 뽑았다. 단어복습장 자체는 아직 `단어복습장_소스/design_snapshot_2026-10-05.css` 의 `--msi-*` 이름으로 빌드한다 — 이 폴더로 옮길지는 따로 정한다.
- 정리하면서 바뀐 두 가지: 눌림 그림자를 하나(`.35`)로 합쳤고(원래 버튼만 `.3`), 카드 머리 오른쪽 숫자의 흐림(.75)을 없앴다(연한 머리색 위 대비 4.5:1 미만이었음).
- 원본 그대로 둔 대비 문제: 링크 베리(`#c96a97`)는 크림 위 3.4:1, 자리표시자(`#b3a8cc`)는 2.2:1 로 본문 기준(4.5:1)에 못 미친다.

## 서체

| 글꼴 | 파일 | 배포 |
|---|---|---|
| 강원교육모두 | `gangwon-edu-400` | 강원특별자치도교육청 |
| 쿠키런 | `cookierun-400/700` | 데브시스터즈 |
| 메이플스토리 | `maplestory-300/700` | 넥슨 |
| Silkscreen | `silkscreen-400/700`(영문·기호만) | Jason Kottke, SIL Open Font License |
| NEXON Lv2 고딕 | `nexon-lv2-gothic-500.sub`(Medium, 영문·문장부호·한글 2,350자 서브셋, woff) | 넥슨 · FONTRIX 디자인 |

NEXON Lv2 고딕 내장본에 없는 드문 한글은 `font.sentence` 의 다음 글꼴(시스템 고딕)로 그려진다. 원본 woff 와 서브셋을 다시 만드는 `make_subset.py` 는 `../단어복습장_소스/fonts/` 에 있다.

모두 무료로 쓰도록 배포된 서체지만, 서체 파일을 공개 저장소에 올리거나 다시 배포할 때는 각 배포처의 사용 조건을 확인한다.
