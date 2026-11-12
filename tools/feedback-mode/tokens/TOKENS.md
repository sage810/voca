# 피드백 모드 디자인 토큰

> 자동 생성: `node tokens/build.mjs` (원본 `feedback-tokens.json`). 값을 바꿀 때는 이 문서나 json 이 아니라 **앱 쪽**에서 덮어쓴다.

## 덮어쓰는 방법 (우선순위 낮음 → 높음)

1. **기본값**: 오버레이가 `:where(:root){ --fbm-… }` 로 넣는다(특이도 0 이라 아래 둘이 항상 이긴다).
2. **앱 CSS**: 앱의 전역 CSS 에 `:root{ --fbm-color-accent:#0a84ff; }` 처럼 적는다. 앱의 디자인 토큰 변수를 그대로 가리킬 수도 있다 — `--fbm-color-accent: var(--brand);`. 다크 테마는 `[data-theme=dark]{ --fbm-… }` 로 같은 방식.
3. **옵션**: `mountFeedbackMode({ tokens: { 'color-accent': '#0a84ff' } })` — 오버레이 루트에 직접 적용되어 가장 세다(CSS 를 못 건드릴 때).

`presets/` 에 바로 복사해 쓰는 견본이 있다(`dark.css`, `brand-example.css`).

## color

| 토큰 (CSS 변수) | 기본값 | 쓰이는 곳 |
|---|---|---|
| `--fbm-color-ink` | `#101114` | 기본 글자색, 켜기 버튼·알림(toast) 바탕 |
| `--fbm-color-ink-soft` | `#686b82` | 보조 글자(요소 경로, 작은 설명) — 흰 바탕 대비 4.5:1 이상 유지 |
| `--fbm-color-on-ink` | `#ffffff` | ink 바탕 위 글자 |
| `--fbm-color-surface` | `#ffffff` | 패널·목록·항목 카드·보조 버튼 테두리 안쪽 바탕 |
| `--fbm-color-surface-alt` | `#f1f1f6` | 기본(보조) 버튼 바탕 |
| `--fbm-color-surface-done` | `#f7f7fa` | 처리된 항목 카드 바탕 |
| `--fbm-color-border` | `#dedee5` | 패널·카드·보낸 목록 버튼 테두리 |
| `--fbm-color-border-field` | `#8f8fa0` | 입력칸 테두리 — 흰 바탕 대비 3:1 이상 유지 |
| `--fbm-color-accent` | `#7132f5` | 포인트: 보내기·저장 버튼, 배지, 체크박스, 수정 중인 카드 테두리 |
| `--fbm-color-accent-ink` | `#4533b5` | 연한 포인트 바탕(칩) 위 글자, 열린 '보낸 목록' 버튼 글자 |
| `--fbm-color-accent-tint` | `#ece8ff` | 칩(디자인 추천 요청) 바탕 |
| `--fbm-color-accent-ring` | `rgba(113,50,245,0.15)` | 수정 중인 카드의 바깥 링 |
| `--fbm-color-on-accent` | `#ffffff` | accent 바탕 위 글자 |
| `--fbm-color-danger` | `#c62f42` | 켜진 상태의 버튼, 선택 요소 윤곽선, 삭제 확인 버튼 바탕 |
| `--fbm-color-danger-ink` | `#a02033` | 삭제 버튼 글자 |
| `--fbm-color-danger-tint` | `rgba(198,47,66,0.08)` | 선택한 요소 윤곽 안쪽 칠 |

## radius

| 토큰 (CSS 변수) | 기본값 | 쓰이는 곳 |
|---|---|---|
| `--fbm-radius-pill` | `999px` | 도크 버튼·배지·칩·알림 |
| `--fbm-radius-panel` | `12px` | 작성 패널·보낸 목록 |
| `--fbm-radius-item` | `10px` | 보낸 목록의 항목 카드 |
| `--fbm-radius-control` | `8px` | 입력칸·패널 안 버튼 |
| `--fbm-radius-highlight` | `4px` | 선택한 요소 윤곽 |

## shadow

| 토큰 (CSS 변수) | 기본값 | 쓰이는 곳 |
|---|---|---|
| `--fbm-shadow-dock` | `0 6px 20px rgba(16,17,20,0.15)` | '보낸 목록' 버튼 |
| `--fbm-shadow-dock-strong` | `0 6px 20px rgba(16,17,20,0.25)` | '피드백' 켜기 버튼 |
| `--fbm-shadow-panel` | `0 12px 32px rgba(16,17,20,0.2)` | 작성 패널·보낸 목록 |

## size

| 토큰 (CSS 변수) | 기본값 | 쓰이는 곳 |
|---|---|---|
| `--fbm-size-touch` | `40px` | 도크 버튼 최소 높이 |
| `--fbm-size-control` | `34px` | 패널 안 버튼 최소 높이 |
| `--fbm-size-control-sm` | `30px` | 목록 안 작은 버튼 최소 높이 |
| `--fbm-size-panel-width` | `320px` | 작성 패널 너비(화면이 좁으면 화면 너비 - 2×edge) |
| `--fbm-size-list-width` | `380px` | 보낸 목록 너비(화면이 좁으면 화면 너비 - 2×edge) |
| `--fbm-size-edge` | `16px` | 화면 가장자리와의 간격(도크·패널 위치 계산에도 쓰임) |
| `--fbm-size-gap` | `8px` | 도크 버튼 사이·패널과 요소 사이 간격 |

## font

| 토큰 (CSS 변수) | 기본값 | 쓰이는 곳 |
|---|---|---|
| `--fbm-font-sans` | `system-ui, -apple-system, 'Segoe UI', sans-serif` | 화면 글꼴 |
| `--fbm-font-mono` | `ui-monospace, Consolas, monospace` | 요소 경로 글꼴 |
| `--fbm-font-size` | `13px` | 기본 글자 크기 |
| `--fbm-font-size-sm` | `12px` | 라벨·경로·작은 버튼 |
| `--fbm-font-size-xs` | `11px` | 시각·배지·칩 |

## layer

| 토큰 (CSS 변수) | 기본값 | 쓰이는 곳 |
|---|---|---|
| `--fbm-layer-root` | `2147483000` | 오버레이 전체의 z-index(앱 위에 항상 보이도록 큰 값) |

## motion

| 토큰 (CSS 변수) | 기본값 | 쓰이는 곳 |
|---|---|---|
| `--fbm-motion-fade` | `0.15s` | 알림(toast) 나타나고 사라지는 시간 |
