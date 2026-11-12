# 피드백 모드 (이식용 키트)

개발 중인 웹앱 화면에서 **요소를 클릭 → "여기 이렇게 고쳐줘"를 적어 보내면** 프로젝트의 `.claude/feedback.md` 에 쌓이고,
Claude Code 가 세션을 시작할 때 그 파일의 처리 안 된 항목(`[ ]`)을 읽어 코드에 반영한 뒤 `[x]` 로 바꾼다.
개발 서버에서만 동작하고 배포 빌드에는 들어가지 않는다. 디자인 토큰(CSS 변수 `--fbm-*`)으로 앱마다 모양을 맞춘다.

> 전체 안내는 [GUIDE.md](GUIDE.md), 토큰 표는 [tokens/TOKENS.md](tokens/TOKENS.md), Claude 스킬은 [skill/SKILL.md](skill/SKILL.md).

## 30초 설치

```bash
node "<이 폴더>/install.mjs" "<내 프로젝트 폴더>" --skill
```

`tools/feedback-mode/` 로 파일이 복사되고, 고쳐야 할 설정 두 곳이 출력된다.

```js
// vite.config.js
import feedbackMode from './tools/feedback-mode/vite-plugin.js';
export default defineConfig({ plugins: [react(), feedbackMode()] });

// 진입점(main.jsx 등) 맨 아래
if (import.meta.env.DEV) import('./tools/feedback-mode/overlay.js').then((m) => m.mountFeedbackMode({ app: '앱 이름' }));
```

그리고 프로젝트 `CLAUDE.md` 에 한 줄: *"세션 시작 때 `.claude/feedback.md` 에 `[ ]` 항목이 있으면 먼저 처리한다"*.

## 앱에 맞추기 — 디자인 토큰

모양(색·모서리·그림자·크기·글꼴)은 전부 CSS 변수 38개로 정해져 있다. 코드는 건드리지 않는다.

```css
/* 앱 전역 CSS — 앱의 토큰 변수를 그대로 가리키면 앱 테마를 따라간다 */
:root { --fbm-color-accent: var(--brand); --fbm-radius-panel: var(--radius-lg); }
```

```js
mountFeedbackMode({ tokens: { 'color-accent': '#0a84ff' } }); // CSS 를 못 건드릴 때
```

견본: [`tokens/presets/brand-example.css`](tokens/presets/brand-example.css) · [`dark.css`](tokens/presets/dark.css).
원본 값은 [`tokens/feedback-tokens.json`](tokens/feedback-tokens.json) 하나뿐이고 `node tokens/build.mjs` 로 CSS·JS·문서를 다시 만든다.

## 옵션

| 옵션 | 기본 | 설명 |
|---|---|---|
| `app` | `document.title` | 기록의 "화면" 줄에 찍히는 앱 이름 |
| `endpoint` | `/__feedback` | 서버 주소(독립 서버면 전체 주소) |
| `locale` | `'ko'` | 화면 글자 `'ko'` · `'en'` |
| `messages` | `{}` | 글자 일부 덮어쓰기 (`src/messages/ko.js` 의 키) |
| `tokens` | `{}` | 디자인 토큰 덮어쓰기 (`--fbm-` 뺀 이름) |
| `position` | `'bottom-right'` | 버튼 위치 `'bottom-left'` 도 가능 |
| `designRecommend` | `true` | `false` 면 "디자인 추천 받기" 칸을 뺀다 (ui-ux-pro-max 스킬이 없을 때) |

서버(`feedbackMode({ file, endpoint, lang })`)와 `endpoint` 가 같아야 한다.

## 폴더 구성

```
install.mjs            프로젝트에 복사 + 설정 안내
src/overlay.js         화면 오버레이(바닐라 JS, 프레임워크 무관)
src/handler.js         서버 핵심(파일에 쌓기·목록·고치기·지우기) — 프레임워크 무관
src/vite-plugin.js     Vite 개발 서버 플러그인 (handler 를 마운트)
src/standalone.mjs     Vite 가 아닌 앱용 독립 서버
src/messages/          화면 글자 ko · en
src/tokens.js          (생성물) 토큰 기본값
tokens/                feedback-tokens.json(원본) · .css · TOKENS.md · build.mjs · presets/
skill/SKILL.md         Claude 스킬 (/feedback_mode)
test/                  node --test test/handler.test.mjs test/contrast.test.mjs
```

## 시험

```bash
node --test test/handler.test.mjs test/contrast.test.mjs
```

서버 동작(추가·목록·고치기·지우기·처리된 항목 보호·CORS)과 토큰 색 짝의 대비(기본·다크)를 확인한다.
